import { Request, Response } from 'express';
import { Student, Registration, Course, Section } from '../models';
import { AuthRequest } from '../middleware/auth';

export const getStudentProfile = async (req: AuthRequest, res: Response) => {
  try {
    const studentId = req.user!.id;

    const student = await Student.findById(studentId).select('-password');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({
      student: {
        id: student._id,
        rollNo: student.rollNo,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        creditsRegistered: student.creditsRegistered,
        completedCourses: student.completedCourses
      }
    });
  } catch (error) {
    console.error('Get student profile error:', error);
    res.status(500).json({ message: 'Failed to fetch student profile' });
  }
};

export const getStudentById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id).select('-password');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({
      student: {
        id: student._id,
        rollNo: student.rollNo,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        creditsRegistered: student.creditsRegistered,
        completedCourses: student.completedCourses
      }
    });
  } catch (error) {
    console.error('Get student by ID error:', error);
    res.status(500).json({ message: 'Failed to fetch student' });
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
    console.error('Get student registrations error:', error);
    res.status(500).json({ message: 'Failed to fetch registrations' });
  }
};

export const getAllStudents = async (req: Request, res: Response) => {
  try {
    const { department, year } = req.query;
    
    let query: any = {};
    if (department) query.department = department;
    if (year) query.year = parseInt(year as string);

    const students = await Student.find(query)
      .select('-password')
      .sort({ rollNo: 1 });

    res.json({
      students: students.map(student => ({
        id: student._id,
        rollNo: student.rollNo,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        creditsRegistered: student.creditsRegistered,
        completedCourses: student.completedCourses
      }))
    });
  } catch (error) {
    console.error('Get all students error:', error);
    res.status(500).json({ message: 'Failed to fetch students' });
  }
};

export const createStudent = async (req: Request, res: Response) => {
  try {
    const { rollNo, name, email, password, department, year } = req.body;

    // Check if student already exists
    const existingStudent = await Student.findOne({ 
      $or: [{ rollNo }, { email }] 
    });
    
    if (existingStudent) {
      return res.status(400).json({ message: 'Student with this roll number or email already exists' });
    }

    const student = new Student({
      rollNo,
      name,
      email,
      password,
      department,
      year,
      creditsRegistered: 0,
      completedCourses: []
    });

    await student.save();

    res.status(201).json({
      message: 'Student created successfully',
      student: {
        id: student._id,
        rollNo: student.rollNo,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        creditsRegistered: student.creditsRegistered
      }
    });
  } catch (error) {
    console.error('Create student error:', error);
    res.status(500).json({ message: 'Failed to create student' });
  }
};

export const updateStudent = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Remove sensitive fields
    delete updates.password;
    delete updates._id;
    delete updates.creditsRegistered;

    const student = await Student.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({
      message: 'Student updated successfully',
      student: {
        id: student._id,
        rollNo: student.rollNo,
        name: student.name,
        email: student.email,
        department: student.department,
        year: student.year,
        creditsRegistered: student.creditsRegistered
      }
    });
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Failed to update student' });
  }
};
