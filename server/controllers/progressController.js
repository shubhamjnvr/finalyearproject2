/**
 * Progress Controller
 * Tracks and retrieves student preparation progress.
 */
import Progress from '../models/Progress.js';
import TestAttempt from '../models/TestAttempt.js';
import InterviewSession from '../models/InterviewSession.js';
import { asyncHandler } from '../utils/helpers.js';

/**
 * GET /api/progress
 * Get user's progress across all companies
 */
export const getProgress = asyncHandler(async (req, res) => {
  const progress = await Progress.find({ user: req.user._id })
    .populate('company', 'name slug logo')
    .sort({ lastActive: -1 });

  res.json({
    success: true,
    data: { progress },
  });
});

/**
 * GET /api/progress/:companyId
 * Get user's progress for a specific company
 */
export const getCompanyProgress = asyncHandler(async (req, res) => {
  let progress = await Progress.findOne({
    user: req.user._id,
    company: req.params.companyId,
  }).populate('company', 'name slug logo');

  if (!progress) {
    progress = {
      aptitudeScore: 0,
      codingSolved: 0,
      testsCompleted: 0,
      testsAvgScore: 0,
      interviewsCompleted: 0,
      interviewsAvgScore: 0,
      questionsAttempted: 0,
      totalStudyTime: 0,
    };
  }

  res.json({
    success: true,
    data: { progress },
  });
});

/**
 * GET /api/progress/dashboard
 * Get dashboard summary stats
 */
export const getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Aggregate stats
  const [totalTests, totalInterviews, progressRecords] = await Promise.all([
    TestAttempt.countDocuments({ user: userId, status: 'completed' }),
    InterviewSession.countDocuments({ user: userId, status: 'completed' }),
    Progress.find({ user: userId }),
  ]);

  const totalQuestions = progressRecords.reduce((sum, p) => sum + p.questionsAttempted, 0);
  const totalCoding = progressRecords.reduce((sum, p) => sum + p.codingSolved, 0);

  // Recent test attempts
  const recentTests = await TestAttempt.find({ user: userId, status: 'completed' })
    .populate({ path: 'test', select: 'title company', populate: { path: 'company', select: 'name' } })
    .sort({ completedAt: -1 })
    .limit(5);

  // Recent interviews
  const recentInterviews = await InterviewSession.find({ user: userId, status: 'completed' })
    .populate('company', 'name')
    .sort({ createdAt: -1 })
    .limit(5);

  res.json({
    success: true,
    data: {
      stats: {
        totalTests,
        totalInterviews,
        totalQuestions,
        totalCoding,
        companiesActive: progressRecords.length,
      },
      recentTests,
      recentInterviews,
    },
  });
});
