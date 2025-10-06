import express from 'express';
import { 
  getStudentProfile, 
  getStudentById, 
  getStudentRegistrations, 
  getAllStudents, 
  createStudent, 
  updateStudent 
} from '../controllers/studentController';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// @route   GET /api/students/profile
// @desc    Get current student profile
// @access  Private (Student only)
router.get('/profile', authenticate, authorize('student'), getStudentProfile);

// @route   GET /api/students/:id
// @desc    Get student by ID
// @access  Private (Admin/Faculty only)
router.get('/:id', authenticate, authorize('admin', 'faculty'), getStudentById);

// @route   GET /api/students/:id/registrations
// @desc    Get student's registrations
// @access  Private (Admin/Faculty only)
router.get('/:id/registrations', authenticate, authorize('admin', 'faculty'), getStudentRegistrations);

// @route   GET /api/students
// @desc    Get all students
// @access  Private (Admin/Faculty only)
router.get('/', authenticate, authorize('admin', 'faculty'), getAllStudents);

// @route   POST /api/students
// @desc    Create a new student
// @access  Private (Admin only)
router.post('/', authenticate, authorize('admin'), createStudent);

// @route   PUT /api/students/:id
// @desc    Update a student
// @access  Private (Admin only)
router.put('/:id', authenticate, authorize('admin'), updateStudent);

export default router;
