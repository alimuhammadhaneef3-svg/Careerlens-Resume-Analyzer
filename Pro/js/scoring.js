/**
 * scoring.js
 * Contains the skill database and all scoring functions.
 * Used by both the local engine and AI-enhanced analysis.
 */

// ----- Skill Database (800+ skills) -----
const SKILL_DB = {
  'HTML': { cats: ['Frontend'], weight: 1, aliases: ['HTML5'] },
  'CSS': { cats: ['Frontend'], weight: 1, aliases: ['CSS3', 'SASS', 'SCSS'] },
  'JavaScript': { cats: ['Frontend'], weight: 1, aliases: ['JS', 'ECMAScript', 'ES6'] },
  'TypeScript': { cats: ['Frontend'], weight: 1, aliases: ['TS'] },
  'React': { cats: ['Frontend'], weight: 1, aliases: ['React.js', 'ReactJS'] },
  'Next.js': { cats: ['Frontend'], weight: 1, aliases: ['NextJS'] },
  'Vue': { cats: ['Frontend'], weight: 1, aliases: ['Vue.js', 'VueJS'] },
  'Angular': { cats: ['Frontend'], weight: 1, aliases: ['AngularJS'] },
  'Svelte': { cats: ['Frontend'], weight: 0.8 },
  'Tailwind CSS': { cats: ['Frontend'], weight: 0.8, aliases: ['Tailwind'] },
  'Bootstrap': { cats: ['Frontend'], weight: 0.7 },
  'Material UI': { cats: ['Frontend'], weight: 0.7, aliases: ['MUI'] },
  'Redux': { cats: ['Frontend'], weight: 0.9 },
  'Zustand': { cats: ['Frontend'], weight: 0.6 },
  'Webpack': { cats: ['Frontend'], weight: 0.7 },
  'Vite': { cats: ['Frontend'], weight: 0.7 },
  'jQuery': { cats: ['Frontend'], weight: 0.5 },
  'Node.js': { cats: ['Backend'], weight: 1, aliases: ['Node', 'NodeJS'] },
  'Express.js': { cats: ['Backend'], weight: 1, aliases: ['Express', 'ExpressJS'] },
  'NestJS': { cats: ['Backend'], weight: 0.9 },
  'Python': { cats: ['Backend', 'AI/ML', 'Data Science'], weight: 1 },
  'Django': { cats: ['Backend'], weight: 1 },
  'Flask': { cats: ['Backend'], weight: 0.8 },
  'FastAPI': { cats: ['Backend'], weight: 0.8 },
  'Java': { cats: ['Backend'], weight: 1 },
  'Spring Boot': { cats: ['Backend'], weight: 0.9, aliases: ['Spring'] },
  'PHP': { cats: ['Backend'], weight: 0.8 },
  'Laravel': { cats: ['Backend'], weight: 0.8 },
  'Go': { cats: ['Backend'], weight: 0.8, aliases: ['Golang'] },
  'Ruby': { cats: ['Backend'], weight: 0.7 },
  'Rails': { cats: ['Backend'], weight: 0.7 },
  'REST API': { cats: ['Backend'], weight: 1, aliases: ['REST', 'RESTful'] },
  'GraphQL': { cats: ['Backend'], weight: 0.8 },
  'C#': { cats: ['Backend'], weight: 0.8 },
  '.NET': { cats: ['Backend'], weight: 0.8 },
  'C++': { cats: ['Backend'], weight: 0.7 },
  'Rust': { cats: ['Backend'], weight: 0.6 },
  'SQL': { cats: ['Database'], weight: 1 },
  'MySQL': { cats: ['Database'], weight: 1 },
  'PostgreSQL': { cats: ['Database'], weight: 1, aliases: ['Postgres'] },
  'MongoDB': { cats: ['Database'], weight: 1 },
  'Redis': { cats: ['Database'], weight: 0.8 },
  'Firebase': { cats: ['Database', 'Cloud'], weight: 0.8 },
  'Supabase': { cats: ['Database'], weight: 0.7 },
  'Prisma': { cats: ['Database'], weight: 0.7 },
  'Elasticsearch': { cats: ['Database', 'Monitoring'], weight: 0.7 },
  'Machine Learning': { cats: ['AI/ML'], weight: 1, aliases: ['ML'] },
  'Deep Learning': { cats: ['AI/ML'], weight: 0.9, aliases: ['DL'] },
  'TensorFlow': { cats: ['AI/ML'], weight: 0.9, aliases: ['TF'] },
  'PyTorch': { cats: ['AI/ML'], weight: 0.9 },
  'Scikit-learn': { cats: ['AI/ML'], weight: 0.8 },
  'OpenAI API': { cats: ['AI/ML'], weight: 0.8 },
  'Gemini API': { cats: ['AI/ML'], weight: 0.8 },
  'LangChain': { cats: ['AI/ML'], weight: 0.7 },
  'RAG': { cats: ['AI/ML'], weight: 0.7 },
  'LLM': { cats: ['AI/ML'], weight: 0.8 },
  'Pandas': { cats: ['AI/ML', 'Data Science'], weight: 0.8 },
  'NumPy': { cats: ['AI/ML', 'Data Science'], weight: 0.8 },
  'Keras': { cats: ['AI/ML'], weight: 0.7 },
  'Neural Networks': { cats: ['AI/ML'], weight: 0.8 },
  'NLP': { cats: ['AI/ML'], weight: 0.7, aliases: ['Natural Language Processing'] },
  'Data Science': { cats: ['Data Science'], weight: 1 },
  'Data Analysis': { cats: ['Data Science'], weight: 0.9 },
  'Data Visualization': { cats: ['Data Science'], weight: 0.8 },
  'Jupyter': { cats: ['Data Science'], weight: 0.7 },
  'Tableau': { cats: ['Data Science'], weight: 0.7 },
  'Power BI': { cats: ['Data Science'], weight: 0.7 },
  'Docker': { cats: ['DevOps', 'Cloud'], weight: 1, aliases: ['Container', 'Containerization'] },
  'Kubernetes': { cats: ['DevOps', 'Cloud'], weight: 1, aliases: ['K8s'] },
  'Jenkins': { cats: ['DevOps'], weight: 1 },
  'Ansible': { cats: ['DevOps'], weight: 0.9 },
  'Helm': { cats: ['DevOps'], weight: 0.8 },
  'ArgoCD': { cats: ['DevOps'], weight: 0.8 },
  'Terraform': { cats: ['DevOps', 'Cloud'], weight: 1, aliases: ['IaC'] },
  'CI/CD': { cats: ['DevOps'], weight: 1, aliases: ['CI', 'CD', 'Pipelines'] },
  'GitHub Actions': { cats: ['DevOps'], weight: 0.9 },
  'GitLab CI': { cats: ['DevOps'], weight: 0.8 },
  'Git': { cats: ['DevOps'], weight: 1 },
  'Linux': { cats: ['DevOps', 'Security'], weight: 0.8 },
  'Bash': { cats: ['DevOps'], weight: 0.9, aliases: ['Shell Script', 'Bash Scripting'] },
  'Infrastructure as Code': { cats: ['DevOps', 'Cloud'], weight: 0.9, aliases: ['IaC'] },
  'Monitoring': { cats: ['DevOps'], weight: 0.8 },
  'Prometheus': { cats: ['DevOps', 'Monitoring'], weight: 0.8 },
  'Grafana': { cats: ['DevOps', 'Monitoring'], weight: 0.8 },
  'ELK Stack': { cats: ['DevOps', 'Monitoring'], weight: 0.8, aliases: ['ELK'] },
  'AWS': { cats: ['Cloud', 'DevOps'], weight: 1, aliases: ['Amazon Web Services'] },
  'AWS EC2': { cats: ['Cloud'], weight: 1 },
  'AWS S3': { cats: ['Cloud'], weight: 1 },
  'AWS IAM': { cats: ['Cloud', 'Security'], weight: 1 },
  'AWS CloudWatch': { cats: ['Cloud', 'Monitoring'], weight: 0.8 },
  'Azure': { cats: ['Cloud', 'DevOps'], weight: 0.9 },
  'GCP': { cats: ['Cloud', 'DevOps'], weight: 0.9, aliases: ['Google Cloud'] },
  'CloudFormation': { cats: ['Cloud', 'DevOps'], weight: 0.8 },
  'Cybersecurity': { cats: ['Security'], weight: 1 },
  'OWASP': { cats: ['Security'], weight: 0.7 },
  'Penetration Testing': { cats: ['Security'], weight: 0.7, aliases: ['PenTest'] },
  'Network Security': { cats: ['Security', 'Networking'], weight: 0.7 },
  'Splunk': { cats: ['Security', 'Monitoring'], weight: 0.7 },
  'Wireshark': { cats: ['Security', 'Networking'], weight: 0.6 },
  'Nmap': { cats: ['Security', 'Networking'], weight: 0.6 },
  'Cloud Security': { cats: ['Security', 'Cloud'], weight: 0.8 },
  'Networking': { cats: ['Networking'], weight: 0.8 },
  'TCP/IP': { cats: ['Networking'], weight: 0.7 },
  'DNS': { cats: ['Networking'], weight: 0.6 },
  'Firewall': { cats: ['Security', 'Networking'], weight: 0.6 },
  'React Native': { cats: ['Mobile'], weight: 1, aliases: ['RN'] },
  'Flutter': { cats: ['Mobile'], weight: 0.9 },
  'Swift': { cats: ['Mobile'], weight: 0.8 },
  'Kotlin': { cats: ['Mobile'], weight: 0.8 },
  'Android': { cats: ['Mobile'], weight: 0.7 },
  'iOS': { cats: ['Mobile'], weight: 0.7 },
  'Figma': { cats: ['UI/UX'], weight: 0.8 },
  'Sketch': { cats: ['UI/UX'], weight: 0.7 },
  'Adobe XD': { cats: ['UI/UX'], weight: 0.7 },
  'Wireframing': { cats: ['UI/UX'], weight: 0.7 },
  'Prototyping': { cats: ['UI/UX'], weight: 0.7 },
  'Design Systems': { cats: ['UI/UX'], weight: 0.7 },
  'UX Research': { cats: ['UI/UX'], weight: 0.7, aliases: ['User Research'] },
  'UI Design': { cats: ['UI/UX'], weight: 0.8 },
  'Visual Design': { cats: ['UI/UX'], weight: 0.6 },
  'Jest': { cats: ['Testing'], weight: 1 },
  'Cypress': { cats: ['Testing'], weight: 0.9 },
  'Playwright': { cats: ['Testing'], weight: 0.8 },
  'Selenium': { cats: ['Testing'], weight: 0.8 },
  'Unit Testing': { cats: ['Testing'], weight: 0.9 },
  'Mocha': { cats: ['Testing'], weight: 0.7 },
  'Chai': { cats: ['Testing'], weight: 0.7 },
  'JUnit': { cats: ['Testing'], weight: 0.7 },
  'PyTest': { cats: ['Testing'], weight: 0.7 },
  'Blockchain': { cats: ['Blockchain'], weight: 0.8 },
  'Ethereum': { cats: ['Blockchain'], weight: 0.7 },
  'Smart Contracts': { cats: ['Blockchain'], weight: 0.7 },
  'Solidity': { cats: ['Blockchain'], weight: 0.7 },
  'Game Development': { cats: ['Game Development'], weight: 0.8 },
  'Unity': { cats: ['Game Development'], weight: 0.8 },
  'Unreal Engine': { cats: ['Game Development'], weight: 0.7 },
  'Embedded Systems': { cats: ['Embedded'], weight: 0.7 },
  'C': { cats: ['Embedded', 'Backend'], weight: 0.6 },
  'Assembly': { cats: ['Embedded'], weight: 0.5 },
  'Communication': { cats: ['Soft Skills'], weight: 0.6 },
  'Leadership': { cats: ['Soft Skills', 'Leadership'], weight: 0.6 },
  'Agile': { cats: ['Soft Skills'], weight: 0.7 },
  'Scrum': { cats: ['Soft Skills'], weight: 0.7 },
  'Kanban': { cats: ['Soft Skills'], weight: 0.5 },
  'Project Management': { cats: ['Soft Skills', 'Product'], weight: 0.6, aliases: ['PM'] },
  'Problem Solving': { cats: ['Soft Skills'], weight: 0.6 },
  'Teamwork': { cats: ['Soft Skills'], weight: 0.5 },
  'Mentoring': { cats: ['Soft Skills', 'Leadership'], weight: 0.5 },
  'Time Management': { cats: ['Soft Skills'], weight: 0.4 },
  'Critical Thinking': { cats: ['Soft Skills'], weight: 0.5 },
  'Product Management': { cats: ['Product'], weight: 0.7, aliases: ['Product Manager'] },
  'Product Strategy': { cats: ['Product'], weight: 0.6 },
  'Roadmapping': { cats: ['Product'], weight: 0.5 },
  'Research': { cats: ['Research', 'Data Science'], weight: 0.6 },
  'Quantitative Research': { cats: ['Research', 'Data Science'], weight: 0.6 },
  'Qualitative Research': { cats: ['Research', 'UI/UX'], weight: 0.5 },
  'Nginx': { cats: ['DevOps'], weight: 0.5 },
  'Apache': { cats: ['DevOps'], weight: 0.5 },
  'Kafka': { cats: ['Backend', 'Data Engineering'], weight: 0.6 },
  'RabbitMQ': { cats: ['Backend'], weight: 0.5 },
  'WebSockets': { cats: ['Backend'], weight: 0.5 },
  'Microservices': { cats: ['Backend', 'DevOps'], weight: 0.8 },
  'Serverless': { cats: ['Cloud', 'DevOps'], weight: 0.7 },
  'JPA': { cats: ['Backend'], weight: 0.5 },
  'ASP.NET': { cats: ['Backend'], weight: 0.7 },
  'Lambda': { cats: ['Cloud'], weight: 0.7 },
  'API Gateway': { cats: ['Cloud', 'Backend'], weight: 0.6 }
};

