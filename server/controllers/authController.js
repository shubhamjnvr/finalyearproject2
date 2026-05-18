/**
 * Auth Controller
 * Handles user registration, login, and profile operations.
 */
import User from '../models/User.js';
import { generateToken } from '../middleware/auth.js';
import { asyncHandler } from '../utils/helpers.js';

/**
 * POST /api/auth/signup
 * Register a new student account
 */
export const signup = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  // Validate required fields
  if (!name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide name, email, and password',
    });
  }

  if (password.length < 6) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 6 characters',
    });
  }

  // Check if email already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'Email already registered',
    });
  }

  // Create user
  const user = await User.create({ name, email, password });

  // Generate JWT
  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    },
  });
});

/**
 * POST /api/auth/login
 * Authenticate user and return JWT
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: 'Please provide email and password',
    });
  }

  // Find user and include password for comparison
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  // Compare passwords
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password',
    });
  }

  const token = generateToken(user._id);

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        selectedCompany: user.selectedCompany,
      },
      token,
    },
  });
});

/**
 * GET /api/auth/me
 * Get current user profile (protected)
 */
export const getProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('selectedCompany', 'name slug logo');

  res.json({
    success: true,
    data: { user },
  });
});

/**
 * PUT /api/auth/profile
 * Update user profile (protected)
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, selectedCompany } = req.body;

  const updateData = {};
  if (name) updateData.name = name;
  if (selectedCompany) updateData.selectedCompany = selectedCompany;

  const user = await User.findByIdAndUpdate(req.user._id, updateData, {
    new: true,
    runValidators: true,
  }).populate('selectedCompany', 'name slug logo');

  res.json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
});
