/**
 * Company Detail Page
 * Shows recruitment process, eligibility, salary, PYQs, and interview experiences.
 */
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/common/Loader';
import toast, { Toaster } from 'react-hot-toast';
import { HiCheckCircle, HiBookOpen, HiCode, HiClipboardCheck, HiAcademicCap, HiChatAlt2 } from 'react-icons/hi';

const CompanyDetail = () => {
  const { slug } = useParams();
  const { user, updateUser } = useAuth();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('process');

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const { data } = await API.get(`/companies/${slug}`);
        setCompany(data.data.company);
      } catch (err) {
        console.error('Fetch company error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompany();
  }, [slug]);

  const handleSelectCompany = async () => {
    try {
      const { data } = await API.put('/auth/profile', { selectedCompany: company._id });
      updateUser(data.data.user);
      toast.success(`Now preparing for ${company.name}!`);
    } catch {
      toast.error('Failed to select company');
    }
  };

  if (loading) return <Loader text="Loading company details..." />;
  if (!company) return <div className="text-center py-16 text-dark-400">Company not found</div>;

  const tabs = [
    { id: 'process', label: 'Recruitment Process', icon: HiCheckCircle },
    { id: 'prepare', label: 'Preparation', icon: HiBookOpen },
    { id: 'experiences', label: 'Experiences', icon: HiAcademicCap },
  ];

  const isSelected = user?.selectedCompany === company._id || user?.selectedCompany?._id === company._id;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <Toaster position="top-center" />

      {/* Company Header */}
      <div className="glass-card p-6 sm:p-8 mb-8 animate-slide-up">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <div className="text-5xl">{company.logo}</div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">{company.name}</h1>
              {isSelected && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-accent-500/10 text-accent-400 border border-accent-500/20">
                  Currently Preparing
                </span>
              )}
            </div>
            <p className="text-dark-400 text-sm mb-4">{company.description}</p>

            {/* Key Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30">
                <p className="text-xs text-dark-500">Package</p>
                <p className="text-sm font-bold text-white">{company.salaryPackage?.ctc}</p>
              </div>
              <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30">
                <p className="text-xs text-dark-500">Role</p>
                <p className="text-sm font-bold text-white">{company.salaryPackage?.role}</p>
              </div>
              <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30">
                <p className="text-xs text-dark-500">Min CGPA</p>
                <p className="text-sm font-bold text-white">{company.eligibilityCriteria?.cgpa}</p>
              </div>
              <div className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30">
                <p className="text-xs text-dark-500">Backlogs</p>
                <p className="text-sm font-bold text-white">{company.eligibilityCriteria?.backlogsAllowed ? 'Allowed' : 'Not Allowed'}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {!isSelected && (
                <button onClick={handleSelectCompany} className="btn-primary text-sm">
                  Select for Preparation
                </button>
              )}
              <Link to={`/tests?company=${company._id}`} className="btn-secondary text-sm">
                <HiClipboardCheck className="w-4 h-4" /> Mock Tests
              </Link>
              <Link to={`/coding?company=${company._id}`} className="btn-secondary text-sm">
                <HiCode className="w-4 h-4" /> Coding
              </Link>
              <Link to={`/chatbot?company=${company.name}`} className="btn-secondary text-sm">
                <HiChatAlt2 className="w-4 h-4" /> Ask AI
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-dark-800/30 p-1 rounded-xl border border-dark-700/30 overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === tab.id ? 'bg-primary-500/15 text-primary-400' : 'text-dark-400 hover:text-white'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="animate-fade-in">
        {activeTab === 'process' && (
          <div className="space-y-4">
            {company.recruitmentProcess?.map((round, i) => (
              <div key={i} className="glass-card p-5 flex gap-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {round.round}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{round.name}</h3>
                  {round.duration && <p className="text-xs text-primary-400 mb-2">Duration: {round.duration}</p>}
                  <p className="text-sm text-dark-400 mb-2">{round.description}</p>
                  {round.tips && (
                    <div className="p-3 rounded-lg bg-accent-500/5 border border-accent-500/10 mt-2">
                      <p className="text-xs text-accent-400 font-medium">💡 Tips: {round.tips}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'prepare' && (
          <div className="grid md:grid-cols-2 gap-5">
            <div className="glass-card p-5">
              <h3 className="text-lg font-semibold text-white mb-3">Eligible Branches</h3>
              <div className="flex flex-wrap gap-2">
                {company.eligibilityCriteria?.branches?.map((b, i) => (
                  <span key={i} className="text-xs px-3 py-1.5 rounded-full bg-dark-800/50 border border-dark-700/30 text-dark-300">{b}</span>
                ))}
              </div>
            </div>
            <div className="glass-card p-5">
              <h3 className="text-lg font-semibold text-white mb-3">Salary Details</h3>
              <div className="space-y-2 text-sm text-dark-300">
                <p><span className="text-dark-500">CTC:</span> {company.salaryPackage?.ctc}</p>
                <p><span className="text-dark-500">In-Hand:</span> {company.salaryPackage?.inHand}</p>
                <p><span className="text-dark-500">Location:</span> {company.salaryPackage?.location}</p>
              </div>
            </div>
            <div className="glass-card p-5 md:col-span-2">
              <h3 className="text-lg font-semibold text-white mb-3">Quick Preparation Links</h3>
              <div className="grid sm:grid-cols-3 gap-3">
                <Link to={`/tests?company=${company._id}`} className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30 hover:border-primary-500/30 transition-colors text-center">
                  <p className="text-2xl mb-1">📝</p>
                  <p className="text-sm font-medium text-white">Mock Tests</p>
                </Link>
                <Link to={`/coding?company=${company._id}`} className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30 hover:border-primary-500/30 transition-colors text-center">
                  <p className="text-2xl mb-1">💻</p>
                  <p className="text-sm font-medium text-white">Coding Problems</p>
                </Link>
                <Link to="/interview" className="p-3 rounded-lg bg-dark-800/50 border border-dark-700/30 hover:border-primary-500/30 transition-colors text-center">
                  <p className="text-2xl mb-1">🎤</p>
                  <p className="text-sm font-medium text-white">AI Interview</p>
                </Link>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'experiences' && (
          <div className="space-y-4">
            {company.interviewExperiences?.length > 0 ? (
              company.interviewExperiences.map((exp, i) => (
                <div key={i} className="glass-card p-5">
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-lg font-semibold text-white">{exp.title}</h3>
                    <span className={`text-xs px-2.5 py-1 rounded-full ${exp.result === 'selected' ? 'bg-accent-500/10 text-accent-400' : 'bg-red-500/10 text-red-400'}`}>
                      {exp.result}
                    </span>
                  </div>
                  <p className="text-sm text-dark-400 mb-2">{exp.content}</p>
                  <div className="flex items-center gap-3 text-xs text-dark-500">
                    <span>By {exp.author || 'Anonymous'}</span>
                    <span>• {exp.year}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-dark-500">
                <p>No interview experiences shared yet.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompanyDetail;
