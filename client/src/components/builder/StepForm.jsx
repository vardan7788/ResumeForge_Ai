import React, { useState } from 'react';
import { useResumeStore } from '../../store/useResumeStore';
import { exportToPDF } from '../../utils/exportPDF';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { 
  SummaryEditor, 
  ExperienceEditor, 
  EducationEditor, 
  SkillsEditor, 
  ProjectsEditor 
} from './SectionEditor';
import { ArrowLeft, ArrowRight, Download, Sparkles, Plus, Trash } from 'lucide-react';

const StepForm = () => {
  const currentStep = useResumeStore((state) => state.currentStep);
  const setCurrentStep = useResumeStore((state) => state.setCurrentStep);
  const activeResume = useResumeStore((state) => state.activeResume);
  const updateActiveResumeFields = useResumeStore((state) => state.updateActiveResumeFields);
  const saving = useResumeStore((state) => state.saving);

  const [newCert, setNewCert] = useState('');

  if (!activeResume) {
    return (
      <div className="text-center py-12 text-smoked-steel font-code">
        No active resume loaded.
      </div>
    );
  }

  const handlePersonalChange = (field, val) => {
    updateActiveResumeFields({
      personalInfo: {
        ...activeResume.personalInfo,
        [field]: val
      }
    });
  };

  const addCert = () => {
    if (newCert.trim() && !activeResume.certifications.includes(newCert.trim())) {
      updateActiveResumeFields({
        certifications: [...activeResume.certifications, newCert.trim()]
      });
      setNewCert('');
    }
  };

  const removeCert = (cert) => {
    updateActiveResumeFields({
      certifications: activeResume.certifications.filter(c => c !== cert)
    });
  };

  const nextStep = () => setCurrentStep(Math.min(currentStep + 1, 8));
  const prevStep = () => setCurrentStep(Math.max(currentStep - 1, 1));

  const handleExport = () => {
    const filename = `${activeResume.title.replace(/\s+/g, '_') || 'resume'}.pdf`;
    exportToPDF('resume-document-canvas', filename);
  };

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="overflow-y-auto pr-2 flex-1 min-h-[450px]">
        {/* STEP 1: Personal Info */}
        {currentStep === 1 && (
          <div className="glass-panel rounded-lg p-6 border border-hot-iron">
            <h3 className="font-bold font-display text-lg uppercase tracking-wider text-ash-white mb-6">
              Personal Information & Target Role
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Resume Name (Internal Title)"
                value={activeResume.title}
                onChange={(e) => updateActiveResumeFields({ title: e.target.value })}
                placeholder="e.g. Software Engineer Resume 2026"
              />
              <Input
                label="Target Job Role"
                value={activeResume.targetRole}
                onChange={(e) => updateActiveResumeFields({ targetRole: e.target.value })}
                placeholder="e.g. Frontend Developer"
              />
            </div>
            
            <div className="border-t border-hot-iron my-6"></div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={activeResume.personalInfo?.name || ''}
                onChange={(e) => handlePersonalChange('name', e.target.value)}
                placeholder="John Doe"
              />
              <Input
                label="Email"
                type="email"
                value={activeResume.personalInfo?.email || ''}
                onChange={(e) => handlePersonalChange('email', e.target.value)}
                placeholder="john@example.com"
              />
              <Input
                label="Phone Number"
                value={activeResume.personalInfo?.phone || ''}
                onChange={(e) => handlePersonalChange('phone', e.target.value)}
                placeholder="+1 (555) 019-2834"
              />
              <Input
                label="LinkedIn Profile"
                value={activeResume.personalInfo?.linkedin || ''}
                onChange={(e) => handlePersonalChange('linkedin', e.target.value)}
                placeholder="https://linkedin.com/in/username"
              />
              <Input
                label="GitHub Link"
                value={activeResume.personalInfo?.github || ''}
                onChange={(e) => handlePersonalChange('github', e.target.value)}
                placeholder="https://github.com/username"
              />
              <Input
                label="Portfolio URL"
                value={activeResume.personalInfo?.portfolio || ''}
                onChange={(e) => handlePersonalChange('portfolio', e.target.value)}
                placeholder="https://myportfolio.dev"
              />
            </div>
          </div>
        )}

        {/* STEP 2: Summary */}
        {currentStep === 2 && (
          <SummaryEditor
            value={activeResume.summary}
            onChange={(val) => updateActiveResumeFields({ summary: val })}
            targetRole={activeResume.targetRole}
          />
        )}

        {/* STEP 3: Work Experience */}
        {currentStep === 3 && (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold font-display uppercase tracking-wider">Professional Experience</h2>
              <p className="text-xs text-smoked-steel font-code">Optimize each achievement bullet utilizing the AI enhancer in STAR format.</p>
            </div>
            <ExperienceEditor
              list={activeResume.experience || []}
              onChange={(newList) => updateActiveResumeFields({ experience: newList })}
              targetRole={activeResume.targetRole}
            />
          </div>
        )}

        {/* STEP 4: Education */}
        {currentStep === 4 && (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold font-display uppercase tracking-wider">Education Details</h2>
            </div>
            <EducationEditor
              list={activeResume.education || []}
              onChange={(newList) => updateActiveResumeFields({ education: newList })}
            />
          </div>
        )}

        {/* STEP 5: Skills */}
        {currentStep === 5 && (
          <SkillsEditor
            list={activeResume.skills || []}
            onChange={(newList) => updateActiveResumeFields({ skills: newList })}
            targetRole={activeResume.targetRole}
          />
        )}

        {/* STEP 6: Projects */}
        {currentStep === 6 && (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold font-display uppercase tracking-wider">Notable Projects</h2>
            </div>
            <ProjectsEditor
              list={activeResume.projects || []}
              onChange={(newList) => updateActiveResumeFields({ projects: newList })}
            />
          </div>
        )}

        {/* STEP 7: Certifications */}
        {currentStep === 7 && (
          <div className="glass-panel rounded-lg p-6 border border-hot-iron">
            <h3 className="font-bold font-display text-lg uppercase tracking-wider text-ash-white mb-6">
              Certifications and Awards
            </h3>

            <div className="flex gap-2 mb-4">
              <input
                type="text"
                placeholder="Type certification or award name (e.g. AWS Solutions Architect)"
                value={newCert}
                onChange={(e) => setNewCert(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCert()}
                className="flex-1 bg-soot text-ash-white border border-hot-iron rounded px-4 py-2.5 text-sm transition-all duration-300 focus:outline-none focus:border-molten-copper focus:ring-1 focus:ring-molten-copper placeholder-smoked-steel"
              />
              <Button variant="secondary" onClick={addCert}>
                Add
              </Button>
            </div>

            {activeResume.certifications?.length > 0 ? (
              <div className="flex flex-col gap-2">
                {activeResume.certifications.map((cert, index) => (
                  <div key={index} className="flex justify-between items-center bg-soot p-3 border border-hot-iron rounded">
                    <span className="text-sm font-medium text-ash-white font-code">{cert}</span>
                    <button
                      onClick={() => removeCert(cert)}
                      className="text-smoked-steel hover:text-cinder-red transition-colors cursor-pointer"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-xs text-smoked-steel">
                No certifications or awards listed yet.
              </div>
            )}
          </div>
        )}

        {/* STEP 8: Preview and Export */}
        {currentStep === 8 && (
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center bg-iron-plate p-4 border border-hot-iron rounded-lg">
              <div>
                <h3 className="text-sm font-bold text-ash-white font-display tracking-wide uppercase">
                  Ready to Export
                </h3>
                <p className="text-xs text-smoked-steel">Download your polished resume in a high-fidelity PDF format.</p>
              </div>
              <Button variant="primary" size="md" onClick={handleExport} className="gap-2">
                <Download size={15} /> Export PDF
              </Button>
            </div>

            {/* Resume Document Preview Render (Styled for clean PDF conversion) */}
            <div className="border border-hot-iron rounded-lg p-1 bg-white overflow-hidden shadow-2xl">
              <div 
                id="resume-document-canvas" 
                className="bg-white text-gray-800 p-10 font-sans leading-relaxed text-sm w-full mx-auto"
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
        )}
      </div>

      {/* Footer Navigation Bar */}
      <div className="border-t border-hot-iron pt-6 mt-6 flex justify-between items-center bg-forge-black z-10">
        <Button
          variant="secondary"
          onClick={prevStep}
          disabled={currentStep === 1}
          className="gap-1.5 cursor-pointer"
        >
          <ArrowLeft size={16} /> Back
        </Button>

        {saving && (
          <span className="text-xs text-molten-copper animate-pulse font-code">
            Auto-saving...
          </span>
        )}

        {currentStep < 8 ? (
          <Button
            variant="primary"
            onClick={nextStep}
            className="gap-1.5 cursor-pointer"
          >
            Next <ArrowRight size={16} />
          </Button>
        ) : (
          <Button
            variant="success"
            onClick={handleExport}
            className="gap-1.5 cursor-pointer"
          >
            <Download size={16} /> Save & Export
          </Button>
        )}
      </div>
    </div>
  );
};

export default StepForm;
