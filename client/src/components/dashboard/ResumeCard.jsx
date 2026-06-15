import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useResumeStore } from '../../store/useResumeStore';
import { exportToPDF } from '../../utils/exportPDF';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { toast } from '../ui/Toast';
import { Edit2, Copy, Trash2, Download, Eye, FileText, Calendar } from 'lucide-react';

const ResumeCard = ({ resume, onPreview }) => {
  const navigate = useNavigate();
  const [downloading, setDownloading] = useState(false);
  
  const duplicateResume = useResumeStore((state) => state.duplicateResume);
  const deleteResume = useResumeStore((state) => state.deleteResume);
  const setActiveResume = useResumeStore((state) => state.setActiveResume);

  const handleEdit = () => {
    setActiveResume(resume);
    navigate(`/builder?id=${resume._id}`);
  };

  const handleDuplicate = async (e) => {
    e.stopPropagation();
    const result = await duplicateResume(resume._id);
    if (result) {
      toast.success('Resume duplicated!');
    } else {
      toast.error('Failed to duplicate resume.');
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to delete "${resume.title}"?`)) {
      const success = await deleteResume(resume._id);
      if (success) {
        toast.success('Resume deleted!');
      } else {
        toast.error('Failed to delete resume.');
      }
    }
  };

  const handleDownload = async (e) => {
    e.stopPropagation();
    setDownloading(true);
    toast.info('Generating PDF download...');
    
    // We will navigate to the preview page or render the hidden document to export it
    // For now, let's load it and navigate, or if we want direct export we can navigate to preview page with ?download=true
    navigate(`/preview?id=${resume._id}&download=true`);
    setDownloading(false);
  };

  const formattedDate = new Date(resume.updatedAt).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  const getScoreBadgeVariant = (score) => {
    if (!score && score !== 0) return 'default';
    if (score >= 80) return 'success';
    if (score >= 50) return 'copper';
    return 'error';
  };

  return (
    <div className="glass-panel glow-hover rounded-lg p-5 border border-hot-iron flex flex-col justify-between transition-all duration-300 h-[200px]">
      <div>
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center">
            <FileText className="text-molten-copper h-5 w-5 mr-2" />
            <h4 className="font-bold text-ash-white text-base truncate max-w-[170px]" title={resume.title}>
              {resume.title}
            </h4>
          </div>
          
          {resume.atsScore !== null ? (
            <Badge variant={getScoreBadgeVariant(resume.atsScore)}>
              ATS: {resume.atsScore}
            </Badge>
          ) : (
            <Badge variant="default">Unanalyzed</Badge>
          )}
        </div>

        <p className="text-xs text-smoked-steel font-medium tracking-wide truncate uppercase mb-4">
          {resume.targetRole || 'No Target Role Specified'}
        </p>
      </div>

      <div className="border-t border-hot-iron pt-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center text-xs text-smoked-steel">
            <Calendar size={12} className="mr-1" />
            <span>{formattedDate}</span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => onPreview(resume)}
              title="Quick View"
              className="p-1.5 hover:bg-hot-iron text-smoked-steel hover:text-ash-white rounded transition-colors cursor-pointer"
            >
              <Eye size={15} />
            </button>
            <button
              onClick={handleEdit}
              title="Edit Resume"
              className="p-1.5 hover:bg-hot-iron text-smoked-steel hover:text-molten-copper rounded transition-colors cursor-pointer"
            >
              <Edit2 size={15} />
            </button>
            <button
              onClick={handleDuplicate}
              title="Duplicate"
              className="p-1.5 hover:bg-hot-iron text-smoked-steel hover:text-ember-glow rounded transition-colors cursor-pointer"
            >
              <Copy size={15} />
            </button>
            <button
              onClick={handleDownload}
              title="Download PDF"
              disabled={downloading}
              className="p-1.5 hover:bg-hot-iron text-smoked-steel hover:text-forge-green rounded transition-colors cursor-pointer"
            >
              <Download size={15} />
            </button>
            <button
              onClick={handleDelete}
              title="Delete"
              className="p-1.5 hover:bg-hot-iron text-smoked-steel hover:text-cinder-red rounded transition-colors cursor-pointer"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeCard;
