/**
 * Code Execution Routes
 * POST /api/code/execute             — Execute code (protected)
 * POST /api/code/submit/:questionId  — Submit code against test cases (protected)
 */
import { Router } from 'express';
import { execute, submitCode } from '../controllers/codeController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/execute', protect, execute);
router.post('/submit/:questionId', protect, submitCode);

export default router;
