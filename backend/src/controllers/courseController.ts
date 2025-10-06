import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { Course, Section, Faculty } from '../models';
import { AuthRequest } from '../middleware/auth';

export const getAllCourses = async (req: Request, res: Response) => {
  try {
    const { semester, department } = req.query;
    
    let query: any = {};
    if (department) {
      query.department = department;
    }

    const courses = await Course.find(query)
      .populate('instructorId', 'name facultyId department')
      .sort({ courseId: 1 });

    // Get sections for each course if semester is specified
    let coursesWithSections = courses;
    if (semester) {
      coursesWithSections = await Promise.all(
        courses.map(async (course) => {
          const sections = await Section.find({ 
            courseId: course.courseId, 
            semester 
          }).populate('instructor', 'name facultyId');
          
          return {
            ...course.toObject(),
            sections
          };
        })
      );
    }

    res.json({
      courses: coursesWithSections
    });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Failed to fetch courses' });
  }
};

export const getCourseById = async (req: Request, res: Response) => {
  try {
    const { courseId } = req.params;
    const { semester } = req.query;

    const course = await Course.findOne({ courseId })
      .populate('instructorId', 'name facultyId department');

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    let sections = [];
    if (semester) {
      sections = await Section.find({ 
        courseId, 
        semester 
      }).populate('instructor', 'name facultyId');
    }

    res.json({
      course: {
        ...course.toObject(),
        sections
      }
    });
  } catch (error) {
    console.error('Get course error:', error);
    res.status(500).json({ message: 'Failed to fetch course' });
  }
};

export const createCourse = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      courseId, 
      title, 
      credits, 
      instructorId, 
      maxCapacity, 
      schedule, 
      description, 
      department 
    } = req.body;

    // Check if instructor exists
    const instructor = await Faculty.findOne({ facultyId: instructorId });
    if (!instructor) {
      return res.status(400).json({ message: 'Instructor not found' });
    }

    // Check if course already exists
    const existingCourse = await Course.findOne({ courseId });
    if (existingCourse) {
      return res.status(400).json({ message: 'Course already exists' });
    }

    const course = new Course({
      courseId,
      title,
      credits,
      instructorId: instructor._id,
      maxCapacity,
      schedule,
      description,
      department
    });

    await course.save();

    // Update faculty's courses taught
    await Faculty.findByIdAndUpdate(
      instructor._id,
      { $addToSet: { coursesTaught: courseId } }
    );

    res.status(201).json({
      message: 'Course created successfully',
      course
    });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Failed to create course' });
  }
};

export const updateCourse = async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;
    const updates = req.body;

    const course = await Course.findOneAndUpdate(
      { courseId },
      updates,
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    res.json({
      message: 'Course updated successfully',
      course
    });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Failed to update course' });
  }
};

export const deleteCourse = async (req: AuthRequest, res: Response) => {
  try {
    const { courseId } = req.params;

    const course = await Course.findOneAndDelete({ courseId });
    if (!course) {
      return res.status(404).json({ message: 'Course not found' });
    }

    // Remove from faculty's courses taught
    await Faculty.findByIdAndUpdate(
      course.instructorId,
      { $pull: { coursesTaught: courseId } }
    );

    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Delete course error:', error);
    res.status(500).json({ message: 'Failed to delete course' });
  }
};

// Validation middleware
export const validateCourse = [
  body('courseId').notEmpty().withMessage('Course ID is required'),
  body('title').notEmpty().withMessage('Title is required'),
  body('credits').isInt({ min: 1, max: 6 }).withMessage('Credits must be between 1 and 6'),
  body('instructorId').notEmpty().withMessage('Instructor ID is required'),
  body('maxCapacity').isInt({ min: 1, max: 300 }).withMessage('Max capacity must be between 1 and 300'),
  body('schedule.day').isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Invalid day'),
  body('schedule.startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid start time format'),
  body('schedule.endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid end time format'),
  body('department').notEmpty().withMessage('Department is required')
];
