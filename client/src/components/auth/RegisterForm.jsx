import React, { useState } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { toast } from '../ui/Toast';

const RegisterForm = ({ onSuccess, onToggleMode }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const register = useAuthStore((state) => state.register);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationErrors({});

    let errors = {};
    if (!name) errors.name = 'Full name is required';
    if (!email) errors.email = 'Email is required';
    if (!password) errors.password = 'Password is required';
    if (password.length < 6) errors.password = 'Password must be at least 6 characters';
    if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match';

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    const success = await register(name, email, password);
    if (success) {
      toast.success('Account forged successfully!');
      if (onSuccess) onSuccess();
    } else {
      toast.error(error || 'Registration failed.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <Input
        label="Full Name"
        id="register_name"
        type="text"
        placeholder="John Doe"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={validationErrors.name}
        disabled={loading}
      />
      <Input
        label="Email Address"
        id="register_email"
        type="email"
        placeholder="john@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={validationErrors.email}
        disabled={loading}
      />
      <Input
        label="Password"
        id="register_password"
        type="password"
        placeholder="••••••••"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        error={validationErrors.password}
        disabled={loading}
      />
      <Input
        label="Confirm Password"
        id="register_confirm"
        type="password"
        placeholder="••••••••"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        error={validationErrors.confirmPassword}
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
        Forge Account
      </Button>

      <div className="mt-6 text-center text-xs text-smoked-steel">
        Already have an account?{' '}
        <button
          type="button"
          onClick={onToggleMode}
          className="text-ember-glow hover:underline font-semibold cursor-pointer"
        >
          Sign In instead
        </button>
      </div>
    </form>
  );
};

export default RegisterForm;
