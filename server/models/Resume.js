import mongoose from 'mongoose';

const resumeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    default: 'Untitled Resume'
  },
  targetRole: {
    type: String,
    default: ''
  },
  personalInfo: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    linkedin: { type: String, default: '' },
    github: { type: String, default: '' },
    portfolio: { type: String, default: '' }
  },
  summary: {
    type: String,
    default: ''
  },
  experience: [{
    company: { type: String, default: '' },
    role: { type: String, default: '' },
    duration: { type: String, default: '' },
    bullets: [{ type: String }]
  }],
  education: [{
    institution: { type: String, default: '' },
    degree: { type: String, default: '' },
    year: { type: String, default: '' }
  }],
  skills: [{ type: String }],
  projects: [{
    name: { type: String, default: '' },
    description: { type: String, default: '' },
    techStack: [{ type: String }],
    links: [{ type: String }]
  }],
  certifications: [{ type: String }],
  atsScore: {
    type: Number,
    default: null
  },
  lastAnalyzed: {
    type: Date,
    default: null
  }
}, {
  timestamps: true // Auto creates createdAt and updatedAt
});

const Resume = mongoose.models.Resume || mongoose.model('Resume', resumeSchema);

export default Resume;
