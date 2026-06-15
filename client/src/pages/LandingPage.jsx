import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import Button from '../components/ui/Button';
import { Sparkles, FileSearch, PenTool, Award, ShieldAlert, Cpu } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);

  const handleStartBuilder = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/login?redirect=builder');
    }
  };

  const handleStartAnalyzer = () => {
    if (user) {
      navigate('/analyzer');
    } else {
      navigate('/login?redirect=analyzer');
    }
  };

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col justify-between">
      {/* Decorative ambient glowing grids */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-gradient-to-r from-molten-copper/10 to-ember-glow/10 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header / Navbar */}
      <header className="border-b border-hot-iron/60 bg-forge-black/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="h-4 w-4 bg-molten-copper rounded-full shadow-[0_0_10px_#D4621A] animate-pulse"></span>
            <span className="font-display text-2xl tracking-wider text-ash-white">
              ResumeForge <span className="text-molten-copper">AI</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')}>
                Go to Dashboard
              </Button>
            ) : (
              <>
                <button
                  onClick={() => navigate('/login')}
                  className="text-sm text-smoked-steel hover:text-ash-white font-medium transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <Button variant="outline" size="sm" onClick={() => navigate('/register')}>
                  Register
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Content */}
      <main className="max-w-7xl mx-auto px-6 py-20 flex-1 flex flex-col items-center justify-center text-center relative z-10">
        <div className="mb-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-molten-copper/30 bg-molten-copper/5 text-xs text-ember-glow font-code animate-pulse">
          <Sparkles size={12} />
          <span>Next Generation ATS Resume Optimizer</span>
        </div>

        <h1 className="text-7xl sm:text-9xl font-display text-ash-white tracking-wider leading-none select-none mb-3">
          RESUMEFORGE <span className="text-gradient bg-gradient-to-r from-molten-copper to-ember-glow bg-clip-text text-transparent">AI</span>
        </h1>
        
        <p className="text-xl sm:text-2xl font-display uppercase tracking-widest text-smoked-steel mb-8">
          Craft. Analyze. <span className="text-ember-glow">Dominate.</span>
        </p>

        <p className="max-w-2xl text-sm sm:text-base text-smoked-steel mb-12 leading-relaxed">
          Create job-targeted resumes from scratch or dissect your current resume with our advanced ATS Parser. Backed by Claude & OpenAI analysis to bridge keyword gaps and enhance experience bullet points into high-impact STAR structures.
        </p>

        {/* CTA Actions */}
        <div className="flex flex-col sm:flex-row gap-6 w-full max-w-lg mb-20 justify-center">
          <Button
            variant="primary"
            size="lg"
            onClick={handleStartBuilder}
            className="flex-1 py-4 gap-2 text-sm font-bold tracking-wider uppercase cursor-pointer"
          >
            <PenTool size={16} />
            Build from Scratch
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            onClick={handleStartAnalyzer}
            className="flex-1 py-4 gap-2 text-sm font-bold tracking-wider uppercase border-molten-copper text-molten-copper hover:bg-molten-copper/5 cursor-pointer"
          >
            <FileSearch size={16} />
            Analyze Current PDF
          </Button>
        </div>

        {/* Key Features Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full border-t border-hot-iron/60 pt-16">
          <div className="glass-panel border-hot-iron rounded-lg p-6 text-left glow-hover transition-all duration-300">
            <Cpu className="text-molten-copper h-8 w-8 mb-4" />
            <h3 className="font-bold text-base text-ash-white uppercase tracking-wider mb-2 font-display">
              AI-Powered Enhancements
            </h3>
            <p className="text-xs text-smoked-steel leading-relaxed">
              Enhance summaries and jobs using structured prompts. Rewrites boring bullet points into action-driven STAR responses that stand out.
            </p>
          </div>

          <div className="glass-panel border-hot-iron rounded-lg p-6 text-left glow-hover transition-all duration-300">
            <Award className="text-ember-glow h-8 w-8 mb-4" />
            <h3 className="font-bold text-base text-ash-white uppercase tracking-wider mb-2 font-display">
              Real-time ATS Scoring
            </h3>
            <p className="text-xs text-smoked-steel leading-relaxed">
              Get an instant dashboard grading your formatting, skills coverage, and summary impact. Identify exactly what keywords are missing.
            </p>
          </div>

          <div className="glass-panel border-hot-iron rounded-lg p-6 text-left glow-hover transition-all duration-300">
            <ShieldAlert className="text-forge-green h-8 w-8 mb-4" />
            <h3 className="font-bold text-base text-ash-white uppercase tracking-wider mb-2 font-display">
              Tailored Job Targeting
            </h3>
            <p className="text-xs text-smoked-steel leading-relaxed">
              Paste standard descriptions to compare your coverage directly. Tailors skills suggestions to match recruiter search filters.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-hot-iron/40 bg-forge-black py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center text-xs text-smoked-steel gap-4">
          <p>© 2026 ResumeForge AI. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-ash-white transition-colors cursor-pointer">Privacy Policy</span>
            <span className="hover:text-ash-white transition-colors cursor-pointer">Terms of Service</span>
            <span className="hover:text-ash-white transition-colors cursor-pointer">Support</span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
