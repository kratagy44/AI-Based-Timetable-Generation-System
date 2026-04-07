// ============================================
// EXPORT VIEW UI — with Table Format
// ============================================

import { exportAsJSON, exportAsDayWise, exportAsHTMLTable, exportAsTableText, downloadJSON, copyToClipboard } from '../utils/exportJSON.js';
import { DAYS, DAY_SHORT, TIME_SLOTS, DEPARTMENT, SECTION, DEFAULT_ROOM } from '../data/sampleData.js';

/**
 * Render the export view
 */
export function renderExport(container, state) {
  const timetable = state.timetable || [];
  const hasEvents = timetable.filter(e => e.type !== 'Break').length > 0;

  container.innerHTML = `
    <div class="export-container" style="max-width: 1200px;">
      <div class="section-header">
        <div>
          <h2>Export Timetable</h2>
          <p>Download or copy the generated timetable in multiple formats</p>
        </div>
      </div>

      ${!hasEvents ? `
        <div class="glass-card empty-state">
          <span class="material-symbols-rounded">download</span>
          <p>No timetable to export. Generate one first from the Dashboard.</p>
        </div>
      ` : `
        <!-- Format Tabs -->
        <div class="glass-card" style="margin-bottom: var(--space-lg);">
          <h3 style="margin-bottom: var(--space-md); display: flex; align-items: center; gap: var(--space-sm);">
            <span class="material-symbols-rounded">data_object</span>
            Export Format
          </h3>
          <div class="export-tabs" style="display: flex; gap: var(--space-xs); margin-bottom: var(--space-md); flex-wrap: wrap;">
            <button class="btn btn--secondary btn--sm export-format-btn active" data-format="table" id="btn-format-table">
              <span class="material-symbols-rounded" style="font-size:16px">table_chart</span>
              Table View
            </button>
            <button class="btn btn--secondary btn--sm export-format-btn" data-format="html" id="btn-format-html">
              <span class="material-symbols-rounded" style="font-size:16px">code</span>
              Printable HTML
            </button>
            <button class="btn btn--secondary btn--sm export-format-btn" data-format="flat" id="btn-format-flat">
              <span class="material-symbols-rounded" style="font-size:16px">data_object</span>
              Flat JSON
            </button>
            <button class="btn btn--secondary btn--sm export-format-btn" data-format="daywise" id="btn-format-daywise">
              <span class="material-symbols-rounded" style="font-size:16px">calendar_month</span>
              Day-wise JSON
            </button>
          </div>

          <!-- Table Preview (default) -->
          <div id="export-table-preview" class="export-table-container">
            ${renderVisualTable(timetable)}
          </div>

          <!-- Code Preview (hidden by default) -->
          <div class="export-preview" id="export-preview" style="display: none;"></div>
        </div>

        <div class="export-actions">
          <button class="btn btn--primary" id="btn-download">
            <span class="material-symbols-rounded">download</span>
            <span id="download-label">Download HTML</span>
          </button>
          <button class="btn btn--secondary" id="btn-copy">
            <span class="material-symbols-rounded">content_copy</span>
            <span id="copy-label">Copy to Clipboard</span>
          </button>
          <button class="btn btn--secondary" id="btn-print" title="Print timetable">
            <span class="material-symbols-rounded">print</span>
            Print
          </button>
        </div>

        <div id="export-status" style="margin-top: var(--space-md);"></div>
      `}
    </div>
  `;

  if (hasEvents) {
    setupExportHandlers(container, timetable);
  }
}

/**
 * Render a styled visual table matching the timetable image format
 */
function renderVisualTable(timetable) {
  const slots = TIME_SLOTS;
  const grid = buildGridForUI(timetable);

  let html = `
    <div class="tt-visual">
      <div class="tt-visual__header">
        <div class="tt-visual__meta">
          <span style="font-size: 0.7rem; color: var(--text-muted);">Timetable generated: ${new Date().toLocaleDateString('en-GB')}</span>
        </div>
        <h3 class="tt-visual__title">${DEPARTMENT}</h3>
        <div class="tt-visual__subtitle">${SECTION}<span style="float: right; color: var(--text-muted); font-size: 0.75rem;">${DEFAULT_ROOM}</span></div>
      </div>
      <div class="tt-visual__scroll">
        <table class="tt-table">
          <thead>
            <tr>
              <th class="tt-table__corner"></th>
  `;

  for (const slot of slots) {
    if (slot.isLunch) {
      html += `<th class="tt-table__slot-header tt-table__slot-header--lunch">
        <div class="tt-slot-num">LUNCH</div>
        <div class="tt-slot-time">${slot.start} - ${slot.end}</div>
      </th>`;
    } else {
      html += `<th class="tt-table__slot-header">
        <div class="tt-slot-num">${slot.slot}</div>
        <div class="tt-slot-time">${formatTime12(slot.start)} - ${formatTime12(slot.end)}</div>
      </th>`;
    }
  }

  html += `</tr></thead><tbody>`;

  for (const day of DAYS) {
    html += `<tr>`;
    html += `<td class="tt-table__day-cell">${DAY_SHORT[day]}</td>`;

    for (const slot of slots) {
      if (slot.isLunch) {
        html += `<td class="tt-table__cell tt-table__cell--lunch">LUNCH</td>`;
        continue;
      }

      const key = String(slot.slot);
      const events = grid[day]?.[key] || [];

      if (events.length === 0) {
        html += `<td class="tt-table__cell tt-table__cell--empty"></td>`;
      } else if (events.length === 1) {
        const e = events[0];
        const typeClass = e.type === 'Lab' ? 'lab' : e.type === 'Elective' ? 'elective' : 'core';
        html += `<td class="tt-table__cell tt-table__cell--${typeClass}">
          <div class="tt-cell-room">${e.room}</div>
          <div class="tt-cell-subject">${e.subject_id ? e.subject_id + ' ' : ''}${getShortTitle(e.title)}</div>
          <div class="tt-cell-faculty">${e.faculty}</div>
          ${e.batch ? `<div class="tt-cell-batch">${e.batch}</div>` : ''}
        </td>`;
      } else {
        // Multiple parallel events (batch splits)
        html += `<td class="tt-table__cell tt-table__cell--multi">`;
        for (let i = 0; i < events.length; i++) {
          const e = events[i];
          html += `<div class="tt-cell-multi-item ${i > 0 ? 'tt-cell-multi-item--border' : ''}">
            <div class="tt-cell-room">${e.room}</div>
            <div class="tt-cell-subject">${e.subject_id ? e.subject_id + ' ' : ''}${getShortTitle(e.title)}</div>
            <div class="tt-cell-faculty">${e.faculty}</div>
            ${e.batch ? `<div class="tt-cell-batch">${e.batch}</div>` : ''}
          </div>`;
        }
        html += `</td>`;
      }
    }

    html += `</tr>`;
  }

  html += `</tbody></table></div></div>`;
  return html;
}

