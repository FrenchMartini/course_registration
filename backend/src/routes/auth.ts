import express from 'express';
import { loginStudent, loginFaculty, loginAdmin, getCurrentUser, validateLogin } from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// @route   POST /api/auth/student/login
// @desc    Login student
// @access  Public
router.post('/student/login', validateLogin, loginStudent);

// @route   POST /api/auth/faculty/login
// @desc    Login faculty
// @access  Public
router.post('/faculty/login', validateLogin, loginFaculty);

// @route   POST /api/auth/admin/login
// @desc    Login admin
// @access  Public
router.post('/admin/login', validateLogin, loginAdmin);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', authenticate, getCurrentUser);

export default router;
