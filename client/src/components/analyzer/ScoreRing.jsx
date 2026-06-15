import React, { useEffect, useState } from 'react';

const ScoreRing = ({ score = 0 }) => {
  const [animatedScore, setAnimatedScore] = useState(0);
  
  // Circumference for radius 75 (2 * PI * 75)
  const radius = 75;
  const circumference = 2 * Math.PI * radius;
  
  // Calculate stroke offset
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    // Reset and trigger progressive animation
    setAnimatedScore(0);
    const timeout = setTimeout(() => {
      setAnimatedScore(score);
    }, 150);

    return () => clearTimeout(timeout);
  }, [score]);

  // Color text based on score
  const getScoreColorClass = (val) => {
    if (val >= 80) return 'text-forge-green';
    if (val >= 50) return 'text-ember-glow';
    return 'text-cinder-red';
  };

  return (
    <div className="flex flex-col items-center justify-center p-6 bg-iron-plate rounded-lg border border-hot-iron shadow-2xl relative overflow-hidden">
      {/* Soft orange ambient backdrop glow */}
      <div className="absolute h-32 w-32 bg-molten-copper/10 rounded-full blur-3xl top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

      <div className="relative w-48 h-48">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
          <defs>
            {/* Gradient colors */}
            <linearGradient id="moltenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#D4621A" />
              <stop offset="100%" stopColor="#F29B3D" />
            </linearGradient>
            
            {/* Shadow glow filters */}
            <filter id="moltenGlowFilter" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Underlay Track Ring */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            className="stroke-hot-iron"
            strokeWidth="10"
            fill="transparent"
          />

          {/* Animated Active Ring with Glow Filter */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            stroke="url(#moltenGradient)"
            strokeWidth="10"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            filter="url(#moltenGlowFilter)"
            className="transition-all duration-1000 ease-out"
          />
        </svg>

        {/* Center Score Labels */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`text-5xl font-bold font-display tracking-wider ${getScoreColorClass(animatedScore)}`}>
            {animatedScore}
          </span>
          <span className="text-[10px] text-smoked-steel font-code uppercase tracking-widest mt-1">
            ATS Score
          </span>
        </div>
      </div>

      <div className="mt-4 text-center">
        <h4 className="text-xs font-bold font-code uppercase tracking-wider text-ash-white">
          {score >= 80 ? 'ATS Optimized' : score >= 50 ? 'Needs Alignment' : 'Suboptimal ATS Fit'}
        </h4>
        <p className="text-[10px] text-smoked-steel mt-1 max-w-[200px]">
          Target role keywords match: {score}% alignment.
        </p>
      </div>
    </div>
  );
};

export default ScoreRing;
