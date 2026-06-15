import React from 'react';
import Badge from '../ui/Badge';
import { CheckCircle2, XCircle } from 'lucide-react';

const KeywordMap = ({ keywords = { matched: [], missing: [] } }) => {
  const matched = keywords?.matched || [];
  const missing = keywords?.missing || [];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Matched Keywords */}
      <div className="glass-panel border-hot-iron rounded-lg p-5 flex flex-col">
        <div className="flex items-center gap-2 mb-4 border-b border-hot-iron pb-3">
          <CheckCircle2 className="text-forge-green h-5 w-5 shrink-0" />
          <h4 className="font-bold text-sm text-ash-white uppercase tracking-wider font-display">
            Matched Keywords ({matched.length})
          </h4>
        </div>
        {matched.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {matched.map((kw, idx) => (
              <Badge key={idx} variant="success">
                {kw}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-smoked-steel italic">No keywords matched in the analysis.</p>
        )}
      </div>

      {/* Missing Keywords */}
      <div className="glass-panel border-hot-iron rounded-lg p-5 flex flex-col">
        <div className="flex items-center gap-2 mb-4 border-b border-hot-iron pb-3">
          <XCircle className="text-cinder-red h-5 w-5 shrink-0" />
          <h4 className="font-bold text-sm text-ash-white uppercase tracking-wider font-display">
            Missing Keywords ({missing.length})
          </h4>
        </div>
        {missing.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {missing.map((kw, idx) => (
              <Badge key={idx} variant="error">
                {kw}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="text-xs text-smoked-steel italic">Great! No major keyword gaps identified.</p>
        )}
      </div>
    </div>
  );
};

export default KeywordMap;
