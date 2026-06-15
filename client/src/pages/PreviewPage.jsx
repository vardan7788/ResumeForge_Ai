import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { useResumeStore } from '../store/useResumeStore';
import { exportToPDF } from '../utils/exportPDF';
import Button from '../components/ui/Button';
import Loader from '../components/ui/Loader';
import { toast } from '../components/ui/Toast';
import { ArrowLeft, Download, FileText } from 'lucide-react';

const PreviewPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const resumeId = searchParams.get('id');
  const shouldDownload = searchParams.get('download') === 'true';

  const user = useAuthStore((state) => state.user);
  
  const activeResume = useResumeStore((state) => state.activeResume);
  const loading = useResumeStore((state) => state.loading);
  const fetchResumeById = useResumeStore((state) => state.fetchResumeById);

  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const loadAndProcess = async () => {
      if (resumeId) {
        const resume = await fetchResumeById(resumeId);
        if (resume && shouldDownload) {
          // Trigger download once rendering completes
          setDownloading(true);
          setTimeout(async () => {
            const filename = `${resume.title.replace(/\s+/g, '_') || 'resume'}.pdf`;
            const success = await exportToPDF('resume-render-target', filename);
            setDownloading(false);
            if (success) {
              toast.success('PDF downloaded successfully!');
            } else {
              toast.error('Failed to export PDF.');
            }
            // Go back to dashboard after downloading
            navigate('/dashboard');
          }, 1000);
        }
      } else {
        navigate('/dashboard');
      }
    };

    loadAndProcess();
  }, [user, resumeId, shouldDownload, navigate]);

  const handleManualExport = async () => {
    if (!activeResume) return;
    setDownloading(true);
    const filename = `${activeResume.title.replace(/\s+/g, '_') || 'resume'}.pdf`;
    const success = await exportToPDF('resume-render-target', filename);
    setDownloading(false);
    if (success) {
      toast.success('PDF downloaded successfully!');
    } else {
      toast.error('Failed to export PDF.');
    }
  };

  if (!user) return null;
  
  if (loading || (shouldDownload && downloading)) {
    return (
      <div className="min-h-screen bg-forge-black flex flex-col items-center justify-center">
        <Loader size="lg" text={shouldDownload ? 'Forging PDF document...' : 'Loading document preview...'} />
      </div>
    );
  }

  if (!activeResume) {
    return (
      <div className="min-h-screen bg-forge-black flex items-center justify-center text-smoked-steel font-code">
        Document not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-forge-black flex flex-col justify-between py-6">
      <div className="max-w-4xl mx-auto w-full px-6 flex flex-col gap-6">
        
        {/* Actions panel */}
        <div className="flex justify-between items-center bg-iron-plate border border-hot-iron rounded-lg p-4 sticky top-6 z-20 shadow-xl">
          <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard')} className="gap-1.5 cursor-pointer">
            <ArrowLeft size={14} /> Back to Dashboard
          </Button>

          <div className="flex items-center gap-2">
            <FileText className="text-molten-copper h-5 w-5" />
            <span className="text-xs font-bold text-ash-white uppercase font-display truncate max-w-[200px]">
              {activeResume.title}
            </span>
          </div>

          <Button variant="primary" size="sm" onClick={handleManualExport} disabled={downloading} className="gap-1.5 cursor-pointer">
            <Download size={14} /> Download PDF
          </Button>
        </div>

        {/* Resume Template Render Sheet */}
        <div className="border border-hot-iron rounded-lg p-1 bg-white shadow-2xl">
          <div 
            id="resume-render-target" 
            className="bg-white text-gray-800 p-12 font-sans leading-relaxed text-sm w-full mx-auto"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            {/* Header */}
            <div className="text-center border-b-2 border-gray-300 pb-4 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight leading-none mb-2">
                {activeResume.personalInfo?.name || 'Your Name'}
              </h1>
              <p className="text-md font-semibold text-gray-600 uppercase tracking-widest leading-none mb-3">
                {activeResume.targetRole || 'Professional Role'}
              </p>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-gray-500">
                {activeResume.personalInfo?.email && <span>{activeResume.personalInfo.email}</span>}
                {activeResume.personalInfo?.phone && <span>• {activeResume.personalInfo.phone}</span>}
                {activeResume.personalInfo?.linkedin && <span>• {activeResume.personalInfo.linkedin.replace(/^https?:\/\//i, '')}</span>}
                {activeResume.personalInfo?.github && <span>• {activeResume.personalInfo.github.replace(/^https?:\/\//i, '')}</span>}
                {activeResume.personalInfo?.portfolio && <span>• {activeResume.personalInfo.portfolio.replace(/^https?:\/\//i, '')}</span>}
              </div>
            </div>

            {/* Summary */}
            {activeResume.summary && (
              <div className="mb-6">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
                  Professional Summary
                </h2>
                <p className="text-xs text-gray-700 leading-relaxed">
                  {activeResume.summary}
                </p>
              </div>
            )}

            {/* Experience */}
            {activeResume.experience?.length > 0 && (
              <div className="mb-6">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1 mb-3">
                  Professional Experience
                </h2>
                <div className="flex flex-col gap-4">
                  {activeResume.experience.map((exp, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className="text-xs font-bold text-gray-900">
                          {exp.role} <span className="font-normal text-gray-500">at {exp.company}</span>
                        </h3>
                        <span className="text-[10px] font-semibold text-gray-500">{exp.duration}</span>
                      </div>
                      <ul className="list-disc pl-4 flex flex-col gap-0.5 text-xs text-gray-700">
                        {exp.bullets?.map((b, bIdx) => (
                          b && <li key={bIdx}>{b}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Projects */}
            {activeResume.projects?.length > 0 && (
              <div className="mb-6">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1 mb-3">
                  Projects
                </h2>
                <div className="flex flex-col gap-4">
                  {activeResume.projects.map((proj, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between items-baseline mb-1">
                        <h3 className="text-xs font-bold text-gray-900">
                          {proj.name} 
                          {proj.techStack?.length > 0 && (
                            <span className="font-normal text-gray-500 text-[10px] ml-2">
                              ({proj.techStack.join(', ')})
                            </span>
                          )}
                        </h3>
                        {proj.links?.[0] && (
                          <span className="text-[10px] text-blue-600 truncate max-w-[200px]">
                            {proj.links[0]}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-700 leading-relaxed">
                        {proj.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Skills */}
            {activeResume.skills?.length > 0 && (
              <div className="mb-6">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
                  Technical Skills
                </h2>
                <p className="text-xs text-gray-700 leading-relaxed">
                  {activeResume.skills.join(', ')}
                </p>
              </div>
            )}

            {/* Education */}
            {activeResume.education?.length > 0 && (
              <div className="mb-6">
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1 mb-3">
                  Education
                </h2>
                <div className="flex flex-col gap-2">
                  {activeResume.education.map((edu, idx) => (
                    <div key={idx} className="flex justify-between items-baseline">
                      <h3 className="text-xs font-bold text-gray-900">
                        {edu.degree} <span className="font-normal text-gray-500">from {edu.institution}</span>
                      </h3>
                      <span className="text-[10px] font-semibold text-gray-500">{edu.year}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications */}
            {activeResume.certifications?.length > 0 && (
              <div>
                <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider border-b border-gray-200 pb-1 mb-2">
                  Certifications & Awards
                </h2>
                <p className="text-xs text-gray-700 leading-relaxed">
                  {activeResume.certifications.join(' • ')}
                </p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default PreviewPage;
