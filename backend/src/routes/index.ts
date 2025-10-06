import express from 'express';
import authRoutes from './auth';
import courseRoutes from './courses';
import sectionRoutes from './sections';
import studentRoutes from './students';
import registrationRoutes from './registration';

const router = express.Router();

// Mount routes
router.use('/auth', authRoutes);
router.use('/courses', courseRoutes);
router.use('/sections', sectionRoutes);
router.use('/students', studentRoutes);
router.use('/registration', registrationRoutes);

export default router;
