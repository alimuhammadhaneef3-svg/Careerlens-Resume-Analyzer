/**
 * analyzer.js
 * Orchestrates the analysis workflow: decides whether to use Gemini or local engine,
 * merges results, and returns a unified result object.
 */

// Uses analyzeResumeLocal (localEngine.js), generateAIAnalysis & getGeminiConnectionStatus (gemini.js)
// loaded earlier as classic scripts in index.html — no import needed.

/**
 * Main analysis function.
 * @param {string} resumeText - The extracted resume text.
 * @param {string} jobDesc - The job description text.
 * @param {string} apiKey - Gemini API key (may be empty).
 * @param {Function} onStep - Callback for progress steps.
 * @returns {Promise<Object>} The analysis result.
 */
async function runAnalysis(resumeText, jobDesc, apiKey, onStep) {
  // If no API key, immediately use local engine
  if (!apiKey) {
    if (onStep) onStep('Using local analysis engine...');
    const result = analyzeResumeLocal(resumeText, jobDesc);
    return result;
  }

  // Check if we have a cached connection
  const status = getGeminiConnectionStatus(apiKey);
  if (!status.connected) {
    // Test connection and cache model
    try {
      if (onStep) onStep('Testing Gemini API connection...');
      // We'll test inside generateAIAnalysis
    } catch (e) {
      // If fails, fallback to local
      if (onStep) onStep('Gemini unavailable, falling back to local engine...');
      const result = analyzeResumeLocal(resumeText, jobDesc);
      return result;
    }
  }

  // Try Gemini
  try {
    if (onStep) onStep('Calling Gemini AI for deep analysis...');
    const aiResult = await generateAIAnalysis(apiKey, resumeText, jobDesc);
    // Merge with local engine to fill any missing fields
    const localResult = analyzeResumeLocal(resumeText, jobDesc);
    // Merge: use AI fields where available, but keep local as fallback for missing arrays
    const merged = {
      ...localResult,
      ...aiResult,
      // Ensure arrays are present
      presentSkills: aiResult.presentSkills || localResult.presentSkills,
      missingCritical: aiResult.missingCritical || localResult.missingCritical,
      missingImportant: aiResult.missingImportant || localResult.missingImportant,
      presentBonus: aiResult.presentBonus || localResult.presentBonus,
      strengths: aiResult.strengths || localResult.strengths,
      weaknesses: aiResult.weaknesses || localResult.weaknesses,
      improvements: aiResult.improvements || localResult.improvements,
      roadmap: aiResult.roadmap || localResult.roadmap,
      resources: aiResult.resources || localResult.resources,
      catScores: aiResult.catScores || localResult.catScores,
      resumeSkills: localResult.resumeSkills,
      jobSkills: localResult.jobSkills,
      skillRoadmap: localResult.skillRoadmap, // always use local for skill roadmap (resource generation)
      mode: 'ai',
      usedModel: aiResult.usedModel || 'unknown'
    };
    return merged;
  } catch (error) {
    console.warn('Gemini analysis failed, falling back to local:', error);
    if (onStep) onStep('Gemini error, using local analysis...');
    const result = analyzeResumeLocal(resumeText, jobDesc);
    return result;
  }
}