import express from 'express';
import { 
  getAllCourses, 
  getCourseById, 
  createCourse, 
  updateCourse, 
  deleteCourse, 
  validateCourse 
} from '../controllers/courseController';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// @route   GET /api/courses
// @desc    Get all courses
// @access  Public
router.get('/', getAllCourses);

// @route   GET /api/courses/:courseId
// @desc    Get course by ID
// @access  Public
router.get('/:courseId', getCourseById);

// @route   POST /api/courses
// @desc    Create a new course
// @access  Private (Admin only)
router.post('/', authenticate, authorize('admin'), validateCourse, createCourse);

// @route   PUT /api/courses/:courseId
// @desc    Update a course
// @access  Private (Admin only)
router.put('/:courseId', authenticate, authorize('admin'), updateCourse);

// @route   DELETE /api/courses/:courseId
// @desc    Delete a course
// @access  Private (Admin only)
router.delete('/:courseId', authenticate, authorize('admin'), deleteCourse);

export default router;
