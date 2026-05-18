/**
 * Company Controller
 * Handles company CRUD and retrieval operations.
 */
import Company from '../models/Company.js';
import { asyncHandler } from '../utils/helpers.js';

/**
 * GET /api/companies
 * Get all active companies
 */
export const getCompanies = asyncHandler(async (req, res) => {
  const companies = await Company.find({ isActive: true })
    .select('name slug logo description industry tags salaryPackage eligibilityCriteria')
    .sort({ name: 1 });

  res.json({
    success: true,
    count: companies.length,
    data: { companies },
  });
});

/**
 * GET /api/companies/:slug
 * Get company details by slug
 */
export const getCompanyBySlug = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ slug: req.params.slug, isActive: true });

  if (!company) {
    return res.status(404).json({
      success: false,
      message: 'Company not found',
    });
  }

  res.json({
    success: true,
    data: { company },
  });
});

/**
 * POST /api/companies (Admin only)
 * Create a new company
 */
export const createCompany = asyncHandler(async (req, res) => {
  const company = await Company.create(req.body);

  res.status(201).json({
    success: true,
    message: 'Company created successfully',
    data: { company },
  });
});

/**
 * PUT /api/companies/:id (Admin only)
 * Update a company
 */
export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!company) {
    return res.status(404).json({
      success: false,
      message: 'Company not found',
    });
  }

  res.json({
    success: true,
    message: 'Company updated successfully',
    data: { company },
  });
});

/**
 * DELETE /api/companies/:id (Admin only)
 * Soft-delete a company
 */
export const deleteCompany = asyncHandler(async (req, res) => {
  const company = await Company.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!company) {
    return res.status(404).json({
      success: false,
      message: 'Company not found',
    });
  }

  res.json({
    success: true,
    message: 'Company deleted successfully',
  });
});
