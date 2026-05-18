/**
 * Admin Controller
 * Handles admin-specific operations: user management, stats, etc.
 */
import User from '../models/User.js';
import Company from '../models/Company.js';
import Question from '../models/Question.js';
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import { asyncHandler } from '../utils/helpers.js';

/**
 * GET /api/admin/stats
 * Get admin dashboard statistics
 */
export const getStats = asyncHandler(async (req, res) => {
  const [userCount, companyCount, questionCount, testCount, attemptCount, interviewCount] =
    await Promise.all([
      User.countDocuments(),
      Company.countDocuments({ isActive: true }),
      Question.countDocuments(),
      Test.countDocuments({ isActive: true }),
      TestAttempt.countDocuments({ status: 'completed' }),
      InterviewSession.countDocuments({ status: 'completed' }),
    ]);

  res.json({
    success: true,
    data: {
      stats: {
        users: userCount,
        companies: companyCount,
        questions: questionCount,
        tests: testCount,
        testAttempts: attemptCount,
        interviews: interviewCount,
      },
    },
  });
});

/**
 * GET /api/admin/users
 * Get all users (admin only)
 */
export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select('-password')
    .populate('selectedCompany', 'name')
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: users.length,
    data: { users },
  });
});

/**
 * DELETE /api/admin/users/:id
 * Delete a user
 */
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  res.json({ success: true, message: 'User deleted successfully' });
});

/**
 * PUT /api/admin/users/:id/role
 * Update user role
 */
export const updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!['student', 'admin'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role' });
  }

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  res.json({ success: true, data: { user } });
});
