import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Search, Filter, Calendar, Clock, Users, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { coursesAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const CoursesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('Fall-2024');
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: coursesData, isLoading } = useQuery({
    queryKey: ['courses', selectedSemester],
    queryFn: () => coursesAPI.getAllCourses({ semester: selectedSemester }),
  });

  const courses = coursesData?.courses || [];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.courseId.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = !selectedDepartment || course.department === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  const departments = Array.from(new Set(courses.map(course => course.department)));

  const handleRegister = (courseId: string) => {
    if (user?.role === 'student') {
      navigate(`/register/${courseId}`);
    }
  };

  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const getDayColor = (day: string) => {
    const colors = {
      Monday: 'bg-blue-100 text-blue-800',
      Tuesday: 'bg-green-100 text-green-800',
      Wednesday: 'bg-yellow-100 text-yellow-800',
      Thursday: 'bg-purple-100 text-purple-800',
      Friday: 'bg-red-100 text-red-800',
      Saturday: 'bg-gray-100 text-gray-800',
      Sunday: 'bg-indigo-100 text-indigo-800',
    };
    return colors[day as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="mt-1 text-sm text-gray-600">
            Browse and register for available courses
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input pl-10"
            />
          </div>

          {/* Department Filter */}
          <div>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
              className="input"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>

          {/* Semester Filter */}
          <div>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              className="input"
            >
              <option value="Fall-2024">Fall 2024</option>
              <option value="Spring-2025">Spring 2025</option>
              <option value="Summer-2025">Summer 2025</option>
            </select>
          </div>

          {/* Results Count */}
          <div className="flex items-center text-sm text-gray-600">
            <Filter className="h-4 w-4 mr-2" />
            {filteredCourses.length} courses found
          </div>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredCourses.map((course) => (
          <div key={course._id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {course.title}
                </h3>
                <p className="text-sm text-gray-600">
                  {course.courseId} • {course.credits} credits
                </p>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDayColor(course.schedule.day)}`}>
                {course.schedule.day}
              </span>
            </div>

            <p className="text-gray-700 mb-4">
              {course.description || 'No description available'}
            </p>

            {/* Course Details */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center text-sm text-gray-600">
                <GraduationCap className="h-4 w-4 mr-2" />
                <span>Instructor: {course.instructorId.name}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Calendar className="h-4 w-4 mr-2" />
                <span>Department: {course.department}</span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Clock className="h-4 w-4 mr-2" />
                <span>
                  {formatTime(course.schedule.startTime)} - {formatTime(course.schedule.endTime)}
                </span>
              </div>
              <div className="flex items-center text-sm text-gray-600">
                <Users className="h-4 w-4 mr-2" />
                <span>Max Capacity: {course.maxCapacity}</span>
              </div>
            </div>

            {/* Sections */}
            {course.sections && course.sections.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Available Sections:</h4>
                <div className="space-y-2">
                  {course.sections.map((section) => (
                    <div key={section._id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <div>
                        <p className="text-sm font-medium">{section.sectionId}</p>
                        <p className="text-xs text-gray-600">Room: {section.room}</p>
                      </div>
                      <div className="text-sm text-gray-600">
                        <p>{section.seatsRemaining}/{section.maxSeats} seats</p>
                        <p className="text-xs">
                          {formatTime(section.timing.startTime)} - {formatTime(section.timing.endTime)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                {course.sections?.reduce((sum, section) => sum + section.seatsRemaining, 0) || 0} seats available
              </div>
              {user?.role === 'student' && (
                <button
                  onClick={() => handleRegister(course.courseId)}
                  className="btn btn-primary"
                >
                  Register
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No courses found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search criteria
          </p>
        </div>
      )}
    </div>
  );
};

export default CoursesPage;
