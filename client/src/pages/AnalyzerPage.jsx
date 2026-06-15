import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { useAuthStore } from '../store/useAuthStore';
import { useAIStore } from '../store/useAIStore';
import UploadZone from '../components/analyzer/UploadZone';
import ScoreRing from '../components/analyzer/ScoreRing';
import KeywordMap from '../components/analyzer/KeywordMap';
import FeedbackCards from '../components/analyzer/FeedbackCards';
import Button from '../components/ui/Button';
import { LayoutDashboard, RefreshCw, Sparkles, FileSearch, HelpCircle } from 'lucide-react';

const AnalyzerPage = () => {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  
  const analysisResult = useAIStore((state) => state.analysisResult);
  const clearAnalysis = useAIStore((state) => state.clearAnalysis);
  const setProgress = useAIStore((state) => state.setProgress);

  const [socketId, setSocketId] = useState(null);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    // Connect to Socket.IO backend to monitor real-time progress
    const socket = io('http://localhost:5000');

    socket.on('connect', () => {
      console.log('[Socket.IO] Connected to backend channel. ID:', socket.id);
      setSocketId(socket.id);
    });

    socket.on('analysis_progress', (data) => {
      console.log('[Socket.IO] Received analysis progress:', data);
      setProgress(data.status, data.percent);
    });

    socket.on('disconnect', () => {
      console.log('[Socket.IO] Disconnected from backend channel.');
    });

    return () => {
      socket.disconnect();
    };
  }, [user, navigate, setProgress]);

  const handleReset = () => {
    clearAnalysis();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-forge-black flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-hot-iron/60 bg-iron-plate/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <span className="h-4 w-4 bg-molten-copper rounded-full shadow-[0_0_10px_#D4621A]"></span>
              <span className="font-display text-2xl tracking-wider text-ash-white">
                ResumeForge <span className="text-molten-copper">AI</span>
              </span>
            </div>
            
            <nav className="hidden md:flex gap-4">
              <button 
                onClick={() => navigate('/dashboard')}
                className="flex items-center text-xs font-bold uppercase tracking-wider text-smoked-steel hover:text-ash-white px-3 py-1.5 rounded transition-all cursor-pointer"
              >
                Layout Vault
              </button>
              <button 
                onClick={() => navigate('/analyzer')}
                className="flex items-center text-xs font-bold uppercase tracking-wider text-ember-glow hover:text-ash-white px-3 py-1.5 rounded transition-all cursor-pointer"
              >
                ATS Analyzer
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => navigate('/dashboard')} className="text-smoked-steel hover:text-ash-white flex items-center gap-1">
              <LayoutDashboard size={14} /> Dashboard
            </Button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto w-full px-6 py-10 flex-1 relative z-10">
        {!analysisResult ? (
          /* CONFIG & UPLOAD MODE */
          <div className="max-w-3xl mx-auto">
            <div className="mb-8 flex items-center gap-3">
              <FileSearch className="text-molten-copper h-8 w-8" />
              <div>
                <h2 className="text-4xl font-bold font-display tracking-wider text-ash-white">
                  ATS RESUME ANALYZER
                </h2>
                <p className="text-xs text-smoked-steel font-medium tracking-wide uppercase mt-1">
                  Upload a PDF resume or paste raw text to diagnose keywords alignment.
                </p>
              </div>
            </div>

            <UploadZone socketId={socketId} />
          </div>
        ) : (
          /* ANALYSIS RESULTS REPORT */
          <div className="flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-hot-iron pb-6">
              <div>
                <h2 className="text-4xl font-bold font-display tracking-wider text-ash-white flex items-center gap-2">
                  <Sparkles className="text-ember-glow h-7 w-7" />
                  ATS AUDIT REPORT
                </h2>
                <p className="text-xs text-smoked-steel font-medium tracking-wide uppercase mt-1">
                  dissected feedback matches target roles recruiter parameters.
                </p>
              </div>

              <Button variant="outline" onClick={handleReset} className="gap-1.5 cursor-pointer">
                <RefreshCw size={14} /> Analyze Another Resume
              </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Scoring Dial Column */}
              <div className="flex flex-col gap-6">
                <ScoreRing score={analysisResult.ats_score} />

                {/* Section breakdown card */}
                <div className="glass-panel border-hot-iron rounded-lg p-5">
                  <h4 className="text-xs font-bold font-code uppercase tracking-wider text-smoked-steel border-b border-hot-iron pb-3 mb-4">
                    Component Grades
                  </h4>
                  <div className="flex flex-col gap-4">
                    {Object.entries(analysisResult.section_scores || {}).map(([section, val]) => (
                      <div key={section} className="flex flex-col gap-1.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="capitalize text-ash-white font-medium">{section}</span>
                          <span className="font-code font-bold text-ember-glow">{val}/100</span>
                        </div>
                        {/* Static bar */}
                        <div className="w-full bg-soot h-1.5 rounded-full overflow-hidden border border-hot-iron">
                          <div 
                            className="bg-molten-copper h-full rounded-full"
                            style={{ width: `${val}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Suggestions & Keywords Maps Column */}
              <div className="lg:col-span-2 flex flex-col gap-6">
                <KeywordMap keywords={analysisResult.keyword_match} />
                <FeedbackCards 
                  strengths={analysisResult.strengths} 
                  improvements={analysisResult.improvements} 
                  rewrittenSummary={analysisResult.rewritten_summary}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-hot-iron/40 bg-forge-black py-6">
        <div className="max-w-7xl mx-auto px-6 text-center text-xs text-smoked-steel">
          <p>© 2026 ResumeForge AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default AnalyzerPage;
