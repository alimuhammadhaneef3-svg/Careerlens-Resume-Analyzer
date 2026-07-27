/**
 * app.js
 * The main application entry point. Initializes the UI,
 * sets up event listeners, and connects all modules.
 */

// Uses getAnalyses, getAnalysisById, saveAnalysis, deleteAnalysis, getSettings, saveSettings,
// clearAllData, getStoredTheme, setStoredTheme (storage.js); testGeminiAPI,
// getGeminiConnectionStatus, clearGeminiCache (gemini.js); runAnalysis (analyzer.js);
// parseResumeFile (resumeParser.js); renderResults, buildProgressChart (ui.js) —
// all loaded earlier as classic scripts in index.html, so no import is needed.

// ----- Global state -----
let compareFirst = null;
let extractedResumeText = '';

// ----- Utilities -----
function generateId() {
  return 'cl_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function getScoreLabel(s) {
  if (s >= 85) return { label: 'Excellent Match', color: '#22C55E' };
  if (s >= 70) return { label: 'Strong Match', color: '#7C3AED' };
  if (s >= 55) return { label: 'Growing Match', color: '#F59E0B' };
  if (s >= 40) return { label: 'Moderate Match', color: '#F97316' };
  return { label: 'Early Stage', color: '#EF4444' };
}

function wordCount(str) {
  if (!str?.trim()) return 0;
  return str.trim().split(/\s+/).length;
}

function sanitizeHTML(str) {
  const d = document.createElement('div');
  d.textContent = String(str ?? '');
  return d.innerHTML;
}

function formatDate(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ----- Toast -----
function showToast(msg, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const t = document.createElement('div');
  t.className = 'toast toast-' + type;
  const icons = { success: '✅', error: '❌', info: '💡' };
  t.textContent = (icons[type] || '💡') + ' ' + msg;
  container.appendChild(t);
  setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(20px)';
    t.style.transition = '0.3s';
    setTimeout(() => t.remove(), 300);
  }, duration);
}

// ----- Navigation -----
const VIEWS = ['view-home', 'view-analyze', 'view-results', 'view-history', 'view-settings'];

function navigate(target) {
  VIEWS.forEach(v => {
    const el = document.getElementById(v);
    if (el) el.classList.toggle('hidden', v !== target);
  });
  document.querySelectorAll('.nav-link[data-nav]').forEach(link => {
    link.classList.toggle('active', link.getAttribute('data-nav') === target);
  });
  const mob = document.getElementById('mobile-menu');
  if (mob) mob.classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  if (target === 'view-history') renderHistory();
  if (target === 'view-settings') loadSettingsPage();
}

// ----- Theme -----
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const icon = document.getElementById('theme-toggle');
  if (icon) icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  const sel = document.getElementById('settings-theme');
  if (sel) sel.value = theme;
  setStoredTheme(theme);
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  saveSettings({ theme: next });
}

// ----- API Badge -----
function updateApiBadge(apiKey) {
  const badge = document.getElementById('nav-api-badge');
  if (!badge) return;
  if (!apiKey) {
    badge.className = 'api-badge';
    badge.innerHTML = '<span class="dot"></span> Local';
    return;
  }
  const status = getGeminiConnectionStatus(apiKey);
  if (status.connected) {
    badge.className = 'api-badge connected';
    badge.innerHTML =
      `<span class="dot"></span> Gemini <span style="opacity:0.6;font-weight:400;font-size:0.6rem">${status.model}</span>`;
  } else {
    badge.className = 'api-badge';
    badge.innerHTML = '<span class="dot"></span> Local';
  }
}

