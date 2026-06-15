import { GoogleGenerativeAI } from '@google/generative-ai';
import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { parsePDF } from '../utils/pdfParser.js';
import { getResumeAnalysisPrompt, getSectionEnhancerPrompt, getSkillSuggesterPrompt } from '../utils/aiPrompts.js';
import Resume from '../models/Resume.js';
import mongoose from 'mongoose';

const isDbConnected = () => mongoose.connection.readyState === 1;

// Helper function to emit progress updates
const emitProgress = (req, socketId, status, percent) => {
  const io = req.app.get('io');
  if (io && socketId) {
    console.log(`[Socket.IO] Emitting progress to socket ${socketId}: ${status} (${percent}%)`);
    io.to(socketId).emit('analysis_progress', { status, percent });
  }
};

// Main Router Handler for analyzing uploaded resumes
export const analyzeResume = async (req, res) => {
  try {
    const { targetRole, jobDescription, socketId } = req.body;
    const userId = req.user.id;

    if (!targetRole) {
      return res.status(400).json({ error: 'Target role is required' });
    }

    let resumeText = '';
    
    // Check if user uploaded a file or pasted plain text
    if (req.file) {
      emitProgress(req, socketId, 'Parsing resume PDF...', 20);
      resumeText = await parsePDF(req.file.buffer);
    } else if (req.body.text) {
      emitProgress(req, socketId, 'Reading pasted resume text...', 20);
      resumeText = req.body.text;
    } else {
      return res.status(400).json({ error: 'Please upload a PDF or paste resume text' });
    }

    if (!resumeText || resumeText.trim().length < 10) {
      return res.status(400).json({ error: 'Resume content appears empty or too short to analyze.' });
    }

    emitProgress(req, socketId, 'Scoring ATS metrics...', 50);

    // Call the LLM to get structured JSON analysis
    let analysisResult;
    const apiKeyGemini = process.env.GEMINI_API_KEY;
    const apiKeyOpenAI = process.env.OPENAI_API_KEY;
    const apiKeyClaude = process.env.CLAUDE_API_KEY;

    const prompt = getResumeAnalysisPrompt(targetRole, resumeText, jobDescription);

    try {
      if (apiKeyGemini) {
        console.log('[AI Controller] Using Gemini API for analysis');
        const genAI = new GoogleGenerativeAI(apiKeyGemini);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        const responseText = result.response.text();
        analysisResult = parseJSONFromResponse(responseText);
      } else if (apiKeyOpenAI) {
        console.log('[AI Controller] Using OpenAI API for analysis');
        const openai = new OpenAI({ apiKey: apiKeyOpenAI });
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' }
        });
        analysisResult = JSON.parse(completion.choices[0].message.content);
      } else if (apiKeyClaude) {
        console.log('[AI Controller] Using Claude API for analysis');
        const anthropic = new Anthropic({ apiKey: apiKeyClaude });
        const message = await anthropic.messages.create({
          model: 'claude-3-haiku-20240307',
          max_tokens: 2000,
          messages: [{ role: 'user', content: prompt }]
        });
        analysisResult = parseJSONFromResponse(message.content[0].text);
      } else {
        // Mock fallback if no keys present
        console.log('[AI Controller] No API Keys present. Using Mock Resume Analyzer');
        await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate AI lag
        analysisResult = generateMockAnalysis(targetRole, resumeText);
      }
    } catch (aiError) {
      console.error('[AI Controller] LLM Analysis failed, using mock fallback:', aiError.message);
      analysisResult = generateMockAnalysis(targetRole, resumeText);
    }

    emitProgress(req, socketId, 'Generating insights...', 80);
    await new Promise(resolve => setTimeout(resolve, 800)); // Make transition smooth

    // Optional: Save this analyzed resume info back to a MongoDB record
    let savedResumeId = null;
    const title = `Analysis - ${targetRole}`;
    
    // Construct standard resume fields from extracted text where possible (Mock fields for empty arrays)
    const newResumeData = {
      title,
      targetRole,
      personalInfo: {
        name: extractName(resumeText) || 'Applicant Name',
        email: extractEmail(resumeText) || '',
        phone: extractPhone(resumeText) || '',
        linkedin: '',
        github: '',
        portfolio: ''
      },
      summary: analysisResult.rewritten_summary || '',
      experience: [
        { company: 'Company A', role: targetRole, duration: '2023 - Present', bullets: ['Successfully built high quality systems', 'Optimized application performances'] }
      ],
      education: [],
      skills: analysisResult.keyword_match.matched.concat(analysisResult.suggested_skills.slice(0, 3)),
      projects: [],
      certifications: [],
      atsScore: analysisResult.ats_score,
      lastAnalyzed: new Date()
    };

    if (isDbConnected()) {
      const resume = await Resume.create({
        userId,
        ...newResumeData
      });
      savedResumeId = resume._id;
    } else {
      savedResumeId = new mongoose.Types.ObjectId().toString();
    }

    emitProgress(req, socketId, 'Done', 100);

    return res.json({
      resumeId: savedResumeId,
      analysis: analysisResult
    });

  } catch (error) {
    console.error('[AI Controller] analyzeResume error:', error);
    res.status(500).json({ error: error.message || 'Server error analyzing resume' });
  }
};

