/**
 * Landing Page
 * Hero section, features, company highlights, and CTA.
 */
import { Link } from 'react-router-dom';
import { HiAcademicCap, HiLightningBolt, HiChatAlt2, HiCode, HiClipboardCheck, HiUserGroup, HiChartBar, HiBookOpen } from 'react-icons/hi';

const features = [
  { icon: HiUserGroup, title: 'Company-Specific Tracks', desc: 'Prepare based on actual recruitment processes of TCS, Infosys, Wipro, Accenture & more.' },
  { icon: HiClipboardCheck, title: 'Mock Tests', desc: 'Timed aptitude tests with MCQ evaluation, score tracking, and detailed result analysis.' },
  { icon: HiCode, title: 'Coding Practice', desc: 'Company-specific coding challenges with built-in compiler and test case validation.' },
  { icon: HiChatAlt2, title: 'AI Chatbot (RAG)', desc: 'Ask questions about any company\'s process. AI retrieves answers from company documents.' },
  { icon: HiAcademicCap, title: 'AI Mock Interviews', desc: 'Practice HR & technical interviews with AI that evaluates your answers and gives feedback.' },
  { icon: HiBookOpen, title: 'PYQ Bank', desc: 'Access previous year questions with detailed solutions and explanations.' },
  { icon: HiChartBar, title: 'Progress Tracking', desc: 'Track your preparation progress across companies with detailed analytics.' },
  { icon: HiLightningBolt, title: 'Interview Experiences', desc: 'Read real interview experiences from students who got placed at top companies.' },
];

const companies = [
  { name: 'TCS', emoji: '🏢', ctc: '3.36 - 9 LPA' },
  { name: 'Infosys', emoji: '🏗️', ctc: '3.6 - 12 LPA' },
  { name: 'Wipro', emoji: '🌐', ctc: '3.5 - 6.5 LPA' },
  { name: 'Accenture', emoji: '💼', ctc: '4.5 - 12 LPA' },
  { name: 'Cognizant', emoji: '🔷', ctc: '4 - 9 LPA' },
];

const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 lg:py-32 px-4">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse-slow"></div>
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-accent-500/8 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }}></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary-600/5 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-500/10 border border-primary-500/20 text-primary-400 text-sm font-medium mb-8 animate-fade-in">
              <HiLightningBolt className="w-4 h-4" />
              AI-Powered Placement Preparation
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-extrabold text-white leading-tight mb-6 animate-slide-up">
              Crack Your Dream
              <span className="block gradient-text mt-1">Campus Placement</span>
            </h1>
            <p className="text-lg sm:text-xl text-dark-400 max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Prepare with company-specific tracks, AI mock interviews, coding challenges, and real PYQs. Your structured path to placement success.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up" style={{ animationDelay: '0.2s' }}>
              <Link to="/signup" className="btn-primary text-base py-3.5 px-8 text-center" id="hero-signup-btn">
                Start Preparing Free
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </Link>
              <Link to="/login" className="btn-secondary text-base py-3.5 px-8 text-center" id="hero-login-btn">
                Already have an account?
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 max-w-3xl mx-auto animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {[
              { label: 'Companies', value: '5+' },
              { label: 'Questions', value: '500+' },
              { label: 'Mock Tests', value: '50+' },
              { label: 'AI Interviews', value: '∞' },
            ].map((stat) => (
              <div key={stat.label} className="text-center p-4 rounded-xl bg-dark-800/30 border border-dark-700/30">
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-sm text-dark-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Companies Section */}
      <section className="py-20 px-4 border-t border-dark-800/50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Prepare for Top Companies</h2>
            <p className="text-dark-400 text-lg max-w-xl mx-auto">Company-specific preparation tracks based on actual recruitment processes.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {companies.map((c) => (
              <div key={c.name} className="glass-card p-6 text-center group cursor-pointer">
                <div className="text-4xl mb-3">{c.emoji}</div>
                <h3 className="text-lg font-bold text-white mb-1">{c.name}</h3>
                <p className="text-sm text-accent-400 font-medium">{c.ctc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Everything You Need to Get Placed</h2>
            <p className="text-dark-400 text-lg max-w-xl mx-auto">A complete preparation ecosystem powered by AI.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {features.map((f, i) => (
              <div key={i} className="glass-card p-6 group">
                <div className="w-12 h-12 rounded-xl bg-primary-500/10 flex items-center justify-center mb-4 group-hover:bg-primary-500/20 transition-colors">
                  <f.icon className="w-6 h-6 text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-dark-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 border-t border-dark-800/50">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Start Preparing?</h2>
          <p className="text-dark-400 text-lg mb-8">Join thousands of students preparing for their dream placements.</p>
          <Link to="/signup" className="btn-primary text-lg py-4 px-10" id="cta-signup-btn">
            Create Free Account
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-dark-800/50 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-sm">P</div>
            <span className="text-sm font-semibold text-white">PlacementPrep</span>
          </div>
          <p className="text-dark-500 text-sm">© 2024 PlacementPrep. Built for campus placement success.</p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
