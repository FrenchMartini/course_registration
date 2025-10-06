import mongoose, { Schema } from 'mongoose';
import { IRegistration } from '../types';

const registrationSchema = new Schema<IRegistration>({
  studentId: {
    type: String,
    required: true,
    ref: 'Student'
  },
  courseId: {
    type: String,
    required: true,
    ref: 'Course'
  },
  sectionId: {
    type: String,
    required: true,
    ref: 'Section'
  },
  semester: {
    type: String,
    required: true,
    trim: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['registered', 'dropped'],
    default: 'registered'
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate registrations
registrationSchema.index({ studentId: 1, courseId: 1, semester: 1 }, { unique: true });
registrationSchema.index({ studentId: 1, semester: 1 });

export const Registration = mongoose.model<IRegistration>('Registration', registrationSchema);
