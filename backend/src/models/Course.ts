import mongoose, { Schema } from 'mongoose';
import { ICourse } from '../types';

const courseSchema = new Schema<ICourse>({
  courseId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  credits: {
    type: Number,
    required: true,
    min: 1,
    max: 6
  },
  instructorId: {
    type: String,
    required: true,
    ref: 'Faculty'
  },
  maxCapacity: {
    type: Number,
    required: true,
    min: 1,
    max: 300
  },
  schedule: {
    day: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    },
    startTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    },
    endTime: {
      type: String,
      required: true,
      match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/
    }
  },
  description: {
    type: String,
    trim: true
  },
  department: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true
});

export const Course = mongoose.model<ICourse>('Course', courseSchema);
