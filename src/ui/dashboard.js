// ============================================
// DASHBOARD UI
// ============================================

import { SUBJECTS, FACULTY, CLASSROOMS, ELECTIVE_CHOICES, DEPARTMENT, SECTION } from '../data/sampleData.js';

export function renderDashboard(container, state) {
  const stats = state.stats;
  const hasGenerated = state.timetable && state.timetable.length > 0;

  const coreCount = SUBJECTS.filter(s => s.type === 'Core').length;
  const electiveCount = SUBJECTS.filter(s => s.type === 'Elective').length;
  const labCount = SUBJECTS.filter(s => s.type === 'Lab' || s.needsLab).length;
  const totalCredits = SUBJECTS.reduce((s, sub) => s + sub.credits, 0);

  container.innerHTML = `
    <div class="dashboard__hero">
      <h2>AI-Powered Timetable Generator</h2>
      <p>Generate conflict-free academic schedules for <strong>${DEPARTMENT} — ${SECTION}</strong> with intelligent constraint satisfaction and NEP 2020 multidisciplinary elective support.</p>
      <div class="dashboard__actions">
        <button class="btn btn--primary btn--generate" id="btn-generate">
          <span class="material-symbols-rounded">auto_awesome</span>
          <span>${hasGenerated ? 'Regenerate Timetable' : 'Generate Timetable'}</span>
        </button>
        <button class="btn btn--secondary" id="btn-load-sample">
          <span class="material-symbols-rounded">database</span>
          <span>View Configuration</span>
        </button>
      </div>
    </div>

    ${hasGenerated ? renderGeneratedStats(stats, state.conflicts) : renderPreviewStats(coreCount, electiveCount, labCount, totalCredits)}

    ${hasGenerated && state.conflicts && state.conflicts.length > 0 ? renderConflictLog(state.conflicts) : ''}
  `;

  if (hasGenerated) {
    animateCounters(container);
  }
}

function renderPreviewStats(coreCount, electiveCount, labCount, totalCredits) {
  return `
    <div class="stats-grid">
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--core">
          <span class="material-symbols-rounded">menu_book</span>
        </div>
        <div class="stat-card__value">${coreCount}</div>
        <div class="stat-card__label">Core Subjects</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--elective">
          <span class="material-symbols-rounded">diversity_3</span>
        </div>
        <div class="stat-card__value">${electiveCount}</div>
        <div class="stat-card__label">NEP 2020 Electives</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--lab">
          <span class="material-symbols-rounded">science</span>
        </div>
        <div class="stat-card__value">${labCount}</div>
        <div class="stat-card__label">Lab Subjects</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--info">
          <span class="material-symbols-rounded">group</span>
        </div>
        <div class="stat-card__value">${FACULTY.length}</div>
        <div class="stat-card__label">Faculty Members</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--info">
          <span class="material-symbols-rounded">meeting_room</span>
        </div>
        <div class="stat-card__value">${CLASSROOMS.length}</div>
        <div class="stat-card__label">Classrooms</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--info">
          <span class="material-symbols-rounded">credit_card</span>
        </div>
        <div class="stat-card__value">${totalCredits}</div>
        <div class="stat-card__label">Total Credit Hours</div>
      </div>
    </div>
  `;
}

function renderGeneratedStats(stats, conflicts) {
  if (!stats) return '';

  const resolved = conflicts ? conflicts.filter(c => c.type === 'resolved').length : 0;

  return `
    <div class="status-banner status-banner--success">
      <span class="material-symbols-rounded">check_circle</span>
      Timetable generated successfully! ${stats.totalClasses} classes scheduled across 6 days.
      ${resolved > 0 ? `${resolved} conflict(s) auto-resolved.` : 'No conflicts detected.'}
    </div>

    <div class="stats-grid">
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--core">
          <span class="material-symbols-rounded">event_note</span>
        </div>
        <div class="stat-card__value" data-target="${stats.totalClasses}">0</div>
        <div class="stat-card__label">Total Classes</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--core">
          <span class="material-symbols-rounded">menu_book</span>
        </div>
        <div class="stat-card__value" data-target="${stats.coreClasses}">0</div>
        <div class="stat-card__label">Core Classes</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--elective">
          <span class="material-symbols-rounded">diversity_3</span>
        </div>
        <div class="stat-card__value" data-target="${stats.electiveClasses}">0</div>
        <div class="stat-card__label">Elective Classes</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--lab">
          <span class="material-symbols-rounded">science</span>
        </div>
        <div class="stat-card__value" data-target="${stats.labSessions}">0</div>
        <div class="stat-card__label">Lab Sessions</div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--info">
          <span class="material-symbols-rounded">meeting_room</span>
        </div>
        <div class="stat-card__value">${stats.roomsUsed}</div>
        <div class="stat-card__label">Rooms Utilized</div>
        <div class="progress-bar">
          <div class="progress-bar__fill" style="width: ${Math.min(stats.classroomUtilization, 100)}%"></div>
        </div>
      </div>
      <div class="glass-card stat-card">
        <div class="stat-card__icon stat-card__icon--info">
          <span class="material-symbols-rounded">group</span>
        </div>
        <div class="stat-card__value">${stats.facultyCount}</div>
        <div class="stat-card__label">Faculty Assigned</div>
      </div>
    </div>
  `;
}

function renderConflictLog(conflicts) {
  return `
    <div class="glass-card conflict-log" style="margin-top: var(--space-lg);">
      <h4>
        <span class="material-symbols-rounded" style="vertical-align: middle; margin-right: 4px;">build_circle</span>
        Conflict Resolution Log
      </h4>
      <ul class="conflict-log__list">
        ${conflicts.map(c => `
          <li class="conflict-log__item conflict-log__item--${c.type === 'resolved' ? 'resolved' : 'warning'}">
            <span class="material-symbols-rounded">${c.type === 'resolved' ? 'check_circle' : 'warning'}</span>
            <span>${c.message}</span>
          </li>
        `).join('')}
      </ul>
    </div>
  `;
}

function animateCounters(container) {
  const counters = container.querySelectorAll('[data-target]');
  counters.forEach(counter => {
    const target = parseInt(counter.getAttribute('data-target'));
    const duration = 1200;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(eased * target);
      if (progress < 1) requestAnimationFrame(update);
    }

    requestAnimationFrame(update);
  });
}
