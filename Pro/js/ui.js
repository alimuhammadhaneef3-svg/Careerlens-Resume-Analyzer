/**
 * ui.js
 * Manages all DOM updates, chart rendering, and UI interactions.
 * It receives a result object and updates the interface accordingly.
 */

// Uses getScoreLabel, defined in app.js (loaded after this file). Classic <script> tags
// share one global scope, and getScoreLabel is only called later at runtime (after all
// scripts have executed), so it is available by then.

// Chart instances cache
const chartInstances = {};

// ----- Chart Helpers -----
function destroyChart(id) {
  if (chartInstances[id]) {
    chartInstances[id].destroy();
    delete chartInstances[id];
  }
}

function buildDoughnut(id, value, color) {
  destroyChart(id);
  const canvas = document.getElementById(id);
  if (!canvas) return;
  chartInstances[id] = new Chart(canvas, {
    type: 'doughnut',
    data: {
      datasets: [{
        data: [value, 100 - value],
        backgroundColor: [color, 'rgba(255,255,255,0.05)'],
        borderWidth: 0,
        borderRadius: 4
      }]
    },
    options: {
      cutout: '78%',
      responsive: false,
      plugins: { legend: { display: false }, tooltip: { enabled: false } },
      animation: { duration: 1000 }
    }
  });
}

function buildRadarChart(categories, resumeScores) {
  destroyChart('chart-radar');
  const canvas = document.getElementById('chart-radar');
  if (!canvas) return;
  const jobScores = categories.map(() => 85);
  chartInstances['chart-radar'] = new Chart(canvas, {
    type: 'radar',
    data: {
      labels: categories,
      datasets: [
        {
          label: 'Your Profile',
          data: resumeScores,
          borderColor: '#7c3aed',
          backgroundColor: 'rgba(124,58,237,0.18)',
          pointBackgroundColor: '#7c3aed',
          borderWidth: 2
        },
        {
          label: 'Job Benchmark',
          data: jobScores,
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6,182,212,0.08)',
          pointBackgroundColor: '#06b6d4',
          borderWidth: 2,
          borderDash: [5, 3]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          grid: { color: 'rgba(255,255,255,0.07)' },
          ticks: { color: '#64748b', font: { size: 9 } },
          pointLabels: { color: '#94a3b8', font: { size: 10 } }
        }
      },
      plugins: {
        legend: {
          labels: { color: '#94a3b8', boxWidth: 12, font: { size: 11 } }
        }
      }
    }
  });
}

function buildBarChart(labels, data) {
  destroyChart('chart-bar');
  const canvas = document.getElementById('chart-bar');
  if (!canvas) return;
  const colors = data.map(v => v >= 75 ? 'rgba(34,197,94,0.8)' : v >= 50 ? 'rgba(245,158,11,0.8)' : 'rgba(239,68,68,0.8)');
  chartInstances['chart-bar'] = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Confidence %',
        data,
        backgroundColor: colors,
        borderRadius: 6,
        borderWidth: 0
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { beginAtZero: true, max: 100, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
        y: { grid: { display: false }, ticks: { color: '#94a3b8', font: { size: 11 } } }
      },
      plugins: { legend: { display: false } }
    }
  });
}

