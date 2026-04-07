// ============================================
// INPUT / CONFIGURE UI
// ============================================

import { SUBJECTS, FACULTY, CLASSROOMS, ELECTIVE_CHOICES, DAYS, TIME_SLOTS, DEPARTMENT, SECTION, DAY_SHORT } from '../data/sampleData.js';

/**
 * Render the configuration view with data tables
 */
export function renderConfigure(container, state) {
  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Configure Data</h2>
        <p>Review and manage subjects, faculty, classrooms, and elective choices for <strong>${DEPARTMENT} — ${SECTION}</strong></p>
      </div>
      <button class="btn btn--secondary btn--sm" id="btn-reset-data">
        <span class="material-symbols-rounded">restart_alt</span>
        Reset to Defaults
      </button>
    </div>

    <div class="config-grid">
      <!-- Subjects -->
      <div class="glass-card config-section">
        <h3>
          <span class="material-symbols-rounded">menu_book</span>
          Subjects
        </h3>
        <div class="data-table-wrapper">
          <table class="data-table" id="table-subjects">
            <thead>
              <tr>
                <th>Code</th>
                <th>Short Name</th>
                <th>Full Name</th>
                <th>Credits</th>
                <th>Type</th>
                <th>Lab</th>
              </tr>
            </thead>
            <tbody>
              ${SUBJECTS.map(s => `
                <tr>
                  <td><code>${s.id}</code></td>
                  <td><strong>${s.name}</strong></td>
                  <td>${s.fullName}</td>
                  <td>${s.credits}</td>
                  <td><span class="badge badge--${s.type.toLowerCase()}">${s.type}</span></td>
                  <td>${s.needsLab ? `<span class="material-symbols-rounded" style="color: var(--color-lab); font-size: 18px;">science</span> ${s.labId || ''}` : s.isLabOnly ? '<span class="material-symbols-rounded" style="color: var(--color-lab); font-size: 18px;">science</span>' : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Faculty -->
      <div class="glass-card config-section">
        <h3>
          <span class="material-symbols-rounded">group</span>
          Faculty
        </h3>
        <div class="data-table-wrapper">
          <table class="data-table" id="table-faculty">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Subjects</th>
              </tr>
            </thead>
            <tbody>
              ${FACULTY.map(f => `
                <tr>
                  <td><code>${f.id}</code></td>
                  <td>${f.name}</td>
                  <td>${f.department}</td>
                  <td>${f.subjects.map(sid => {
                    const subj = SUBJECTS.find(s => s.id === sid);
                    return subj ? `<code>${sid}</code> ${subj.name}` : `<code>${sid}</code>`;
                  }).join(', ')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Classrooms -->
      <div class="glass-card config-section">
        <h3>
          <span class="material-symbols-rounded">meeting_room</span>
          Classrooms
        </h3>
        <div class="data-table-wrapper">
          <table class="data-table" id="table-classrooms">
            <thead>
              <tr>
                <th>Room ID</th>
                <th>Capacity</th>
                <th>Type</th>
                <th>Projector</th>
              </tr>
            </thead>
            <tbody>
              ${CLASSROOMS.map(r => `
                <tr>
                  <td><code>${r.id}</code></td>
                  <td>${r.capacity}</td>
                  <td><span class="badge badge--${r.type === 'Lab' ? 'lab' : 'core'}">${r.type}</span></td>
                  <td>${r.hasProjector ? '<span class="material-symbols-rounded" style="color: var(--success); font-size: 18px;">check_circle</span>' : '<span class="material-symbols-rounded" style="color: var(--text-muted); font-size: 18px;">cancel</span>'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Elective Choices -->
      <div class="glass-card config-section">
        <h3>
          <span class="material-symbols-rounded">diversity_3</span>
          Elective Enrollment (NEP 2020)
        </h3>
        <div class="data-table-wrapper">
          <table class="data-table" id="table-electives">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Students</th>
                <th>Popularity</th>
              </tr>
            </thead>
            <tbody>
              ${ELECTIVE_CHOICES.map(ec => {
                const subj = SUBJECTS.find(s => s.id === ec.subjectId);
                const maxStudents = Math.max(...ELECTIVE_CHOICES.map(e => e.studentCount));
                const pct = Math.round((ec.studentCount / maxStudents) * 100);
                return `
                  <tr>
                    <td>${subj ? `<code>${subj.id}</code> ${subj.fullName}` : ec.subjectId}</td>
                    <td>${ec.studentCount}</td>
                    <td>
                      <div class="progress-bar" style="width: 120px; display: inline-block;">
                        <div class="progress-bar__fill" style="width: ${pct}%"></div>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Schedule Config -->
      <div class="glass-card config-section" style="grid-column: 1 / -1;">
        <h3>
          <span class="material-symbols-rounded">settings</span>
          Schedule Configuration
        </h3>
        <div class="form-row" style="max-width: 900px;">
          <div class="form-group">
            <label class="form-label">Working Days</label>
            <div style="display: flex; gap: var(--space-xs); flex-wrap: wrap; margin-top: 4px;">
              ${DAYS.map(d => `
                <span class="badge badge--core" style="cursor: default;">${DAY_SHORT[d]}</span>
              `).join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Time Slots</label>
            <div style="font-size: 0.8125rem; color: var(--text-secondary); margin-top: 8px;">
              ${TIME_SLOTS.filter(s => !s.isLunch).map(s => `Slot ${s.slot}: ${s.start}–${s.end}`).join(' · ')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Lunch Break</label>
            <div style="font-size: 0.8125rem; color: var(--text-secondary); margin-top: 8px;">
              ${TIME_SLOTS.find(s => s.isLunch)?.start} – ${TIME_SLOTS.find(s => s.isLunch)?.end}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}
