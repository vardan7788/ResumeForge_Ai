import React, { useState } from 'react';
import Button from '../ui/Button';
import { toast } from '../ui/Toast';
import { ThumbsUp, Wrench, Copy, Check } from 'lucide-react';

const FeedbackCards = ({ 
  strengths = [], 
  improvements = [], 
  rewrittenSummary = '' 
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopySummary = () => {
    if (rewrittenSummary) {
      navigator.clipboard.writeText(rewrittenSummary);
      setCopied(true);
      toast.success('AI summary copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths Card */}
        <div className="glass-panel border-hot-iron rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4 border-b border-hot-iron pb-3">
            <ThumbsUp className="text-forge-green h-5 w-5 shrink-0" />
            <h4 className="font-bold text-sm text-ash-white uppercase tracking-wider font-display">
              Resume Strengths
            </h4>
          </div>
          {strengths.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {strengths.map((str, idx) => (
                <li key={idx} className="flex gap-2 text-xs text-ash-white leading-relaxed items-start">
                  <span className="text-forge-green font-bold shrink-0">•</span>
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-smoked-steel italic">Analyzing strengths...</p>
          )}
        </div>

        {/* Improvements Card */}
        <div className="glass-panel border-hot-iron rounded-lg p-5">
          <div className="flex items-center gap-2 mb-4 border-b border-hot-iron pb-3">
            <Wrench className="text-ember-glow h-5 w-5 shrink-0" />
            <h4 className="font-bold text-sm text-ash-white uppercase tracking-wider font-display">
              Actionable Fixes
            </h4>
          </div>
          {improvements.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {improvements.map((imp, idx) => (
                <li key={idx} className="flex gap-2 text-xs text-ash-white leading-relaxed items-start">
                  <span className="text-ember-glow font-bold shrink-0">•</span>
                  <span>{imp}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-smoked-steel italic">Analyzing areas of improvement...</p>
          )}
        </div>
      </div>

      {/* Rewritten Summary Suggestion */}
      {rewrittenSummary && (
        <div className="glass-panel border-hot-iron rounded-lg p-5">
          <div className="flex justify-between items-center mb-4 border-b border-hot-iron pb-3">
            <h4 className="font-bold text-sm text-ash-white uppercase tracking-wider font-display flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-molten-copper animate-ping"></span>
              AI Targeted Summary Suggestion
            </h4>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopySummary}
              className="border-hot-iron text-smoked-steel hover:text-molten-copper hover:border-molten-copper py-1 px-2.5 gap-1.5 cursor-pointer"
            >
              {copied ? <Check size={13} className="text-forge-green" /> : <Copy size={13} />}
              {copied ? 'Copied' : 'Copy Text'}
            </Button>
          </div>
          <p className="text-xs text-smoked-steel font-code leading-relaxed bg-forge-black/50 p-4 border border-hot-iron rounded">
            "{rewrittenSummary}"
          </p>
        </div>
      )}
    </div>
  );
};

export default FeedbackCards;
