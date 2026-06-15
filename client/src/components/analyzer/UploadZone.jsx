import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useAIStore } from '../../store/useAIStore';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { toast } from '../ui/Toast';
import { Upload, FileText, Sparkles, Clipboard } from 'lucide-react';

const UploadZone = ({ socketId }) => {
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [textResume, setTextResume] = useState('');
  const [useTextMode, setUseTextMode] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const analyzeResume = useAIStore((state) => state.analyzeResume);
  const loading = useAIStore((state) => state.loading);
  const progress = useAIStore((state) => state.progress);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxFiles: 1,
    disabled: loading,
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        setSelectedFile(acceptedFiles[0]);
      }
    }
  });

  const handleStartAnalysis = async () => {
    if (!targetRole.trim()) {
      toast.error('Please enter a Target Job Role (e.g. Frontend Engineer).');
      return;
    }

    let result;
    if (useTextMode) {
      if (!textResume.trim() || textResume.trim().length < 50) {
        toast.error('Please paste a longer resume text for reliable ATS parsing.');
        return;
      }
      result = await analyzeResume(textResume, targetRole, jobDescription, socketId);
    } else {
      if (!selectedFile) {
        toast.error('Please upload a PDF resume.');
        return;
      }
      result = await analyzeResume(selectedFile, targetRole, jobDescription, socketId);
    }

    if (result) {
      toast.success('ATS Resume Analysis Completed!');
    } else {
      toast.error('Failed to complete ATS Analysis.');
    }
  };

  return (
    <div className="glass-panel border-hot-iron rounded-lg p-6 flex flex-col gap-6">
      <div>
        <h3 className="font-bold font-display text-xl uppercase tracking-wider text-ash-white mb-2">
          ATS Analyzer Config
        </h3>
        <p className="text-xs text-smoked-steel">
          Configure job role parameters and upload your resume for real-time scoring.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Target Job Role *"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          placeholder="e.g. Senior Frontend Engineer at Google"
          disabled={loading}
        />
        <div className="flex flex-col">
          <span className="block text-xs font-semibold text-smoked-steel uppercase tracking-wider mb-2">
            Input Mode
          </span>
          <div className="flex gap-2 h-10">
            <button
              onClick={() => { setUseTextMode(false); setSelectedFile(null); }}
              className={`flex-1 border text-xs font-bold uppercase tracking-wider rounded transition-all duration-300 cursor-pointer ${
                !useTextMode 
                  ? 'bg-molten-copper/10 border-molten-copper text-ember-glow' 
                  : 'bg-soot border-hot-iron text-smoked-steel hover:text-ash-white'
              }`}
              disabled={loading}
            >
              PDF Upload
            </button>
            <button
              onClick={() => setUseTextMode(true)}
              className={`flex-1 border text-xs font-bold uppercase tracking-wider rounded transition-all duration-300 cursor-pointer ${
                useTextMode 
                  ? 'bg-molten-copper/10 border-molten-copper text-ember-glow' 
                  : 'bg-soot border-hot-iron text-smoked-steel hover:text-ash-white'
              }`}
              disabled={loading}
            >
              Paste Plain Text
            </button>
          </div>
        </div>
      </div>

      <Input
        isTextArea
        label="Target Job Description (Optional)"
        value={jobDescription}
        onChange={(e) => setJobDescription(e.target.value)}
        placeholder="Paste full Job Description here. AI will compare your resume directly against it to spot keyword match gaps."
        rows={4}
        disabled={loading}
      />

      <div className="border-t border-hot-iron my-2"></div>

      {/* UPLOADER / TEXT BOX AREA */}
      {!useTextMode ? (
        <div 
          {...getRootProps()} 
          className={`border-2 border-dashed rounded-lg p-10 text-center transition-all duration-300 cursor-pointer ${
            isDragActive 
              ? 'border-ember-glow bg-molten-copper/5' 
              : selectedFile 
              ? 'border-forge-green bg-forge-green/5' 
              : 'border-hot-iron hover:border-molten-copper bg-soot/40 hover:bg-hot-iron/20'
          }`}
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center gap-3">
            {selectedFile ? (
              <>
                <FileText className="h-12 w-12 text-forge-green animate-bounce" />
                <div>
                  <p className="text-sm font-bold text-ash-white font-code">{selectedFile.name}</p>
                  <p className="text-xs text-smoked-steel">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to analyze</p>
                </div>
              </>
            ) : (
              <>
                <Upload className="h-12 w-12 text-smoked-steel hover:text-molten-copper transition-colors" />
                <div>
                  <p className="text-sm font-bold text-ash-white">
                    {isDragActive ? 'Drop your resume here' : 'Drag & drop your resume PDF here'}
                  </p>
                  <p className="text-xs text-smoked-steel mt-1">or click to browse local files (PDF only, 10MB limit)</p>
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <Input
          isTextArea
          label="Paste Resume Raw Content"
          value={textResume}
          onChange={(e) => setTextResume(e.target.value)}
          placeholder="Paste or type your full resume contents here..."
          rows={10}
          disabled={loading}
        />
      )}

      {loading && progress.status && (
        <div className="bg-iron-plate border border-hot-iron rounded p-4 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs font-code uppercase">
            <span className="text-smoked-steel">{progress.status}</span>
            <span className="text-ember-glow font-bold">{progress.percent}%</span>
          </div>
          {/* Progress Bar Container */}
          <div className="w-full bg-soot h-2 rounded overflow-hidden border border-hot-iron">
            <div 
              className="bg-gradient-to-r from-molten-copper to-ember-glow h-full transition-all duration-300 shadow-[0_0_10px_#D4621A]"
              style={{ width: `${progress.percent}%` }}
            ></div>
          </div>
        </div>
      )}

      <Button
        variant="primary"
        size="lg"
        onClick={handleStartAnalysis}
        loading={loading}
        className="w-full py-4 text-sm font-bold tracking-wider uppercase gap-2 cursor-pointer"
      >
        <Sparkles size={16} />
        Ignite ATS Scoring
      </Button>
    </div>
  );
};

export default UploadZone;
