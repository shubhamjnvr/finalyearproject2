/**
 * Test Controller
 * Handles mock test creation, retrieval, submission, and scoring.
 */
import Test from '../models/Test.js';
import TestAttempt from '../models/TestAttempt.js';
import Question from '../models/Question.js';
import Progress from '../models/Progress.js';
import { asyncHandler } from '../utils/helpers.js';

/**
 * GET /api/tests
 * Get available tests, optionally filtered by company
 */
export const getTests = asyncHandler(async (req, res) => {
  const filter = { isActive: true };
  if (req.query.company) filter.company = req.query.company;

  const tests = await Test.find(filter)
    .populate('company', 'name slug logo')
    .select('-questions') // Don't send questions in list view
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: tests.length,
    data: { tests },
  });
});

/**
 * GET /api/tests/:id
 * Get test with questions for taking the test
 */
export const getTestById = asyncHandler(async (req, res) => {
  const test = await Test.findById(req.params.id)
    .populate('company', 'name slug')
    .populate({
      path: 'questions',
      select: '-correctAnswer -explanation -solution', // Hide answers
    });

  if (!test) {
    return res.status(404).json({
      success: false,
      message: 'Test not found',
    });
  }

  res.json({
    success: true,
    data: { test },
  });
});

/**
 * POST /api/tests/:id/submit
 * Submit test answers and calculate score
 */
export const submitTest = asyncHandler(async (req, res) => {
  const { answers, timeTaken } = req.body;
  const testId = req.params.id;
  const userId = req.user._id;

  // Get test with correct answers
  const test = await Test.findById(testId).populate('questions');
  if (!test) {
    return res.status(404).json({
      success: false,
      message: 'Test not found',
    });
  }

  // Grade each answer
  let correctCount = 0;
  const gradedAnswers = test.questions.map((question) => {
    const userAnswer = answers.find((a) => a.questionId === question._id.toString());
    const isCorrect = userAnswer
      ? String(userAnswer.selectedAnswer) === String(question.correctAnswer)
      : false;

    if (isCorrect) correctCount++;

    return {
      question: question._id,
      selectedAnswer: userAnswer ? userAnswer.selectedAnswer : null,
      isCorrect,
    };
  });

  const totalQuestions = test.questions.length;
  const score = correctCount;
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  // Save attempt
  const attempt = await TestAttempt.create({
    user: userId,
    test: testId,
    answers: gradedAnswers,
    score,
    totalQuestions,
    correctAnswers: correctCount,
    percentage,
    timeTaken: timeTaken || 0,
    status: 'completed',
    completedAt: new Date(),
  });

  // Update progress
  await Progress.findOneAndUpdate(
    { user: userId, company: test.company },
    {
      $inc: { testsCompleted: 1, questionsAttempted: totalQuestions },
      $set: { lastActive: new Date() },
    },
    { upsert: true, new: true }
  );

  // Get questions with explanations for result review
  const testWithAnswers = await Test.findById(testId).populate('questions');

  res.json({
    success: true,
    message: 'Test submitted successfully',
    data: {
      attempt: {
        id: attempt._id,
        score,
        totalQuestions,
        correctAnswers: correctCount,
        percentage,
        timeTaken,
      },
      questions: testWithAnswers.questions,
      userAnswers: gradedAnswers,
    },
  });
});

/**
 * GET /api/tests/attempts/history
 * Get user's test history
 */
export const getTestHistory = asyncHandler(async (req, res) => {
  const attempts = await TestAttempt.find({ user: req.user._id })
    .populate({
      path: 'test',
      select: 'title type duration company',
      populate: { path: 'company', select: 'name slug' },
    })
    .sort({ createdAt: -1 });

  res.json({
    success: true,
    count: attempts.length,
    data: { attempts },
  });
});

/**
 * POST /api/tests (Admin only)
 * Create a new test
 */
export const createTest = asyncHandler(async (req, res) => {
  const test = await Test.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Test created successfully',
    data: { test },
  });
});
