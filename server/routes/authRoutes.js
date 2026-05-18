/**
 * Auth Routes
 * POST /api/auth/signup  — Register new user
 * POST /api/auth/login   — Login user
 * GET  /api/auth/me      — Get current user profile (protected)
 * PUT  /api/auth/profile  — Update profile (protected)
 */
import { Router } from 'express';
import { signup, login, getProfile, updateProfile } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/signup', signup);
router.post('/login', login);
router.get('/me', protect, getProfile);
router.put('/profile', protect, updateProfile);

export default router;