// ----- Resume Upload -----
function setupFileUpload() {
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  const progressBar = document.getElementById('progress-bar');
  const progressContainer = document.getElementById('upload-progress');
  const fileStatus = document.getElementById('file-status');

  function updateProgress(pct) {
    progressContainer.classList.remove('hidden');
    progressBar.style.width = pct + '%';
    if (pct >= 100) {
      setTimeout(() => { progressContainer.classList.add('hidden'); }, 800);
    }
  }

  function handleFile(file) {
    parseResumeFile(file, updateProgress)
      .then(text => {
        extractedResumeText = text;
        document.getElementById('resume-input').value = text;
        showResumePreview(text);
        updateWordCounts();
        showToast('Resume extracted successfully!', 'success');
      })
      .catch(err => {
        showToast(err.message, 'error');
      });
  }

  dropZone.addEventListener('click', () => fileInput.click());
  dropZone.addEventListener('dragover', (e) => { e.preventDefault();
    dropZone.classList.add('dragover'); });
  dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  });
  fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) handleFile(file);
    fileInput.value = '';
  });

  document.getElementById('btn-upload-pdf').addEventListener('click', () => { fileInput.accept = '.pdf,application/pdf';
    fileInput.click(); });
  document.getElementById('btn-upload-docx').addEventListener('click', () => { fileInput.accept =
      '.docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    fileInput.click(); });
  document.getElementById('btn-upload-txt').addEventListener('click', () => { fileInput.accept = '.txt,text/plain';
    fileInput.click(); });
}

function showResumePreview(text) {
  const section = document.getElementById('resume-preview-section');
  const preview = document.getElementById('resume-preview');
  if (text && text.trim()) {
    section.classList.remove('hidden');
    preview.textContent = text.slice(0, 1500) + (text.length > 1500 ? '\n... (truncated)' : '');
  } else {
    section.classList.add('hidden');
  }
}

// ----- Word Counts -----
function updateWordCounts() {
  const rv = document.getElementById('resume-input')?.value || '';
  const jv = document.getElementById('jd-input')?.value || '';
  const rw = document.getElementById('resume-word-count');
  const jw = document.getElementById('jd-word-count');
  if (rw) rw.textContent = wordCount(rv) + ' words';
  if (jw) jw.textContent = wordCount(jv) + ' words';
  if (rv && rv.trim()) {
    extractedResumeText = rv;
    showResumePreview(rv);
  }
}

// ----- Analysis -----
async function runAnalysisHandler() {
  let resumeText = document.getElementById('resume-input')?.value?.trim() || '';
  const jobDesc = document.getElementById('jd-input')?.value?.trim() || '';
  const apiKey = document.getElementById('api-key-input')?.value?.trim() || getSettings().apiKey || '';

  if (!resumeText && extractedResumeText) {
    resumeText = extractedResumeText;
    document.getElementById('resume-input').value = resumeText;
  }
  if (!resumeText) { showToast('Please upload or paste your resume', 'error'); return; }
  if (!jobDesc) { showToast('Please paste the job description', 'error'); return; }

  const analyzeBtn = document.getElementById('analyze-btn');
  const loading = document.getElementById('loading-section');
  if (analyzeBtn) analyzeBtn.disabled = true;
  if (loading) loading.classList.remove('hidden');

  const steps = ['🔍 Scanning resume structure...', '📊 Extracting skills & experience...',
    '🎯 Matching against job requirements...', '✍️ Generating improvement suggestions...',
    '🗺️ Building career roadmap...', '✅ Finalizing report...'
  ];
  const stepsContainer = document.getElementById('analysis-steps');
  if (stepsContainer) stepsContainer.innerHTML = '';

  async function showStep(i) {
    if (!stepsContainer || i >= steps.length) return;
    const el = document.createElement('div');
    el.className = 'step-item';
    el.style.cssText =
      'font-size:0.8rem;color:#94a3b8;display:flex;align-items:center;gap:0.5rem;padding:0.2rem 0';
    el.innerHTML = `<span style="color:#7c3aed">▸</span> ${steps[i]}`;
    stepsContainer.appendChild(el);
    requestAnimationFrame(() => el.classList.add('show'));
    await new Promise(r => setTimeout(r, 600));
  }

  try {
    for (let i = 0; i < 3; i++) await showStep(i);
    const result = await runAnalysis(resumeText, jobDesc, apiKey, (step) => {
      // Update steps dynamically if needed
    });
    for (let i = 3; i < steps.length; i++) await showStep(i);
    const id = generateId();
    saveAnalysis({ id, timestamp: Date.now(), result, resumeText, jobDesc });
    if (apiKey) saveSettings({ apiKey });
    renderResults(result);
    navigate('view-results');
    showToast('Analysis complete! Score: ' + result.matchScore + '%', 'success');
  } catch (err) {
    showToast('Analysis failed: ' + err.message, 'error');
    console.error(err);
  } finally {
    if (analyzeBtn) analyzeBtn.disabled = false;
    if (loading) loading.classList.add('hidden');
  }
}

// ----- History -----
function renderHistory() {
  const analyses = getAnalyses();
  const info = document.getElementById('storage-info');
  if (info) info.textContent = analyses.length + ' analysis' + (analyses.length !== 1 ? 'es' : '') + ' saved';
  if (analyses.length >= 2) buildProgressChart(analyses);
  const ps = document.getElementById('progress-summary');
  if (ps && analyses.length >= 2) {
    const n = analyses[0].result?.matchScore || 0;
    const o = analyses[analyses.length - 1].result?.matchScore || 0;
    const d = n - o;
    ps.innerHTML =
      `<p style="font-size:0.875rem;color:var(--text-secondary)">Score change: <strong style="color:${d >= 0 ? '#22c55e' : '#ef4444'}">${d >= 0 ? '+' : ''}${d}%</strong> across ${analyses.length} analyses</p>`;
  }
  const grid = document.getElementById('history-grid');
  if (!grid) return;
  if (!analyses.length) {
    grid.innerHTML =
      `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted)"><div style="font-size:3rem;margin-bottom:1rem">📭</div><p>No analyses yet.</p><button class="btn-primary" style="padding:0.5rem 1rem;font-size:0.875rem;margin-top:0.5rem" onclick="navigate('view-analyze')">Start your first analysis →</button></div>`;
    return;
  }
  grid.innerHTML = analyses.map(a => {
    const r = a.result || {};
    const sl = getScoreLabel(r.matchScore || 0);
    return `<div class="history-card${compareFirst === a.id ? ' compare-candidate' : ''}">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:0.75rem">
        <div>
          <div style="font-size:1.5rem;font-weight:900;color:${sl.color}">${r.matchScore || 0}%</div>
          <div style="font-size:0.75rem;font-weight:600;color:${sl.color}">${sl.label}</div>
        </div>
        <div style="font-size:0.7rem;color:var(--text-muted)">${formatDate(a.timestamp)}</div>
      </div>
      <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.75rem">ATS: ${r.atsScore || 0}% &nbsp;|&nbsp; Quality: ${r.qualityScore || 0}%</div>
      <div style="font-size:0.75rem;color:var(--text-muted);margin-bottom:1rem;line-height:1.4">${sanitizeHTML((r.summary || '').slice(0, 100))}...</div>
      <div style="display:flex;gap:0.5rem;flex-wrap:wrap">
        <button class="btn-primary btn-sm" onclick="viewHistoryItem('${a.id}')">View</button>
        <button class="btn-ghost btn-sm" onclick="startCompare('${a.id}')">Compare</button>
        <button class="btn-danger btn-sm" onclick="deleteHistoryItem('${a.id}')">Delete</button>
      </div>
    </div>`;
  }).join('');
}

function viewHistoryItem(id) {
  const item = getAnalysisById(id);
  if (!item) { showToast('Analysis not found', 'error'); return; }
  renderResults(item.result);
  navigate('view-results');
}

function deleteHistoryItem(id) {
  if (!confirm('Delete this analysis?')) return;
  deleteAnalysis(id);
  renderHistory();
  showToast('Deleted', 'success');
}

function startCompare(id) {
  if (!compareFirst) {
    compareFirst = id;
    showToast('Select another analysis to compare', 'info');
    document.getElementById('btn-cancel-compare').classList.remove('hidden');
    renderHistory();
  } else if (compareFirst !== id) {
    showCompareModal(compareFirst, id);
    compareFirst = null;
    document.getElementById('btn-cancel-compare').classList.add('hidden');
  }
}

function showCompareModal(idA, idB) {
  const a = getAnalysisById(idA),
    b = getAnalysisById(idB);
  if (!a || !b) return;
  const modal = document.getElementById('compare-modal');
  modal.classList.remove('hidden');
  modal.innerHTML = `
    <div class="modal-overlay" id="cmp-overlay">
      <div class="modal-box">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:1.25rem">
          <h3 style="font-weight:700;color:var(--text-primary);margin:0">Analysis Comparison</h3>
          <button onclick="closeCompareModal()" class="btn-ghost btn-sm">✕ Close</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem">
          ${[['A', a], ['B', b]].map(([lbl, item]) => {
            const r = item.result || {};
            const sl = getScoreLabel(r.matchScore || 0);
            return `<div>
              <div style="font-size:0.7rem;color:var(--text-muted);margin-bottom:0.5rem">${lbl} — ${formatDate(item.timestamp)}</div>
              <div style="font-size:1.75rem;font-weight:900;color:${sl.color}">${r.matchScore || 0}%</div>
              <div style="font-size:0.75rem;color:var(--text-muted)">ATS: ${r.atsScore || 0}% | Quality: ${r.qualityScore || 0}%</div>
              <div style="font-size:0.8rem;color:var(--text-secondary);margin-top:0.5rem;line-height:1.4">${sanitizeHTML((r.summary || '').slice(0, 120))}...</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  document.getElementById('cmp-overlay').addEventListener('click', e => { if (e.target.id === 'cmp-overlay')
      closeCompareModal(); });
}

function closeCompareModal() {
  document.getElementById('compare-modal').classList.add('hidden');
}

// ----- Settings -----
function loadSettingsPage() {
  const s = getSettings();
  document.getElementById('settings-api-key').value = s.apiKey || '';
  document.getElementById('settings-theme').value = s.theme || 'dark';
  if (s.apiKey) {
    const status = getGeminiConnectionStatus(s.apiKey);
    const statusEl = document.getElementById('api-status');
    const modelInfo = document.getElementById('api-model-info');
    if (status.connected) {
      statusEl.innerHTML = `<span style="color:#22c55e">✅ Gemini connected (cached) — ${status.model}</span>`;
      modelInfo.textContent = `✓ Model: ${status.model} (auto-discovered) · Ready for analysis`;
    } else {
      statusEl.innerHTML = `<span style="color:#f59e0b">⏳ API key present, click "Test API" to verify</span>`;
    }
  }
  updateApiBadge(s.apiKey);
}

// ----- PDF Export -----
function exportPDF() {
  const el = document.getElementById('view-results');
  if (!el) return;
  showToast('Preparing PDF...', 'info');
  html2pdf().set({
    margin: 10,
    filename: 'careerlens-report.pdf',
    image: { type: 'jpeg', quality: 0.92 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }).from(el).save().then(() => showToast('PDF saved!', 'success')).catch(() => showToast('PDF export failed', 'error'));
}

// ----- SAMPLE DATA -----
const SAMPLE_RESUME =
  `John Doe — DevOps Engineer
john@email.com | github.com/johndoe

CERTIFICATIONS
AWS Certified Solutions Architect
Certified Kubernetes Administrator (CKA)
Docker Certified Associate

EXPERIENCE
DevOps Engineer — CloudTech Inc. (2022–Present)
- Designed and implemented AWS infrastructure using Terraform, managing 100+ EC2 instances across multiple regions.
- Built and maintained Kubernetes clusters on AWS EKS, deployed microservices with Helm, and automated rollouts with ArgoCD.
- Implemented CI/CD pipelines with GitHub Actions, reducing deployment time by 60% and achieving 99.9% uptime.
- Set up monitoring and alerting with Prometheus and Grafana for real-time system health tracking.
- Collaborated with development teams to containerize applications using Docker and optimize resource utilization.

Cloud Engineer — DataSystems (2020–2022)
- Managed AWS IAM policies, S3 buckets, and CloudWatch logs for compliance and security.
- Automated infrastructure provisioning using Terraform and CloudFormation.
- Maintained Linux servers, wrote Bash scripts for routine maintenance tasks.
- Worked with PostgreSQL and MySQL databases, optimized query performance.

PROJECTS
- Personal Portfolio Website: Built with React, deployed on AWS S3 with CloudFront.
- Serverless API: Developed a REST API using Python and AWS Lambda, integrated with DynamoDB.

SKILLS
DevOps: Docker, Kubernetes, Terraform, CI/CD, GitHub Actions, Jenkins, Linux, Bash
Cloud: AWS (EC2, S3, IAM, CloudWatch), Azure, GCP
Programming: Python, Shell Scripting
Databases: PostgreSQL, MySQL
Monitoring: Prometheus, Grafana, ELK Stack
Soft Skills: Agile, Scrum, Problem Solving`;

const SAMPLE_JD =
  `Senior DevOps Engineer — Remote

Requirements:
- 5+ years experience with Docker, Kubernetes, and Terraform
- Strong AWS (EC2, S3, IAM, CloudWatch) and Azure/GCP experience
- CI/CD pipeline expertise with GitHub Actions or Jenkins
- Linux system administration and Bash scripting
- Experience with monitoring tools like Prometheus, Grafana, or ELK Stack
- Solid understanding of networking, security, and infrastructure as code

Nice to have:
- Experience with Ansible, Helm, or ArgoCD
- Knowledge of Python or Golang for tooling
- Database administration (PostgreSQL, MySQL)
- Agile/Scrum team experience`;

// ----- INIT -----
document.addEventListener('DOMContentLoaded', () => {
  // Apply saved theme
  const savedTheme = getStoredTheme() || getSettings().theme || 'dark';
  applyTheme(savedTheme);

  // Navigation
  document.querySelectorAll('[data-nav]').forEach(el => {
    el.addEventListener('click', e => { e.preventDefault();
      navigate(el.getAttribute('data-nav')); });
  });

  document.getElementById('theme-toggle').addEventListener('click', toggleTheme);

  document.getElementById('mobile-menu-btn').addEventListener('click', () => {
    document.getElementById('mobile-menu').classList.toggle('open');
  });

  // Hero CTA
  document.getElementById('hero-cta-btn').addEventListener('click', () => navigate('view-analyze'));

  // Sample data
  document.getElementById('btn-try-sample').addEventListener('click', () => {
    document.getElementById('resume-input').value = SAMPLE_RESUME;
    document.getElementById('jd-input').value = SAMPLE_JD;
    extractedResumeText = SAMPLE_RESUME;
    showResumePreview(SAMPLE_RESUME);
    updateWordCounts();
    navigate('view-analyze');
    showToast('Sample data loaded! Click Analyze.', 'info');
  });

  // Analyze
  document.getElementById('analyze-btn').addEventListener('click', runAnalysisHandler);

  // Back, history, export
  document.getElementById('btn-back-analyze').addEventListener('click', () => navigate('view-analyze'));
  document.getElementById('btn-view-history').addEventListener('click', () => navigate('view-history'));
  document.getElementById('export-pdf-btn').addEventListener('click', exportPDF);

  // Cancel compare
  document.getElementById('btn-cancel-compare').addEventListener('click', () => {
    compareFirst = null;
    document.getElementById('btn-cancel-compare').classList.add('hidden');
    renderHistory();
  });

  // Tabs
  document.querySelectorAll('.tab-btn[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('tab-active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
      btn.classList.add('tab-active');
      document.getElementById(target)?.classList.remove('hidden');
    });
  });

  // Keywords
  document.getElementById('add-keywords-btn').addEventListener('click', () => {
    const preview = document.getElementById('keyword-preview');
    const before = document.getElementById('keyword-before');
    const after = document.getElementById('keyword-after');
    const resumeTA = document.getElementById('resume-input');
    const keywords = Array.from(document.querySelectorAll('#missing-keywords .badge')).map(b => b.textContent).slice(0,
      3);
    if (!keywords.length) { showToast('No keyword suggestions available', 'info'); return; }
    const lines = resumeTA.value.split('\n');
    const lastBullet = lines.reverse().find(l => l.trim().startsWith('-') || l.trim().startsWith('•')) || '';
    before.textContent = lastBullet.trim() || 'No bullet points found.';
    after.textContent = (lastBullet.trim() || '•') + ' [Keywords: ' + keywords.join(', ') + ']';
    preview.classList.remove('hidden');
  });
  document.getElementById('apply-keywords-btn').addEventListener('click', () => {
    const after = document.getElementById('keyword-after');
    const resumeTA = document.getElementById('resume-input');
    if (!after || !resumeTA) return;
    resumeTA.value += '\n' + after.textContent;
    document.getElementById('keyword-preview').classList.add('hidden');
    showToast('Keywords added!', 'success');
  });

  // Settings
  document.getElementById('toggle-key-visibility').addEventListener('click', () => {
    const inp = document.getElementById('settings-api-key');
    if (inp) inp.type = inp.type === 'password' ? 'text' : 'password';
  });

  document.getElementById('test-api-btn').addEventListener('click', async () => {
    const key = document.getElementById('settings-api-key')?.value?.trim();
    const status = document.getElementById('api-status');
    const modelInfo = document.getElementById('api-model-info');
    if (!key) {
      status.innerHTML = '<span style="color:#ef4444">🔴 Please enter an API key first.</span>';
      return;
    }
    status.innerHTML = '<span style="color:#f59e0b">⏳ Testing API connection...</span>';
    modelInfo.textContent = '🔄 Discovering available models...';
    const badge = document.getElementById('nav-api-badge');
    if (badge) { badge.className = 'api-badge testing';
      badge.innerHTML = '<span class="dot"></span> Testing...'; }
    try {
      const result = await testGeminiAPI(key);
      if (result.success) {
        status.innerHTML =
          `<span style="color:#22c55e">✅ Gemini connected successfully using <strong>${result.displayName}</strong></span>`;
        modelInfo.textContent =
          `✓ Selected: ${result.displayName} · ${result.allAvailable.length} generateContent models available · Cached for 7 days`;
        saveSettings({ apiKey: key });
        updateApiBadge(key);
        document.getElementById('api-key-input').value = key;
        showToast(`✅ Gemini connected: ${result.displayName}`, 'success');
      } else {
        status.innerHTML = `<span style="color:#ef4444">❌ ${result.error || 'API connection failed.'}</span>`;
        modelInfo.textContent = '💡 Tip: Check your API key at https://aistudio.google.com/';
        showToast('Gemini connection failed. Using local analysis.', 'error');
        updateApiBadge(key);
      }
    } catch (err) {
      let msg = err.message;
      if (msg.includes('API key not valid')) msg = 'Invalid API key. Please check your key at https://aistudio.google.com/';
      else if (msg.includes('No models found')) msg =
        'No Gemini models found for this API key. Please check your API access.';
      else if (msg.includes('NetworkError') || msg.includes('Failed to fetch')) msg =
        'Network error. Please check your internet connection.';
      status.innerHTML = `<span style="color:#ef4444">❌ ${msg}</span>`;
      modelInfo.textContent = '💡 Tip: Check your API key at https://aistudio.google.com/';
      updateApiBadge(key);
      showToast('Gemini connection failed. Using local analysis.', 'error');
      console.warn('Gemini test error:', err);
    }
  });

  document.getElementById('settings-theme').addEventListener('change', e => {
    applyTheme(e.target.value);
    saveSettings({ theme: e.target.value });
  });

  document.getElementById('settings-save-btn').addEventListener('click', () => {
    const key = document.getElementById('settings-api-key')?.value?.trim() || '';
    const theme = document.getElementById('settings-theme')?.value || 'dark';
    saveSettings({ apiKey: key, theme });
    applyTheme(theme);
    document.getElementById('api-key-input').value = key;
    updateApiBadge(key);
    showToast('Settings saved!', 'success');
  });

  document.getElementById('settings-clear-btn').addEventListener('click', () => {
    if (!confirm('Delete ALL saved data? This cannot be undone.')) return;
    clearAllData();
    clearGeminiCache();
    showToast('All data cleared.', 'success');
    navigate('view-home');
    updateApiBadge('');
  });

  // Input sync
  document.getElementById('api-key-input').addEventListener('input', e => {
    document.getElementById('settings-api-key').value = e.target.value;
  });

  document.getElementById('resume-input').addEventListener('input', updateWordCounts);
  document.getElementById('jd-input').addEventListener('input', updateWordCounts);

  document.getElementById('btn-edit-preview').addEventListener('click', () => {
    const input = document.getElementById('resume-input');
    if (input) {
      input.value = extractedResumeText || input.value;
      input.focus();
      showToast('You can now edit the extracted text above.', 'info');
    }
  });

  document.getElementById('btn-clear-resume').addEventListener('click', () => {
    document.getElementById('resume-input').value = '';
    document.getElementById('resume-preview-section').classList.add('hidden');
    extractedResumeText = '';
    updateWordCounts();
    showToast('Resume cleared.', 'info');
  });

  // Init resume upload
  setupFileUpload();

  // Load saved API key
  const savedKey = getSettings().apiKey;
  if (savedKey) {
    document.getElementById('api-key-input').value = savedKey;
    document.getElementById('settings-api-key').value = savedKey;
    updateApiBadge(savedKey);
    const conn = getGeminiConnectionStatus(savedKey);
    if (conn.connected) {
      const status = document.getElementById('api-status');
      if (status) status.innerHTML =
        `<span style="color:#22c55e">✅ Gemini connected (cached) — ${conn.model}</span>`;
      const modelInfo = document.getElementById('api-model-info');
      if (modelInfo) modelInfo.textContent =
        `✓ Model: ${conn.model} (auto-discovered) · Ready for analysis`;
    }
  }

  // Render history and word counts
  renderHistory();
  updateWordCounts();

  // Expose some functions globally for inline onclick
  window.navigate = navigate;
  window.viewHistoryItem = viewHistoryItem;
  window.deleteHistoryItem = deleteHistoryItem;
  window.startCompare = startCompare;
  window.closeCompareModal = closeCompareModal;
  window.getScoreLabel = getScoreLabel; // used by ui.js

  console.log('✅ CareerLens AI initialized with modular structure.');
});