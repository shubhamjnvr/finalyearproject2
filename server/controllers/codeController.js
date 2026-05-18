/**
 * Code Execution Controller
 * Handles code execution and test case running.
 */
import { executeCode, runTestCases } from '../services/codeExecutionService.js';
import Question from '../models/Question.js';
import Progress from '../models/Progress.js';
import { asyncHandler } from '../utils/helpers.js';

/**
 * POST /api/code/execute
 * Execute code with given input
 */
export const execute = asyncHandler(async (req, res) => {
  const { code, language, input } = req.body;

  if (!code || !language) {
    return res.status(400).json({
      success: false,
      message: 'Code and language are required',
    });
  }

  const result = await executeCode(code, language, input || '');

  res.json({
    success: true,
    data: result,
  });
});

/**
 * POST /api/code/submit/:questionId
 * Submit code against a coding question's test cases
 */
export const submitCode = asyncHandler(async (req, res) => {
  const { code, language } = req.body;
  const { questionId } = req.params;

  if (!code || !language) {
    return res.status(400).json({
      success: false,
      message: 'Code and language are required',
    });
  }

  const question = await Question.findById(questionId);
  if (!question || question.type !== 'coding') {
    return res.status(404).json({
      success: false,
      message: 'Coding question not found',
    });
  }

  // Run against visible test cases only
  const visibleTestCases = question.testCases.filter((tc) => !tc.isHidden);
  const result = await runTestCases(code, language, visibleTestCases);

  // Update progress if all passed
  if (result.allPassed && req.user) {
    await Progress.findOneAndUpdate(
      { user: req.user._id, company: question.company },
      {
        $inc: { codingSolved: 1 },
        $set: { lastActive: new Date() },
      },
      { upsert: true }
    );
  }

  res.json({
    success: true,
    data: result,
  });
});
