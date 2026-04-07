// ============================================
// CALENDAR RENDERER UI
// ============================================

import { DAYS, TIME_SLOTS, DAY_SHORT } from '../data/sampleData.js';
import { timeToMinutes } from '../engine/constraints.js';

/**
 * Render the weekly calendar grid with events
 */
export function renderCalendar(container, state) {
  const timetable = state.timetable || [];
  const hasEvents = timetable.filter(e => e.type !== 'Break').length > 0;

  container.innerHTML = `
    <div class="section-header">
      <div>
        <h2>Weekly Timetable</h2>
        <p>Visual calendar view of the generated schedule</p>
      </div>
    </div>

    ${!hasEvents ? renderEmptyState() : renderCalendarGrid(timetable)}

    <!-- Tooltip -->
    <div class="cal-tooltip" id="cal-tooltip">
      <div class="cal-tooltip__title" id="tooltip-title"></div>
      <div class="cal-tooltip__row" id="tooltip-time">
        <span class="material-symbols-rounded">schedule</span>
        <span id="tooltip-time-text"></span>
      </div>
      <div class="cal-tooltip__row" id="tooltip-faculty">
        <span class="material-symbols-rounded">person</span>
        <span id="tooltip-faculty-text"></span>
      </div>
      <div class="cal-tooltip__row" id="tooltip-room">
        <span class="material-symbols-rounded">meeting_room</span>
        <span id="tooltip-room-text"></span>
      </div>
      <div class="cal-tooltip__row" id="tooltip-type">
        <span class="material-symbols-rounded">label</span>
        <span id="tooltip-type-text"></span>
      </div>
    </div>
  `;

  if (hasEvents) {
    setupTooltips(container);
  }
}

function renderEmptyState() {
  return `
    <div class="glass-card empty-state">
      <span class="material-symbols-rounded">calendar_month</span>
      <p>No timetable generated yet. Go to Dashboard and click "Generate Timetable" to create one.</p>
    </div>
  `;
}

function renderCalendarGrid(timetable) {
  let eventIndex = 0;

  let html = `
    <div class="calendar-container">
      <div class="calendar-header">
        <h3>
          <span class="material-symbols-rounded" style="vertical-align: middle; margin-right: 8px;">view_week</span>
          Weekly Schedule
        </h3>
        <div class="calendar-legend">
          <div class="legend-item"><span class="legend-dot legend-dot--core"></span> Core</div>
          <div class="legend-item"><span class="legend-dot legend-dot--elective"></span> Elective</div>
          <div class="legend-item"><span class="legend-dot legend-dot--lab"></span> Lab</div>
        </div>
      </div>
      <div class="calendar-grid">
        <!-- Header Row -->
        <div class="calendar-grid__header">
          <div class="calendar-grid__day-header">&nbsp;</div>
          ${DAYS.map(day => `<div class="calendar-grid__day-header">${DAY_SHORT[day]}</div>`).join('')}
        </div>
  `;

  // Render each time slot as a row
  for (const slot of TIME_SLOTS) {
    const isLunch = slot.isLunch;
    const slotLabel = isLunch ? 'LUNCH' : `Slot ${slot.slot}`;

    html += `<div class="calendar-grid__time-col">
      <div>${slotLabel}</div>
      <div style="font-size: 0.6rem; margin-top: 2px;">${formatTime(slot.start)}</div>
    </div>`;

    for (const day of DAYS) {
      if (isLunch) {
        html += `
          <div class="calendar-grid__cell">
            <div class="cal-event cal-event--break" style="animation-delay: ${eventIndex * 30}ms">
              <div class="cal-event__title">🍽 Lunch</div>
            </div>
          </div>
        `;
        continue;
      }

      // Find events at this exact slot time
      const events = timetable.filter(e =>
        e.day === day &&
        e.start === slot.start &&
        e.type !== 'Break'
      );

      if (events.length > 0) {
        const event = events[0];
        const typeClass = event.type.toLowerCase();

        html += `
          <div class="calendar-grid__cell">
            <div class="cal-event cal-event--${typeClass}"
                 style="animation-delay: ${eventIndex * 30}ms"
                 data-title="${event.title}"
                 data-time="${formatTime(event.start)} – ${formatTime(event.end)}"
                 data-faculty="${event.faculty}"
                 data-room="${event.room}"
                 data-type="${event.type}">
              <div class="cal-event__title">${event.subject_id ? event.subject_id + ' ' : ''}${event.title}</div>
              <div class="cal-event__info">${event.faculty} · ${event.room}</div>
            </div>
          </div>
        `;
        eventIndex++;
      } else {
        html += `<div class="calendar-grid__cell"></div>`;
      }
    }
  }

  html += `
      </div>
    </div>
  `;

  return html;
}

/**
 * Setup hover tooltips for events
 */
function setupTooltips(container) {
  const tooltip = container.querySelector('#cal-tooltip');
  const events = container.querySelectorAll('.cal-event[data-title]');

  events.forEach(el => {
    el.addEventListener('mouseenter', (e) => {
      tooltip.querySelector('#tooltip-title').textContent = el.dataset.title;
      tooltip.querySelector('#tooltip-time-text').textContent = el.dataset.time;
      tooltip.querySelector('#tooltip-faculty-text').textContent = el.dataset.faculty;
      tooltip.querySelector('#tooltip-room-text').textContent = el.dataset.room;
      tooltip.querySelector('#tooltip-type-text').textContent = el.dataset.type;

      tooltip.classList.add('cal-tooltip--visible');
      positionTooltip(tooltip, e);
    });

    el.addEventListener('mousemove', (e) => {
      positionTooltip(tooltip, e);
    });

    el.addEventListener('mouseleave', () => {
      tooltip.classList.remove('cal-tooltip--visible');
    });
  });
}

function positionTooltip(tooltip, event) {
  const x = event.clientX + 16;
  const y = event.clientY + 16;
  const maxX = window.innerWidth - 240;
  const maxY = window.innerHeight - 160;

  tooltip.style.left = `${Math.min(x, maxX)}px`;
  tooltip.style.top = `${Math.min(y, maxY)}px`;
}

function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}