function buildGridForUI(timetable) {
  const grid = {};
  for (const day of DAYS) {
    grid[day] = {};
    for (const slot of TIME_SLOTS) {
      if (!slot.isLunch) {
        grid[day][String(slot.slot)] = [];
      }
    }
  }

  const events = timetable.filter(e => e.type !== 'Break');
  for (const event of events) {
    const matchSlot = TIME_SLOTS.find(s => !s.isLunch && s.start === event.start);
    if (matchSlot && grid[event.day]) {
      grid[event.day][String(matchSlot.slot)].push(event);
    }
  }

  return grid;
}

function setupExportHandlers(container, timetable) {
  const codePreview = container.querySelector('#export-preview');
  const tablePreview = container.querySelector('#export-table-preview');
  const formatBtns = container.querySelectorAll('.export-format-btn');
  const downloadLabel = container.querySelector('#download-label');
  const copyLabel = container.querySelector('#copy-label');

  let currentFormat = 'table';

  formatBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      formatBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentFormat = btn.dataset.format;

      switch (currentFormat) {
        case 'table':
          tablePreview.style.display = '';
          codePreview.style.display = 'none';
          downloadLabel.textContent = 'Download HTML';
          copyLabel.textContent = 'Copy Table Text';
          break;
        case 'html':
          tablePreview.style.display = 'none';
          codePreview.style.display = '';
          codePreview.textContent = exportAsHTMLTable(timetable);
          downloadLabel.textContent = 'Download HTML';
          copyLabel.textContent = 'Copy HTML';
          break;
        case 'flat':
          tablePreview.style.display = 'none';
          codePreview.style.display = '';
          codePreview.textContent = exportAsJSON(timetable);
          downloadLabel.textContent = 'Download JSON';
          copyLabel.textContent = 'Copy JSON';
          break;
        case 'daywise':
          tablePreview.style.display = 'none';
          codePreview.style.display = '';
          codePreview.textContent = exportAsDayWise(timetable);
          downloadLabel.textContent = 'Download JSON';
          copyLabel.textContent = 'Copy JSON';
          break;
      }
    });
  });

  // Download
  const downloadBtn = container.querySelector('#btn-download');
  downloadBtn.addEventListener('click', () => {
    let content, filename;
    switch (currentFormat) {
      case 'table':
      case 'html':
        content = exportAsHTMLTable(timetable);
        filename = 'timetable.html';
        break;
      case 'flat':
        content = exportAsJSON(timetable);
        filename = 'timetable.json';
        break;
      case 'daywise':
        content = exportAsDayWise(timetable);
        filename = 'timetable-daywise.json';
        break;
    }
    downloadJSON(content, filename);
    showExportStatus(container, 'File downloaded successfully!', 'success');
  });

  // Copy
  const copyBtn = container.querySelector('#btn-copy');
  copyBtn.addEventListener('click', async () => {
    let content;
    switch (currentFormat) {
      case 'table':
        content = exportAsTableText(timetable);
        break;
      case 'html':
        content = exportAsHTMLTable(timetable);
        break;
      case 'flat':
        content = exportAsJSON(timetable);
        break;
      case 'daywise':
        content = exportAsDayWise(timetable);
        break;
    }
    await copyToClipboard(content);
    showExportStatus(container, 'Copied to clipboard!', 'success');
  });

  // Print
  const printBtn = container.querySelector('#btn-print');
  printBtn.addEventListener('click', () => {
    const htmlContent = exportAsHTMLTable(timetable);
    const printWindow = window.open('', '_blank');
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    printWindow.print();
  });
}

function showExportStatus(container, message, type) {
  const statusEl = container.querySelector('#export-status');
  statusEl.innerHTML = `
    <div class="status-banner status-banner--${type}">
      <span class="material-symbols-rounded">${type === 'success' ? 'check_circle' : 'error'}</span>
      ${message}
    </div>
  `;
  setTimeout(() => { statusEl.innerHTML = ''; }, 3000);
}

function getShortTitle(title) {
  if (!title) return '';
  // Remove "Lab" prefix duplications
  return title;
}

function formatTime12(time) {
  const [h, m] = time.split(':').map(Number);
  return `${h}:${String(m).padStart(2, '0')}`;
}
