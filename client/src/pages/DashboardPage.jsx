import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useResumeStore } from '../store/useResumeStore';
import ResumeGrid from '../components/dashboard/ResumeGrid';
import Loader from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import { toast } from '../components/ui/Toast';
import { LogOut, LayoutDashboard, Settings, FileSearch, Sparkles, FolderKanban } from 'lucide-react';

const DashboardPage = () => {
  const navigate = useNavigate();
  
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  
  const resumes = useResumeStore((state) => state.resumes);
  const loading = useResumeStore((state) => state.loading);
  const fetchResumes = useResumeStore((state) => state.fetchResumes);
  const createResume = useResumeStore((state) => state.createResume);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newRole, setNewRole] = useState('');
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    fetchResumes();
  }, [user, navigate]);

  const handleLogout = async () => {
    await logout();
    toast.success('Successfully logged out.');
    navigate('/');
  };

  const handleCreateResume = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      toast.error('Please specify a title for your resume.');
      return;
    }
    
    setCreating(true);
    const resume = await createResume(newTitle, newRole);
    setCreating(false);
    
    if (resume) {
      setIsModalOpen(false);
      setNewTitle('');
      setNewRole('');
      toast.success('Starting a new resume forge!');
      navigate(`/builder?id=${resume._id}`);
    } else {
      toast.error('Failed to create new resume.');
    }
  };

  const handlePreview = (resume) => {
    navigate(`/preview?id=${resume._id}`);
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-forge-black flex flex-col justify-between">
      {/* Top Header Navbar */}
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
                className="flex items-center text-xs font-bold uppercase tracking-wider text-ember-glow hover:text-ash-white px-3 py-1.5 rounded transition-all cursor-pointer"
              >
                <LayoutDashboard size={14} className="mr-1.5" /> Dashboard
              </button>
              <button 
                onClick={() => navigate('/analyzer')}
                className="flex items-center text-xs font-bold uppercase tracking-wider text-smoked-steel hover:text-ash-white px-3 py-1.5 rounded transition-all cursor-pointer"
              >
                <FileSearch size={14} className="mr-1.5" /> ATS Analyzer
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs font-code text-smoked-steel">
              Hello, <span className="text-ash-white font-bold">{user.name}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="text-smoked-steel hover:text-cinder-red flex items-center gap-1.5">
              <LogOut size={14} /> Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-7xl mx-auto w-full px-6 py-10 flex-1 relative z-10">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h2 className="text-4xl font-bold font-display tracking-wider text-ash-white flex items-center gap-2">
              <FolderKanban className="text-molten-copper h-7 w-7" />
              YOUR RESUME VAULT
            </h2>
            <p className="text-xs text-smoked-steel font-medium tracking-wide uppercase mt-1">
              Select an existing resume to edit, or forge a new template.
            </p>
          </div>
        </div>

        {loading ? (
          <Loader size="lg" text="Retrieving stored resumes..." className="my-20" />
        ) : (
          <ResumeGrid 
            resumes={resumes} 
            onPreview={handlePreview} 
            onCreateNew={() => setIsModalOpen(true)} 
          />
        )}
      </main>

      {/* Modal for Creating New Resume */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Forge New Resume"
        size="md"
      >
        <form onSubmit={handleCreateResume}>
          <Input
            label="Resume Title (Internal Name)"
            id="new_resume_title"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Fullstack Engineer CV"
            required
            disabled={creating}
          />
          <Input
            label="Target Job Role (Optional)"
            id="new_resume_role"
            value={newRole}
            onChange={(e) => setNewRole(e.target.value)}
            placeholder="e.g. Frontend Developer at Netflix"
            disabled={creating}
          />

          <div className="flex justify-end gap-3 mt-6 border-t border-hot-iron pt-4">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={creating}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" loading={creating}>
              Forge
            </Button>
          </div>
        </form>
      </Modal>

      {/* Footer */}
      <footer className="border-t border-hot-iron/40 bg-forge-black py-6">
        <div className="max-w-7xl mx-auto px-6 text-center text-xs text-smoked-steel">
          <p>© 2026 ResumeForge AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default DashboardPage;
