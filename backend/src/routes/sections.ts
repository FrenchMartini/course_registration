import express from 'express';
import { 
  getAllSections, 
  getSectionById, 
  createSection, 
  updateSection, 
  deleteSection, 
  validateSection 
} from '../controllers/sectionController';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// @route   GET /api/sections
// @desc    Get all sections
// @access  Public
router.get('/', getAllSections);

// @route   GET /api/sections/:sectionId
// @desc    Get section by ID
// @access  Public
router.get('/:sectionId', getSectionById);

// @route   POST /api/sections
// @desc    Create a new section
// @access  Private (Faculty/Admin only)
router.post('/', authenticate, authorize('faculty', 'admin'), validateSection, createSection);

// @route   PUT /api/sections/:sectionId
// @desc    Update a section
// @access  Private (Faculty/Admin only)
router.put('/:sectionId', authenticate, authorize('faculty', 'admin'), updateSection);

// @route   DELETE /api/sections/:sectionId
// @desc    Delete a section
// @access  Private (Admin only)
router.delete('/:sectionId', authenticate, authorize('admin'), deleteSection);

export default router;
