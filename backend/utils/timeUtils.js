/**
 * Utility functions for time conversion and schedule collision detection
 * Supports both specific date ranges (fromDate to toDate) and recurring day names
 */

// Convert "HH:MM" (24-hour) string to minutes from midnight
function timeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 0;
  const parts = timeStr.trim().split(':');
  const hours = parseInt(parts[0], 10) || 0;
  const minutes = parseInt(parts[1], 10) || 0;
  return hours * 60 + minutes;
}

/**
 * Check if two date ranges [from1, to1] and [from2, to2] overlap
 */
function datesOverlap(from1, to1, from2, to2) {
  if (!from1 || !from2) return false;
  const f1 = from1.trim();
  const t1 = (to1 || from1).trim();
  const f2 = from2.trim();
  const t2 = (to2 || from2).trim();

  // Lexicographical comparison works for ISO YYYY-MM-DD
  return f1 <= t2 && f2 <= t1;
}

/**
 * Check if two sessions overlap in dates/days and time
 */
function hasEventOverlap(eventA, eventB) {
  if (!eventA || !eventB) return false;

  const s1 = timeToMinutes(eventA.startTime);
  const e1 = timeToMinutes(eventA.endTime);
  const s2 = timeToMinutes(eventB.startTime);
  const e2 = timeToMinutes(eventB.endTime);

  // Time overlap condition: s1 < e2 && s2 < e1
  const isTimeOverlap = s1 < e2 && s2 < e1;
  if (!isTimeOverlap) {
    return false;
  }

  // Check date range overlap if both have fromDate
  if (eventA.fromDate && eventB.fromDate) {
    return datesOverlap(eventA.fromDate, eventA.toDate, eventB.fromDate, eventB.toDate);
  }

  // Check day overlap (e.g. "Monday" === "Monday")
  if (eventA.day && eventB.day) {
    return eventA.day.trim().toLowerCase() === eventB.day.trim().toLowerCase();
  }

  // If one has date and other has day or either is empty, consider potential conflict
  return true;
}

/**
 * Backward compatible function
 */
function hasTimeOverlap(day1, start1, end1, day2, start2, end2) {
  if (!day1 || !day2) return false;
  if (day1.trim().toLowerCase() !== day2.trim().toLowerCase()) {
    return false;
  }
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);
  return s1 < e2 && s2 < e1;
}

module.exports = {
  timeToMinutes,
  datesOverlap,
  hasEventOverlap,
  hasTimeOverlap,
};
