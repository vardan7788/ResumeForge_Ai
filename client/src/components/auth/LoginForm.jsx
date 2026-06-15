import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { toast } from '../ui/Toast';

const LoginForm = ({ onSuccess, onToggleMode }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});
    
    let errors = {};
    if (!email) errors.email = 'Email is required';
    if (!password) errors.password = 'Password is required';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    const success = await login(email, password);
    if (success) {
      toast.success('Logged in successfully!');
      if (onSuccess) onSuccess();
    } else {
      toast.error(error || 'Invalid credentials.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <Input
        label="Email Address"
        id="login_email"
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={validationErrors.email}
        disabled={loading}
      />
      <Input
        label="Password"
        id="login_password"
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={validationErrors.password}
        disabled={loading}
      />
      
      {error && !Object.keys(validationErrors).length && (
        <div className="p-3 mb-4 rounded bg-cinder-red/10 border border-cinder-red/20 text-xs text-cinder-red text-center font-medium">
          {error}
        </div>
      )}

      <Button
        type="submit"
        variant="primary"
        className="w-full mt-2 py-3"
        loading={loading}
      >
        Sign In to the Forge
      </Button>

      <div className="mt-6 text-center text-xs text-smoked-steel">
        Don't have an account?{' '}
        <button
          type="button"
          onClick={onToggleMode}
          className="text-ember-glow hover:underline font-semibold cursor-pointer"
        >
          Forge a new account
        </button>
      </div>
    </form>
  );
};

export default LoginForm;
