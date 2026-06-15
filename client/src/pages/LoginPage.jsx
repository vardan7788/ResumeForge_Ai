import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import LoginForm from '../components/auth/LoginForm';

const LoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useAuthStore((state) => state.user);
  
  const redirect = searchParams.get('redirect') || 'dashboard';

  useEffect(() => {
    // If already logged in, send them along
    if (user) {
      navigate(`/${redirect}`);
    }
  }, [user, navigate, redirect]);

  const handleSuccess = () => {
    navigate(`/${redirect}`);
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative">
      {/* Glow effect */}
      <div className="absolute h-96 w-96 bg-molten-copper/5 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-md bg-iron-plate/60 backdrop-blur-md rounded-lg p-8 border border-hot-iron shadow-2xl">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-3 cursor-pointer" onClick={() => navigate('/')}>
            <span className="h-3.5 w-3.5 bg-molten-copper rounded-full shadow-[0_0_8px_#D4621A]"></span>
            <span className="font-display text-xl tracking-wider text-ash-white">
              ResumeForge <span className="text-molten-copper">AI</span>
            </span>
          </div>
          <h2 className="text-2xl font-bold font-display uppercase tracking-wider text-ash-white mt-1">
            Access The Forge
          </h2>
          <p className="text-xs text-smoked-steel mt-1.5">
            Log in to manage your saved resumes and analyze ATS compatibility.
          </p>
        </div>

        <LoginForm 
          onSuccess={handleSuccess} 
          onToggleMode={() => navigate(`/register?redirect=${redirect}`)} 
        />
      </div>
    </div>
  );
};

export default LoginPage;
