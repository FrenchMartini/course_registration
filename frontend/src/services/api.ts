import axios from 'axios';
import { LoginRequest, LoginResponse, RegisterCourseRequest, Course, Section, Registration, User } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  loginStudent: (data: LoginRequest): Promise<LoginResponse> =>
    api.post('/auth/student/login', data).then(res => res.data),
    
  loginFaculty: (data: LoginRequest): Promise<LoginResponse> =>
    api.post('/auth/faculty/login', data).then(res => res.data),
    
  loginAdmin: (data: LoginRequest): Promise<LoginResponse> =>
    api.post('/auth/admin/login', data).then(res => res.data),
    
  getCurrentUser: (): Promise<{ user: User }> =>
    api.get('/auth/me').then(res => res.data),
};

// Courses API
export const coursesAPI = {
  getAllCourses: (params?: { semester?: string; department?: string }): Promise<{ courses: Course[] }> =>
    api.get('/courses', { params }).then(res => res.data),
    
  getCourseById: (courseId: string, semester?: string): Promise<{ course: Course }> =>
    api.get(`/courses/${courseId}`, { params: { semester } }).then(res => res.data),
    
  createCourse: (data: Partial<Course>): Promise<{ course: Course }> =>
    api.post('/courses', data).then(res => res.data),
    
  updateCourse: (courseId: string, data: Partial<Course>): Promise<{ course: Course }> =>
    api.put(`/courses/${courseId}`, data).then(res => res.data),
    
  deleteCourse: (courseId: string): Promise<{ message: string }> =>
    api.delete(`/courses/${courseId}`).then(res => res.data),
};

// Sections API
export const sectionsAPI = {
  getAllSections: (params?: { courseId?: string; semester?: string; instructor?: string }): Promise<{ sections: Section[] }> =>
    api.get('/sections', { params }).then(res => res.data),
    
  getSectionById: (sectionId: string): Promise<{ section: Section }> =>
    api.get(`/sections/${sectionId}`).then(res => res.data),
    
  createSection: (data: Partial<Section>): Promise<{ section: Section }> =>
    api.post('/sections', data).then(res => res.data),
    
  updateSection: (sectionId: string, data: Partial<Section>): Promise<{ section: Section }> =>
    api.put(`/sections/${sectionId}`, data).then(res => res.data),
    
  deleteSection: (sectionId: string): Promise<{ message: string }> =>
    api.delete(`/sections/${sectionId}`).then(res => res.data),
};

// Registration API
export const registrationAPI = {
  registerForCourse: (data: RegisterCourseRequest): Promise<{ registration: Registration }> =>
    api.post('/registration/register', data).then(res => res.data),
    
  dropCourse: (registrationId: string): Promise<{ message: string }> =>
    api.delete(`/registration/${registrationId}`).then(res => res.data),
    
  getMyRegistrations: (semester?: string): Promise<{ registrations: Registration[] }> =>
    api.get('/registration/my-registrations', { params: { semester } }).then(res => res.data),
};

// Students API
export const studentsAPI = {
  getStudentProfile: (): Promise<{ student: User }> =>
    api.get('/students/profile').then(res => res.data),
    
  getStudentById: (id: string): Promise<{ student: User }> =>
    api.get(`/students/${id}`).then(res => res.data),
    
  getAllStudents: (params?: { department?: string; year?: number }): Promise<{ students: User[] }> =>
    api.get('/students', { params }).then(res => res.data),
    
  createStudent: (data: Partial<User>): Promise<{ student: User }> =>
    api.post('/students', data).then(res => res.data),
    
  updateStudent: (id: string, data: Partial<User>): Promise<{ student: User }> =>
    api.put(`/students/${id}`, data).then(res => res.data),
};

export default api;
