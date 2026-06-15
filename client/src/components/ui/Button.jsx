import React from 'react';

const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  loading = false, 
  disabled = false, 
  ...props 
}) => {
  const baseStyle = "inline-flex items-center justify-center font-medium transition-all duration-300 rounded focus:outline-none focus:ring-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer";
  
  const variants = {
    primary: "bg-molten-copper hover:bg-ember-glow text-ash-white focus:ring-ember-glow shadow-lg shadow-molten-copper/20 hover:shadow-ember-glow/30 font-semibold",
    secondary: "bg-soot hover:bg-hot-iron text-ash-white border border-hot-iron focus:ring-molten-copper",
    outline: "bg-transparent hover:bg-hot-iron/40 text-molten-copper border border-molten-copper hover:border-ember-glow hover:text-ember-glow focus:ring-molten-copper",
    danger: "bg-cinder-red hover:bg-red-700 text-ash-white focus:ring-red-500 shadow-md",
    success: "bg-forge-green hover:bg-green-700 text-ash-white focus:ring-green-500",
    ghost: "bg-transparent hover:bg-hot-iron text-smoked-steel hover:text-ash-white"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-xs font-medium",
    md: "px-5 py-2 text-sm",
    lg: "px-7 py-3 text-base font-semibold"
  };

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      )}
      {children}
    </button>
  );
};

export default Button;
