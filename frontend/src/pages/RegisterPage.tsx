import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowLeft, Calendar, Clock, Users, CheckCircle } from 'lucide-react';
import { coursesAPI, registrationAPI } from '../services/api';

const registerSchema = z.object({
  sectionId: z.string().min(1, 'Please select a section'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

const RegisterPage: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const queryClient = useQueryClient();

  const { data: courseData, isLoading } = useQuery({
    queryKey: ['course', courseId],
    queryFn: () => coursesAPI.getCourseById(courseId!, 'Fall-2024'),
    enabled: !!courseId,
  });

  const registerMutation = useMutation({
    mutationFn: registrationAPI.registerForCourse,
    onSuccess: () => {
      setSuccess(true);
      queryClient.invalidateQueries({ queryKey: ['myRegistrations'] });
      setTimeout(() => {
        navigate('/dashboard');
      }, 2000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Registration failed');
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    if (!courseId) return;
    
    setError('');
    registerMutation.mutate({
      courseId,
      sectionId: data.sectionId,
      semester: 'Fall-2024',
    });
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

  const course = courseData?.course;
  if (!course) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900">Course not found</h2>
        <button
          onClick={() => navigate('/courses')}
          className="btn btn-secondary mt-4"
        >
          Back to Courses
        </button>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card text-center">
          <CheckCircle className="mx-auto h-12 w-12 text-green-600 mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Registration Successful!
          </h2>
          <p className="text-gray-600 mb-4">
            You have successfully registered for {course.title}
          </p>
          <p className="text-sm text-gray-500">
            Redirecting to dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => navigate('/courses')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Courses</span>
        </button>
      </div>

      {/* Course Information */}
      <div className="card">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{course.title}</h1>
            <p className="text-lg text-gray-600">{course.courseId} • {course.credits} credits</p>
          </div>
          <span className={`px-3 py-1 text-sm font-medium rounded-full ${getDayColor(course.schedule.day)}`}>
            {course.schedule.day}
          </span>
        </div>

        <p className="text-gray-700 mb-6">
          {course.description || 'No description available'}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Course Details</h3>
            <div className="space-y-2">
              <div className="flex items-center text-sm text-gray-600">
                <Users className="h-4 w-4 mr-2" />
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
          </div>

          <div>
            <h3 className="font-semibold text-gray-900 mb-3">Schedule</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="font-medium">{course.schedule.day}</span>
                <span className="text-sm text-gray-600">
                  {formatTime(course.schedule.startTime)} - {formatTime(course.schedule.endTime)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Registration Form */}
      {course.sections && course.sections.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Select a Section
          </h2>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-3">
              {course.sections.map((section) => (
                <label
                  key={section._id}
                  className={`block p-4 border rounded-lg cursor-pointer transition-colors ${
                    section.seatsRemaining > 0
                      ? 'border-gray-200 hover:border-primary-300 hover:bg-primary-50'
                      : 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <input
                    {...register('sectionId')}
                    type="radio"
                    value={section._id}
                    disabled={section.seatsRemaining === 0}
                    className="sr-only"
                  />
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium text-gray-900">
                          {section.sectionId}
                        </h3>
                        <span className="text-sm text-gray-600">
                          Room: {section.room}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center space-x-4 text-sm text-gray-600">
                        <span>
                          {formatTime(section.timing.startTime)} - {formatTime(section.timing.endTime)}
                        </span>
                        <span>
                          {section.seatsRemaining}/{section.maxSeats} seats available
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      {section.seatsRemaining > 0 ? (
                        <span className="text-sm text-green-600 font-medium">
                          Available
                        </span>
                      ) : (
                        <span className="text-sm text-red-600 font-medium">
                          Full
                        </span>
                      )}
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {errors.sectionId && (
              <p className="text-sm text-red-600">{errors.sectionId.message}</p>
            )}

            {error && (
              <div className="rounded-md bg-red-50 p-4">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={() => navigate('/courses')}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting || registerMutation.isPending}
                className="btn btn-primary"
              >
                {isSubmitting || registerMutation.isPending ? 'Registering...' : 'Register for Course'}
              </button>
            </div>
          </form>
        </div>
      )}

      {(!course.sections || course.sections.length === 0) && (
        <div className="card text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No sections available
          </h3>
          <p className="text-gray-600 mb-4">
            There are no sections available for this course in the current semester.
          </p>
          <button
            onClick={() => navigate('/courses')}
            className="btn btn-secondary"
          >
            Back to Courses
          </button>
        </div>
      )}
    </div>
  );
};

export default RegisterPage;
