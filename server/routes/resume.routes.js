import express from 'express';
import { 
  getAllResumes, 
  getResumeById, 
  createResume, 
  updateResume, 
  deleteResume, 
  duplicateResume 
} from '../controllers/resume.controller.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Apply auth middleware to all resume routes
router.use(protect);

router.get('/', getAllResumes);
router.post('/', createResume);
router.get('/:id', getResumeById);
router.patch('/:id', updateResume);
router.delete('/:id', deleteResume);
router.post('/:id/duplicate', duplicateResume);

export default router;
