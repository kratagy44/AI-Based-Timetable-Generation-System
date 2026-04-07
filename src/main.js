// ============================================
// MAIN — Application Entry Point
// ============================================

import './styles/index.css';
import { renderDashboard } from './ui/dashboard.js';
import { renderCalendar } from './ui/calendar.js';
import { renderConfigure } from './ui/inputForms.js';
import { renderExport } from './ui/exportView.js';
import { generateTimetable } from './engine/scheduler.js';
import { optimizeTimetable, calculateStats } from './engine/optimizer.js';

// --- Application State ---
const state = {
  currentView: 'dashboard',
  timetable: [],
  conflicts: [],
  stats: null,
  isGenerating: false,
};

// --- Router ---
const views = {
  dashboard: { render: renderDashboard, containerId: 'view-dashboard' },
  configure: { render: renderConfigure, containerId: 'view-configure' },
  calendar: { render: renderCalendar, containerId: 'view-calendar' },
  export: { render: renderExport, containerId: 'view-export' },
};

function navigateTo(viewName) {
  // Hide all views
  document.querySelectorAll('.view').forEach(v => v.classList.remove('view--active'));

  // Show target
  const view = views[viewName];
  const container = document.getElementById(view.containerId);
  container.classList.add('view--active');

  // Render
  view.render(container, state);

  // Update nav
  document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.querySelector(`[data-view="${viewName}"]`);
  if (activeBtn) activeBtn.classList.add('active');

  state.currentView = viewName;

  // Re-bind action buttons
  bindActions();
}

// --- Actions ---
function bindActions() {
  // Generate button
  const genBtn = document.getElementById('btn-generate');
  if (genBtn) {
    genBtn.addEventListener('click', handleGenerate);
  }

  // Load sample data button
  const loadBtn = document.getElementById('btn-load-sample');
  if (loadBtn) {
    loadBtn.addEventListener('click', () => {
      // Data is already loaded as sample; just navigate to configure
      navigateTo('configure');
    });
  }

  // Reset data button
  const resetBtn = document.getElementById('btn-reset-data');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      // Reload config view
      navigateTo('configure');
    });
  }
}

async function handleGenerate() {
  const genBtn = document.getElementById('btn-generate');
  if (!genBtn || state.isGenerating) return;

  state.isGenerating = true;
  genBtn.innerHTML = `<span class="spinner"></span> <span>Generating...</span>`;
  genBtn.disabled = true;

  // Simulate a short delay to show the animation
  await sleep(800);

  try {
    // Generate timetable
    const result = generateTimetable();

    // Optimize
    const optimized = optimizeTimetable(result.timetable);

    // Calculate stats
    const stats = calculateStats(optimized.timetable);

    // Update state
    state.timetable = optimized.timetable;
    state.conflicts = result.conflicts;
    state.stats = stats;

    // Re-render dashboard with results
    navigateTo('dashboard');
  } catch (error) {
    console.error('Generation failed:', error);
    const container = document.getElementById('view-dashboard');
    container.innerHTML = `
      <div class="status-banner status-banner--error">
        <span class="material-symbols-rounded">error</span>
        Generation failed: ${error.message}
      </div>
    ` + container.innerHTML;
  } finally {
    state.isGenerating = false;
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// --- Navigation Event Listeners ---
function setupNavigation() {
  const nav = document.getElementById('main-nav');
  nav.addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-btn');
    if (btn) {
      const viewName = btn.dataset.view;
      navigateTo(viewName);
    }
  });
}

// --- Initialize ---
function init() {
  setupNavigation();
  navigateTo('dashboard');
}

document.addEventListener('DOMContentLoaded', init);
