import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Users, Calendar, Clock } from 'lucide-react';
import { sectionsAPI } from '../services/api';
import { useAuth } from '../hooks/useAuth';

const FacultyPage: React.FC = () => {
  const { user } = useAuth();
  const [selectedSemester, setSelectedSemester] = useState('Fall-2024');

  const { data: sectionsData, isLoading } = useQuery({
    queryKey: ['sections', selectedSemester],
    queryFn: () => sectionsAPI.getAllSections({ 
      semester: selectedSemester,
      instructor: user?.facultyId 
    }),
  });

  const sections = sectionsData?.sections || [];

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
          <h1 className="text-2xl font-bold text-gray-900">Manage Sections</h1>
          <p className="mt-1 text-sm text-gray-600">
            Manage your course sections and view enrollment
          </p>
        </div>
        
        <div className="flex items-center space-x-4">
          <select
            value={selectedSemester}
            onChange={(e) => setSelectedSemester(e.target.value)}
            className="input"
          >
            <option value="Fall-2024">Fall 2024</option>
            <option value="Spring-2025">Spring 2025</option>
            <option value="Summer-2025">Summer 2025</option>
          </select>
          
          <button className="btn btn-primary flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Section</span>
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calendar className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Sections</p>
              <p className="text-2xl font-semibold text-gray-900">{sections.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Users className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Enrollment</p>
              <p className="text-2xl font-semibold text-gray-900">
                {sections.reduce((sum, section) => sum + (section.maxSeats - section.seatsRemaining), 0)}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Available Seats</p>
              <p className="text-2xl font-semibold text-gray-900">
                {sections.reduce((sum, section) => sum + section.seatsRemaining, 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Sections List */}
      <div className="space-y-4">
        {sections.length > 0 ? (
          sections.map((section) => (
            <div key={section._id} className="card">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {section.courseId?.title || 'Unknown Course'}
                    </h3>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getDayColor(section.timing.day)}`}>
                      {section.timing.day}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">
                    {section.courseId?.courseId} • {section.courseId?.credits} credits
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>Section: {section.sectionId}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      <span>Room: {section.room}</span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Clock className="h-4 w-4 mr-2" />
                      <span>
                        {formatTime(section.timing.startTime)} - {formatTime(section.timing.endTime)}
                      </span>
                    </div>
                    <div className="flex items-center text-gray-600">
                      <Users className="h-4 w-4 mr-2" />
                      <span>
                        {section.maxSeats - section.seatsRemaining}/{section.maxSeats} enrolled
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 ml-4">
                  <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                    <Edit className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Enrollment Progress */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                  <span>Enrollment Progress</span>
                  <span>
                    {Math.round(((section.maxSeats - section.seatsRemaining) / section.maxSeats) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${((section.maxSeats - section.seatsRemaining) / section.maxSeats) * 100}%`,
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="card text-center py-12">
            <Calendar className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No sections found
            </h3>
            <p className="text-gray-600 mb-4">
              You don't have any sections assigned for {selectedSemester}
            </p>
            <button className="btn btn-primary flex items-center space-x-2 mx-auto">
              <Plus className="h-4 w-4" />
              <span>Create First Section</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default FacultyPage;
