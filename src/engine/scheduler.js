// ============================================
// SCHEDULER — Constraint-Satisfaction with Backtracking
// ============================================

import { DAYS, TIME_SLOTS, BREAK_SLOTS, SUBJECTS, FACULTY, CLASSROOMS, getFacultyForSubject } from '../data/sampleData.js';
import { canPlaceEvent, isBreakSlot, timeToMinutes, getCurrentCredits } from './constraints.js';

/**
 * Main scheduling function
 * Returns { timetable: Event[], conflicts: ConflictLog[] }
 */
export function generateTimetable(config = {}) {
  const {
    subjects = SUBJECTS,
    faculty = FACULTY,
    classrooms = CLASSROOMS,
    days = DAYS,
    timeSlots = TIME_SLOTS,
    breakSlots = BREAK_SLOTS,
  } = config;

  let timetable = [];
  const conflicts = [];

  // 1. Add break slots to all days
  for (const day of days) {
    for (const brk of breakSlots) {
      timetable.push({
        id: `break-${day}-${brk.start}`,
        day,
        start: brk.start,
        end: brk.end,
        title: brk.title,
        faculty: '—',
        faculty_id: null,
        room: '—',
        subject_id: null,
        type: 'Break',
        isHeavy: false,
      });
    }
  }

  // 2. Prepare scheduling tasks sorted by priority
  const tasks = prepareSchedulingTasks(subjects, faculty);

  // 3. Schedule each task with round-robin day distribution
  const dayIndex = {};
  for (const task of tasks) {
    const result = scheduleTask(timetable, task, days, timeSlots, classrooms, faculty, conflicts, dayIndex);
    timetable = result.timetable;
  }

  return { timetable, conflicts };
}

/**
 * Prepare scheduling tasks
 */
function prepareSchedulingTasks(subjects, faculty) {
  const tasks = [];

  for (const subject of subjects) {
    // Skip lab-only subjects if handled via parent
    if (subject.isLabOnly) {
      const fac = getFacultyForSubject(subject.id);
      if (!fac) continue;

      // Schedule lab as 2-hour block
      tasks.push({
        subjectId: subject.id,
        subjectName: subject.name,
        facultyId: fac.id,
        facultyName: fac.name,
        type: 'Lab',
        isHeavy: false,
        duration: 1, // each lab slot = 1 hour, schedule credits number of them
        isLab: true,
        priority: 3,
        preferMorning: false,
        credits: subject.credits,
        labCredits: subject.credits,
        slotIndex: 0,
      });
      // If credits > 1, add more lab slots
      for (let i = 1; i < subject.credits; i++) {
        tasks.push({
          subjectId: subject.id,
          subjectName: subject.name,
          facultyId: fac.id,
          facultyName: fac.name,
          type: 'Lab',
          isHeavy: false,
          duration: 1,
          isLab: true,
          priority: 3,
          preferMorning: false,
          credits: subject.credits,
          labCredits: subject.credits,
          slotIndex: i,
        });
      }
      continue;
    }

    const fac = getFacultyForSubject(subject.id);
    if (!fac) continue;

    // Theory slots
    for (let i = 0; i < subject.credits; i++) {
      tasks.push({
        subjectId: subject.id,
        subjectName: subject.name,
        facultyId: fac.id,
        facultyName: fac.name,
        type: subject.type === 'Elective' ? 'Elective' : 'Core',
        isHeavy: subject.isHeavy,
        duration: 1,
        isLab: false,
        priority: subject.type === 'Core' ? 1 : 2,
        preferMorning: subject.type === 'Core',
        credits: subject.credits,
        labCredits: subject.labCredits || 0,
        slotIndex: i,
      });
    }

    // Lab slots for subjects that have an associated lab
    if (subject.needsLab && subject.labId) {
      const labFac = getFacultyForSubject(subject.labId) || fac;
      const labCredits = subject.labCredits || 2;
      for (let i = 0; i < labCredits; i++) {
        tasks.push({
          subjectId: subject.labId,
          subjectName: subject.labName,
          facultyId: labFac.id,
          facultyName: labFac.name,
          type: 'Lab',
          isHeavy: false,
          duration: 1,
          isLab: true,
          priority: 3,
          preferMorning: false,
          credits: labCredits,
          labCredits: labCredits,
          slotIndex: i,
        });
      }
    }
  }

  // Sort: Core first, then Elective, then Lab
  tasks.sort((a, b) => a.priority - b.priority);

  return tasks;
}

/**
 * Schedule a single task — distribute evenly across days
 */
