/**
 * Question Controller
 * Handles question CRUD with filtering by company, type, difficulty.
 */
import Question from '../models/Question.js';
import { asyncHandler, paginate } from '../utils/helpers.js';

/**
 * GET /api/questions
 * Get questions with filters
 * Query params: company, type, difficulty, isPYQ, page, limit
 */
export const getQuestions = asyncHandler(async (req, res) => {
  const { company, type, difficulty, isPYQ, category, page, limit } = req.query;

  const filter = {};
  if (company) filter.company = company;
  if (type) filter.type = type;
  if (difficulty) filter.difficulty = difficulty;
  if (isPYQ !== undefined) filter.isPYQ = isPYQ === 'true';
  if (category) filter.category = category;

  const { skip, limit: lim, page: pg } = paginate(page, limit);

  const [questions, total] = await Promise.all([
    Question.find(filter)
      .populate('company', 'name slug')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(lim),
    Question.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: questions.length,
    total,
    page: pg,
    pages: Math.ceil(total / lim),
    data: { questions },
  });
});

/**
 * GET /api/questions/:id
 * Get a single question by ID
 */
export const getQuestionById = asyncHandler(async (req, res) => {
  const question = await Question.findById(req.params.id).populate('company', 'name slug');

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found',
    });
  }

  res.json({
    success: true,
    data: { question },
  });
});

/**
 * POST /api/questions (Admin only)
 * Create a new question
 */
export const createQuestion = asyncHandler(async (req, res) => {
  const question = await Question.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Question created successfully',
    data: { question },
  });
});

/**
 * PUT /api/questions/:id (Admin only)
 * Update a question
 */
export const updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found',
    });
  }

  res.json({
    success: true,
    message: 'Question updated successfully',
    data: { question },
  });
});

/**
 * DELETE /api/questions/:id (Admin only)
 * Delete a question
 */
export const deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndDelete(req.params.id);

  if (!question) {
    return res.status(404).json({
      success: false,
      message: 'Question not found',
    });
  }

  res.json({
    success: true,
    message: 'Question deleted successfully',
  });
});

/**
 * GET /api/questions/categories/:companyId
 * Get question categories for a company
 */
export const getCategories = asyncHandler(async (req, res) => {
  const categories = await Question.aggregate([
    { $match: { company: new (await import('mongoose')).default.Types.ObjectId(req.params.companyId) } },
    { $group: { _id: { type: '$type', category: '$category' }, count: { $sum: 1 } } },
    { $sort: { '_id.type': 1, '_id.category': 1 } },
  ]);

  res.json({
    success: true,
    data: { categories },
  });
});
