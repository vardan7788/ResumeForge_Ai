import React, { useState } from 'react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { useAIEnhance } from '../../hooks/useAIEnhance';
import { useAIStore } from '../../store/useAIStore';
import { toast } from '../ui/Toast';
import { Plus, Trash, Sparkles, PlusCircle } from 'lucide-react';

// 1. SUMMARY EDITOR
export const SummaryEditor = ({ value, onChange, targetRole }) => {
  const { enhanceSummary } = useAIEnhance();
  const enhancing = useAIStore((state) => state.enhancing);

  const handleAIEnhance = async () => {
    if (!targetRole) {
      toast.error('Please specify a Target Role at Step 1 first to target the summary AI enhancement.');
      return;
    }
    toast.info('Enhancing summary with AI...');
    const result = await enhanceSummary(targetRole);
    if (result) {
      toast.success('Summary enhanced!');
    } else {
      toast.error('Failed to enhance summary.');
    }
  };

  return (
    <div className="glass-panel rounded-lg p-6 border border-hot-iron">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold font-display text-lg uppercase tracking-wider text-ash-white">
          Professional Summary
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAIEnhance}
          loading={enhancing}
          className="border-molten-copper text-molten-copper hover:bg-molten-copper/10 gap-1.5 cursor-pointer"
        >
          <Sparkles size={14} />
          Enhance with AI
        </Button>
      </div>

      <Input
        isTextArea
        placeholder="Write a concise overview of your professional background, key expertise, and career aspirations..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={6}
      />
    </div>
  );
};

