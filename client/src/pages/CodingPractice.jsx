/**
 * Coding Practice Page
 * Lists coding problems and provides a code editor with execution.
 */
import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { HiCode, HiPlay, HiCheck, HiArrowLeft, HiChevronDown } from 'react-icons/hi';

const LANGUAGES = [
  { id: 'javascript', name: 'JavaScript' },
  { id: 'python', name: 'Python' },
  { id: 'java', name: 'Java' },
  { id: 'cpp', name: 'C++' },
];

const CodingPractice = () => {
  const [searchParams] = useSearchParams();
  const [questions, setQuestions] = useState([]);
  const [active, setActive] = useState(null);
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const params = { type: 'coding' };
        const cid = searchParams.get('company');
        if (cid) params.company = cid;
        const { data } = await API.get('/questions', { params });
        setQuestions(data.data.questions);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetch();
  }, [searchParams]);

  const selectProblem = (q) => {
    setActive(q);
    setCode(q.starterCode || '// Write your solution here\n');
    setOutput(null);
  };

  const runCode = async () => {
    setRunning(true); setOutput(null);
    try {
      const { data } = await API.post('/code/execute', { code, language });
      setOutput(data.data);
    } catch { toast.error('Execution failed'); }
    finally { setRunning(false); }
  };

  const submitCode = async () => {
    if (!active) return;
    setRunning(true); setOutput(null);
    try {
      const { data } = await API.post(`/code/submit/${active._id}`, { code, language });
      setOutput(data.data);
      if (data.data.allPassed) toast.success('All test cases passed! 🎉');
      else toast.error(`${data.data.passedCount}/${data.data.totalCount} passed`);
    } catch { toast.error('Submission failed'); }
    finally { setRunning(false); }
  };

  if (loading) return <Loader text="Loading problems..." />;

  // Problem View with Editor
  if (active) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Toaster position="top-center" />
        <button onClick={() => setActive(null)} className="flex items-center gap-1 text-sm text-dark-400 hover:text-white mb-4">
          <HiArrowLeft className="w-4 h-4" /> Back to problems
        </button>
        <div className="grid lg:grid-cols-2 gap-5 min-h-[calc(100vh-200px)]">
          {/* Problem Statement */}
          <div className="glass-card p-6 overflow-y-auto max-h-[calc(100vh-180px)]">
            <div className="flex items-center gap-2 mb-3">
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                active.difficulty === 'easy' ? 'bg-accent-500/10 text-accent-400' :
                active.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
              }`}>{active.difficulty?.toUpperCase()}</span>
              <span className="text-xs text-dark-500">{active.category}</span>
            </div>
            <h2 className="text-xl font-bold text-white mb-4">{active.title}</h2>
            <div className="text-sm text-dark-300 whitespace-pre-wrap leading-relaxed mb-4">{active.description}</div>
            {active.constraints && (
              <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30 mb-4">
                <p className="text-xs text-dark-500 mb-1">Constraints:</p>
                <p className="text-xs text-dark-300">{active.constraints}</p>
              </div>
            )}
            <h3 className="text-sm font-semibold text-white mb-2">Sample Test Cases</h3>
            {active.testCases?.filter(tc => !tc.isHidden).map((tc, i) => (
              <div key={i} className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30 mb-2 text-xs font-mono">
                <p className="text-dark-500">Input: <span className="text-dark-300">{tc.input}</span></p>
                <p className="text-dark-500">Expected: <span className="text-accent-400">{tc.expectedOutput}</span></p>
              </div>
            ))}
          </div>

          {/* Editor + Output */}
          <div className="flex flex-col gap-4">
            <div className="glass-card flex-1 flex flex-col overflow-hidden">
              <div className="flex items-center justify-between p-3 border-b border-dark-700/30">
                <select value={language} onChange={e => setLanguage(e.target.value)}
                  className="bg-dark-800/50 border border-dark-700/30 text-dark-300 text-sm rounded-lg px-3 py-1.5 focus:outline-none">
                  {LANGUAGES.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
                <div className="flex gap-2">
                  <button onClick={runCode} disabled={running} className="btn-secondary text-xs py-1.5 px-3">
                    <HiPlay className="w-3.5 h-3.5" /> Run
                  </button>
                  <button onClick={submitCode} disabled={running} className="btn-primary text-xs py-1.5 px-3">
                    <HiCheck className="w-3.5 h-3.5" /> Submit
                  </button>
                </div>
              </div>
              <textarea value={code} onChange={e => setCode(e.target.value)}
                className="flex-1 bg-dark-950 text-dark-200 p-4 font-mono text-sm resize-none focus:outline-none leading-relaxed min-h-[300px]"
                spellCheck={false} />
            </div>
            <div className="glass-card p-4 min-h-[100px] max-h-[180px] overflow-y-auto">
              <p className="text-xs font-semibold text-dark-400 mb-2">Output</p>
              {running ? (
                <div className="flex items-center gap-2 text-sm text-dark-400">
                  <div className="w-4 h-4 border-2 border-primary-500 border-t-transparent rounded-full animate-spin"></div> Running...
                </div>
              ) : output ? (
                <div className="text-xs font-mono">
                  {output.error ? <pre className="text-red-400 whitespace-pre-wrap">{output.error}</pre> :
                   output.results ? (
                    <div className="space-y-1">
                      {output.results.map((r, i) => (
                        <div key={i} className={`p-2 rounded border ${r.passed ? 'bg-accent-500/5 border-accent-500/20 text-accent-400' : 'bg-red-500/5 border-red-500/20 text-red-400'}`}>
                          {r.passed ? '✓' : '✗'} Case {i + 1}
                        </div>
                      ))}
                      <p className="text-dark-400 mt-1">{output.passedCount}/{output.totalCount} passed</p>
                    </div>
                   ) : <pre className="text-dark-300 whitespace-pre-wrap">{output.output || 'No output'}</pre>}
                </div>
              ) : <p className="text-xs text-dark-600">Click Run or Submit to see output</p>}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Problem List
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Toaster position="top-center" />
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
          <HiCode className="w-7 h-7 text-primary-400" /> Coding Practice
        </h1>
        <p className="text-dark-400 mt-2">Solve company-specific coding challenges</p>
      </div>
      {questions.length > 0 ? (
        <div className="space-y-3">
          {questions.map((q, i) => (
            <button key={q._id} onClick={() => selectProblem(q)}
              className="w-full glass-card p-5 flex items-center justify-between text-left group animate-slide-up"
              style={{ animationDelay: `${i * 0.03}s` }}>
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-400 font-bold text-sm flex-shrink-0">{i + 1}</div>
                <div>
                  <h3 className="text-sm font-semibold text-white group-hover:text-primary-400 transition-colors">{q.title}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-dark-500">{q.category}</span>
                    <span className="text-xs text-dark-600">•</span>
                    <span className="text-xs text-dark-500">{q.company?.name}</span>
                  </div>
                </div>
              </div>
              <span className={`text-xs px-2.5 py-1 rounded-full ${
                q.difficulty === 'easy' ? 'bg-accent-500/10 text-accent-400' :
                q.difficulty === 'medium' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
              }`}>{q.difficulty}</span>
            </button>
          ))}
        </div>
      ) : <div className="text-center py-16 text-dark-500">No coding problems available yet.</div>}
    </div>
  );
};

export default CodingPractice;
