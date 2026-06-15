import React from 'react';
import { Check } from 'lucide-react';

const StepNav = ({ currentStep, onStepSelect }) => {
  const steps = [
    { number: 1, label: 'Personal Info' },
    { number: 2, label: 'Summary' },
    { number: 3, label: 'Experience' },
    { number: 4, label: 'Education' },
    { number: 5, label: 'Skills' },
    { number: 6, label: 'Projects' },
    { number: 7, label: 'Awards' },
    { number: 8, label: 'Export' }
  ];

  return (
    <div className="flex flex-col gap-2">
      {steps.map((step) => {
        const isActive = currentStep === step.number;
        const isCompleted = currentStep > step.number;

        return (
          <button
            key={step.number}
            onClick={() => onStepSelect(step.number)}
            className={`w-full flex items-center p-3 rounded transition-all duration-300 text-left border cursor-pointer ${
              isActive
                ? 'bg-molten-copper/10 border-molten-copper text-ember-glow shadow-[0_0_15px_rgba(212,98,26,0.1)]'
                : isCompleted
                ? 'bg-soot/40 border-hot-iron text-forge-green'
                : 'bg-transparent border-transparent text-smoked-steel hover:bg-hot-iron/40 hover:text-ash-white'
            }`}
          >
            <div
              className={`h-6 w-6 rounded-full flex items-center justify-center mr-3 text-xs font-semibold font-code shrink-0 ${
                isActive
                  ? 'bg-molten-copper text-ash-white'
                  : isCompleted
                  ? 'bg-forge-green/10 border border-forge-green text-forge-green'
                  : 'bg-hot-iron text-smoked-steel border border-hot-iron'
              }`}
            >
              {isCompleted ? <Check size={12} /> : step.number}
            </div>
            <span className="text-xs font-bold uppercase tracking-wider hidden md:inline truncate">
              {step.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

export default StepNav;
