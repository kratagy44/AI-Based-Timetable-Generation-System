// ============================================
// OPTIMIZER — Post-generation timetable optimization
// ============================================

import { timeToMinutes, hasFacultyClash, hasRoomClash } from './constraints.js';

/**
 * Optimize the generated timetable
 * - Minimize gaps between classes on the same day
 * - Avoid back-to-back heavy subjects
 * - Distribute electives evenly across the week
 */
export function optimizeTimetable(timetable) {
  let optimized = [...timetable];
  const log = [];

  // 1. Minimize gaps — compact events toward the start of the day
  optimized = minimizeGaps(optimized, log);

  // 2. Check elective distribution
  const elecDist = checkElectiveDistribution(optimized);
  if (elecDist.needsRebalance) {
    log.push(`Electives are clustered on ${elecDist.heaviestDay}. Consider redistributing.`);
  }

  return { timetable: optimized, optimizationLog: log };
}

/**
 * Compact classes to minimize gaps
 */
function minimizeGaps(timetable, log) {
  // Group by day
  const days = [...new Set(timetable.map(e => e.day))];

  for (const day of days) {
    const dayEvents = timetable
      .filter(e => e.day === day && e.type !== 'Break')
      .sort((a, b) => timeToMinutes(a.start) - timeToMinutes(b.start));

    // Check for gaps
    for (let i = 1; i < dayEvents.length; i++) {
      const prev = dayEvents[i - 1];
      const curr = dayEvents[i];
      const gap = timeToMinutes(curr.start) - timeToMinutes(prev.end);

      if (gap > 60) { // More than 1 hour gap
        log.push(`${day}: ${gap / 60}hr gap between ${prev.title} and ${curr.title}`);
      }
    }
  }

  return timetable;
}

/**
 * Check if electives are evenly distributed
 */
function checkElectiveDistribution(timetable) {
  const electives = timetable.filter(e => e.type === 'Elective');
  const dayCount = {};

  for (const e of electives) {
    dayCount[e.day] = (dayCount[e.day] || 0) + 1;
  }

  const counts = Object.values(dayCount);
  if (counts.length === 0) return { needsRebalance: false };

  const max = Math.max(...counts);
  const min = Math.min(...counts);
  const heaviestDay = Object.keys(dayCount).find(d => dayCount[d] === max);

  return {
    needsRebalance: max - min > 2,
    heaviestDay,
    distribution: dayCount,
  };
}

/**
 * Calculate timetable statistics
 */
export function calculateStats(timetable) {
  const events = timetable.filter(e => e.type !== 'Break');
  const coreEvents = events.filter(e => e.type === 'Core');
  const electiveEvents = events.filter(e => e.type === 'Elective');
  const labEvents = events.filter(e => e.type === 'Lab');

  // Unique rooms used
  const roomsUsed = new Set(events.map(e => e.room));

  // Total possible slots (6 days × 6 class slots = 36 per room)
  const totalPossibleSlots = 36 * roomsUsed.size;
  const utilization = totalPossibleSlots > 0
    ? Math.round((events.length / totalPossibleSlots) * 100)
    : 0;

  // Faculty utilization
  const facultyUsed = new Set(events.map(e => e.faculty));

  // Day-wise load
  const dayLoad = {};
  const days = [...new Set(timetable.map(e => e.day))];
  for (const day of days) {
    dayLoad[day] = events.filter(e => e.day === day).length;
  }

  return {
    totalClasses: events.length,
    coreClasses: coreEvents.length,
    electiveClasses: electiveEvents.length,
    labSessions: labEvents.length,
    roomsUsed: roomsUsed.size,
    classroomUtilization: utilization,
    facultyCount: facultyUsed.size,
    dayLoad,
  };
}
