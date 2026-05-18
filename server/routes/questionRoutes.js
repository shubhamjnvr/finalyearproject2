/**
 * Question Routes
 * GET    /api/questions                     — List questions with filters
 * GET    /api/questions/:id                 — Get question by ID
 * GET    /api/questions/categories/:companyId — Get categories for company
 * POST   /api/questions                     — Create question (admin)
 * PUT    /api/questions/:id                 — Update question (admin)
 * DELETE /api/questions/:id                 — Delete question (admin)
 */
import { Router } from 'express';
import {
  getQuestions,
  getQuestionById,
  createQuestion,
  updateQuestion,
  deleteQuestion,
  getCategories,
} from '../controllers/questionController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = Router();

router.get('/', getQuestions);
router.get('/categories/:companyId', getCategories);
router.get('/:id', getQuestionById);
router.post('/', protect, adminOnly, createQuestion);
router.put('/:id', protect, adminOnly, updateQuestion);
router.delete('/:id', protect, adminOnly, deleteQuestion);

export default router;
