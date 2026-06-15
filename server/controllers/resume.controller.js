import Resume from '../models/Resume.js';
import mongoose from 'mongoose';

// In-memory resumes store if MongoDB is offline
let mockResumes = [];

const isDbConnected = () => mongoose.connection.readyState === 1;

export const getAllResumes = async (req, res) => {
  try {
    const userId = req.user.id;

    if (isDbConnected()) {
      const resumes = await Resume.find({ userId }).sort({ updatedAt: -1 });
      return res.json(resumes);
    } else {
      // In-memory Fallback
      const userResumes = mockResumes
        .filter(r => r.userId === userId.toString())
        .sort((a, b) => b.updatedAt - a.updatedAt);
      return res.json(userResumes);
    }
  } catch (error) {
    console.error('[ResumeController] getAllResumes error:', error);
    res.status(500).json({ error: 'Server error retrieving resumes' });
  }
};

export const getResumeById = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (isDbConnected()) {
      const resume = await Resume.findOne({ _id: id, userId });
      if (!resume) {
        return res.status(404).json({ error: 'Resume not found' });
      }
      return res.json(resume);
    } else {
      // In-memory Fallback
      const resume = mockResumes.find(r => r._id === id && r.userId === userId.toString());
      if (!resume) {
        return res.status(404).json({ error: 'Resume not found (Mock DB)' });
      }
      return res.json(resume);
    }
  } catch (error) {
    console.error('[ResumeController] getResumeById error:', error);
    res.status(500).json({ error: 'Server error retrieving resume' });
  }
};

export const createResume = async (req, res) => {
  try {
    const userId = req.user.id;
    const { title, targetRole } = req.body;

    const newResumeData = {
      title: title || 'Untitled Resume',
      targetRole: targetRole || '',
      personalInfo: { name: '', email: '', phone: '', linkedin: '', github: '', portfolio: '' },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
      atsScore: null,
      lastAnalyzed: null
    };

    if (isDbConnected()) {
      const resume = await Resume.create({
        userId,
        ...newResumeData
      });
      return res.status(201).json(resume);
    } else {
      // In-memory Fallback
      const mockResume = {
        _id: new mongoose.Types.ObjectId().toString(),
        userId: userId.toString(),
        ...newResumeData,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      mockResumes.push(mockResume);
      console.log(`[MockDB] Resume created: ${mockResume.title} for user: ${userId}`);
      return res.status(201).json(mockResume);
    }
  } catch (error) {
    console.error('[ResumeController] createResume error:', error);
    res.status(500).json({ error: 'Server error creating resume' });
  }
};

export const updateResume = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const updateData = req.body;

    // Remove immutable fields
    delete updateData.userId;
    delete updateData._id;
    delete updateData.createdAt;

    if (isDbConnected()) {
      const resume = await Resume.findOneAndUpdate(
        { _id: id, userId },
        { $set: updateData },
        { new: true, runValidators: true }
      );

      if (!resume) {
        return res.status(404).json({ error: 'Resume not found or unauthorized' });
      }
      return res.json(resume);
    } else {
      // In-memory Fallback
      const index = mockResumes.findIndex(r => r._id === id && r.userId === userId.toString());
      if (index === -1) {
        return res.status(404).json({ error: 'Resume not found (Mock DB)' });
      }

      // Perform deep/shallow merge
      const updatedResume = {
        ...mockResumes[index],
        ...updateData,
        personalInfo: {
          ...mockResumes[index].personalInfo,
          ...(updateData.personalInfo || {})
        },
        updatedAt: new Date()
      };

      mockResumes[index] = updatedResume;
      return res.json(updatedResume);
    }
  } catch (error) {
    console.error('[ResumeController] updateResume error:', error);
    res.status(500).json({ error: 'Server error updating resume' });
  }
};

export const deleteResume = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (isDbConnected()) {
      const result = await Resume.deleteOne({ _id: id, userId });
      if (result.deletedCount === 0) {
        return res.status(404).json({ error: 'Resume not found or unauthorized' });
      }
      return res.json({ message: 'Resume deleted successfully' });
    } else {
      // In-memory Fallback
      const index = mockResumes.findIndex(r => r._id === id && r.userId === userId.toString());
      if (index === -1) {
        return res.status(404).json({ error: 'Resume not found (Mock DB)' });
      }
      mockResumes.splice(index, 1);
      return res.json({ message: 'Resume deleted successfully (Mock DB)' });
    }
  } catch (error) {
    console.error('[ResumeController] deleteResume error:', error);
    res.status(500).json({ error: 'Server error deleting resume' });
  }
};

export const duplicateResume = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    if (isDbConnected()) {
      const resume = await Resume.findOne({ _id: id, userId });
      if (!resume) {
        return res.status(404).json({ error: 'Resume not found' });
      }

      const duplicatedResume = new Resume({
        userId,
        title: `${resume.title} (Copy)`,
        targetRole: resume.targetRole,
        personalInfo: resume.personalInfo,
        summary: resume.summary,
        experience: resume.experience,
        education: resume.education,
        skills: resume.skills,
        projects: resume.projects,
        certifications: resume.certifications,
        atsScore: resume.atsScore,
        lastAnalyzed: resume.lastAnalyzed
      });

      await duplicatedResume.save();
      return res.status(201).json(duplicatedResume);
    } else {
      // In-memory Fallback
      const resume = mockResumes.find(r => r._id === id && r.userId === userId.toString());
      if (!resume) {
        return res.status(404).json({ error: 'Resume not found (Mock DB)' });
      }

      const mockDuplicated = {
        _id: new mongoose.Types.ObjectId().toString(),
        userId: userId.toString(),
        title: `${resume.title} (Copy)`,
        targetRole: resume.targetRole,
        personalInfo: { ...resume.personalInfo },
        summary: resume.summary,
        experience: resume.experience.map(e => ({ ...e, bullets: [...e.bullets] })),
        education: resume.education.map(ed => ({ ...ed })),
        skills: [...resume.skills],
        projects: resume.projects.map(p => ({ ...p, techStack: [...p.techStack], links: [...p.links] })),
        certifications: [...resume.certifications],
        atsScore: resume.atsScore,
        lastAnalyzed: resume.lastAnalyzed,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockResumes.push(mockDuplicated);
      return res.status(201).json(mockDuplicated);
    }
  } catch (error) {
    console.error('[ResumeController] duplicateResume error:', error);
    res.status(500).json({ error: 'Server error duplicating resume' });
  }
};