function scheduleTask(timetable, task, days, timeSlots, classrooms, faculty, conflicts, dayIndex) {
  const fac = faculty.find(f => f.id === task.facultyId);

  if (!dayIndex[task.subjectId]) {
    dayIndex[task.subjectId] = 0;
  }

  const startDayIdx = dayIndex[task.subjectId] % days.length;
  dayIndex[task.subjectId]++;

  // Get valid slots (non-lunch)
  const validSlots = timeSlots.filter(s => !s.isLunch);

  const candidates = generateCandidates(task, days, validSlots, classrooms, startDayIdx);

  for (const candidate of candidates) {
    const { day, start, end, room } = candidate;

    if (isBreakSlot(start)) continue;

    const event = {
      id: `${task.subjectId}-${day}-${start}`,
      day,
      start,
      end,
      title: task.subjectName,
      faculty: task.facultyName,
      faculty_id: task.facultyId,
      room,
      subject_id: task.subjectId,
      type: task.type,
      isHeavy: task.isHeavy,
    };

    const maxTheory = task.credits;
    const maxLab = task.labCredits;

    // Check if credits are already fulfilled
    if (task.isLab) {
      if (getCurrentCredits(timetable, task.subjectId, true) >= maxLab) {
        return { timetable };
      }
    } else {
      if (getCurrentCredits(timetable, task.subjectId, false) >= maxTheory) {
        return { timetable };
      }
    }

    const check = canPlaceEvent(timetable, event, fac, maxTheory, task.isLab ? maxLab : 0);

    if (check.valid) {
      timetable.push(event);
      return { timetable };
    } else {
      const resolved = resolveConflict(timetable, event, fac, check.reason, candidates, classrooms, conflicts, maxTheory, task.isLab ? maxLab : 0);
      if (resolved.success) {
        timetable = resolved.timetable;
        return { timetable };
      }
    }
  }

  conflicts.push({
    type: 'unresolved',
    message: `Could not schedule ${task.subjectName} (${task.type})`,
    task,
  });

  return { timetable };
}

/**
 * Generate candidate slots with day rotation
 */
function generateCandidates(task, days, timeSlots, classrooms, startDayIdx) {
  const candidates = [];
  const validRooms = task.isLab
    ? classrooms.filter(r => r.type === 'Lab')
    : classrooms.filter(r => r.type === 'Lecture');

  const orderedDays = [];
  for (let i = 0; i < days.length; i++) {
    orderedDays.push(days[(startDayIdx + i) % days.length]);
  }

  for (const day of orderedDays) {
    let orderedSlots = [...timeSlots];

    if (task.preferMorning) {
      orderedSlots.sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));
    } else if (task.isLab) {
      // Labs prefer afternoon slots
      orderedSlots.sort((a, b) => timeToMinutes(b.start) - timeToMinutes(a.start));
    } else {
      // Electives: prefer mid-day/afternoon
      orderedSlots.sort((a, b) => {
        const aPref = Math.abs(timeToMinutes(a.start) - timeToMinutes('13:00'));
        const bPref = Math.abs(timeToMinutes(b.start) - timeToMinutes('13:00'));
        return aPref - bPref;
      });
    }

    for (const slot of orderedSlots) {
      for (const room of validRooms) {
        candidates.push({ day, start: slot.start, end: slot.end, room: room.id });
      }
    }
  }

  return candidates;
}

/**
 * Conflict Resolution
 */
function resolveConflict(timetable, event, faculty, reason, candidates, classrooms, conflicts, maxTheory, maxLab) {
  // Strategy 1: Different room same day/time
  if (reason === 'Classroom conflict') {
    const altRooms = event.type === 'Lab'
      ? classrooms.filter(r => r.type === 'Lab' && r.id !== event.room)
      : classrooms.filter(r => r.type === 'Lecture' && r.id !== event.room);

    for (const room of altRooms) {
      const altEvent = { ...event, room: room.id, id: `${event.subject_id}-${event.day}-${event.start}-${room.id}` };
      const check = canPlaceEvent(timetable, altEvent, faculty, maxTheory, maxLab);
      if (check.valid) {
        timetable.push(altEvent);
        conflicts.push({ type: 'resolved', message: `Reassigned ${event.title} to room ${room.id}` });
        return { success: true, timetable };
      }
    }
  }

  // Strategy 2: Different time same day
  const sameDayCandidates = candidates.filter(c => c.day === event.day && (c.start !== event.start || c.room !== event.room));
  for (const cand of sameDayCandidates) {
    const altEvent = { ...event, start: cand.start, end: cand.end, room: cand.room, id: `${event.subject_id}-${cand.day}-${cand.start}-${cand.room}` };
    const check = canPlaceEvent(timetable, altEvent, faculty, maxTheory, maxLab);
    if (check.valid) {
      timetable.push(altEvent);
      conflicts.push({ type: 'resolved', message: `Shifted ${event.title} to ${cand.start}–${cand.end} on ${event.day}` });
      return { success: true, timetable };
    }
  }

  // Strategy 3: Different day
  const diffDayCandidates = candidates.filter(c => c.day !== event.day);
  for (const cand of diffDayCandidates) {
    const altEvent = { ...event, day: cand.day, start: cand.start, end: cand.end, room: cand.room, id: `${event.subject_id}-${cand.day}-${cand.start}-${cand.room}` };
    const check = canPlaceEvent(timetable, altEvent, faculty, maxTheory, maxLab);
    if (check.valid) {
      timetable.push(altEvent);
      conflicts.push({ type: 'resolved', message: `Moved ${event.title} to ${cand.day} ${cand.start}–${cand.end}` });
      return { success: true, timetable };
    }
  }

  return { success: false, timetable };
}
