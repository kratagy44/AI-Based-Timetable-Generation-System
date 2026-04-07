// ============================================
// SAMPLE DATA — Matching Department of Computer Engineering VI-B
// ============================================

export const DEPARTMENT = 'Department of Computer Engineering';
export const SECTION = 'VI-B';
export const DEFAULT_ROOM = '1104';

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = { Monday: 'Mo', Tuesday: 'Tu', Wednesday: 'We', Thursday: 'Th', Friday: 'Fr', Saturday: 'Sa' };

export const TIME_SLOTS = [
  { slot: 1, start: '08:00', end: '09:00' },
  { slot: 2, start: '09:00', end: '10:00' },
  { slot: 3, start: '10:00', end: '11:00' },
  { slot: 'L', start: '11:00', end: '11:50', isLunch: true },
  { slot: 4, start: '11:50', end: '12:50' },
  { slot: 5, start: '12:50', end: '13:50' },
  { slot: 6, start: '13:50', end: '14:50' },
];

export const BREAK_SLOTS = [
  { start: '11:00', end: '11:50', title: 'Lunch Break' },
];

// Subjects with credit hours, type, and codes matching the timetable image
export const SUBJECTS = [
  // Core Subjects
  { id: '6CS4-04', name: 'CAO', fullName: 'Computer Architecture & Organization', credits: 3, type: 'Core', isHeavy: true, needsLab: false },
  { id: '6CS4-03', name: 'ISS', fullName: 'Information & System Security', credits: 3, type: 'Core', isHeavy: true, needsLab: false },
  { id: '6CS3-01', name: 'DIP', fullName: 'Digital Image Processing', credits: 3, type: 'Core', isHeavy: true, needsLab: true, labId: '6CS4-21', labName: 'DIP LAB', labCredits: 2 },
  { id: '6CS4-06', name: 'CC', fullName: 'Cloud Computing', credits: 3, type: 'Core', isHeavy: false, needsLab: false },
  { id: '6CS4-05', name: 'AI', fullName: 'Artificial Intelligence', credits: 3, type: 'Core', isHeavy: true, needsLab: false },
  { id: '6CS4-02', name: 'ML', fullName: 'Machine Learning', credits: 3, type: 'Core', isHeavy: true, needsLab: true, labId: '6CS4-22', labName: 'ML LAB', labCredits: 2 },

  // Electives / Open Electives (NEP 2020)
  { id: '6CS5-13', name: 'EERP', fullName: 'ERP Systems', credits: 2, type: 'Elective', isHeavy: false, needsLab: false },
  { id: '6CS5-11', name: 'DS', fullName: 'Data Science', credits: 2, type: 'Elective', isHeavy: false, needsLab: false },
  { id: '6NSP', name: 'NSP', fullName: 'National Service Program', credits: 2, type: 'Elective', isHeavy: false, needsLab: false },

  // Lab-only subjects
  { id: '6CS4-24', name: 'MAD LAB', fullName: 'Mobile App Development Lab', credits: 2, type: 'Lab', isHeavy: false, needsLab: false, isLabOnly: true },
  { id: '6CS4-23', name: 'Python LAB', fullName: 'Python Programming Lab', credits: 2, type: 'Lab', isHeavy: false, needsLab: false, isLabOnly: true },
];

// Faculty members matching the timetable
export const FACULTY = [
  { id: 'F01', name: 'ABHISHEK SHARMA', department: 'CSE', subjects: ['6CS4-04', '6CS4-24'] },
  { id: 'F02', name: 'ROHIT CHHABRA', department: 'CSE', subjects: ['6CS4-03'] },
  { id: 'F03', name: 'GEETIKA MATHUR', department: 'CSE', subjects: ['6CS3-01', '6CS4-21'] },
  { id: 'F04', name: 'SACHIN JAIN', department: 'CSE', subjects: ['6CS4-05', '6NSP', '6CS4-23'] },
  { id: 'F05', name: 'RICHA UPADHYAY', department: 'CSE', subjects: ['6CS4-06', '6CS5-11'] },
  { id: 'F06', name: 'HARSHITA VIRWANI', department: 'CSE', subjects: ['6CS4-02', '6CS4-22'] },
  { id: 'F07', name: 'ROHIT SINGH RAJPUT', department: 'CSE', subjects: ['6CS5-13'] },
  { id: 'F08', name: 'SONAM GOUR', department: 'CSE', subjects: ['6CS5-13'] },
];

// Classrooms
export const CLASSROOMS = [
  { id: '1104', capacity: 60, type: 'Lecture', hasProjector: true },
  { id: '1105', capacity: 60, type: 'Lecture', hasProjector: true },
  { id: '1107', capacity: 50, type: 'Lecture', hasProjector: true },
  { id: '1201', capacity: 40, type: 'Lab', hasProjector: true },
  { id: '1101A', capacity: 30, type: 'Lab', hasProjector: true },
  { id: '2105', capacity: 30, type: 'Lab', hasProjector: true },
  { id: '2107', capacity: 30, type: 'Lab', hasProjector: false },
];

// Student elective choices
export const ELECTIVE_CHOICES = [
  { subjectId: '6CS5-13', studentCount: 45 },
  { subjectId: '6CS5-11', studentCount: 35 },
  { subjectId: '6NSP', studentCount: 40 },
];

// Generate full availability for all faculty
function generateFullAvailability() {
  const availability = {};
  for (const day of DAYS) {
    availability[day] = TIME_SLOTS
      .filter(slot => !slot.isLunch)
      .map(slot => ({ start: slot.start, end: slot.end }));
  }
  return availability;
}

// Assign availability to all faculty
FACULTY.forEach(f => {
  f.availability = generateFullAvailability();
});

// Get faculty member for a subject
export function getFacultyForSubject(subjectId) {
  return FACULTY.find(f => f.subjects.includes(subjectId));
}

// Get subject by ID
export function getSubjectById(id) {
  return SUBJECTS.find(s => s.id === id);
}

// Get classroom by ID
export function getClassroomById(id) {
  return CLASSROOMS.find(r => r.id === id);
}
