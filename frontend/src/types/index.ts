export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'faculty' | 'admin';
  rollNo?: string;
  facultyId?: string;
  adminId?: string;
  department?: string;
  year?: number;
  creditsRegistered?: number;
  completedCourses?: string[];
  coursesTaught?: string[];
}

export interface Course {
  _id: string;
  courseId: string;
  title: string;
  credits: number;
  instructorId: {
    _id: string;
    name: string;
    facultyId: string;
    department: string;
  };
  maxCapacity: number;
  schedule: {
    day: string;
    startTime: string;
    endTime: string;
  };
  description?: string;
  department: string;
  sections?: Section[];
}

export interface Section {
  _id: string;
  sectionId: string;
  courseId: string;
  room: string;
  timing: {
    day: string;
    startTime: string;
    endTime: string;
  };
  instructor: {
    _id: string;
    name: string;
    facultyId: string;
    department: string;
  };
  seatsRemaining: number;
  maxSeats: number;
  semester: string;
}

export interface Registration {
  _id: string;
  studentId: string;
  courseId: string;
  sectionId: string;
  semester: string;
  timestamp: string;
  status: 'registered' | 'dropped';
  course?: Course;
  section?: Section;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface RegisterCourseRequest {
  courseId: string;
  sectionId: string;
  semester: string;
}

export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
}
