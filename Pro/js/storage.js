/**
 * storage.js
 * Handles all localStorage operations for CareerLens AI.
 * Exposes functions to read/write analyses, settings, and theme.
 */

const STORAGE_KEYS = {
  ANALYSES: 'careerlens_analyses',
  SETTINGS: 'careerlens_settings',
  THEME: 'careerlens_theme',
};

// ----- Analyses -----
function getAnalyses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ANALYSES);
    const list = raw ? JSON.parse(raw) : [];
    return list.sort((a, b) => b.timestamp - a.timestamp);
  } catch {
    return [];
  }
}

function getAnalysisById(id) {
  return getAnalyses().find(a => a.id === id) || null;
}

function saveAnalysis(analysis) {
  let list = getAnalyses();
  const idx = list.findIndex(a => a.id === analysis.id);
  if (idx !== -1) {
    list[idx] = analysis;
  } else {
    list.unshift(analysis);
    if (list.length > 50) list = list.slice(0, 50);
  }
  try {
    localStorage.setItem(STORAGE_KEYS.ANALYSES, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function deleteAnalysis(id) {
  const list = getAnalyses().filter(a => a.id !== id);
  try {
    localStorage.setItem(STORAGE_KEYS.ANALYSES, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

function clearAllAnalyses() {
  localStorage.removeItem(STORAGE_KEYS.ANALYSES);
}

// ----- Settings -----
function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    const defaults = { apiKey: '', theme: 'dark' };
    if (!raw) return defaults;
    return { ...defaults, ...JSON.parse(raw) };
  } catch {
    return { apiKey: '', theme: 'dark' };
  }
}

function saveSettings(patch) {
  const current = getSettings();
  const updated = { ...current, ...patch };
  try {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(updated));
    return true;
  } catch {
    return false;
  }
}

// ----- Theme -----
function getStoredTheme() {
  try {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'dark';
  } catch {
    return 'dark';
  }
}

function setStoredTheme(theme) {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
    return true;
  } catch {
    return false;
  }
}

// ----- Clear all -----
function clearAllData() {
  Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
}