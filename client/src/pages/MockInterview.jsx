/**
 * AI Mock Interview Page
 * Conducts HR and Technical interviews with AI evaluation.
 */
import { useState, useEffect, useRef } from 'react';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { HiAcademicCap, HiPaperAirplane, HiStar } from 'react-icons/hi';

const MockInterview = () => {
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState('');
  const [interviewType, setInterviewType] = useState('hr');
  const [session, setSession] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [finalData, setFinalData] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    API.get('/companies').then(({ data }) => setCompanies(data.data.companies)).catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const startInterview = async () => {
    if (!selectedCompany) { toast.error('Please select a company'); return; }
    setStarting(true);
    try {
      const { data } = await API.post('/interviews/start', {
        companyId: selectedCompany,
        type: interviewType,
      });
      setSession(data.data);
      setMessages([{ role: 'interviewer', content: data.data.message }]);
      setCompleted(false);
      setFinalData(null);
    } catch { toast.error('Failed to start interview'); }
    finally { setStarting(false); }
  };

  const sendAnswer = async () => {
    if (!input.trim() || loading || !session) return;
    const answer = input.trim();
    setMessages(prev => [...prev, { role: 'candidate', content: answer }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await API.post(`/interviews/${session.sessionId}/respond`, { answer });
      setMessages(prev => [...prev, {
        role: 'interviewer',
        content: data.data.message,
        score: data.data.score,
      }]);
      if (data.data.isComplete) {
        setCompleted(true);
        setFinalData(data.data);
      }
    } catch { toast.error('Failed to send answer'); }
    finally { setLoading(false); }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendAnswer(); }
  };

  const resetInterview = () => {
    setSession(null); setMessages([]); setCompleted(false); setFinalData(null); setInput('');
  };

  // Setup Screen
  if (!session) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <Toaster position="top-center" />
        <div className="text-center mb-8 animate-slide-up">
          <div className="text-5xl mb-4">🎤</div>
          <h1 className="text-2xl font-bold text-white">AI Mock Interview</h1>
          <p className="text-dark-400 mt-2">Practice with an AI interviewer that evaluates your answers</p>
        </div>
        <div className="glass-card p-8 space-y-6 animate-slide-up" style={{ animationDelay: '0.1s' }}>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-2">Select Company</label>
            <select value={selectedCompany} onChange={e => setSelectedCompany(e.target.value)}
              className="input-field" id="interview-company">
              <option value="">Choose a company...</option>
              {companies.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-dark-300 mb-3">Interview Type</label>
            <div className="grid grid-cols-2 gap-3">
              {['hr', 'technical'].map(t => (
                <button key={t} onClick={() => setInterviewType(t)}
                  className={`p-4 rounded-xl border text-center transition-all ${
                    interviewType === t
                      ? 'bg-primary-500/15 border-primary-500/50 text-white'
                      : 'bg-dark-800/30 border-dark-700/30 text-dark-400 hover:border-dark-600'
                  }`}>
                  <div className="text-2xl mb-2">{t === 'hr' ? '👔' : '💻'}</div>
                  <p className="text-sm font-semibold">{t === 'hr' ? 'HR Interview' : 'Technical Interview'}</p>
                  <p className="text-xs text-dark-500 mt-1">
                    {t === 'hr' ? 'Behavioral & situational' : 'CS fundamentals & problem solving'}
                  </p>
                </button>
              ))}
            </div>
          </div>
          <button onClick={startInterview} disabled={starting || !selectedCompany}
            className="btn-primary w-full justify-center py-3 text-base" id="start-interview">
            {starting ? 'Starting...' : 'Start Interview'}
          </button>
        </div>
      </div>
    );
  }

  // Interview Chat
  return (
    <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-80px)]">
      <Toaster position="top-center" />
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-lg font-bold text-white flex items-center gap-2">
            <HiAcademicCap className="w-5 h-5 text-primary-400" />
            {interviewType === 'hr' ? 'HR' : 'Technical'} Interview
          </h1>
          <p className="text-xs text-dark-500">
            Q {session.questionsAsked}/{session.totalQuestions}
            {completed && ' • Completed'}
          </p>
        </div>
        <button onClick={resetInterview} className="btn-secondary text-xs py-1.5 px-3">
          {completed ? 'New Interview' : 'End'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-dark-800 rounded-full mb-4 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full transition-all duration-500"
          style={{ width: `${(session.questionsAsked / session.totalQuestions) * 100}%` }}></div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'candidate' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              msg.role === 'candidate'
                ? 'bg-primary-600 text-white rounded-br-md'
                : 'glass-card rounded-bl-md'
            }`} style={msg.role !== 'candidate' ? { transform: 'none' } : {}}>
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              {msg.score && (
                <div className="mt-2 pt-2 border-t border-dark-700/30 flex items-center gap-1">
                  <HiStar className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-xs text-amber-400 font-medium">Score: {msg.score}/10</span>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="glass-card rounded-2xl rounded-bl-md p-4" style={{ transform: 'none' }}>
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Completion Banner */}
      {completed && finalData && (
        <div className="glass-card p-5 mb-4 text-center animate-slide-up" style={{ transform: 'none' }}>
          <p className="text-lg font-bold text-white mb-1">Interview Complete! 🎉</p>
          {finalData.overallScore && (
            <p className="text-2xl font-bold text-primary-400">{finalData.overallScore}/10</p>
          )}
          <button onClick={resetInterview} className="btn-primary mt-3 text-sm">Start New Interview</button>
        </div>
      )}

      {/* Input */}
      {!completed && (
        <div className="glass-card p-3 flex items-end gap-3" style={{ transform: 'none' }}>
          <textarea value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown}
            placeholder="Type your answer..." rows={2}
            className="flex-1 bg-transparent text-white text-sm resize-none focus:outline-none placeholder-dark-500 max-h-32" />
          <button onClick={sendAnswer} disabled={!input.trim() || loading}
            className="btn-primary p-2.5 rounded-xl disabled:opacity-30">
            <HiPaperAirplane className="w-4 h-4 rotate-90" />
          </button>
        </div>
      )}
    </div>
  );
};

export default MockInterview;
