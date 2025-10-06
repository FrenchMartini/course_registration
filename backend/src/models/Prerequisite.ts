import mongoose, { Schema } from 'mongoose';
import { IPrerequisite } from '../types';

const prerequisiteSchema = new Schema<IPrerequisite>({
  courseId: {
    type: String,
    required: true,
    ref: 'Course'
  },
  requiredCourseId: {
    type: String,
    required: true,
    ref: 'Course'
  }
}, {
  timestamps: true
});

// Compound index to prevent duplicate prerequisites
prerequisiteSchema.index({ courseId: 1, requiredCourseId: 1 }, { unique: true });

export const Prerequisite = mongoose.model<IPrerequisite>('Prerequisite', prerequisiteSchema);
