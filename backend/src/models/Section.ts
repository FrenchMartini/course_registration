import mongoose, { Schema } from 'mongoose';
import { ISection } from '../types';

const sectionSchema = new Schema<ISection>({
  sectionId: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  courseId: {
    type: String,
    required: true,
    ref: 'Course'
  },
  room: {
    type: String,
    required: true,
    trim: true
  },
  timing: {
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
  instructor: {
    type: String,
    required: true,
    ref: 'Faculty'
  },
  seatsRemaining: {
    type: Number,
    required: true,
    min: 0
  },
  maxSeats: {
    type: Number,
    required: true,
    min: 1
  },
  semester: {
    type: String,
    required: true,
    trim: true
  }
}, {
  timestamps: true
});

// Index for efficient querying
sectionSchema.index({ courseId: 1, semester: 1 });

export const Section = mongoose.model<ISection>('Section', sectionSchema);
