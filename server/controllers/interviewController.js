/**
 * Interview Controller
 * Manages AI mock interview sessions.
 */
import InterviewSession from '../models/InterviewSession.js';
import Company from '../models/Company.js';
import Progress from '../models/Progress.js';
import { startInterview, processAnswer } from '../services/interviewService.js';
import { asyncHandler } from '../utils/helpers.js';

/**
 * POST /api/interviews/start
 * Start a new AI mock interview
 */
export const start = asyncHandler(async (req, res) => {
  const { companyId, type } = req.body;

  if (!companyId || !type) {
    return res.status(400).json({
      success: false,
      message: 'Company ID and interview type are required',
    });
  }

  const company = await Company.findById(companyId);
  if (!company) {
    return res.status(404).json({
      success: false,
      message: 'Company not found',
    });
  }

  // Generate first question
  const firstQuestion = await startInterview(type, company.name);

  // Create session
  const session = await InterviewSession.create({
    user: req.user._id,
    company: companyId,
    type,
    messages: [
      {
        role: 'interviewer',
        content: firstQuestion,
      },
    ],
    questionsAsked: 1,
  });

  res.status(201).json({
    success: true,
    data: {
      sessionId: session._id,
      message: firstQuestion,
      questionsAsked: 1,
      totalQuestions: session.totalQuestions,
    },
  });
});

/**
 * POST /api/interviews/:sessionId/respond
 * Submit candidate's answer and get next question/feedback
 */
export const respond = asyncHandler(async (req, res) => {
  const { answer } = req.body;
  const { sessionId } = req.params;

  if (!answer) {
    return res.status(400).json({
      success: false,
      message: 'Answer is required',
    });
  }

  const session = await InterviewSession.findById(sessionId).populate('company', 'name');
  if (!session) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }

  if (session.status === 'completed') {
    return res.status(400).json({ success: false, message: 'Interview already completed' });
  }

  // Add candidate's answer
  session.messages.push({
    role: 'candidate',
    content: answer,
  });

  // Process with AI
  const result = await processAnswer(
    session.type,
    session.company.name,
    session.messages,
    session.questionsAsked,
    session.totalQuestions
  );

  // Add interviewer's response
  session.messages.push({
    role: 'interviewer',
    content: result.response,
    score: result.score,
  });

  session.questionsAsked += 1;

  // If interview is complete
  if (result.isComplete) {
    session.status = 'completed';
    session.overallScore = result.overallScore || result.score;
    session.feedback = result.response;

    // Update progress
    await Progress.findOneAndUpdate(
      { user: req.user._id, company: session.company._id },
      {
        $inc: { interviewsCompleted: 1 },
        $set: { lastActive: new Date() },
      },
      { upsert: true }
    );
  }

  await session.save();

  res.json({
    success: true,
    data: {
      message: result.response,
      score: result.score,
      overallScore: result.overallScore,
      isComplete: result.isComplete,
      questionsAsked: session.questionsAsked,
      totalQuestions: session.totalQuestions,
    },
  });
});

/**
 * GET /api/interviews/history
 * Get user's interview history
 */
export const getHistory = asyncHandler(async (req, res) => {
  const sessions = await InterviewSession.find({ user: req.user._id })
    .populate('company', 'name slug logo')
    .select('-messages') // Don't send full messages in list
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: sessions.length,
    data: { sessions },
  });
});

/**
 * GET /api/interviews/:sessionId
 * Get full interview session details
 */
export const getSession = asyncHandler(async (req, res) => {
  const session = await InterviewSession.findById(req.params.sessionId)
    .populate('company', 'name slug logo');

  if (!session) {
    return res.status(404).json({ success: false, message: 'Session not found' });
  }

  res.json({
    success: true,
    data: { session },
  });
});