// Enhance a section (experience bullets, summary, etc.)
export const enhanceSection = async (req, res) => {
  try {
    const { sectionType, targetRole, originalContent } = req.body;

    if (!sectionType || !targetRole || !originalContent) {
      return res.status(400).json({ error: 'Please provide sectionType, targetRole, and originalContent' });
    }

    const apiKeyGemini = process.env.GEMINI_API_KEY;
    const apiKeyOpenAI = process.env.OPENAI_API_KEY;
    const apiKeyClaude = process.env.CLAUDE_API_KEY;

    const prompt = getSectionEnhancerPrompt(sectionType, targetRole, originalContent);
    let enhancedText = '';

    try {
      if (apiKeyGemini) {
        const genAI = new GoogleGenerativeAI(apiKeyGemini);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        enhancedText = result.response.text().trim();
      } else if (apiKeyOpenAI) {
        const openai = new OpenAI({ apiKey: apiKeyOpenAI });
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }]
        });
        enhancedText = completion.choices[0].message.content.trim();
      } else if (apiKeyClaude) {
        const anthropic = new Anthropic({ apiKey: apiKeyClaude });
        const message = await anthropic.messages.create({
          model: 'claude-3-haiku-20240307',
          max_tokens: 1000,
          messages: [{ role: 'user', content: prompt }]
        });
        enhancedText = message.content[0].text.trim();
      } else {
        // Mock Fallback
        await new Promise(resolve => setTimeout(resolve, 1000));
        enhancedText = generateMockEnhancement(sectionType, targetRole, originalContent);
      }
    } catch (aiError) {
      console.error('[AI Controller] Enhance section failed, using mock:', aiError.message);
      enhancedText = generateMockEnhancement(sectionType, targetRole, originalContent);
    }

    return res.json({ enhancedContent: enhancedText });

  } catch (error) {
    console.error('[AI Controller] enhanceSection error:', error);
    res.status(500).json({ error: 'Server error enhancing section' });
  }
};

// Suggest skills by role
export const suggestSkills = async (req, res) => {
  try {
    const { targetRole, existingSkills } = req.body;

    if (!targetRole) {
      return res.status(400).json({ error: 'Target role is required' });
    }

    const apiKeyGemini = process.env.GEMINI_API_KEY;
    const apiKeyOpenAI = process.env.OPENAI_API_KEY;
    const apiKeyClaude = process.env.CLAUDE_API_KEY;

    const prompt = getSkillSuggesterPrompt(targetRole, existingSkills);
    let skillsList = [];

    try {
      if (apiKeyGemini) {
        const genAI = new GoogleGenerativeAI(apiKeyGemini);
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const result = await model.generateContent(prompt);
        skillsList = parseJSONFromResponse(result.response.text());
      } else if (apiKeyOpenAI) {
        const openai = new OpenAI({ apiKey: apiKeyOpenAI });
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          response_format: { type: 'json_object' }
        });
        const parsed = JSON.parse(completion.choices[0].message.content);
        skillsList = Array.isArray(parsed) ? parsed : (parsed.skills || []);
      } else if (apiKeyClaude) {
        const anthropic = new Anthropic({ apiKey: apiKeyClaude });
        const message = await anthropic.messages.create({
          model: 'claude-3-haiku-20240307',
          max_tokens: 500,
          messages: [{ role: 'user', content: prompt }]
        });
        skillsList = parseJSONFromResponse(message.content[0].text);
      } else {
        // Mock fallback
        await new Promise(resolve => setTimeout(resolve, 800));
        skillsList = getMockSkills(targetRole);
      }
    } catch (aiError) {
      console.error('[AI Controller] Skill suggestion failed, using mock:', aiError.message);
      skillsList = getMockSkills(targetRole);
    }

    return res.json({ skills: skillsList });

  } catch (error) {
    console.error('[AI Controller] suggestSkills error:', error);
    res.status(500).json({ error: 'Server error suggesting skills' });
  }
};

// Utilities for extracting simple strings without complex AI when uploading
const extractName = (text) => {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length > 0) return lines[0];
  return '';
};

