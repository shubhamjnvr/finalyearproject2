/**
 * Mock Test Page
 * Lists available tests and handles test-taking with timer and submission.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { HiClock, HiCheckCircle, HiXCircle, HiArrowRight, HiArrowLeft } from 'react-icons/hi';

const MockTest = () => {
  const [searchParams] = useSearchParams();
  const [tests, setTests] = useState([]);
  const [activeTest, setActiveTest] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const startTimeRef = useRef(null);
  const timerRef = useRef(null);

  useEffect(() => {
    const fetchTests = async () => {
      try {
        const params = {};
        const companyId = searchParams.get('company');
        if (companyId) params.company = companyId;
        const { data } = await API.get('/tests', { params });
        setTests(data.data.tests);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTests();
  }, [searchParams]);

  const startTest = async (testId) => {
    try {
      setLoading(true);
      const { data } = await API.get(`/tests/${testId}`);
      setActiveTest(data.data.test);
      setTimeLeft(data.data.test.duration * 60);
      setCurrentQuestion(0);
      setAnswers({});
      setSubmitted(false);
      setResult(null);
      startTimeRef.current = Date.now();
    } catch (err) {
      toast.error('Failed to load test');
    } finally {
      setLoading(false);
    }
  };

  // Timer logic
  useEffect(() => {
    if (!activeTest || submitted || timeLeft <= 0) return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [activeTest, submitted]);

  const handleSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    clearInterval(timerRef.current);
    const timeTaken = startTimeRef.current ? Math.round((Date.now() - startTimeRef.current) / 1000) : 0;

    try {
      const formattedAnswers = Object.entries(answers).map(([qId, ans]) => ({
        questionId: qId,
        selectedAnswer: ans,
      }));
      const { data } = await API.post(`/tests/${activeTest._id}/submit`, {
        answers: formattedAnswers,
        timeTaken,
      });
      setResult(data.data);
      setSubmitted(true);
      toast.success('Test submitted!');
    } catch (err) {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  }, [activeTest, answers, submitting]);

  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (loading) return <Loader text="Loading..." />;

  // Test Results View
  if (submitted && result) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Toaster position="top-center" />
        <div className="glass-card p-8 text-center mb-8 animate-slide-up">
          <div className="text-5xl mb-4">🎯</div>
          <h2 className="text-2xl font-bold text-white mb-2">Test Completed!</h2>
          <div className="grid grid-cols-3 gap-4 max-w-sm mx-auto mt-6">
            <div className="p-3 rounded-lg bg-accent-500/10 border border-accent-500/20">
              <p className="text-2xl font-bold text-accent-400">{result.attempt.correctAnswers}</p>
              <p className="text-xs text-dark-400">Correct</p>
            </div>
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20">
              <p className="text-2xl font-bold text-red-400">{result.attempt.totalQuestions - result.attempt.correctAnswers}</p>
              <p className="text-xs text-dark-400">Wrong</p>
            </div>
            <div className="p-3 rounded-lg bg-primary-500/10 border border-primary-500/20">
              <p className="text-2xl font-bold text-primary-400">{result.attempt.percentage}%</p>
              <p className="text-xs text-dark-400">Score</p>
            </div>
          </div>
        </div>

        {/* Answer Review */}
        <h3 className="text-lg font-semibold text-white mb-4">Answer Review</h3>
        <div className="space-y-4">
          {result.questions?.map((q, i) => {
            const userAnswer = result.userAnswers?.[i];
            return (
              <div key={i} className={`glass-card p-5 border-l-4 ${userAnswer?.isCorrect ? 'border-l-accent-500' : 'border-l-red-500'}`}>
                <div className="flex items-start gap-2 mb-2">
                  {userAnswer?.isCorrect ? <HiCheckCircle className="w-5 h-5 text-accent-400 mt-0.5 flex-shrink-0" /> : <HiXCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />}
                  <p className="text-sm text-white">{q.title || q.description}</p>
                </div>
                {q.explanation && <p className="text-xs text-dark-400 ml-7">💡 {q.explanation}</p>}
              </div>
            );
          })}
        </div>
        <button onClick={() => { setActiveTest(null); setSubmitted(false); setResult(null); }} className="btn-primary mt-6">
          Back to Tests
        </button>
      </div>
    );
  }

  // Active Test View
  if (activeTest) {
    const questions = activeTest.questions || [];
    const q = questions[currentQuestion];

    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Toaster position="top-center" />
        {/* Timer Bar */}
        <div className="glass sticky top-16 z-40 p-3 rounded-xl mb-6 flex items-center justify-between">
          <div className="text-sm text-dark-300">
            <span className="font-semibold text-white">{activeTest.title}</span>
            <span className="mx-2 text-dark-600">•</span>
            Q {currentQuestion + 1}/{questions.length}
          </div>
          <div className={`flex items-center gap-2 text-sm font-mono font-bold ${timeLeft < 60 ? 'text-red-400 animate-pulse' : 'text-primary-400'}`}>
            <HiClock className="w-4 h-4" />
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Question */}
        {q && (
          <div className="glass-card p-6 mb-6 animate-fade-in" key={currentQuestion}>
            <p className="text-xs text-primary-400 mb-2 font-medium">{q.category} • {q.difficulty?.toUpperCase()}</p>
            <p className="text-lg text-white mb-6">{q.description || q.title}</p>
            {q.options?.length > 0 && (
              <div className="space-y-3">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => setAnswers({ ...answers, [q._id]: opt })}
                    className={`w-full text-left p-4 rounded-xl border transition-all text-sm ${
                      answers[q._id] === opt
                        ? 'bg-primary-500/15 border-primary-500/50 text-white'
                        : 'bg-dark-800/30 border-dark-700/30 text-dark-300 hover:border-dark-600'
                    }`}
                  >
                    <span className="font-medium mr-2">{String.fromCharCode(65 + idx)}.</span>
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
            disabled={currentQuestion === 0}
            className="btn-secondary disabled:opacity-30"
          >
            <HiArrowLeft className="w-4 h-4" /> Previous
          </button>
          {currentQuestion < questions.length - 1 ? (
            <button onClick={() => setCurrentQuestion(currentQuestion + 1)} className="btn-primary">
              Next <HiArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary bg-gradient-to-r from-accent-500 to-accent-600 hover:from-accent-400 hover:to-accent-500">
              {submitting ? 'Submitting...' : 'Submit Test'}
            </button>
          )}
        </div>

        {/* Question Nav Dots */}
        <div className="flex flex-wrap gap-2 mt-6 justify-center">
          {questions.map((q, i) => (
            <button
              key={i}
              onClick={() => setCurrentQuestion(i)}
              className={`w-8 h-8 rounded-lg text-xs font-medium transition-all ${
                i === currentQuestion ? 'bg-primary-500 text-white' : answers[q._id] ? 'bg-accent-500/20 text-accent-400 border border-accent-500/30' : 'bg-dark-800/50 text-dark-500 border border-dark-700/30'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Test List View
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Toaster position="top-center" />
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Mock Tests</h1>
        <p className="text-dark-400 mt-2">Practice with timed mock tests based on actual patterns</p>
      </div>
      {tests.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tests.map((test, i) => (
            <div key={test._id} className="glass-card p-6 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-start justify-between mb-3">
                <h3 className="text-lg font-semibold text-white">{test.title}</h3>
                <span className="text-xs px-2 py-1 rounded-full bg-primary-500/10 text-primary-400">{test.type}</span>
              </div>
              <p className="text-sm text-dark-400 mb-4">{test.description}</p>
              <div className="flex items-center gap-4 text-xs text-dark-500 mb-4">
                <span className="flex items-center gap-1"><HiClock className="w-3.5 h-3.5" /> {test.duration} min</span>
                <span>{test.company?.name}</span>
              </div>
              <button onClick={() => startTest(test._id)} className="btn-primary w-full justify-center text-sm">
                Start Test
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 text-dark-500">
          <p className="text-lg">No tests available yet.</p>
          <p className="text-sm mt-2">Tests will appear here once added by the admin.</p>
        </div>
      )}
    </div>
  );
};

export default MockTest;
