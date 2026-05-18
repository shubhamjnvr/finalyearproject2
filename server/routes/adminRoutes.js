/**
 * Admin Routes
 * GET    /api/admin/stats          — Dashboard statistics
 * GET    /api/admin/users          — List all users
 * DELETE /api/admin/users/:id      — Delete user
 * PUT    /api/admin/users/:id/role — Update user role
 */
import { Router } from 'express';
import { getStats, getUsers, deleteUser, updateUserRole } from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = Router();

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/role', updateUserRole);

export default router;