function buildProgressChart(analyses) {
  destroyChart('chart-progress');
  const canvas = document.getElementById('chart-progress');
  if (!canvas) return;
  const sorted = [...analyses].reverse();
  chartInstances['chart-progress'] = new Chart(canvas, {
    type: 'line',
    data: {
      labels: sorted.map(a => formatDate(a.timestamp)),
      datasets: [{
        label: 'Match Score',
        data: sorted.map(a => a.result?.matchScore || 0),
        borderColor: '#7c3aed',
        backgroundColor: 'rgba(124,58,237,0.12)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#7c3aed',
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: true, max: 100, grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#64748b' } },
        x: { grid: { display: false }, ticks: { color: '#94a3b8' } }
      },
      plugins: {
        legend: { labels: { color: '#94a3b8' } }
      }
    }
  });
}

// ----- Utility -----
function formatDate(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'Just now';
  if (diff < 3600000) return Math.floor(diff / 60000) + 'm ago';
  if (diff < 86400000) return Math.floor(diff / 3600000) + 'h ago';
  if (diff < 604800000) return Math.floor(diff / 86400000) + 'd ago';
  return new Date(ts).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function sanitizeHTML(str) {
  const d = document.createElement('div');
  d.textContent = String(str ?? '');
  return d.innerHTML;
}

// ----- Main render function -----
function renderResults(result) {
  const sl = getScoreLabel(result.matchScore);

  buildDoughnut('chart-match', result.matchScore, sl.color);
  buildDoughnut('chart-ats', result.atsScore, '#06b6d4');
  buildDoughnut('chart-quality', result.qualityScore, '#f59e0b');

  document.getElementById('score-number').textContent = result.matchScore + '%';
  document.getElementById('score-label-text').textContent = sl.label;
  document.getElementById('score-ats-pct').textContent = (result.atsScore || 0) + '%';
  document.getElementById('score-quality-pct').textContent = (result.qualityScore || 0) + '%';
  document.getElementById('ats-explanation').textContent = 'Keyword coverage, action verbs, metrics';
  document.getElementById('quality-explanation').textContent = 'Structure, clarity, impact';
  document.getElementById('readiness-score').textContent = (result.readinessScore || 0) + '%';
  document.getElementById('analysis-mode-label').textContent = result.mode === 'ai' ?
    `✨ Gemini AI-powered insights ${result.usedModel ? `(${result.usedModel})` : ''}` :
    '⚡ Local analysis (add API key for AI insights)';

  // Score breakdown
  const bd = document.getElementById('score-breakdown');
  const active = Object.entries(result.catScores || {}).filter(([, v]) => v !== null && v !== undefined);
  bd.innerHTML = active.length ? active.map(([cat, score]) =>
    `<div style="display:flex;align-items:center;gap:0.75rem;padding:0.25rem 0">
       <span style="min-width:90px;font-size:0.8rem;color:var(--text-muted)">${cat}</span>
       <div style="flex:1;height:6px;background:var(--border-color);border-radius:3px;overflow:hidden">
         <div style="height:100%;width:${score}%;background:${score>=70?'#22c55e':score>=50?'#f59e0b':'#ef4444'};border-radius:3px;transition:width 1s ease"></div>
       </div>
       <span style="min-width:36px;font-size:0.8rem;font-weight:600;color:var(--text-primary);text-align:right">${score}%</span>
     </div>`
  ).join('') : '<p style="color:var(--text-muted);font-size:0.875rem;margin:0">No category data available.</p>';

  // Summary
  document.getElementById('result-summary').innerHTML =
    `<p style="margin:0">${sanitizeHTML(result.summary || 'Analysis complete.')}</p>`;

  // Gaps
  const mc = document.getElementById('missing-critical');
  const mi = document.getElementById('missing-important');
  const bp = document.getElementById('bonus-skills');
  if (mc) mc.innerHTML = (result.missingCritical || []).map(s => `<span class="badge badge-critical">${sanitizeHTML(s)}</span>`)
    .join('') || '<span style="color:var(--text-muted);font-size:0.8rem">None ✅</span>';
  if (mi) mi.innerHTML = (result.missingImportant || []).map(s => `<span class="badge badge-important">${sanitizeHTML(s)}</span>`)
    .join('') || '<span style="color:var(--text-muted);font-size:0.8rem">None ✅</span>';
  if (bp) bp.innerHTML = (result.presentBonus || []).map(s => `<span class="badge badge-nice">${sanitizeHTML(s)}</span>`)
    .join('') || '<span style="color:var(--text-muted);font-size:0.8rem">None</span>';

  // Charts
  const radarCats = active.map(([c]) => c);
  const radarScores = active.map(([, v]) => v);
  if (radarCats.length) buildRadarChart(radarCats, radarScores);
  const topSkills = (result.resumeSkills || []).sort((a, b) => b.confidence - a.confidence).slice(0, 12);
  if (topSkills.length) buildBarChart(topSkills.map(s => s.skill), topSkills.map(s => s.confidence));

  // Growth roadmap
  const gr = document.getElementById('growth-roadmap');
  gr.innerHTML = active.slice(0, 6).map(([cat, score]) => {
    const color = score >= 70 ? '#22c55e' : score >= 50 ? '#f59e0b' : '#ef4444';
    return `<div style="display:flex;align-items:center;gap:0.75rem">
      <span style="min-width:80px;font-size:0.8rem;color:var(--text-muted)">${cat}</span>
      <div class="growth-bar" style="flex:1"><div class="fill" style="width:${score}%;background:${color}"></div></div>
      <span style="min-width:36px;font-size:0.8rem;font-weight:600;color:var(--text-primary)">${score}%</span>
    </div>`;
  }).join('');

  // Present/Missing skills
  document.getElementById('skills-present').innerHTML = (result.presentSkills || []).slice(0, 20).map(s =>
    `<span class="badge badge-present">${sanitizeHTML(s)}</span>`).join('');
  const allMissing = (result.missingCritical || []).concat(result.missingImportant || []);
  document.getElementById('skills-missing').innerHTML = allMissing.slice(0, 20).map(s =>
    `<span class="badge badge-missing">${sanitizeHTML(s)}</span>`).join('') || '<span style="color:var(--text-muted);font-size:0.8rem">None ✅</span>';
  document.getElementById('missing-keywords').innerHTML = allMissing.slice(0, 15).map(s =>
    `<span class="badge badge-keyword">${sanitizeHTML(s)}</span>`).join('');

  // Improvements
  const ic = document.getElementById('improvements-container');
  ic.innerHTML = (result.improvements || []).length ? (result.improvements || []).map((imp, i) =>
    `<div class="glass-card" style="padding:1.25rem">
       <div style="font-size:0.75rem;font-weight:600;color:var(--text-muted);margin-bottom:0.5rem">Bullet ${i+1}</div>
       <div class="bullet-before">${sanitizeHTML(imp.original)}</div>
       <div style="font-size:0.7rem;color:var(--text-muted);margin:0.375rem 0;padding-left:0.25rem">↓ AI Improved</div>
       <div class="bullet-after">${sanitizeHTML(imp.improved)}</div>
     </div>`
  ).join('') : '<p style="color:var(--text-muted);font-size:0.875rem">No bullet points detected. Use "- " or "• " prefixes in your resume.</p>';

  // Roadmap (old style)
  const rc = document.getElementById('roadmap-container');
  rc.innerHTML = (result.roadmap || []).length ? (result.roadmap || []).map((item, i) => {
    const wid = `rw-${i}`;
    return `<div class="roadmap-week">
      <div class="roadmap-header" data-roadmap-toggle="${wid}">
        <div style="display:flex;align-items:center;gap:0.75rem">
          <div style="width:28px;height:28px;border-radius:50%;background:var(--primary);color:#fff;font-size:0.75rem;font-weight:700;display:flex;align-items:center;justify-content:center">${item.week}</div>
          <span style="font-weight:600;color:var(--text-primary)">${sanitizeHTML(item.skill)}</span>
        </div>
        <span class="roadmap-chevron" id="ch-${wid}">▼</span>
      </div>
      <div class="roadmap-body hidden" id="${wid}">
        <p style="font-size:0.875rem;color:var(--text-secondary);margin:0 0 0.5rem"><strong style="color:var(--text-primary)">📋 Task:</strong> ${sanitizeHTML(item.task)}</p>
        <p style="font-size:0.875rem;color:var(--text-secondary);margin:0 0 0.5rem"><strong style="color:var(--text-primary)">📚 Resource:</strong> ${sanitizeHTML(item.resource)}</p>
        <p style="font-size:0.875rem;color:var(--text-secondary);margin:0"><strong style="color:var(--text-primary)">🛠 Project:</strong> ${sanitizeHTML(item.project)}</p>
      </div>
    </div>`;
  }).join('') : '<p style="color:var(--text-muted)">No roadmap generated.</p>';

  // Attach toggle events for roadmap
  document.querySelectorAll('[data-roadmap-toggle]').forEach(h => {
    h.addEventListener('click', () => {
      const id = h.getAttribute('data-roadmap-toggle');
      const body = document.getElementById(id);
      const ch = document.getElementById('ch-' + id);
      if (!body) return;
      const hidden = body.classList.contains('hidden');
      body.classList.toggle('hidden', !hidden);
      if (ch) ch.classList.toggle('open', hidden);
    });
  });

  // Strengths & Weaknesses
  document.getElementById('strengths-list').innerHTML = (result.strengths || []).map(s =>
    `<div style="display:flex;gap:0.5rem;align-items:flex-start;font-size:0.875rem;color:var(--text-secondary)">
       <span style="color:#22c55e;flex-shrink:0">✓</span>${sanitizeHTML(s)}
     </div>`
  ).join('');
  document.getElementById('weaknesses-list').innerHTML = (result.weaknesses || []).map(s =>
    `<div style="display:flex;gap:0.5rem;align-items:flex-start;font-size:0.875rem;color:var(--text-secondary)">
       <span style="color:#f59e0b;flex-shrink:0">⚠</span>${sanitizeHTML(s)}
     </div>`
  ).join('');

  // Resources Tab
  const resContainer = document.getElementById('resources-container');
  if (resContainer) {
    const resources = result.resources || [];
    resContainer.innerHTML = resources.map(r => {
      const resList = r.resources || [];
      const youtube = resList.filter(rr => rr.type === 'YouTube');
      const docs = resList.filter(rr => rr.type === 'Docs');
      const practice = resList.filter(rr => rr.type === 'Practice');
      const projects = resList.filter(rr => rr.type === 'Project');
      const courses = resList.filter(rr => rr.type === 'Course');

      const renderLinks = (items, label) => {
        if (!items.length) return '';
        return `<div class="resource-category">
          <div class="cat-title">${label}</div>
          <div class="cat-links">${items.map(i => `<a href="${i.url}" target="_blank" rel="noopener">${i.title}</a>`).join('')}</div>
        </div>`;
      };

      return `<div class="glass-card" style="padding:1.25rem">
        <div style="font-size:1rem;font-weight:700;color:var(--text-primary);margin-bottom:0.25rem">${sanitizeHTML(r.title)}</div>
        <p style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.75rem">${sanitizeHTML(r.desc)}</p>
        ${renderLinks(youtube, '🎥 YouTube')}
        ${renderLinks(docs, '📖 Official Docs')}
        ${renderLinks(practice, '🛠 Practice')}
        ${renderLinks(projects, '🚀 Project Idea')}
        ${renderLinks(courses, '📚 Course')}
        ${!youtube.length && !docs.length && !practice.length && !projects.length && !courses.length ? `<p style="font-size:0.8rem;color:var(--text-muted)">Resources available at <a href="${r.url}" target="_blank">${r.url}</a></p>` : ''}
      </div>`;
    }).join('');
  }

  // Skill Roadmap Tab
  const srm = document.getElementById('skill-roadmap-container');
  if (srm && result.skillRoadmap) {
    srm.innerHTML = result.skillRoadmap.map(item => {
      const pTag = getPriorityTag(item.priority);
      const cats = item.categories || {};
      const catEntries = Object.entries(cats);
      return `<div class="skill-roadmap-card">
        <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem">
          <span class="skill-name">${sanitizeHTML(item.skill)}</span>
          <span class="priority-tag ${pTag.cls}">${pTag.label}</span>
        </div>
        <p style="font-size:0.8rem;color:var(--text-secondary);margin:0.25rem 0 0.5rem">${sanitizeHTML(item.description)}</p>
        ${catEntries.map(([label, links]) => `
          <div class="resource-category">
            <div class="cat-title">${label}</div>
            <div class="cat-links">${links.slice(0, 4).map(l => `<a href="${l.url}" target="_blank" rel="noopener">${l.title}</a>`).join('')}</div>
          </div>
        `).join('')}
        ${!item.hasResources ? `<p style="font-size:0.75rem;color:var(--text-muted)">Check freeCodeCamp or YouTube for tutorials on ${item.skill}.</p>` : ''}
      </div>`;
    }).join('');
  }

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('tab-active'));
  document.querySelectorAll('.tab-panel').forEach(p => p.classList.add('hidden'));
  const firstTab = document.querySelector('.tab-btn[data-tab="tab-skills"]');
  const firstPanel = document.getElementById('tab-skills');
  if (firstTab) firstTab.classList.add('tab-active');
  if (firstPanel) firstPanel.classList.remove('hidden');
}

// Helper for priority tags
function getPriorityTag(priority) {
  const map = {
    'critical': { label: '🔴 Critical', cls: 'priority-critical' },
    'important': { label: '🟡 Important', cls: 'priority-important' },
    'bonus': { label: '🟢 Nice to Have', cls: 'priority-nice' },
    'nice': { label: '🟢 Nice to Have', cls: 'priority-nice' }
  };
  return map[priority] || map['important'];
}