/**
 * Progress Routes
 * GET /api/progress              — Get all progress (protected)
 * GET /api/progress/dashboard    — Get dashboard stats (protected)
 * GET /api/progress/:companyId   — Get company-specific progress (protected)
 */
import { Router } from 'express';
import { getProgress, getCompanyProgress, getDashboardStats } from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', protect, getDashboardStats);
router.get('/:companyId', protect, getCompanyProgress);
router.get('/', protect, getProgress);

export default router;
