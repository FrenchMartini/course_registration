import { Student, Course, Section, Registration, Prerequisite } from '../models';
import { doTimeSlotsOverlap } from './timeUtils';
import { TimeSlot } from '../types';

export const MAX_CREDITS_PER_SEMESTER = 24;

export const checkPrerequisites = async (studentId: string, courseId: string): Promise<boolean> => {
  try {
    const prerequisites = await Prerequisite.find({ courseId });
    
    if (prerequisites.length === 0) {
      return true; // No prerequisites required
    }

    const student = await Student.findById(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    const requiredCourseIds = prerequisites.map(prereq => prereq.requiredCourseId);
    const hasAllPrerequisites = requiredCourseIds.every(requiredCourseId => 
      student.completedCourses.includes(requiredCourseId)
    );

    return hasAllPrerequisites;
  } catch (error) {
    console.error('Error checking prerequisites:', error);
    return false;
  }
};

export const checkTimeConflicts = async (studentId: string, courseId: string, semester: string): Promise<boolean> => {
  try {
    // Get the new course's timing
    const newSection = await Section.findOne({ courseId, semester });
    if (!newSection) {
      throw new Error('Section not found');
    }

    // Get all registered courses for the student in the same semester
    const registrations = await Registration.find({ 
      studentId, 
      semester, 
      status: 'registered' 
    }).populate('sectionId');

    for (const registration of registrations) {
      const existingSection = registration.sectionId as any;
      if (!existingSection) continue;

      const newTiming: TimeSlot = {
        day: newSection.timing.day,
        startTime: newSection.timing.startTime,
        endTime: newSection.timing.endTime
      };

      const existingTiming: TimeSlot = {
        day: existingSection.timing.day,
        startTime: existingSection.timing.startTime,
        endTime: existingSection.timing.endTime
      };

      if (doTimeSlotsOverlap(newTiming, existingTiming)) {
        return false; // Time conflict found
      }
    }

    return true; // No time conflicts
  } catch (error) {
    console.error('Error checking time conflicts:', error);
    return false;
  }
};

export const checkCreditLimit = async (studentId: string, courseId: string, semester: string): Promise<boolean> => {
  try {
    const student = await Student.findById(studentId);
    if (!student) {
      throw new Error('Student not found');
    }

    const course = await Course.findOne({ courseId });
    if (!course) {
      throw new Error('Course not found');
    }

    // Get current registered credits for the semester
    const registrations = await Registration.find({ 
      studentId, 
      semester, 
      status: 'registered' 
    }).populate('courseId');

    const currentCredits = registrations.reduce((total, reg) => {
      const course = reg.courseId as any;
      return total + (course?.credits || 0);
    }, 0);

    const newCredits = currentCredits + course.credits;

    return newCredits <= MAX_CREDITS_PER_SEMESTER;
  } catch (error) {
    console.error('Error checking credit limit:', error);
    return false;
  }
};

export const checkSeatAvailability = async (sectionId: string): Promise<boolean> => {
  try {
    const section = await Section.findById(sectionId);
    if (!section) {
      throw new Error('Section not found');
    }

    return section.seatsRemaining > 0;
  } catch (error) {
    console.error('Error checking seat availability:', error);
    return false;
  }
};

export const checkDuplicateRegistration = async (studentId: string, courseId: string, semester: string): Promise<boolean> => {
  try {
    const existingRegistration = await Registration.findOne({
      studentId,
      courseId,
      semester,
      status: 'registered'
    });

    return !existingRegistration; // Returns true if no duplicate found
  } catch (error) {
    console.error('Error checking duplicate registration:', error);
    return false;
  }
};
