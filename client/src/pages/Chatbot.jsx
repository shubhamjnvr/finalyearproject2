/**
 * AI Chatbot Page (RAG-powered)
 * Chat interface that queries company documents via RAG pipeline.
 */
import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../api/axios';
import toast, { Toaster } from 'react-hot-toast';
import { HiPaperAirplane, HiSparkles, HiTrash } from 'react-icons/hi';

const SUGGESTIONS = [
  "What is the TCS NQT exam pattern?",
  "Most asked coding questions in Infosys?",
  "Wipro salary package for freshers?",
  "Accenture interview process steps?",
  "Cognizant GenC eligibility criteria?",
];

const Chatbot = () => {
  const [searchParams] = useSearchParams();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState(null);
  const messagesEndRef = useRef(null);
  const companyFilter = searchParams.get('company') || '';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => { scrollToBottom(); }, [messages]);

  const sendMessage = async (text = null) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    const userMsg = { role: 'user', content: msg };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data } = await API.post('/chatbot/message', {
        message: msg,
        sessionId,
        companyFilter: companyFilter || null,
      });
      setSessionId(data.data.sessionId);
      const botMsg = {
        role: 'assistant',
        content: data.data.response,
        sources: data.data.sources,
      };
      setMessages(prev => [...prev, botMsg]);
    } catch {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      }]);
      toast.error('Failed to get response');
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setSessionId(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-80px)]">
      <Toaster position="top-center" />

      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <HiSparkles className="w-5 h-5 text-primary-400" />
            AI Placement Assistant
          </h1>
          <p className="text-xs text-dark-500 mt-1">
            Powered by RAG — answers from real company data
            {companyFilter && <span className="text-primary-400"> • Filtering: {companyFilter}</span>}
          </p>
        </div>
        {messages.length > 0 && (
          <button onClick={clearChat} className="btn-secondary text-xs py-1.5 px-3">
            <HiTrash className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-1">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="text-5xl mb-4">🤖</div>
            <h2 className="text-lg font-semibold text-white mb-2">Ask me anything about placements!</h2>
            <p className="text-sm text-dark-400 mb-6 max-w-md">
              I have knowledge about TCS, Infosys, Wipro, Accenture, and Cognizant recruitment processes.
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-2 rounded-lg bg-dark-800/50 border border-dark-700/30 text-dark-300 hover:border-primary-500/30 hover:text-primary-400 transition-all">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[80%] rounded-2xl p-4 ${
                msg.role === 'user'
                  ? 'bg-primary-600 text-white rounded-br-md'
                  : 'glass-card rounded-bl-md'
              }`} style={msg.role !== 'user' ? { transform: 'none' } : {}}>
                <p className="text-sm whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                {msg.sources?.length > 0 && (
                  <div className="mt-3 pt-2 border-t border-dark-700/30">
                    <p className="text-xs text-dark-500 mb-1">Sources:</p>
                    <div className="flex flex-wrap gap-1">
                      {msg.sources.map((s, j) => (
                        <span key={j} className="text-xs px-2 py-0.5 rounded bg-dark-800/50 text-dark-400">{s}</span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="glass-card rounded-2xl rounded-bl-md p-4" style={{ transform: 'none' }}>
              <div className="flex items-center gap-2 text-sm text-dark-400">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-primary-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                Thinking...
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="glass-card p-3 flex items-end gap-3" style={{ transform: 'none' }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about any company's placement process..."
          className="flex-1 bg-transparent text-white text-sm resize-none focus:outline-none placeholder-dark-500 max-h-24"
          rows={1}
          id="chatbot-input"
        />
        <button onClick={() => sendMessage()} disabled={!input.trim() || loading}
          className="btn-primary p-2.5 rounded-xl disabled:opacity-30" id="chatbot-send">
          <HiPaperAirplane className="w-4 h-4 rotate-90" />
        </button>
      </div>
    </div>
  );
};

export default Chatbot;
