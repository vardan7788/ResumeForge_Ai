import React from 'react';

const Loader = ({ size = 'md', text, className = '' }) => {
  const sizes = {
    sm: 'h-5 w-5 border-2',
    md: 'h-10 w-10 border-3',
    lg: 'h-16 w-16 border-4'
  };

  return (
    <div className={`flex flex-col items-center justify-center p-6 ${className}`}>
      <div className="relative">
        {/* Glow Background Ring */}
        <div className={`absolute inset-0 rounded-full blur-md bg-molten-copper/20 animate-pulse`}></div>
        {/* Loading Circle Spinner */}
        <div className={`animate-spin rounded-full border-t-molten-copper border-r-transparent border-b-ember-glow border-l-transparent ${sizes[size]}`}></div>
      </div>
      {text && (
        <p className="mt-4 text-sm font-medium text-smoked-steel animate-pulse tracking-wide font-code uppercase">
          {text}
        </p>
      )}
    </div>
  );
};

export default Loader;
