import React from 'react';

const Input = ({ 
  label, 
  id, 
  type = 'text', 
  error, 
  className = '', 
  isTextArea = false, 
  ...props 
}) => {
  const baseStyle = "w-full bg-soot text-ash-white border border-hot-iron rounded px-4 py-2.5 text-sm transition-all duration-300 focus:outline-none focus:border-molten-copper focus:ring-1 focus:ring-molten-copper placeholder-smoked-steel disabled:opacity-50";
  
  return (
    <div className={`mb-4 ${className}`}>
      {label && (
        <label htmlFor={id} className="block text-xs font-semibold text-smoked-steel uppercase tracking-wider mb-2">
          {label}
        </label>
      )}
      {isTextArea ? (
        <textarea
          id={id}
          className={`${baseStyle} min-h-[100px] resize-y`}
          {...props}
        />
      ) : (
        <input
          id={id}
          type={type}
          className={baseStyle}
          {...props}
        />
      )}
      {error && (
        <p className="mt-1.5 text-xs text-cinder-red font-medium">{error}</p>
      )}
    </div>
  );
};

export default Input;
