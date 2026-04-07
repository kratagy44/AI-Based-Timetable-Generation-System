// ============================================
// EXPORT UTILITY — JSON + Table format exports
// ============================================

import { DAYS, DAY_SHORT, TIME_SLOTS, DEPARTMENT, SECTION, DEFAULT_ROOM } from '../data/sampleData.js';

/**
 * Export timetable as clean JSON (calendar event format)
 */
export function exportAsJSON(timetable) {
  const events = timetable
    .filter(e => e.type !== 'Break')
    .map(e => ({
      day: e.day,
      start: e.start,
      end: e.end,
      title: e.title,
      faculty: e.faculty,
      room: e.room,
      type: e.type,
    }));

  return JSON.stringify(events, null, 2);
}

/**
 * Export as day-wise grouped JSON
 */
export function exportAsDayWise(timetable) {
  const events = timetable.filter(e => e.type !== 'Break');
  const dayWise = {};

  for (const event of events) {
    if (!dayWise[event.day]) {
      dayWise[event.day] = [];
    }
    dayWise[event.day].push({
      start: event.start,
      end: event.end,
      title: event.title,
      faculty: event.faculty,
      room: event.room,
      type: event.type,
    });
  }

  // Sort each day by start time
  for (const day of Object.keys(dayWise)) {
    dayWise[day].sort((a, b) => {
      const [ah, am] = a.start.split(':').map(Number);
      const [bh, bm] = b.start.split(':').map(Number);
      return (ah * 60 + am) - (bh * 60 + bm);
    });
  }

  return JSON.stringify(dayWise, null, 2);
}

/**
 * Build a grid data structure: { day -> { slotKey -> event[] } }
 */
function buildGrid(timetable) {
  const grid = {};
  for (const day of DAYS) {
    grid[day] = {};
    for (const slot of TIME_SLOTS) {
      const key = slot.isLunch ? 'LUNCH' : String(slot.slot);
      grid[day][key] = [];
    }
  }

  const events = timetable.filter(e => e.type !== 'Break');
  for (const event of events) {
    // Find matching slot
    const matchSlot = TIME_SLOTS.find(s =>
      !s.isLunch && s.start === event.start
    );
    if (matchSlot && grid[event.day]) {
      grid[event.day][String(matchSlot.slot)].push(event);
    }
  }

  return grid;
}

/**
 * Export as printable HTML table matching the timetable image format
 */
