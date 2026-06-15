import express from 'express';
import { analyzeResume, enhanceSection, suggestSkills } from '../controllers/ai.controller.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Apply auth middleware to all AI routes
router.use(protect);

router.post('/analyze', upload.single('file'), analyzeResume);
router.post('/enhance', enhanceSection);
router.post('/suggest-skills', suggestSkills);

export default router;
