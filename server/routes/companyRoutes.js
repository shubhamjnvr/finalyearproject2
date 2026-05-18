/**
 * Company Routes
 * GET    /api/companies          — List all companies
 * GET    /api/companies/:slug    — Get company by slug
 * POST   /api/companies          — Create company (admin)
 * PUT    /api/companies/:id      — Update company (admin)
 * DELETE /api/companies/:id      — Delete company (admin)
 */
import { Router } from 'express';
import {
  getCompanies,
  getCompanyBySlug,
  createCompany,
  updateCompany,
  deleteCompany,
} from '../controllers/companyController.js';
import { protect } from '../middleware/auth.js';
import { adminOnly } from '../middleware/admin.js';

const router = Router();

router.get('/', getCompanies);
router.get('/:slug', getCompanyBySlug);
router.post('/', protect, adminOnly, createCompany);
router.put('/:id', protect, adminOnly, updateCompany);
router.delete('/:id', protect, adminOnly, deleteCompany);

export default router;