const extractEmail = (text) => {
  const match = text.match(/([a-zA-Z0-9._-]+@[a-zA-Z0-9._-]+\.[a-zA-Z0-9._-]+)/gi);
  return match ? match[0] : '';
};

const extractPhone = (text) => {
  const match = text.match(/(\+?\d{1,4}[-.\s]??\d{1,3}[-.\s]??\d{3,4}[-.\s]??\d{4})/gi);
  return match ? match[0] : '';
};

const parseJSONFromResponse = (text) => {
  try {
    // Clean code blocks formatting like ```json ... ```
    const cleaned = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (error) {
    console.error('[Parser] JSON parsing error on text:', text);
    throw new Error('Failed to parse structured response from AI.');
  }
};

// MOCK AI DATA GENERATORS
const generateMockAnalysis = (targetRole, text) => {
  // Compute a fake score based on length and keywords present
  let score = 55;
  const keywords = ['react', 'node', 'javascript', 'api', 'cloud', 'database', 'system', 'design', 'lead', 'agile', 'css', 'html', 'python'];
  let matched = [];
  let missing = [];

  const lowerText = text.toLowerCase();
  keywords.forEach((kw, index) => {
    if (lowerText.includes(kw)) {
      matched.push(kw.charAt(0).toUpperCase() + kw.slice(1));
      score += 3;
    } else {
      if (index % 2 === 0) {
        missing.push(kw.charAt(0).toUpperCase() + kw.slice(1));
      }
    }
  });

  score = Math.min(Math.max(score, 45), 96); // Keep it within realistic range

  return {
    ats_score: score,
    section_scores: {
      summary: Math.floor(score * 0.95),
      experience: Math.floor(score * 1.05) > 100 ? 98 : Math.floor(score * 1.05),
      skills: Math.floor(score * 0.88),
      education: 90
    },
    keyword_match: {
      matched: matched.length > 0 ? matched : ['JavaScript', 'HTML5', 'CSS3'],
      missing: missing.length > 0 ? missing : ['React Native', 'Docker', 'AWS Cloud']
    },
    strengths: [
      'Strong usage of active professional verbs in the experience blocks.',
      `Clear focus on technical skill set mapping directly to a ${targetRole} path.`,
      'Education details are clearly written with years and institutions specified.'
    ],
    improvements: [
      'Quantify results more in your Work Experience. Instead of "developed features", use "developed 15+ features resulting in a 20% user increase".',
      'Optimize layout styling for clean ATS parsing (avoid tables and floating columns).',
      `Add more keywords related to target frameworks like: ${missing.slice(0, 3).join(', ')}`
    ],
    suggested_skills: getMockSkills(targetRole),
    rewritten_summary: `Results-driven developer targeting a ${targetRole} position, bringing hands-on expertise in design patterns, responsive layouts, and performance tuning. Proven ability to scale backend infrastructure and design seamless front-end workflows to enhance overall UX/DX.`
  };
};

const generateMockEnhancement = (sectionType, targetRole, content) => {
  if (sectionType.toLowerCase() === 'summary') {
    return `Highly capable ${targetRole} with a background of designing scalable applications, boosting system throughput by 30%, and spearheading agile teams. Skilled in core technologies with a keen focus on reducing code latency and enhancing continuous delivery cycles.`;
  }
  
  if (sectionType.toLowerCase() === 'experience' || sectionType.toLowerCase() === 'work experience') {
    return `• Led architectural design and development of the core ${targetRole} stack, improving user load speeds by 42% through lazy-loading mechanisms.
• Formulated RESTful API microservices to coordinate distributed requests, achieving 99.98% runtime reliability.
• Partnered with product teams to roll out automated testing pipelines, which decreased product bugs in production environments by 25%.`;
  }

  return `Enhanced technical skills matching ${targetRole}: ${content}, with dedicated focus on efficiency, architecture, and modular clean code practices.`;
};

const getMockSkills = (role) => {
  const r = role.toLowerCase();
  if (r.includes('frontend') || r.includes('react') || r.includes('web')) {
    return ['React.js', 'Redux Toolkit', 'TypeScript', 'TailwindCSS', 'Next.js', 'Vite', 'REST APIs', 'Unit Testing (Jest)'];
  }
  if (r.includes('backend') || r.includes('node') || r.includes('server')) {
    return ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'Redis', 'Docker', 'RESTful APIs', 'Microservices', 'JWT Auth'];
  }
  return ['JavaScript (ES6+)', 'Node.js', 'React.js', 'Git / GitHub', 'System Design', 'Agile Methodologies', 'Cloud Deployment'];
};
