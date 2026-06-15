import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useResumeStore } from '../store/useResumeStore';
import { useAutoSave } from '../hooks/useAutoSave';
import StepNav from '../components/builder/StepNav';
import StepForm from '../components/builder/StepForm';
import Loader from '../components/ui/Loader';
import { ArrowLeft, LayoutDashboard, FileText } from 'lucide-react';

const BuilderPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('id');

  const user = useAuthStore((state) => state.user);
  
  const activeResume = useResumeStore((state) => state.activeResume);
  const currentStep = useResumeStore((state) => state.currentStep);
  const setCurrentStep = useResumeStore((state) => state.setCurrentStep);
  const loading = useResumeStore((state) => state.loading);
  const fetchResumeById = useResumeStore((state) => state.fetchResumeById);
  const setActiveResume = useResumeStore((state) => state.setActiveResume);

  // Hook to automatically save edits to backend (triggers 2s after typing pauses)
  useAutoSave(2000);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadResume = async () => {
      if (resumeId) {
        if (!activeResume || activeResume._id !== resumeId) {
          await fetchResumeById(resumeId);
        }
      } else {
        navigate('/dashboard');
      }
    };

    loadResume();
  }, [user, resumeId, navigate]);

  const handleBackToDashboard = () => {
    setActiveResume(null);
    navigate('/dashboard');
  };

  if (!user) return null;
  if (loading && !activeResume) {
    return (
      <div className="min-h-screen bg-forge-black flex items-center justify-center">
        <Loader size="lg" text="Loading resume workspace..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-forge-black flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-hot-iron/60 bg-iron-plate/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <button
            onClick={handleBackToDashboard}
            className="flex items-center text-xs font-bold uppercase tracking-wider text-smoked-steel hover:text-ash-white gap-1.5 transition-colors cursor-pointer bg-transparent border-0"
          >
            <ArrowLeft size={14} /> Back to Vault
          </button>

          <div className="flex items-center gap-2">
            <FileText className="text-molten-copper h-5 w-5" />
            <span className="font-code text-xs text-smoked-steel font-bold max-w-[200px] truncate" title={activeResume?.title}>
              {activeResume?.title || 'Editing Resume'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-xs font-bold uppercase tracking-wider text-smoked-steel hover:text-ash-white p-2 rounded transition-all cursor-pointer"
            >
              <LayoutDashboard size={16} />
            </button>
          </div>
        </div>
      </header>

      {/* Builder Workspace Layout */}
      <main className="max-w-7xl mx-auto w-full px-6 py-8 flex-1 flex flex-col md:flex-row gap-6 relative z-10">
        
        {/* Left Sidebar Steps Selector */}
        <div className="w-full md:w-64 shrink-0">
          <div className="glass-panel border-hot-iron rounded-lg p-4 sticky top-24">
            <h4 className="text-xs font-bold font-code uppercase tracking-widest text-smoked-steel border-b border-hot-iron pb-3 mb-4">
              Forge Outline
            </h4>
            <StepNav currentStep={currentStep} onStepSelect={setCurrentStep} />
          </div>
        </div>

        {/* Right Active Form Workspace */}
        <div className="flex-1 bg-iron-plate/20 border border-hot-iron/40 rounded-lg p-6 flex flex-col min-h-[500px]">
          <StepForm />
        </div>

      </main>

      {/* Footer */}
      <footer className="border-t border-hot-iron/40 bg-forge-black py-4">
        <div className="max-w-7xl mx-auto px-6 text-center text-[10px] text-smoked-steel">
          <p>ResumeForge AI Workspace • Auto-saving active via debounced background synchronization.</p>
        </div>
      </footer>
    </div>
  );
};

export default BuilderPage;
