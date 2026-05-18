/**
 * Admin Dashboard Page
 * Stats overview, user management, and quick admin actions.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import Loader from '../../components/common/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { HiUsers, HiOfficeBuilding, HiQuestionMarkCircle, HiClipboardCheck, HiTrash, HiShieldCheck } from 'react-icons/hi';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          API.get('/admin/stats'),
          API.get('/admin/users'),
        ]);
        setStats(statsRes.data.data.stats);
        setUsers(usersRes.data.data.users);
      } catch (err) {
        toast.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const deleteUser = async (id) => {
    if (!confirm('Are you sure?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      setUsers(users.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const toggleRole = async (id, currentRole) => {
    const newRole = currentRole === 'admin' ? 'student' : 'admin';
    try {
      await API.put(`/admin/users/${id}/role`, { role: newRole });
      setUsers(users.map(u => u._id === id ? { ...u, role: newRole } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed to update'); }
  };

  if (loading) return <Loader text="Loading admin panel..." />;

  const statCards = [
    { label: 'Users', value: stats?.users || 0, icon: HiUsers, color: 'from-blue-500 to-blue-700' },
    { label: 'Companies', value: stats?.companies || 0, icon: HiOfficeBuilding, color: 'from-purple-500 to-purple-700' },
    { label: 'Questions', value: stats?.questions || 0, icon: HiQuestionMarkCircle, color: 'from-emerald-500 to-emerald-700' },
    { label: 'Tests', value: stats?.tests || 0, icon: HiClipboardCheck, color: 'from-amber-500 to-amber-700' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Toaster position="top-center" />
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <HiShieldCheck className="w-6 h-6 text-primary-400" /> Admin Dashboard
        </h1>
        <p className="text-dark-400 mt-1">Manage platform content and users</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statCards.map((s, i) => (
          <div key={i} className="glass-card p-5 animate-slide-up" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-dark-400">{s.label}</p>
                <p className="text-3xl font-bold text-white mt-1">{s.value}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center`}>
                <s.icon className="w-5 h-5 text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-dark-800/30 p-1 rounded-xl border border-dark-700/30">
        {['overview', 'users'].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
              activeTab === tab ? 'bg-primary-500/15 text-primary-400' : 'text-dark-400 hover:text-white'
            }`}>{tab}</button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid md:grid-cols-2 gap-5">
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <p className="text-sm text-dark-400">Use the seed script to add more data:</p>
              <code className="block text-xs bg-dark-900 text-primary-400 p-3 rounded-lg font-mono">
                cd server && npm run seed
              </code>
              <p className="text-sm text-dark-400 mt-4">API Endpoints for content management:</p>
              <div className="space-y-1 text-xs font-mono text-dark-400">
                <p>POST /api/companies — Add company</p>
                <p>POST /api/questions — Add question</p>
                <p>POST /api/tests — Create test</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Platform Stats</h3>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Test Attempts</span>
                <span className="text-white font-medium">{stats?.testAttempts || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Interviews Completed</span>
                <span className="text-white font-medium">{stats?.interviews || 0}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-dark-400">Active Companies</span>
                <span className="text-white font-medium">{stats?.companies || 0}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-dark-700/30">
                  <th className="text-left p-4 text-dark-400 font-medium">Name</th>
                  <th className="text-left p-4 text-dark-400 font-medium">Email</th>
                  <th className="text-left p-4 text-dark-400 font-medium">Role</th>
                  <th className="text-left p-4 text-dark-400 font-medium">Joined</th>
                  <th className="text-right p-4 text-dark-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} className="border-b border-dark-800/50 hover:bg-dark-800/20 transition-colors">
                    <td className="p-4 text-white">{u.name}</td>
                    <td className="p-4 text-dark-300">{u.email}</td>
                    <td className="p-4">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        u.role === 'admin' ? 'bg-amber-500/10 text-amber-400' : 'bg-primary-500/10 text-primary-400'
                      }`}>{u.role}</span>
                    </td>
                    <td className="p-4 text-dark-500 text-xs">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => toggleRole(u._id, u.role)}
                          className="text-xs px-2 py-1 rounded bg-dark-800/50 text-dark-400 hover:text-primary-400 transition-colors">
                          {u.role === 'admin' ? 'Make Student' : 'Make Admin'}
                        </button>
                        <button onClick={() => deleteUser(u._id)}
                          className="text-dark-500 hover:text-red-400 p-1 transition-colors">
                          <HiTrash className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
