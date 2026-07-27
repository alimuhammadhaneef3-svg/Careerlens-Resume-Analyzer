/**
 * localEngine.js
 * Contains the fallback analysis engine that runs entirely in the browser
 * without requiring an API key. It uses the scoring module and resource generator.
 */

// Uses extractSkillsWithConfidence, extractJobSkillsWithPriority, detectJobCategory,
// calculateExperienceBonus, calculateReadiness, improveBullet, clamp, SKILL_DB (scoring.js)
// and generateSkillRoadmap, getResourcesForSkill (resources.js) — loaded earlier as classic
// scripts in index.html, so no import is needed.

/**
 * Main local analysis function.
 * Returns a result object with all scores, skills, roadmap, and resources.
 */
function analyzeResumeLocal(resumeText, jobDesc) {
  const resumeSkills = extractSkillsWithConfidence(resumeText);
  const jobSkillsData = extractJobSkillsWithPriority(jobDesc);
  const jobSkills = jobSkillsData.map(d => d.skill);
  const criticalSkills = jobSkillsData.filter(d => d.priority === 'critical').map(d => d.skill);
  const importantSkills = jobSkillsData.filter(d => d.priority === 'important').map(d => d.skill);
  const bonusSkills = jobSkillsData.filter(d => d.priority === 'bonus').map(d => d.skill);

  const presentSkills = resumeSkills.map(s => s.skill);
  const presentSet = new Set(presentSkills);

  const jobCategories = detectJobCategory(jobDesc, jobSkills);

  const presentCritical = criticalSkills.filter(s => presentSet.has(s));
  const presentImportant = importantSkills.filter(s => presentSet.has(s));
  const presentBonus = bonusSkills.filter(s => presentSet.has(s));

  const criticalCoverage = criticalSkills.length > 0 ? (presentCritical.length / criticalSkills.length) * 100 : 100;
  const importantCoverage = importantSkills.length > 0 ? (presentImportant.length / importantSkills.length) * 100 : 100;
  const bonusCoverage = bonusSkills.length > 0 ? (presentBonus.length / bonusSkills.length) * 100 : 100;

  let matchScore = (criticalCoverage * 0.60) + (importantCoverage * 0.25) + (bonusCoverage * 0.10);
  const expBonus = calculateExperienceBonus(resumeText);
  matchScore = Math.min(100, matchScore + expBonus);
  matchScore = Math.round(matchScore);

  // ATS Score
  let atsScore = 40;
  const requiredCoverage = criticalSkills.length > 0 ? presentCritical.length / criticalSkills.length : 1;
  const prefCoverage = importantSkills.length > 0 ? presentImportant.length / importantSkills.length : 1;
  const bonusCov = bonusSkills.length > 0 ? presentBonus.length / bonusSkills.length : 1;
  atsScore += Math.round(requiredCoverage * 30) + Math.round(prefCoverage * 15) + Math.round(bonusCov * 5);
  if (/developed|built|designed|implemented|created|managed|led/.test(resumeText)) atsScore += 5;
  if (/\d+%/.test(resumeText)) atsScore += 5;
  if (/experience|education|skills|projects/.test(resumeText)) atsScore += 5;
  atsScore = clamp(atsScore);

  // Quality Score
  let qualityScore = 40;
  const wc = resumeText.split(/\s+/).length;
  if (wc > 200) qualityScore += 10;
  if (wc > 400) qualityScore += 10;
  if (/[A-Z][a-z]+ [A-Z][a-z]+/.test(resumeText)) qualityScore += 5;
  if (resumeText.includes('•') || resumeText.includes('-')) qualityScore += 10;
  if (resumeText.includes('experience') && resumeText.includes('education')) qualityScore += 10;
  if (/\d{4}/.test(resumeText)) qualityScore += 5;
  if (/\d+%/.test(resumeText)) qualityScore += 10;
  qualityScore = clamp(qualityScore);

  const readinessScore = calculateReadiness(resumeText, presentSkills);

  // Category scores
  const allCats = ['Frontend', 'Backend', 'DevOps', 'Cloud', 'AI/ML', 'Data Science', 'Security', 'Networking',
    'UI/UX', 'Mobile', 'Testing', 'Database', 'Blockchain', 'Game Development', 'Embedded', 'Product', 'Research'
  ];
  const catScores = {};
  for (const cat of allCats) {
    const skillsInCat = Object.entries(SKILL_DB).filter(([s, info]) =>
      info.cats && info.cats.includes(cat)
    ).map(([s]) => s);
    const jobInCat = skillsInCat.filter(s => jobSkills.includes(s));
    if (jobInCat.length === 0) { catScores[cat] = null; continue; }
    let totalWeight = 0,
      matchedWeight = 0;
    for (const jSkill of jobInCat) {
      const w = SKILL_DB[jSkill]?.weight || 1;
      totalWeight += w;
      const found = resumeSkills.find(s => s.skill === jSkill);
      if (found) matchedWeight += (found.confidence / 100) * w;
    }
    catScores[cat] = totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0;
  }

  // Strengths and weaknesses
  const strengths = [];
  const weaknesses = [];
  for (const cat of allCats) {
    if (catScores[cat] !== null && catScores[cat] >= 75) {
      strengths.push(`Strong in ${cat} (${catScores[cat]}% match)`);
    } else if (catScores[cat] !== null && catScores[cat] < 45 && jobSkills.some(s => (SKILL_DB[s]?.cats || []).includes(cat))) {
      weaknesses.push(`Needs improvement in ${cat} (${catScores[cat]}% match)`);
    }
  }
  if (strengths.length === 0) strengths.push('Your resume shows a solid foundation.');
  if (weaknesses.length === 0) weaknesses.push('No major gaps detected. Keep building on your skills.');

  const summary =
    `You match ${matchScore}% of the job requirements. You have ${presentSkills.length} relevant skills out of ${jobSkills.length} identified. ${criticalSkills.length > 0 ? `Critical skills: ${presentCritical.length}/${criticalSkills.length} covered.` : 'No critical skills explicitly listed.'} ${presentCritical.length === criticalSkills.length && criticalSkills.length > 0 ? ' Excellent coverage of required skills!' : ''}`;

  // Roadmap (old style)
  const roadmap = [];
  const missingCritical = criticalSkills.filter(s => !presentSet.has(s));
  const missingImportant = importantSkills.filter(s => !presentSet.has(s));
  const roadmapSkills = [...missingCritical, ...missingImportant.slice(0, 3)];
  for (let i = 0; i < roadmapSkills.length; i++) {
    roadmap.push({
      week: i + 1,
      skill: roadmapSkills[i],
      task: `Learn ${roadmapSkills[i]} and build a small project`,
      resource: `Search "${roadmapSkills[i]} tutorial" on YouTube, freeCodeCamp, or official docs`,
      project: `Build a mini-project showcasing your ${roadmapSkills[i]} skills`,
    });
  }
  if (roadmap.length === 0) {
    roadmap.push({
      week: 1,
      skill: 'Portfolio Enhancement',
      task: 'Improve your portfolio with more projects',
      resource: 'Frontend Mentor, freeCodeCamp',
      project: 'Create a polished portfolio website',
    });
  }

  // Improvements
  const lines = resumeText.split('\n').filter(l => l.trim().startsWith('-') || l.trim().startsWith('•'));
  const improvements = lines.slice(0, 5).map(line => ({
    original: line.trim(),
    improved: improveBullet(line.trim(), criticalSkills),
  }));

  // Skill-based resources (new)
  const priorityMap = {};
  for (const d of jobSkillsData) { priorityMap[d.skill] = d.priority; }
  const allMissing = [...missingCritical, ...missingImportant];
  const skillRoadmap = generateSkillRoadmap(allMissing, priorityMap);

  // Resources for the resources tab
  const resources = [];
  for (const skill of allMissing.slice(0, 5)) {
    const res = getResourcesForSkill(skill);
    const title = res.description || `Learn ${skill}`;
    const firstRes = res.resources?.[0];
    resources.push({
      title: title,
      desc: `Master ${skill} with curated resources`,
      url: firstRes?.url || '#',
      icon: '📚',
      skill: skill,
      resources: res.resources || []
    });
  }
  if (resources.length === 0) {
    resources.push({
      title: 'Check out freeCodeCamp',
      desc: 'Free coding courses and tutorials',
      url: 'https://www.freecodecamp.org/',
      icon: '📚',
      resources: []
    });
  }

  return {
    matchScore,
    atsScore,
    qualityScore,
    readinessScore,
    catScores,
    presentSkills,
    missingCritical,
    missingImportant,
    presentBonus,
    jobCategories,
    strengths,
    weaknesses,
    roadmap,
    improvements,
    resources,
    summary,
    resumeSkills,
    jobSkills,
    skillRoadmap,
    mode: 'local',
  };
}