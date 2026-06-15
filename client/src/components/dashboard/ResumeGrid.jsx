import React, { useState } from 'react';
import ResumeCard from './ResumeCard';
import Input from '../ui/Input';
import Button from '../ui/Button';

const ResumeGrid = ({ resumes, onPreview, onCreateNew }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('date'); // 'date', 'score', 'role'

  // Filter Resumes
  const filteredResumes = resumes.filter((r) => {
    const term = searchTerm.toLowerCase();
    return (
      r.title.toLowerCase().includes(term) ||
      (r.targetRole || '').toLowerCase().includes(term)
    );
  });

  // Sort Resumes
  const sortedResumes = [...filteredResumes].sort((a, b) => {
    if (sortBy === 'score') {
      const scoreA = a.atsScore || 0;
      const scoreB = b.atsScore || 0;
      return scoreB - scoreA;
    }
    if (sortBy === 'role') {
      const roleA = (a.targetRole || '').toLowerCase();
      const roleB = (b.targetRole || '').toLowerCase();
      return roleA.localeCompare(roleB);
    }
    // Default: date modified descending
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });

  return (
    <div>
      {/* Filtering Actions Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div className="flex-1 max-w-md">
          <input
            type="text"
            placeholder="Search resumes by title or role..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-soot text-ash-white border border-hot-iron rounded px-4 py-2.5 text-sm transition-all duration-300 focus:outline-none focus:border-molten-copper focus:ring-1 focus:ring-molten-copper placeholder-smoked-steel"
          />
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center">
            <span className="text-xs text-smoked-steel font-bold uppercase tracking-wider mr-3 shrink-0">
              Sort By:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-soot text-ash-white border border-hot-iron rounded px-3 py-2 text-sm focus:outline-none focus:border-molten-copper cursor-pointer"
            >
              <option value="date">Last Modified</option>
              <option value="score">ATS Score</option>
              <option value="role">Target Role</option>
            </select>
          </div>

          <Button variant="primary" size="md" onClick={onCreateNew}>
            Forge Resume
          </Button>
        </div>
      </div>

      {/* Grid List */}
      {sortedResumes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {sortedResumes.map((resume) => (
            <ResumeCard key={resume._id} resume={resume} onPreview={onPreview} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 glass-panel rounded-lg border border-hot-iron">
          <p className="text-smoked-steel mb-4">No resumes found.</p>
          <Button variant="outline" size="sm" onClick={onCreateNew}>
            Create your first resume
          </Button>
        </div>
      )}
    </div>
  );
};

export default ResumeGrid;