// 2. EXPERIENCE EDITOR
export const ExperienceEditor = ({ list, onChange, targetRole }) => {
  const { enhanceBullet } = useAIEnhance();
  const enhancing = useAIStore((state) => state.enhancing);

  const updateEntry = (index, field, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [field]: val };
    onChange(newList);
  };

  const addEntry = () => {
    onChange([...list, { company: '', role: '', duration: '', bullets: [''] }]);
  };

  const removeEntry = (index) => {
    const newList = list.filter((_, i) => i !== index);
    onChange(newList);
  };

  const updateBullet = (index, bulletIndex, val) => {
    const newList = [...list];
    const newBullets = [...newList[index].bullets];
    newBullets[bulletIndex] = val;
    newList[index] = { ...newList[index], bullets: newBullets };
    onChange(newList);
  };

  const addBullet = (index) => {
    const newList = [...list];
    newList[index] = { ...newList[index], bullets: [...newList[index].bullets, ''] };
    onChange(newList);
  };

  const removeBullet = (index, bulletIndex) => {
    const newList = [...list];
    const newBullets = newList[index].bullets.filter((_, i) => i !== bulletIndex);
    newList[index] = { ...newList[index], bullets: newBullets.length ? newBullets : [''] };
    onChange(newList);
  };

  const handleEnhanceBullet = async (index, bulletIndex) => {
    if (!targetRole) {
      toast.error('Please specify a Target Role at Step 1 first to focus the AI enhancement.');
      return;
    }
    const bulletText = list[index].bullets[bulletIndex];
    if (!bulletText || bulletText.trim().length < 5) {
      toast.error('Please write a basic bullet point first so the AI can enhance it.');
      return;
    }

    toast.info('Rewriting bullet into STAR format...');
    const result = await enhanceBullet(index, bulletIndex, targetRole);
    if (result) {
      toast.success('Bullet point enhanced into STAR format!');
    } else {
      toast.error('Failed to enhance bullet point.');
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {list.map((exp, index) => (
        <div key={index} className="glass-panel rounded-lg p-6 border border-hot-iron relative">
          <button
            onClick={() => removeEntry(index)}
            className="absolute top-6 right-6 text-smoked-steel hover:text-cinder-red transition-colors cursor-pointer"
            title="Remove Job Entry"
          >
            <Trash size={16} />
          </button>

          <h3 className="font-bold text-molten-copper text-sm uppercase tracking-wider mb-4 font-code">
            Work Experience #{index + 1}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Company Name"
              value={exp.company}
              onChange={(e) => updateEntry(index, 'company', e.target.value)}
              placeholder="e.g. Acme Corp"
            />
            <Input
              label="Job Role"
              value={exp.role}
              onChange={(e) => updateEntry(index, 'role', e.target.value)}
              placeholder="e.g. Senior Software Engineer"
            />
            <Input
              label="Duration"
              value={exp.duration}
              onChange={(e) => updateEntry(index, 'duration', e.target.value)}
              placeholder="e.g. Jan 2022 - Present"
            />
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold text-smoked-steel uppercase tracking-wider mb-2">
              Key Responsibilities / Achievements
            </label>
            <div className="flex flex-col gap-3">
              {exp.bullets.map((bullet, bIndex) => (
                <div key={bIndex} className="flex gap-2 items-start">
                  <div className="flex-1">
                    <Input
                      value={bullet}
                      onChange={(e) => updateBullet(index, bIndex, e.target.value)}
                      placeholder="Describe achievement (e.g. Developed API that reduced lookup times by 40%)"
                      className="mb-0"
                    />
                  </div>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEnhanceBullet(index, bIndex)}
                    title="Enhance bullet with AI (STAR format)"
                    className="py-2.5 px-3 border-hot-iron text-smoked-steel hover:border-molten-copper hover:text-molten-copper cursor-pointer"
                  >
                    <Sparkles size={14} />
                  </Button>
                  
                  <button
                    onClick={() => removeBullet(index, bIndex)}
                    className="p-2.5 text-smoked-steel hover:text-cinder-red transition-colors border border-transparent hover:border-hot-iron rounded cursor-pointer"
                    title="Remove Bullet"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>
            
            <button
              onClick={() => addBullet(index)}
              className="mt-3 inline-flex items-center text-xs font-bold text-ember-glow hover:underline uppercase tracking-wide gap-1 bg-transparent border-0 cursor-pointer"
            >
              <PlusCircle size={14} />
              Add Bullet Point
            </button>
          </div>
        </div>
      ))}

      <Button variant="outline" onClick={addEntry} className="w-full py-3 hover:bg-hot-iron/20 border-dashed">
        <Plus size={16} className="mr-1" /> Add Experience Entry
      </Button>
    </div>
  );
};

// 3. EDUCATION EDITOR
export const EducationEditor = ({ list, onChange }) => {
  const updateEntry = (index, field, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [field]: val };
    onChange(newList);
  };

  const addEntry = () => {
    onChange([...list, { institution: '', degree: '', year: '' }]);
  };

  const removeEntry = (index) => {
    onChange(list.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col gap-6">
      {list.map((edu, index) => (
        <div key={index} className="glass-panel rounded-lg p-6 border border-hot-iron relative">
          <button
            onClick={() => removeEntry(index)}
            className="absolute top-6 right-6 text-smoked-steel hover:text-cinder-red transition-colors cursor-pointer"
            title="Remove Education Entry"
          >
            <Trash size={16} />
          </button>

          <h3 className="font-bold text-molten-copper text-sm uppercase tracking-wider mb-4 font-code">
            Education #{index + 1}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="Institution"
              value={edu.institution}
              onChange={(e) => updateEntry(index, 'institution', e.target.value)}
              placeholder="e.g. Stanford University"
            />
            <Input
              label="Degree / Major"
              value={edu.degree}
              onChange={(e) => updateEntry(index, 'degree', e.target.value)}
              placeholder="e.g. B.S. in Computer Science"
            />
            <Input
              label="Graduation Year"
              value={edu.year}
              onChange={(e) => updateEntry(index, 'year', e.target.value)}
              placeholder="e.g. 2021"
            />
          </div>
        </div>
      ))}

      <Button variant="outline" onClick={addEntry} className="w-full py-3 hover:bg-hot-iron/20 border-dashed">
        <Plus size={16} className="mr-1" /> Add Education Entry
      </Button>
    </div>
  );
};

// 4. SKILLS EDITOR
export const SkillsEditor = ({ list, onChange, targetRole }) => {
  const { recommendSkills } = useAIEnhance();
  const [newSkill, setNewSkill] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);

  const addSkill = (skill) => {
    const formatted = skill.trim();
    if (formatted && !list.includes(formatted)) {
      onChange([...list, formatted]);
    }
    setNewSkill('');
  };

  const removeSkill = (skillToRemove) => {
    onChange(list.filter((s) => s !== skillToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill(newSkill);
    }
  };

  const handleAIPredict = async () => {
    if (!targetRole) {
      toast.error('Please specify a Target Role at Step 1 first to suggest skills.');
      return;
    }
    
    setLoadingSuggestions(true);
    toast.info('Analyzing role to suggest missing key skills...');
    const result = await recommendSkills(targetRole);
    if (result && result.length > 0) {
      setSuggestions(result);
      toast.success('Skill recommendations generated!');
    } else {
      toast.error('Failed to get skill suggestions.');
    }
    setLoadingSuggestions(false);
  };

  return (
    <div className="glass-panel rounded-lg p-6 border border-hot-iron">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold font-display text-lg uppercase tracking-wider text-ash-white">
          Skills Inventory
        </h3>
        <Button
          variant="outline"
          size="sm"
          onClick={handleAIPredict}
          loading={loadingSuggestions}
          className="border-molten-copper text-molten-copper hover:bg-molten-copper/10 gap-1.5 cursor-pointer"
        >
          <Sparkles size={14} />
          Suggest Skills
        </Button>
      </div>

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          placeholder="Type a skill and press Enter (e.g. React.js, Python, AWS)"
          value={newSkill}
          onChange={(e) => setNewSkill(e.target.value)}
          onKeyDown={handleKeyDown}
          className="flex-1 bg-soot text-ash-white border border-hot-iron rounded px-4 py-2.5 text-sm transition-all duration-300 focus:outline-none focus:border-molten-copper focus:ring-1 focus:ring-molten-copper placeholder-smoked-steel"
        />
        <Button variant="secondary" onClick={() => addSkill(newSkill)}>
          Add
        </Button>
      </div>

      {list.length > 0 ? (
        <div className="flex flex-wrap gap-2 py-3 border-b border-hot-iron mb-4">
          {list.map((skill, index) => (
            <Badge key={index} variant="copper" className="flex items-center gap-1.5 text-xs">
              {skill}
              <button
                onClick={() => removeSkill(skill)}
                className="text-smoked-steel hover:text-cinder-red font-bold text-xs cursor-pointer focus:outline-none"
              >
                ×
              </button>
            </Badge>
          ))}
        </div>
      ) : (
        <div className="text-center py-4 text-xs text-smoked-steel border-b border-hot-iron mb-4">
          No skills added yet.
        </div>
      )}

      {/* AI Recommendations Panel */}
      {suggestions.length > 0 && (
        <div>
          <h4 className="text-xs font-semibold text-smoked-steel uppercase tracking-wider mb-2 font-code">
            AI Recommended Skills for {targetRole}:
          </h4>
          <div className="flex flex-wrap gap-2">
            {suggestions
              .filter((s) => !list.includes(s))
              .map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => addSkill(s)}
                  className="bg-hot-iron hover:bg-molten-copper/20 text-smoked-steel hover:text-ember-glow border border-hot-iron hover:border-molten-copper/50 px-2.5 py-1 rounded text-xs transition-all duration-300 font-code flex items-center gap-1 cursor-pointer"
                >
                  + {s}
                </button>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

// 5. PROJECTS EDITOR
export const ProjectsEditor = ({ list, onChange }) => {
  const updateEntry = (index, field, val) => {
    const newList = [...list];
    newList[index] = { ...newList[index], [field]: val };
    onChange(newList);
  };

  const addEntry = () => {
    onChange([...list, { name: '', description: '', techStack: [], links: [''] }]);
  };

  const removeEntry = (index) => {
    onChange(list.filter((_, i) => i !== index));
  };

  const updateTechStack = (index, textVal) => {
    const arr = textVal.split(',').map(s => s.trim()).filter(Boolean);
    updateEntry(index, 'techStack', arr);
  };

  const updateLinks = (index, textVal) => {
    updateEntry(index, 'links', [textVal]);
  };

  return (
    <div className="flex flex-col gap-6">
      {list.map((proj, index) => (
        <div key={index} className="glass-panel rounded-lg p-6 border border-hot-iron relative">
          <button
            onClick={() => removeEntry(index)}
            className="absolute top-6 right-6 text-smoked-steel hover:text-cinder-red transition-colors cursor-pointer"
            title="Remove Project"
          >
            <Trash size={16} />
          </button>

          <h3 className="font-bold text-molten-copper text-sm uppercase tracking-wider mb-4 font-code">
            Project #{index + 1}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Project Title"
              value={proj.name}
              onChange={(e) => updateEntry(index, 'name', e.target.value)}
              placeholder="e.g. Chat Messenger App"
            />
            <Input
              label="Tech Stack (comma separated)"
              value={proj.techStack.join(', ')}
              onChange={(e) => updateTechStack(index, e.target.value)}
              placeholder="e.g. React, Node.js, WebSockets"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <Input
              label="Project Links (GitHub or Live URL)"
              value={proj.links?.[0] || ''}
              onChange={(e) => updateLinks(index, e.target.value)}
              placeholder="e.g. https://github.com/yourusername/project"
            />
            <Input
              isTextArea
              label="Project Description"
              value={proj.description}
              onChange={(e) => updateEntry(index, 'description', e.target.value)}
              placeholder="Summarize the project achievements, outcomes, features, and key challenges solved..."
              rows={3}
            />
          </div>
        </div>
      ))}

      <Button variant="outline" onClick={addEntry} className="w-full py-3 hover:bg-hot-iron/20 border-dashed">
        <Plus size={16} className="mr-1" /> Add Project Entry
      </Button>
    </div>
  );
};
