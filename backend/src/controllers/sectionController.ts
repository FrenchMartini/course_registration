import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { Section, Course, Faculty } from '../models';
import { AuthRequest } from '../middleware/auth';

export const getAllSections = async (req: Request, res: Response) => {
  try {
    const { courseId, semester, instructor } = req.query;
    
    let query: any = {};
    if (courseId) query.courseId = courseId;
    if (semester) query.semester = semester;
    if (instructor) query.instructor = instructor;

    const sections = await Section.find(query)
      .populate('courseId', 'courseId title credits department')
      .populate('instructor', 'name facultyId department')
      .sort({ sectionId: 1 });

    res.json({
      sections
    });
  } catch (error) {
    console.error('Get sections error:', error);
    res.status(500).json({ message: 'Failed to fetch sections' });
  }
};

export const getSectionById = async (req: Request, res: Response) => {
  try {
    const { sectionId } = req.params;

    const section = await Section.findById(sectionId)
      .populate('courseId', 'courseId title credits department')
      .populate('instructor', 'name facultyId department');

    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    res.json({ section });
  } catch (error) {
    console.error('Get section error:', error);
    res.status(500).json({ message: 'Failed to fetch section' });
  }
};

export const createSection = async (req: AuthRequest, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { 
      sectionId, 
      courseId, 
      room, 
      timing, 
      instructor, 
      maxSeats, 
      semester 
    } = req.body;

    // Check if course exists
    const course = await Course.findOne({ courseId });
    if (!course) {
      return res.status(400).json({ message: 'Course not found' });
    }

    // Check if instructor exists
    const instructorDoc = await Faculty.findOne({ facultyId: instructor });
    if (!instructorDoc) {
      return res.status(400).json({ message: 'Instructor not found' });
    }

    // Check if section already exists
    const existingSection = await Section.findOne({ sectionId });
    if (existingSection) {
      return res.status(400).json({ message: 'Section already exists' });
    }

    const section = new Section({
      sectionId,
      courseId,
      room,
      timing,
      instructor: instructorDoc._id,
      seatsRemaining: maxSeats,
      maxSeats,
      semester
    });

    await section.save();

    res.status(201).json({
      message: 'Section created successfully',
      section
    });
  } catch (error) {
    console.error('Create section error:', error);
    res.status(500).json({ message: 'Failed to create section' });
  }
};

export const updateSection = async (req: AuthRequest, res: Response) => {
  try {
    const { sectionId } = req.params;
    const updates = req.body;

    // Prevent updating seats remaining directly
    if ('seatsRemaining' in updates) {
      delete updates.seatsRemaining;
    }

    const section = await Section.findByIdAndUpdate(
      sectionId,
      updates,
      { new: true, runValidators: true }
    );

    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    res.json({
      message: 'Section updated successfully',
      section
    });
  } catch (error) {
    console.error('Update section error:', error);
    res.status(500).json({ message: 'Failed to update section' });
  }
};

export const deleteSection = async (req: AuthRequest, res: Response) => {
  try {
    const { sectionId } = req.params;

    const section = await Section.findByIdAndDelete(sectionId);
    if (!section) {
      return res.status(404).json({ message: 'Section not found' });
    }

    res.json({ message: 'Section deleted successfully' });
  } catch (error) {
    console.error('Delete section error:', error);
    res.status(500).json({ message: 'Failed to delete section' });
  }
};

// Validation middleware
export const validateSection = [
  body('sectionId').notEmpty().withMessage('Section ID is required'),
  body('courseId').notEmpty().withMessage('Course ID is required'),
  body('room').notEmpty().withMessage('Room is required'),
  body('timing.day').isIn(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'])
    .withMessage('Invalid day'),
  body('timing.startTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid start time format'),
  body('timing.endTime').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Invalid end time format'),
  body('instructor').notEmpty().withMessage('Instructor is required'),
  body('maxSeats').isInt({ min: 1 }).withMessage('Max seats must be at least 1'),
  body('semester').notEmpty().withMessage('Semester is required')
];
