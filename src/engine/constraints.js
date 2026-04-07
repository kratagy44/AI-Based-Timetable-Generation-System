// ============================================
// CONSTRAINTS — Validation functions
// ============================================

/**
 * Check if a faculty member is already assigned in a given day/slot
 */
export function hasFacultyClash(timetable, facultyId, day, start, end) {
  return timetable.some(event =>
    event.faculty_id === facultyId &&
    event.day === day &&
    timesOverlap(event.start, event.end, start, end)
  );
}

/**
 * Check if a room is already occupied in a given day/slot
 */
export function hasRoomClash(timetable, roomId, day, start, end) {
  return timetable.some(event =>
    event.room === roomId &&
    event.day === day &&
    timesOverlap(event.start, event.end, start, end)
  );
}

/**
 * Check if adding this event would exceed credit hours for the subject
 */
export function exceedsCreditHours(timetable, subjectId, maxCredits, isLab = false) {
  const existing = timetable.filter(e =>
    e.subject_id === subjectId &&
    (isLab ? e.type === 'Lab' : e.type !== 'Lab')
  );
  const hours = existing.reduce((sum, e) => {
    return sum + getSlotDuration(e.start, e.end);
  }, 0);
  return hours >= maxCredits;
}

/**
 * Count current credit hours used for a subject
 */
export function getCurrentCredits(timetable, subjectId, isLab = false) {
  const existing = timetable.filter(e =>
    e.subject_id === subjectId &&
    (isLab ? e.type === 'Lab' : e.type !== 'Lab')
  );
  return existing.reduce((sum, e) => sum + getSlotDuration(e.start, e.end), 0);
}

/**
 * Check if a day already has too many classes (workload balance)
 */
export function isDayOverloaded(timetable, day, maxPerDay = 6) {
  const dayEvents = timetable.filter(e => e.day === day && e.type !== 'Break');
  return dayEvents.length >= maxPerDay;
}

/**
 * Check balanced distribution: no subject should appear more than twice on a single day
 */
export function isSubjectOverloadedOnDay(timetable, subjectId, day, max = 2) {
  const count = timetable.filter(e => e.subject_id === subjectId && e.day === day).length;
  return count >= max;
}

/**
 * Check if faculty is available at a given time
 */
export function isFacultyAvailable(faculty, day, start, end) {
  if (!faculty.availability || !faculty.availability[day]) return false;
  return faculty.availability[day].some(slot =>
    timeToMinutes(slot.start) <= timeToMinutes(start) &&
    timeToMinutes(slot.end) >= timeToMinutes(end)
  );
}

/**
 * Check all constraints for placing an event
 */
export function canPlaceEvent(timetable, event, faculty, maxCreditsTheory, maxCreditsLab) {
  const { day, start, end, room, subject_id, faculty_id, type } = event;

  // 1. Faculty clash
  if (hasFacultyClash(timetable, faculty_id, day, start, end)) {
    return { valid: false, reason: 'Faculty time clash' };
  }

  // 2. Room clash
  if (hasRoomClash(timetable, room, day, start, end)) {
    return { valid: false, reason: 'Classroom conflict' };
  }

  // 3. Credit hours
  const isLab = type === 'Lab';
  const maxCredits = isLab ? maxCreditsLab : maxCreditsTheory;
  if (exceedsCreditHours(timetable, subject_id, maxCredits, isLab)) {
    return { valid: false, reason: 'Credit hours exceeded' };
  }

  // 4. Faculty availability
  if (faculty && !isFacultyAvailable(faculty, day, start, end)) {
    return { valid: false, reason: 'Faculty not available' };
  }

  // 5. Day overload
  if (isDayOverloaded(timetable, day)) {
    return { valid: false, reason: 'Day overloaded' };
  }

  // 6. Subject overloaded on day
  if (isSubjectOverloadedOnDay(timetable, subject_id, day)) {
    return { valid: false, reason: 'Subject already appears twice on this day' };
  }

  return { valid: true };
}

// --- Utility helpers ---

export function timesOverlap(start1, end1, start2, end2) {
  const s1 = timeToMinutes(start1);
  const e1 = timeToMinutes(end1);
  const s2 = timeToMinutes(start2);
  const e2 = timeToMinutes(end2);
  return s1 < e2 && s2 < e1;
}

export function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

export function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function getSlotDuration(start, end) {
  return (timeToMinutes(end) - timeToMinutes(start)) / 60;
}

export function addHour(time, hours) {
  return minutesToTime(timeToMinutes(time) + hours * 60);
}

export function isBreakSlot(start) {
  return start === '11:00';
}
