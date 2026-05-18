/**
 * Company Selection Page
 * Displays all companies with cards. Students select which company to prepare for.
 */
import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api/axios';
import Loader from '../components/common/Loader';
import { HiSearch, HiArrowRight } from 'react-icons/hi';

const CompanySelection = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchCompanies = async () => {
      try {
        const { data } = await API.get('/companies');
        setCompanies(data.data.companies);
      } catch (err) {
        console.error('Fetch companies error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, []);

  const filtered = companies.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.tags?.some((t) => t.toLowerCase().includes(search.toLowerCase()))
  );

  if (loading) return <Loader text="Loading companies..." />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8 animate-slide-up">
        <h1 className="text-2xl sm:text-3xl font-bold text-white">Select a Company</h1>
        <p className="text-dark-400 mt-2">Choose a company to start your focused preparation</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mb-8 animate-slide-up" style={{ animationDelay: '0.1s' }}>
        <HiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-field pl-10"
          placeholder="Search companies..."
          id="company-search"
        />
      </div>

      {/* Company Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((company, i) => (
          <Link
            key={company._id}
            to={`/companies/${company.slug}`}
            className="glass-card p-6 group animate-slide-up"
            style={{ animationDelay: `${i * 0.05}s` }}
            id={`company-card-${company.slug}`}
          >
            <div className="flex items-start gap-4 mb-4">
              <div className="text-4xl">{company.logo}</div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white group-hover:text-primary-400 transition-colors">
                  {company.name}
                </h2>
                <p className="text-sm text-accent-400 font-medium">{company.industry}</p>
              </div>
            </div>
            <p className="text-sm text-dark-400 mb-4 line-clamp-2">{company.description}</p>

            {/* Package & Criteria */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-2.5 rounded-lg bg-dark-800/50 border border-dark-700/30">
                <p className="text-xs text-dark-500 mb-0.5">Package</p>
                <p className="text-sm font-semibold text-white">{company.salaryPackage?.ctc || 'N/A'}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-dark-800/50 border border-dark-700/30">
                <p className="text-xs text-dark-500 mb-0.5">Min CGPA</p>
                <p className="text-sm font-semibold text-white">{company.eligibilityCriteria?.cgpa || 6.0}</p>
              </div>
            </div>

            {/* Tags */}
            <div className="flex flex-wrap gap-2 mb-4">
              {company.tags?.map((tag, idx) => (
                <span key={idx} className="text-xs px-2.5 py-1 rounded-full bg-primary-500/10 text-primary-400 border border-primary-500/20">
                  {tag}
                </span>
              ))}
            </div>

            <div className="flex items-center text-sm text-primary-400 font-medium group-hover:gap-2 transition-all">
              View Preparation Track <HiArrowRight className="w-4 h-4 ml-1" />
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <p className="text-dark-500 text-lg">No companies found matching "{search}"</p>
        </div>
      )}
    </div>
  );
};

export default CompanySelection;