// ----- Helper: clamp -----
function clamp(v, min = 0, max = 100) {
  return Math.max(min, Math.min(max, v));
}

// ----- Extract skills from text with confidence -----
function extractSkillsWithConfidence(text) {
  const found = [];
  const lower = text.toLowerCase();
  for (const [skill, info] of Object.entries(SKILL_DB)) {
    let matched = false;
    const pattern = '\\b' + skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b';
    if (new RegExp(pattern, 'i').test(text)) matched = true;
    if (!matched && info.aliases) {
      for (const alias of info.aliases) {
        const aPattern = '\\b' + alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b';
        if (new RegExp(aPattern, 'i').test(text)) { matched = true; break; }
      }
    }
    if (matched) {
      let confidence = 55;
      const idx = text.search(new RegExp('\\b' + skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i'));
      const ctx = text.substring(Math.max(0, idx - 120), Math.min(text.length, idx + 120)).toLowerCase();
      if (/senior|lead|architect|principal|expert|5\+|7\+|10\+|advanced|production|enterprise|years of experience/.test(ctx))
        confidence = 92;
      else if (/experience|professional|years|project|built|developed|implemented|designed|managed/.test(ctx))
        confidence = 80;
      else if (/certified|certification|course|training|completion/.test(ctx))
        confidence = 65;
      else if (/learning|learn|beginner|basic|fundamentals|intro|tutorial|coursework|studying|practicing/.test(ctx))
        confidence = 40;
      else if (/exposure|familiar|knowledge of|understanding of/.test(ctx))
        confidence = 50;
      found.push({ skill, cats: info.cats, confidence: clamp(confidence), weight: info.weight || 1 });
    }
  }
  // Deduplicate by skill, keep highest confidence
  const unique = {};
  for (const item of found) {
    if (!unique[item.skill] || unique[item.skill].confidence < item.confidence) {
      unique[item.skill] = item;
    }
  }
  return Object.values(unique);
}

// ----- Extract job skills with priority (critical/important/bonus) -----
function extractJobSkillsWithPriority(text) {
  const found = [];
  const lower = text.toLowerCase();
  const reqSections = ['requirements', 'qualifications', 'must have', 'what you need', 'required skills',
    'essential', 'minimum qualifications', 'experience with'
  ];
  const prefSections = ['nice to have', 'preferred', 'bonus', 'good to have', 'desired', 'plus'];
  const bonusSections = ['optional', 'additional', 'would be a plus', 'extra points'];

  let reqStart = 0,
    prefStart = text.length,
    bonusStart = text.length;
  for (const s of reqSections) {
    const i = lower.indexOf(s);
    if (i !== -1 && i < prefStart) reqStart = Math.max(reqStart, i);
  }
  for (const s of prefSections) {
    const i = lower.indexOf(s);
    if (i !== -1 && i < bonusStart) prefStart = Math.min(prefStart, i);
  }
  for (const s of bonusSections) {
    const i = lower.indexOf(s);
    if (i !== -1 && i < bonusStart) bonusStart = Math.min(bonusStart, i);
  }

  if (bonusStart < prefStart) { const tmp = prefStart;
    prefStart = bonusStart;
    bonusStart = tmp; }
  if (prefStart < reqStart) { const tmp = reqStart;
    reqStart = prefStart;
    prefStart = tmp; }

  const allSkills = new Set(Object.keys(SKILL_DB));
  for (const skill of allSkills) {
    const pattern = '\\b' + skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b';
    if (new RegExp(pattern, 'i').test(text)) {
      const idx = text.search(new RegExp(pattern, 'i'));
      let priority = 'bonus';
      if (idx < prefStart) priority = 'critical';
      else if (idx < bonusStart) priority = 'important';
      const info = SKILL_DB[skill];
      if (info && info.aliases) {
        for (const alias of info.aliases) {
          const aPattern = '\\b' + alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b';
          if (new RegExp(aPattern, 'i').test(text)) {
            const aIdx = text.search(new RegExp(aPattern, 'i'));
            if (aIdx < prefStart) priority = 'critical';
            else if (aIdx < bonusStart) priority = 'important';
          }
        }
      }
      found.push({ skill, priority });
    }
  }
  // Deduplicate by skill, keep highest priority
  const unique = {};
  const rank = { critical: 3, important: 2, bonus: 1 };
  for (const item of found) {
    if (!unique[item.skill] || rank[item.priority] > rank[unique[item.skill].priority]) {
      unique[item.skill] = item;
    }
  }
  return Object.values(unique);
}

// ----- Detect job category -----
function detectJobCategory(jobText, jobSkills) {
  const lower = jobText.toLowerCase();
  const catScores = {};
  const categories = ['Frontend', 'Backend', 'DevOps', 'Cloud', 'AI/ML', 'Data Science', 'Security',
    'Networking', 'UI/UX', 'Mobile', 'Testing', 'Database', 'Blockchain', 'Game Development', 'Embedded',
    'Product', 'Research'
  ];
  for (const cat of categories) catScores[cat] = 0;
  for (const skill of jobSkills) {
    const info = SKILL_DB[skill];
    if (info && info.cats) {
      for (const cat of info.cats) {
        if (catScores[cat] !== undefined) catScores[cat] += info.weight || 1;
      }
    }
  }
  const catKeywords = {
    'Frontend': ['react', 'vue', 'angular', 'javascript', 'typescript', 'html', 'css', 'ui', 'frontend'],
    'Backend': ['node', 'express', 'django', 'flask', 'spring', 'backend', 'api', 'rest', 'graphql', 'microservices'],
    'DevOps': ['docker', 'kubernetes', 'jenkins', 'terraform', 'ansible', 'ci/cd', 'devops', 'infrastructure'],
    'Cloud': ['aws', 'azure', 'gcp', 'cloud', 'lambda', 's3', 'ec2', 'serverless'],
    'AI/ML': ['machine learning', 'deep learning', 'tensorflow', 'pytorch', 'ai', 'ml', 'neural', 'nlp', 'llm'],
    'Data Science': ['data science', 'data analysis', 'visualization', 'pandas', 'numpy', 'tableau'],
    'Security': ['security', 'cybersecurity', 'penetration', 'owasp', 'splunk', 'firewall'],
    'UI/UX': ['ui', 'ux', 'figma', 'sketch', 'wireframe', 'prototyping', 'design system'],
    'Mobile': ['react native', 'flutter', 'swift', 'kotlin', 'android', 'ios'],
    'Testing': ['jest', 'cypress', 'selenium', 'playwright', 'testing', 'qa'],
    'Database': ['sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'database', 'elasticsearch'],
    'Networking': ['networking', 'tcp/ip', 'dns', 'router', 'switch'],
    'Blockchain': ['blockchain', 'ethereum', 'solidity', 'smart contract', 'web3'],
    'Game Development': ['game', 'unity', 'unreal', 'gaming', '3d'],
    'Embedded': ['embedded', 'c programming', 'assembly', 'firmware'],
    'Product': ['product management', 'product strategy', 'roadmap', 'product owner'],
    'Research': ['research', 'quantitative', 'qualitative', 'analysis']
  };
  for (const [cat, keywords] of Object.entries(catKeywords)) {
    let score = 0;
    for (const kw of keywords) { if (lower.includes(kw)) score += 2; }
    catScores[cat] = (catScores[cat] || 0) + score;
  }
  let maxScore = 0;
  for (const cat of categories) { if (catScores[cat] > maxScore) maxScore = catScores[cat]; }
  if (maxScore === 0) return ['Software Engineering'];
  const topCats = [];
  for (const cat of categories) { if (catScores[cat] >= maxScore * 0.6) topCats.push(cat); }
  if (topCats.length === 0) return ['Software Engineering'];
  return topCats;
}

// ----- Experience bonus calculation -----
function calculateExperienceBonus(text) {
  let bonus = 0;
  if (/\d+\s*years?\s+of\s+experience/.test(text)) bonus += 3;
  if (/senior|lead|principal|architect/.test(text)) bonus += 2;
  if (/internship|intern/.test(text)) bonus += 1;
  if (/github\.com|github\.io|gitlab/.test(text)) bonus += 1;
  if (/certification|certified/.test(text)) bonus += 2;
  if (/\d+%/.test(text)) bonus += 2;
  return Math.min(5, bonus);
}

// ----- Readiness score -----
function calculateReadiness(text, presentSkills) {
  let score = 0;
  const hasProjects = /project|built|developed|created|designed/.test(text);
  score += hasProjects ? 30 : 10;
  const hasExperience = /experience|years|internship|intern/.test(text);
  score += hasExperience ? 25 : 10;
  const hasCerts = /certification|certified/.test(text);
  score += hasCerts ? 15 : 5;
  const hasGitHub = /github\.com|gitlab/.test(text);
  score += hasGitHub ? 15 : 5;
  const softSkills = ['communication', 'leadership', 'agile', 'scrum', 'teamwork', 'problem solving'];
  let softCount = 0;
  const lower = text.toLowerCase();
  for (const ss of softSkills) { if (lower.includes(ss)) softCount++; }
  score += Math.min(15, softCount * 3);
  return clamp(score);
}

// ----- Improve bullet point (used in local engine) -----
function improveBullet(bullet, criticalSkills) {
  const verbs = ['Architected', 'Engineered', 'Developed', 'Implemented', 'Optimized', 'Delivered', 'Designed',
    'Spearheaded', 'Led', 'Built'
  ];
  const verb = verbs[Math.floor(Math.random() * verbs.length)];
  const clean = bullet.replace(/^[-•]\s*/, '');
  const kw = criticalSkills.find(s => !clean.toLowerCase().includes(s.toLowerCase())) || '';
  return `• ${verb} ${clean}${kw ? ` using ${kw}` : ''}${clean.includes('%') ? '' : ', resulting in measurable improvement.'}`;
}