import React from 'react';

const Badge = ({ 
  children, 
  variant = 'default', 
  className = '', 
  ...props 
}) => {
  const baseStyle = "inline-flex items-center px-2.5 py-0.5 rounded text-xs font-medium tracking-wide font-code";

  const variants = {
    default: "bg-hot-iron text-smoked-steel border border-hot-iron",
    copper: "bg-molten-copper/10 text-ember-glow border border-molten-copper/30",
    success: "bg-forge-green/10 text-forge-green border border-forge-green/30",
    error: "bg-cinder-red/10 text-cinder-red border border-cinder-red/30",
    glow: "bg-molten-copper/20 text-ash-white border border-molten-copper/60 shadow-[0_0_10px_rgba(212,98,26,0.3)] animate-pulse"
  };

  return (
    <span className={`${baseStyle} ${variants[variant]} ${className}`} {...props}>
      {children}
    </span>
  );
};

export default Badge;
