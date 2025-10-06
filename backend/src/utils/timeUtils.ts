import { TimeSlot } from '../types';

export const parseTime = (timeString: string): number => {
  const [hours, minutes] = timeString.split(':').map(Number);
  return hours * 60 + minutes; // Convert to minutes since midnight
};

export const doTimeSlotsOverlap = (slot1: TimeSlot, slot2: TimeSlot): boolean => {
  // Only check overlap if they're on the same day
  if (slot1.day !== slot2.day) return false;

  const start1 = parseTime(slot1.startTime);
  const end1 = parseTime(slot1.endTime);
  const start2 = parseTime(slot2.startTime);
  const end2 = parseTime(slot2.endTime);

  // Check if time ranges overlap
  return start1 < end2 && start2 < end1;
};

export const isValidTimeFormat = (timeString: string): boolean => {
  const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
  return timeRegex.test(timeString);
};

export const isTimeBefore = (time1: string, time2: string): boolean => {
  return parseTime(time1) < parseTime(time2);
};
