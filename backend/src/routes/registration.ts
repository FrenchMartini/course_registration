import express from 'express';
import { 
  registerForCourse, 
  dropCourse, 
  getStudentRegistrations, 
  validateRegistration 
} from '../controllers/registrationController';
import { authenticate, authorize } from '../middleware/auth';

const router = express.Router();

// @route   POST /api/registration/register
// @desc    Register for a course
// @access  Private (Student only)
router.post('/register', authenticate, authorize('student'), validateRegistration, registerForCourse);

// @route   DELETE /api/registration/:id
// @desc    Drop a course
// @access  Private (Student only)
router.delete('/:id', authenticate, authorize('student'), dropCourse);

// @route   GET /api/registration/my-registrations
// @desc    Get student's registrations
// @access  Private (Student only)
router.get('/my-registrations', authenticate, authorize('student'), getStudentRegistrations);

export default router;
