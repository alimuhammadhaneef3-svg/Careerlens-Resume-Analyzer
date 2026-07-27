/**
 * gemini.js
 * Handles Gemini API interactions with dynamic model discovery.
 * No hardcoded model names – uses ListModels API to find the best available model.
 */

const CACHE_KEY = 'careerlens_gemini_cache';

/**
 * Fetch all available models from Gemini API.
 */
async function listModels(apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  const resp = await fetch(url);
  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`ListModels failed (${resp.status}): ${err}`);
  }
  const data = await resp.json();
  return data.models || [];
}

/**
 * Filter models that support generateContent.
 */
function filterGenerateContentModels(models) {
  return models.filter(m =>
    m.supportedGenerationMethods &&
    m.supportedGenerationMethods.includes('generateContent')
  );
}

/**
 * Score a model name for priority selection.
 */
function scoreModelName(name) {
  let score = 0;
  const lower = name.toLowerCase();
  if (lower.includes('flash')) score += 40;
  if (lower.includes('pro')) score += 30;
  if (lower.includes('2.0')) score += 20;
  else if (lower.includes('1.5')) score += 10;
  else if (lower.includes('1.0')) score += 0;
  const match = lower.match(/(\d+)\.(\d+)/);
  if (match) {
    const major = parseInt(match[1]);
    const minor = parseInt(match[2]);
    score += major * 5 + minor * 2;
  }
  if (lower.includes('exp')) score += 5;
  return score;
}

/**
 * Select the best model from a list of generateContent models.
 */
function selectBestModel(models) {
  if (!models || models.length === 0) return null;
  let best = null;
  let bestScore = -1;
  for (const model of models) {
    let name = model.name;
    if (name.startsWith('models/')) name = name.substring(7);
    const score = scoreModelName(name);
    if (score > bestScore) {
      bestScore = score;
      best = { ...model, shortName: name, score };
    }
  }
  return best;
}

/**
 * Test a specific model with a simple prompt.
 */
async function testModel(apiKey, modelName) {
  const short = modelName.startsWith('models/') ? modelName : `models/${modelName}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/${short}:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: 'Reply only with "OK"' }] }],
    generationConfig: { temperature: 0, maxOutputTokens: 10 }
  };
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`Model test failed (${resp.status}): ${err}`);
  }
  const data = await resp.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  if (!text.includes('OK')) throw new Error('Unexpected response from model');
  return true;
}

/**
 * Full API test: list models, filter, select best, test it.
 * Returns { success, model, displayName, allAvailable }.
 */
async function testGeminiAPI(apiKey) {
  const allModels = await listModels(apiKey);
  const gcModels = filterGenerateContentModels(allModels);
  if (gcModels.length === 0) {
    throw new Error('No models found that support generateContent. Please check your API key or API access.');
  }
  const best = selectBestModel(gcModels);
  if (!best) {
    throw new Error('Could not select a suitable model from available options.');
  }
  await testModel(apiKey, best.shortName);
  saveGeminiCache(apiKey, best.shortName);
  return {
    success: true,
    model: best.shortName,
    fullName: best.name,
    displayName: best.shortName,
    allAvailable: gcModels.map(m => {
      let n = m.name;
      if (n.startsWith('models/')) n = n.substring(7);
      return n;
    })
  };
}

/**
 * Generate AI analysis using the best available model.
 */
async function generateAIAnalysis(apiKey, resumeText, jobDesc) {
  let modelName = getCachedModel(apiKey);
  if (!modelName) {
    const result = await testGeminiAPI(apiKey);
    if (!result.success) throw new Error(result.error || 'Failed to discover a working model');
    modelName = result.model;
  }

  const prompt = `You are a professional career coach and ATS expert. Analyze the resume against the job description and return ONLY valid JSON (no markdown, no code blocks) with this exact structure:
{"matchScore":<0-100>,"atsScore":<0-100>,"qualityScore":<0-100>,"readinessScore":<0-100>,"summary":"<2-3 professional sentences>","presentSkills":["skill1"],"missingCritical":["skill1"],"missingImportant":["skill2"],"presentBonus":["skill3"],"strengths":["s1","s2","s3"],"weaknesses":["w1","w2","w3"],"improvements":[{"original":"<bullet>","improved":"<rewritten>"}],"roadmap":[{"week":1,"skill":"<skill>","task":"<task>","resource":"<resource>","project":"<project>"}],"resources":[{"title":"<title>","desc":"<desc>","url":"<url>","icon":"📚"}],"catScores":{"Frontend":null,"Backend":null,"DevOps":null,"Cloud":null,"AI/ML":null,"DataScience":null,"Security":null,"Networking":null,"UI/UX":null,"Mobile":null,"Testing":null,"Database":null,"Blockchain":null,"GameDevelopment":null,"Embedded":null,"SoftSkills":null,"Product":null,"Research":null,"Monitoring":null}}

Resume:
${resumeText.slice(0, 4000)}

Job Description:
${jobDesc.slice(0, 2000)}`;

  const short = modelName.startsWith('models/') ? modelName : `models/${modelName}`;
  const url = `https://generativelanguage.googleapis.com/v1beta/${short}:generateContent?key=${apiKey}`;
  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.3, maxOutputTokens: 3000 }
  };
  const resp = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!resp.ok) {
    const err = await resp.text();
    throw new Error(`GenerateContent failed (${resp.status}): ${err}`);
  }
  const data = await resp.json();
  let raw = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  raw = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
  const parsed = JSON.parse(raw);
  parsed.mode = 'ai';
  parsed.usedModel = modelName;
  if (!parsed.missingCritical) parsed.missingCritical = [];
  if (!parsed.missingImportant) parsed.missingImportant = [];
  if (!parsed.presentBonus) parsed.presentBonus = [];
  if (!parsed.catScores) parsed.catScores = {};
  return parsed;
}

// ----- Caching -----
function hashKey(key) {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    const char = key.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return String(hash);
}

function saveGeminiCache(apiKey, modelName) {
  try {
    const cache = {
      apiKey,
      model: modelName,
      timestamp: Date.now(),
      keyHash: hashKey(apiKey)
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (_) {}
}

function getCachedModel(apiKey) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const cache = JSON.parse(raw);
    if (cache.keyHash !== hashKey(apiKey)) return null;
    if (Date.now() - cache.timestamp > 7 * 24 * 60 * 60 * 1000) return null;
    return cache.model;
  } catch (_) { return null; }
}

function clearGeminiCache() {
  try { localStorage.removeItem(CACHE_KEY); } catch (_) {}
}

function getGeminiConnectionStatus(apiKey) {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { connected: false, model: null };
    const cache = JSON.parse(raw);
    if (cache.keyHash !== hashKey(apiKey)) return { connected: false, model: null };
    if (Date.now() - cache.timestamp > 7 * 24 * 60 * 60 * 1000) return { connected: false, model: null };
    return { connected: true, model: cache.model };
  } catch (_) { return { connected: false, model: null }; }
}