export function exportAsHTMLTable(timetable) {
  const grid = buildGrid(timetable);
  const today = new Date().toLocaleDateString('en-GB');
  const slots = TIME_SLOTS;

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Timetable – ${DEPARTMENT} ${SECTION}</title>
<style>
  body { font-family: Arial, sans-serif; margin: 20px; background: #fff; color: #000; }
  .tt-meta { display: flex; justify-content: space-between; font-size: 11px; color: #666; margin-bottom: 4px; }
  h2 { text-align: center; margin: 0 0 2px; font-size: 18px; }
  h3 { text-align: center; margin: 0 0 8px; font-size: 15px; font-weight: normal; }
  .room-tag { float: right; font-size: 12px; color: #444; }
  .school-tag { font-size: 12px; color: #444; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; table-layout: fixed; }
  th, td { border: 1px solid #333; padding: 4px 6px; text-align: center; vertical-align: top; font-size: 11px; }
  th { background: #f5f5f5; font-weight: bold; font-size: 12px; }
  .day-cell { font-size: 20px; font-weight: bold; width: 50px; vertical-align: middle; }
  .lunch-cell { background: #f0f0f0; font-weight: bold; font-size: 13px; vertical-align: middle; }
  .slot-header { font-size: 14px; font-weight: bold; }
  .slot-time { font-size: 10px; color: #666; display: block; }
  .cell-room { font-size: 10px; color: #888; text-align: left; }
  .cell-subject { font-size: 12px; font-weight: bold; margin: 2px 0; }
  .cell-faculty { font-size: 10px; color: #555; text-transform: uppercase; }
  .cell-batch { font-size: 9px; color: #777; text-transform: uppercase; }
  .lab-cell { background: #fafafa; }
  .multi-cell { display: flex; flex-direction: column; gap: 2px; }
  .multi-item { border-top: 1px dashed #ccc; padding-top: 3px; }
  .multi-item:first-child { border-top: none; padding-top: 0; }
  @media print {
    body { margin: 10px; }
    table { page-break-inside: avoid; }
  }
</style>
</head>
<body>
<div class="tt-meta">
  <span>Timetable generated: ${today}</span>
  <span>AI Timetable Generator</span>
</div>
<h2>${DEPARTMENT}</h2>
<h3>${SECTION}</h3>
<div>
  <span class="school-tag">Minha Escola</span>
  <span class="room-tag">${DEFAULT_ROOM}</span>
</div>
<table>
<thead>
<tr>
  <th></th>`;

  // Column headers
  for (const slot of slots) {
    if (slot.isLunch) {
      html += `<th>LUNCH<span class="slot-time">${slot.start} - ${slot.end}</span></th>`;
    } else {
      html += `<th><span class="slot-header">${slot.slot}</span><span class="slot-time">${formatTimeRange(slot.start)} - ${formatTimeRange(slot.end)}</span></th>`;
    }
  }
  html += `</tr></thead><tbody>`;

  // Day rows
  for (const day of DAYS) {
    html += `<tr><td class="day-cell">${DAY_SHORT[day]}</td>`;

    for (const slot of slots) {
      if (slot.isLunch) {
        html += `<td class="lunch-cell">LUNCH</td>`;
        continue;
      }

      const key = String(slot.slot);
      const events = grid[day][key] || [];

      if (events.length === 0) {
        html += `<td></td>`;
      } else if (events.length === 1) {
        const e = events[0];
        const isLab = e.type === 'Lab';
        html += `<td class="${isLab ? 'lab-cell' : ''}">`;
        html += `<div class="cell-room">${e.room}</div>`;
        html += `<div class="cell-subject">${e.subject_id || ''} ${getShortName(e.title)}</div>`;
        html += `<div class="cell-faculty">${e.faculty}</div>`;
        if (isLab && e.batch) {
          html += `<div class="cell-batch">${e.batch}</div>`;
        }
        html += `</td>`;
      } else {
        // Multiple events in same slot (parallel batches)
        html += `<td class="lab-cell"><div class="multi-cell">`;
        for (const e of events) {
          html += `<div class="multi-item">`;
          html += `<div class="cell-room">${e.room}</div>`;
          html += `<div class="cell-subject">${e.subject_id || ''} ${getShortName(e.title)}</div>`;
          html += `<div class="cell-faculty">${e.faculty}</div>`;
          if (e.batch) {
            html += `<div class="cell-batch">${e.batch}</div>`;
          }
          html += `</div>`;
        }
        html += `</div></td>`;
      }
    }

    html += `</tr>`;
  }

  html += `</tbody></table></body></html>`;
  return html;
}

/**
 * Generate a text-based table preview (for display in the export panel)
 */
export function exportAsTableText(timetable) {
  const grid = buildGrid(timetable);
  const slots = TIME_SLOTS;

  let lines = [];
  lines.push(`${DEPARTMENT}`);
  lines.push(`${SECTION}                                                      Room: ${DEFAULT_ROOM}`);
  lines.push('');

  // Header row
  let header = 'Day  │';
  for (const slot of slots) {
    if (slot.isLunch) {
      header += '  LUNCH   │';
    } else {
      header += ` Slot ${slot.slot}   │`;
    }
  }
  lines.push(header);

  // Time row
  let timeRow = '     │';
  for (const slot of slots) {
    const range = `${slot.start}-${slot.end}`;
    timeRow += ` ${range.padEnd(9)}│`;
  }
  lines.push(timeRow);
  lines.push('─'.repeat(header.length));

  // Day rows
  for (const day of DAYS) {
    const short = DAY_SHORT[day];

    let row1 = `${short.padEnd(4)} │`; // Subject line
    let row2 = `     │`; // Faculty line

    for (const slot of slots) {
      if (slot.isLunch) {
        row1 += '  LUNCH   │';
        row2 += '          │';
        continue;
      }

      const key = String(slot.slot);
      const events = grid[day][key] || [];

      if (events.length === 0) {
        row1 += '          │';
        row2 += '          │';
      } else {
        const e = events[0];
        const subj = getShortName(e.title);
        const fac = e.faculty.length > 9 ? e.faculty.substring(0, 8) + '.' : e.faculty;
        row1 += ` ${(e.subject_id ? e.subject_id + ' ' + subj : subj).substring(0, 9).padEnd(9)}│`;
        row2 += ` ${fac.padEnd(9)}│`;
      }
    }

    lines.push(row1);
    lines.push(row2);
    lines.push('─'.repeat(header.length));
  }

  return lines.join('\n');
}

/**
 * Download JSON as file
 */
export function downloadJSON(content, filename = 'timetable.json') {
  const isHTML = filename.endsWith('.html');
  const type = isHTML ? 'text/html' : 'application/json';
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return true;
  }
}

// Helpers
function getShortName(title) {
  // Extract short name like "CAO", "ML LAB" etc.
  if (!title) return '';
  // If title already IS the short name, return it
  if (title.length <= 12) return title;
  // Otherwise try to get the acronym
  return title.split(' ').map(w => w[0]).join('').toUpperCase();
}

function formatTimeRange(time) {
  const [h, m] = time.split(':').map(Number);
  return `${h}:${String(m).padStart(2, '0')}`;
}
