/**
 * Interview Routes
 * POST /api/interviews/start              — Start new interview (protected)
 * POST /api/interviews/:sessionId/respond — Submit answer (protected)
 * GET  /api/interviews/history            — Get interview history (protected)
 * GET  /api/interviews/:sessionId         — Get session details (protected)
 */
import { Router } from 'express';
import { start, respond, getHistory, getSession } from '../controllers/interviewController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/start', protect, start);
router.post('/:sessionId/respond', protect, respond);
router.get('/history', protect, getHistory);
router.get('/:sessionId', protect, getSession);

export default router;
