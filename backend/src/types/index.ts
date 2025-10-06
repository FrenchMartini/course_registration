import { Document } from 'mongoose';

export interface IStudent extends Document {
  rollNo: string;
  name: string;
  email: string;
  password: string;
  department: string;
  year: number;
  creditsRegistered: number;
  completedCourses: string[];
}

export interface IFaculty extends Document {
  facultyId: string;
  name: string;
  email: string;
  password: string;
  department: string;
  coursesTaught: string[];
}

export interface IAdmin extends Document {
  adminId: string;
  name: string;
  email: string;
  password: string;
  role: 'super' | 'moderator';
}

export interface ICourse extends Document {
  courseId: string;
  title: string;
  credits: number;
  instructorId: string;
  maxCapacity: number;
  schedule: {
    day: string;
    startTime: string;
    endTime: string;
  };
  description?: string;
  department: string;
}

export interface ISection extends Document {
  sectionId: string;
  courseId: string;
  room: string;
  timing: {
    day: string;
    startTime: string;
    endTime: string;
  };
  instructor: string;
  seatsRemaining: number;
  maxSeats: number;
  semester: string;
}

export interface IRegistration extends Document {
  studentId: string;
  courseId: string;
  sectionId: string;
  semester: string;
  timestamp: Date;
  status: 'registered' | 'dropped';
}

export interface IPrerequisite extends Document {
  courseId: string;
  requiredCourseId: string;
}

export interface JWTPayload {
  id: string;
  role: 'student' | 'faculty' | 'admin';
  email: string;
}

export interface TimeSlot {
  day: string;
  startTime: string;
  endTime: string;
}
