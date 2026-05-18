/**
 * Test Routes
 * GET  /api/tests                  — List available tests
 * GET  /api/tests/attempts/history — Get test history (protected)
 * GET  /api/tests/:id              — Get test with questions
 * POST /api/tests/:id/submit       — Submit test answers (protected)
 * POST /api/tests                  — Create test (admin)
 */
import { Router } from 'express';
import {
  getTests,
  getTestById,
  submitTest,
  getTestHistory,
  createTest,
} from '../controllers/testController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = Router();

router.get('/', getTests);
router.get('/attempts/history', protect, getTestHistory);
router.get('/:id', getTestById);
router.post('/:id/submit', protect, submitTest);
router.post('/', protect, adminOnly, createTest);

export default router;
