/**
 * Student Dashboard
 * Shows stats overview, progress, recent activity, and quick actions.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import { HiClipboardCheck, HiAcademicCap, HiCode, HiQuestionMarkCircle, HiArrowRight, HiTrendingUp } from 'react-icons/hi';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await API.get('/progress/dashboard');
        setStats(data.data);
      } catch (err) {
        console.error('Dashboard fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <Loader text="Loading dashboard..." />;

  const statCards = [
    { label: 'Tests Completed', value: stats?.stats?.totalTests || 0, icon: HiClipboardCheck, color: 'from-blue-500 to-blue-700' },
    { label: 'Interviews Done', value: stats?.stats?.totalInterviews || 0, icon: HiAcademicCap, color: 'from-purple-500 to-purple-700' },
    { label: 'Coding Solved', value: stats?.stats?.totalCoding || 0, icon: HiCode, color: 'from-emerald-500 to-emerald-700' },
    { label: 'Questions Attempted', value: stats?.stats?.totalQuestions || 0, icon: HiQuestionMarkCircle, color: 'from-amber-500 to-amber-700' },
  ];

  const quickActions = [
    { label: 'Select Company', to: '/companies', icon: '🏢', desc: 'Choose a company to prepare for' },
    { label: 'Take Mock Test', to: '/tests', icon: '📝', desc: 'Practice with timed tests' },
    { label: 'Practice Coding', to: '/coding', icon: '💻', desc: 'Solve coding challenges' },
    { label: 'AI Chat', to: '/chatbot', icon: '🤖', desc: 'Ask the AI chatbot anything' },
    { label: 'Mock Interview', to: '/interview', icon: '🎤', desc: 'Practice with AI interviewer' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Welcome Header */}
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">
          Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}</span> 👋
        </h1>
        <p className="text-dark-400 mt-2">Here's your preparation overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <div key={i} className="glass-card p-5 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400 mb-1">{s.label}</p>
                <p className="text-3xl font-bold text-white">{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center flex-shrink-0`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2">
          <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <HiTrendingUp className="w-5 h-5 text-primary-400" />
            Quick Actions
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            {quickActions.map((action, i) => (
              <Link
                key={i}
                to={action.to}
                className="glass-card p-4 flex items-center gap-4 group"
              >
                <div className="text-2xl">{action.icon}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-white group-hover:text-primary-400 transition-colors">{action.label}</h3>
                  <p className="text-xs text-dark-400 mt-0.5">{action.desc}</p>
                </div>
                <HiArrowRight className="w-4 h-4 text-dark-500 group-hover:text-primary-400 transition-colors flex-shrink-0" />
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-lg font-semibold text-white mb-4">Recent Activity</h2>
          <div className="glass-card p-4 space-y-3">
            {stats?.recentTests?.length > 0 ? (
              stats.recentTests.slice(0, 5).map((t, i) => (
                <div key={i} className="flex items-center gap-3 p-2.5 rounded-lg bg-dark-800/30 border border-dark-700/30">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 text-sm font-bold flex-shrink-0">
                    {t.percentage || 0}%
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-white truncate">{t.test?.title || 'Mock Test'}</p>
                    <p className="text-xs text-dark-500">{t.test?.company?.name || 'Unknown'}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-dark-500 text-sm">No activity yet</p>
                <Link to="/tests" className="text-primary-400 text-sm mt-2 inline-block hover:underline">Take your first test →</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
