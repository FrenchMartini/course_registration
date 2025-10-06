import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { body, validationResult } from 'express-validator';
import { Student, Course, Section, Registration } from '../models';
import { AuthRequest } from '../middleware/auth';
import {
  checkPrerequisites,
  checkTimeConflicts,
  checkCreditLimit,
  checkSeatAvailability,
  checkDuplicateRegistration
} from '../utils/validation';

export const registerForCourse = async (req: AuthRequest, res: Response) => {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        throw new Error(`Validation failed: ${errors.array().map(e => e.msg).join(', ')}`);
      }

      const { courseId, sectionId, semester } = req.body;
      const studentId = req.user!.id;

      // 1. Check if student exists
      const student = await Student.findById(studentId);
      if (!student) {
        throw new Error('Student not found');
      }

      // 2. Check if course and section exist
      const course = await Course.findOne({ courseId });
      const section = await Section.findById(sectionId);
      
      if (!course) {
        throw new Error('Course not found');
      }
      if (!section) {
        throw new Error('Section not found');
      }
      if (section.courseId !== courseId) {
        throw new Error('Section does not belong to the specified course');
      }

      // 3. Check duplicate registration
      const isNotDuplicate = await checkDuplicateRegistration(studentId, courseId, semester);
      if (!isNotDuplicate) {
        throw new Error('Already registered for this course');
      }

      // 4. Check prerequisites
      const hasPrerequisites = await checkPrerequisites(studentId, courseId);
      if (!hasPrerequisites) {
        throw new Error('Prerequisites not met');
      }

      // 5. Check time conflicts
      const noTimeConflicts = await checkTimeConflicts(studentId, courseId, semester);
      if (!noTimeConflicts) {
        throw new Error('Time conflict with existing registration');
      }

      // 6. Check credit limit
      const withinCreditLimit = await checkCreditLimit(studentId, courseId, semester);
      if (!withinCreditLimit) {
        throw new Error('Credit limit exceeded');
      }

      // 7. Check seat availability and decrement atomically
      if (section.seatsRemaining <= 0) {
        throw new Error('No seats available');
      }

      // Decrement seats remaining
      const updatedSection = await Section.findByIdAndUpdate(
        sectionId,
        { $inc: { seatsRemaining: -1 } },
        { new: true, session }
      );

      if (!updatedSection || updatedSection.seatsRemaining < 0) {
        throw new Error('Seat allocation failed');
      }

      // 8. Create registration
      const registration = new Registration({
        studentId,
        courseId,
        sectionId,
        semester,
        status: 'registered'
      });

      await registration.save({ session });

      // 9. Update student's registered credits
      await Student.findByIdAndUpdate(
        studentId,
        { $inc: { creditsRegistered: course.credits } },
        { session }
      );

      res.status(201).json({
        message: 'Successfully registered for course',
        registration: {
          id: registration._id,
          courseId: registration.courseId,
          sectionId: registration.sectionId,
          semester: registration.semester,
          timestamp: registration.timestamp
        }
      });
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(400).json({
      message: error instanceof Error ? error.message : 'Registration failed'
    });
  } finally {
    session.endSession();
  }
};

export const dropCourse = async (req: AuthRequest, res: Response) => {
  const session = await mongoose.startSession();
  
  try {
    await session.withTransaction(async () => {
      const registrationId = req.params.id;
      const studentId = req.user!.id;

      // Find the registration
      const registration = await Registration.findOne({
        _id: registrationId,
        studentId,
        status: 'registered'
      });

      if (!registration) {
        throw new Error('Registration not found or already dropped');
      }

      // Get course details for credit calculation
      const course = await Course.findOne({ courseId: registration.courseId });
      if (!course) {
        throw new Error('Course not found');
      }

      // Increment seats remaining
      await Section.findByIdAndUpdate(
        registration.sectionId,
        { $inc: { seatsRemaining: 1 } },
        { session }
      );

      // Update registration status
      await Registration.findByIdAndUpdate(
        registrationId,
        { status: 'dropped' },
        { session }
      );

      // Decrease student's registered credits
      await Student.findByIdAndUpdate(
        studentId,
        { $inc: { creditsRegistered: -course.credits } },
        { session }
      );

      res.json({
        message: 'Successfully dropped course',
        registrationId
      });
    });
  } catch (error) {
    console.error('Drop course error:', error);
    res.status(400).json({
      message: error instanceof Error ? error.message : 'Failed to drop course'
    });
  } finally {
    session.endSession();
  }
};

export const getStudentRegistrations = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user!.id;
    const { semester } = req.query;

    let query: any = { studentId, status: 'registered' };
    if (semester) {
      query.semester = semester;
    }

    const registrations = await Registration.find(query)
      .populate({
        path: 'courseId',
        select: 'courseId title credits department'
      })
      .populate({
        path: 'sectionId',
        select: 'sectionId room timing instructor seatsRemaining'
      })
      .sort({ timestamp: -1 });

    res.json({
      registrations: registrations.map(reg => ({
        id: reg._id,
        course: reg.courseId,
        section: reg.sectionId,
        semester: reg.semester,
        timestamp: reg.timestamp
      }))
    });
  } catch (error) {
    console.error('Get registrations error:', error);
    res.status(500).json({ message: 'Failed to fetch registrations' });
  }
};

// Validation middleware
export const validateRegistration = [
  body('courseId').notEmpty().withMessage('Course ID is required'),
  body('sectionId').isMongoId().withMessage('Valid section ID is required'),
  body('semester').notEmpty().withMessage('Semester is required')
];
