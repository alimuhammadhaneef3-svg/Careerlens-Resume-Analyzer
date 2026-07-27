/**
 * resources.js
 * Contains the comprehensive resource database and functions to
 * generate learning paths for missing skills.
 */

// ----- Resource Database -----
// Each skill entry has a description and an array of resources with type, title, and URL.
// Types: 'YouTube', 'Docs', 'Practice', 'Project', 'Course'
const RESOURCE_DB = {
  // Frontend
  'React': {
    description: 'Master React — the most popular frontend library',
    resources: [
      { type: 'YouTube', title: 'React Full Course for Beginners (freeCodeCamp)', url: 'https://youtu.be/bMknfKXIFA8' },
      { type: 'YouTube', title: 'React Tutorial for Beginners (The Net Ninja)', url: 'https://youtube.com/playlist?list=PL4cUxeGkcC9gZD-Tvwfod2gaISzfRiP9d' },
      { type: 'Docs', title: 'React Official Documentation', url: 'https://react.dev/learn' },
      { type: 'Practice', title: 'React Challenges on Frontend Mentor', url: 'https://www.frontendmentor.io/challenges?technologies=React' },
      { type: 'Project', title: 'Build a Full-Stack MERN App', url: 'https://www.freecodecamp.org/news/create-a-mern-stack-app-with-react-node-express-mongodb/' }
    ]
  },
  'TypeScript': {
    description: 'Learn TypeScript — typed JavaScript',
    resources: [
      { type: 'YouTube', title: 'TypeScript Full Course (freeCodeCamp)', url: 'https://youtu.be/30LWjhZzg50' },
      { type: 'YouTube', title: 'TypeScript Tutorial for Beginners (The Net Ninja)', url: 'https://youtube.com/playlist?list=PL4cUxeGkcC9gUgr39Q_yD6v-bSyMwKPUI' },
      { type: 'Docs', title: 'TypeScript Handbook', url: 'https://www.typescriptlang.org/docs/' },
      { type: 'Practice', title: 'TypeScript Playground', url: 'https://www.typescriptlang.org/play/' },
      { type: 'Project', title: 'Build a TypeScript React App', url: 'https://www.freecodecamp.org/news/how-to-build-a-react-app-with-typescript/' }
    ]
  },
  'Vue': {
    description: 'Learn Vue.js — progressive JavaScript framework',
    resources: [
      { type: 'YouTube', title: 'Vue.js Full Course (freeCodeCamp)', url: 'https://youtu.be/FXpIoQ_rT_c' },
      { type: 'Docs', title: 'Vue.js Official Docs', url: 'https://vuejs.org/guide/introduction.html' },
      { type: 'Practice', title: 'Vue.js Challenges', url: 'https://www.frontendmentor.io/challenges?technologies=Vue' }
    ]
  },
  'Angular': {
    description: 'Learn Angular — full-featured frontend framework',
    resources: [
      { type: 'YouTube', title: 'Angular Full Course (freeCodeCamp)', url: 'https://youtu.be/2OHbjep_WjQ' },
      { type: 'Docs', title: 'Angular Official Docs', url: 'https://angular.dev/overview' },
      { type: 'Practice', title: 'Angular Tour of Heroes', url: 'https://angular.dev/tutorials/learn-angular' }
    ]
  },
  'Tailwind CSS': {
    description: 'Master Tailwind CSS — utility-first CSS framework',
    resources: [
      { type: 'YouTube', title: 'Tailwind CSS Full Course (freeCodeCamp)', url: 'https://youtu.be/lCxcTsOHrjo' },
      { type: 'Docs', title: 'Tailwind CSS Official Docs', url: 'https://tailwindcss.com/docs' },
      { type: 'Practice', title: 'Tailwind CSS Playground', url: 'https://play.tailwindcss.com/' }
    ]
  },
  'Next.js': {
    description: 'Learn Next.js — React framework for production',
    resources: [
      { type: 'YouTube', title: 'Next.js Full Course (freeCodeCamp)', url: 'https://youtu.be/mTz0GXj8NN0' },
      { type: 'Docs', title: 'Next.js Official Docs', url: 'https://nextjs.org/docs' },
      { type: 'Practice', title: 'Next.js Learn', url: 'https://nextjs.org/learn' }
    ]
  },

  // Backend
  'Node.js': {
    description: 'Master Node.js — JavaScript runtime for the backend',
    resources: [
      { type: 'YouTube', title: 'Node.js Full Course (freeCodeCamp)', url: 'https://youtu.be/Oe421EPjeBE' },
      { type: 'YouTube', title: 'Node.js Tutorial (The Net Ninja)', url: 'https://youtube.com/playlist?list=PL4cUxeGkcC9gcy9lrvMJ75z9maRw4byYp' },
      { type: 'Docs', title: 'Node.js Official Docs', url: 'https://nodejs.org/en/docs/guides/' },
      { type: 'Practice', title: 'Node.js Exercises', url: 'https://www.w3schools.com/nodejs/' },
      { type: 'Project', title: 'Build a REST API with Node.js', url: 'https://www.freecodecamp.org/news/build-a-rest-api-with-node-js-and-express-js/' }
    ]
  },
  'Express.js': {
    description: 'Learn Express.js — web framework for Node.js',
    resources: [
      { type: 'YouTube', title: 'Express.js Crash Course (Traversy Media)', url: 'https://youtu.be/L72fhGm1tfE' },
      { type: 'Docs', title: 'Express.js Official Docs', url: 'https://expressjs.com/' },
      { type: 'Practice', title: 'Express.js Tutorial', url: 'https://www.w3schools.com/nodejs/nodejs_express.asp' }
    ]
  },
  'Python': {
    description: 'Master Python — versatile programming language',
    resources: [
      { type: 'YouTube', title: 'Python Full Course (freeCodeCamp)', url: 'https://youtu.be/eWRfhZUzrAc' },
      { type: 'YouTube', title: 'Python Tutorial (Corey Schafer)', url: 'https://youtube.com/playlist?list=PL-osiE80TeTskrapNbzXhwoFUiLCjGgY7' },
      { type: 'Docs', title: 'Python Official Docs', url: 'https://docs.python.org/3/tutorial/' },
      { type: 'Practice', title: 'Python Exercises', url: 'https://www.practicepython.org/' },
      { type: 'Project', title: 'Python Projects for Beginners', url: 'https://www.freecodecamp.org/news/python-projects-for-beginners/' }
    ]
  },
  'Django': {
    description: 'Learn Django — high-level Python web framework',
    resources: [
      { type: 'YouTube', title: 'Django Full Course (freeCodeCamp)', url: 'https://youtu.be/F5mRW0jo-U4' },
      { type: 'Docs', title: 'Django Official Docs', url: 'https://docs.djangoproject.com/en/stable/' },
      { type: 'Practice', title: 'Django Tutorial', url: 'https://www.w3schools.com/django/' }
    ]
  },
  'Flask': {
    description: 'Learn Flask — micro web framework for Python',
    resources: [
      { type: 'YouTube', title: 'Flask Full Course (freeCodeCamp)', url: 'https://youtu.be/Z1RJmh_OqeA' },
      { type: 'Docs', title: 'Flask Official Docs', url: 'https://flask.palletsprojects.com/' },
      { type: 'Practice', title: 'Flask Tutorial', url: 'https://flask.palletsprojects.com/en/stable/tutorial/' }
    ]
  },
  'Java': {
    description: 'Master Java — object-oriented programming language',
    resources: [
      { type: 'YouTube', title: 'Java Full Course (freeCodeCamp)', url: 'https://youtu.be/xk4_1vDrzzo' },
      { type: 'Docs', title: 'Java Documentation', url: 'https://docs.oracle.com/en/java/' },
      { type: 'Practice', title: 'Java Exercises', url: 'https://www.w3schools.com/java/' }
    ]
  },
  'Spring Boot': {
    description: 'Learn Spring Boot — Java framework for microservices',
    resources: [
      { type: 'YouTube', title: 'Spring Boot Full Course (freeCodeCamp)', url: 'https://youtu.be/9SGDpanrc8U' },
      { type: 'Docs', title: 'Spring Boot Official Docs', url: 'https://spring.io/projects/spring-boot' },
      { type: 'Practice', title: 'Spring Boot Tutorial', url: 'https://spring.io/guides' }
    ]
  },

  // DevOps & Cloud
  'Docker': {
    description: 'Master Docker — containerization platform',
    resources: [
      { type: 'YouTube', title: 'Docker Full Course (freeCodeCamp)', url: 'https://youtu.be/fqMOX6JJhGo' },
      { type: 'YouTube', title: 'Docker Tutorial (TechWorld with Nana)', url: 'https://youtu.be/3c-iBn73dDE' },
      { type: 'Docs', title: 'Docker Official Docs', url: 'https://docs.docker.com/get-started/' },
      { type: 'Practice', title: 'Play with Docker', url: 'https://labs.play-with-docker.com/' },
      { type: 'Project', title: 'Dockerize a Node.js App', url: 'https://docs.docker.com/language/nodejs/' }
    ]
  },
  'Kubernetes': {
    description: 'Orchestrate with Kubernetes — container orchestration',
    resources: [
      { type: 'YouTube', title: 'Kubernetes Full Course (freeCodeCamp)', url: 'https://youtu.be/X48VuDVv0do' },
      { type: 'Docs', title: 'Kubernetes Official Docs', url: 'https://kubernetes.io/docs/home/' },
      { type: 'Practice', title: 'Kubernetes Playground', url: 'https://play.kubernetes.io/' },
      { type: 'Project', title: 'Deploy a Microservices App on Kubernetes', url: 'https://kubernetes.io/docs/tutorials/stateless-application/guestbook/' }
    ]
  },
  'Terraform': {
    description: 'Learn Terraform — Infrastructure as Code',
    resources: [
      { type: 'YouTube', title: 'Terraform Full Course (freeCodeCamp)', url: 'https://youtu.be/SLB_c_ayRMo' },
      { type: 'Docs', title: 'Terraform Official Docs', url: 'https://developer.hashicorp.com/terraform/docs' },
      { type: 'Practice', title: 'Terraform Tutorials', url: 'https://developer.hashicorp.com/terraform/tutorials' }
    ]
  },
  'AWS': {
    description: 'Master AWS Cloud — Amazon Web Services',
    resources: [
      { type: 'YouTube', title: 'AWS Full Course (freeCodeCamp)', url: 'https://youtu.be/NhDYbskXRgc' },
      { type: 'YouTube', title: 'AWS Tutorial (TechWorld with Nana)', url: 'https://youtube.com/playlist?list=PLy7NrYWoggjwPggqtFsI_xMA4gM3S2hKe' },
      { type: 'Docs', title: 'AWS Official Docs', url: 'https://docs.aws.amazon.com/' },
      { type: 'Practice', title: 'AWS Free Tier Labs', url: 'https://aws.amazon.com/free/' },
      { type: 'Project', title: 'Deploy a Web App on AWS', url: 'https://aws.amazon.com/getting-started/hands-on/deploy-react-app/' }
    ]
  },
  'Azure': {
    description: 'Master Microsoft Azure — cloud computing service',
    resources: [
      { type: 'YouTube', title: 'Azure Full Course (freeCodeCamp)', url: 'https://youtu.be/0G-6JNazX0s' },
      { type: 'Docs', title: 'Microsoft Azure Docs', url: 'https://learn.microsoft.com/en-us/azure/' },
      { type: 'Practice', title: 'Azure Free Account', url: 'https://azure.microsoft.com/en-us/free/' }
    ]
  },
  'GCP': {
    description: 'Master Google Cloud Platform',
    resources: [
      { type: 'YouTube', title: 'GCP Full Course (freeCodeCamp)', url: 'https://youtu.be/18jIzE41fJ4' },
      { type: 'Docs', title: 'Google Cloud Docs', url: 'https://cloud.google.com/docs' },
      { type: 'Practice', title: 'GCP Free Tier', url: 'https://cloud.google.com/free' }
    ]
  },
  'CI/CD': {
    description: 'Learn CI/CD — Continuous Integration and Deployment',
    resources: [
      { type: 'YouTube', title: 'CI/CD Full Course (freeCodeCamp)', url: 'https://youtu.be/kB1Fc0rNRIw' },
      { type: 'Docs', title: 'GitHub Actions Docs', url: 'https://docs.github.com/en/actions' },
      { type: 'Practice', title: 'GitHub Actions Lab', url: 'https://lab.github.com/' }
    ]
  },

  // AI & ML
  'Machine Learning': {
    description: 'Learn Machine Learning — core concepts and algorithms',
    resources: [
      { type: 'YouTube', title: 'Machine Learning Full Course (freeCodeCamp)', url: 'https://youtu.be/GwIo3gDZCVQ' },
      { type: 'Course', title: 'Andrew Ng ML Course (Coursera)', url: 'https://www.coursera.org/learn/machine-learning' },
      { type: 'Docs', title: 'Scikit-learn Docs', url: 'https://scikit-learn.org/stable/' },
      { type: 'Practice', title: 'Kaggle Learn', url: 'https://www.kaggle.com/learn' },
      { type: 'Project', title: 'Kaggle Competitions', url: 'https://www.kaggle.com/competitions' }
    ]
  },
  'Deep Learning': {
    description: 'Master Deep Learning — neural networks and beyond',
    resources: [
      { type: 'YouTube', title: 'Deep Learning Full Course (freeCodeCamp)', url: 'https://youtu.be/aircAruvnKk' },
      { type: 'Course', title: 'Deep Learning Specialization (Andrew Ng)', url: 'https://www.coursera.org/specializations/deep-learning' },
      { type: 'Docs', title: 'PyTorch Docs', url: 'https://pytorch.org/docs/stable/index.html' },
      { type: 'Docs', title: 'TensorFlow Docs', url: 'https://www.tensorflow.org/api_docs' }
    ]
  },
  'TensorFlow': {
    description: 'Learn TensorFlow — open-source ML framework',
    resources: [
      { type: 'YouTube', title: 'TensorFlow Full Course (freeCodeCamp)', url: 'https://youtu.be/tPYJSY6OqCw' },
      { type: 'Docs', title: 'TensorFlow Official Docs', url: 'https://www.tensorflow.org/learn' },
      { type: 'Practice', title: 'TensorFlow Playground', url: 'https://playground.tensorflow.org/' }
    ]
  },
  'PyTorch': {
    description: 'Learn PyTorch — dynamic ML framework',
    resources: [
      { type: 'YouTube', title: 'PyTorch Full Course (freeCodeCamp)', url: 'https://youtu.be/V_xro1bcAuA' },
      { type: 'Docs', title: 'PyTorch Official Docs', url: 'https://pytorch.org/tutorials/' },
      { type: 'Practice', title: 'PyTorch Playground', url: 'https://pytorch.org/tutorials/beginner/basics/quickstart_tutorial.html' }
    ]
  },
  'NLP': {
    description: 'Natural Language Processing — text and language AI',
    resources: [
      { type: 'YouTube', title: 'NLP Full Course (freeCodeCamp)', url: 'https://youtu.be/8NnN7L_IfIM' },
      { type: 'Course', title: 'Hugging Face NLP Course', url: 'https://huggingface.co/learn/nlp-course' },
      { type: 'Docs', title: 'spaCy Docs', url: 'https://spacy.io/usage' }
    ]
  },

  // Data Science
  'Data Science': {
    description: 'Learn Data Science — analyze and visualize data',
    resources: [
      { type: 'YouTube', title: 'Data Science Full Course (freeCodeCamp)', url: 'https://youtu.be/LHBE6Q9XlzI' },
      { type: 'Course', title: 'Google Data Analytics Course', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
      { type: 'Practice', title: 'Kaggle Datasets', url: 'https://www.kaggle.com/datasets' }
    ]
  },
  'Pandas': {
    description: 'Master Pandas — Python data analysis library',
    resources: [
      { type: 'YouTube', title: 'Pandas Full Course (freeCodeCamp)', url: 'https://youtu.be/vmEHCJofslg' },
      { type: 'Docs', title: 'Pandas Official Docs', url: 'https://pandas.pydata.org/docs/' },
      { type: 'Practice', title: 'Pandas Exercises', url: 'https://www.w3schools.com/python/pandas/' }
    ]
  },
  'SQL': {
    description: 'Master SQL — structured query language for databases',
    resources: [
      { type: 'YouTube', title: 'SQL Full Course (freeCodeCamp)', url: 'https://youtu.be/HXV3zeQKqGY' },
      { type: 'Docs', title: 'PostgreSQL Docs', url: 'https://www.postgresql.org/docs/' },
      { type: 'Practice', title: 'SQLZoo', url: 'https://sqlzoo.net/' },
      { type: 'Practice', title: 'LeetCode SQL Problems', url: 'https://leetcode.com/problemset/database/' }
    ]
  },

  // Security
  'Cybersecurity': {
    description: 'Learn Cybersecurity — protect systems and data',
    resources: [
      { type: 'YouTube', title: 'Cybersecurity Full Course (freeCodeCamp)', url: 'https://youtu.be/inWWhr5tnEA' },
      { type: 'YouTube', title: 'NetworkChuck Cybersecurity', url: 'https://youtube.com/networkchuck' },
      { type: 'Practice', title: 'TryHackMe', url: 'https://tryhackme.com/' },
      { type: 'Practice', title: 'Hack The Box', url: 'https://www.hackthebox.com/' },
      { type: 'Docs', title: 'OWASP Top 10', url: 'https://owasp.org/www-project-top-ten/' }
    ]
  },
  'Penetration Testing': {
    description: 'Learn Penetration Testing — ethical hacking',
    resources: [
      { type: 'YouTube', title: 'PenTest Full Course (freeCodeCamp)', url: 'https://youtu.be/UAM1BaMTI6M' },
      { type: 'Practice', title: 'TryHackMe PenTesting', url: 'https://tryhackme.com/paths' },
      { type: 'Practice', title: 'PortSwigger Academy', url: 'https://portswigger.net/web-security' },
      { type: 'Docs', title: 'OWASP Testing Guide', url: 'https://owasp.org/www-project-web-security-testing-guide/' }
    ]
  },
  'Splunk': {
    description: 'Learn Splunk — security information and event management',
    resources: [
      { type: 'YouTube', title: 'Splunk Tutorial (freeCodeCamp)', url: 'https://youtu.be/3t9gRBLWllY' },
      { type: 'Docs', title: 'Splunk Official Docs', url: 'https://docs.splunk.com/Documentation' },
      { type: 'Practice', title: 'Splunk Free Tier', url: 'https://www.splunk.com/en_us/software/splunk-enterprise.html' }
    ]
  },
  'Cloud Security': {
    description: 'Learn Cloud Security — secure cloud infrastructure',
    resources: [
      { type: 'YouTube', title: 'Cloud Security Full Course (freeCodeCamp)', url: 'https://youtu.be/4DdA8JQjKcY' },
      { type: 'Docs', title: 'AWS Security Docs', url: 'https://docs.aws.amazon.com/security/' },
      { type: 'Practice', title: 'AWS Security Hub', url: 'https://aws.amazon.com/security-hub/' }
    ]
  },

  // UI/UX
  'UI/UX': {
    description: 'Learn UI/UX Design — user interface and experience',
    resources: [
      { type: 'YouTube', title: 'UI/UX Design Full Course (freeCodeCamp)', url: 'https://youtu.be/c9Wg6Cb_YlU' },
      { type: 'YouTube', title: 'Figma Official Channel', url: 'https://youtube.com/figma' },
      { type: 'Course', title: 'Google UX Design Certificate', url: 'https://www.coursera.org/professional-certificates/google-ux-design' },
      { type: 'Docs', title: 'Figma Docs', url: 'https://www.figma.com/resources/learn-design/' }
    ]
  },
  'Figma': {
    description: 'Master Figma — collaborative design tool',
    resources: [
      { type: 'YouTube', title: 'Figma Full Course (freeCodeCamp)', url: 'https://youtu.be/3q3FV65ZrUs' },
      { type: 'Docs', title: 'Figma Official Docs', url: 'https://www.figma.com/learning/' },
      { type: 'Practice', title: 'Figma Community', url: 'https://www.figma.com/community' }
    ]
  },

  // Mobile
  'React Native': {
    description: 'Learn React Native — build mobile apps with React',
    resources: [
      { type: 'YouTube', title: 'React Native Full Course (freeCodeCamp)', url: 'https://youtu.be/0Bz1IqMfxBs' },
      { type: 'Docs', title: 'React Native Official Docs', url: 'https://reactnative.dev/docs/getting-started' },
      { type: 'Practice', title: 'React Native Expo', url: 'https://expo.dev/' }
    ]
  },
  'Flutter': {
    description: 'Learn Flutter — build cross-platform mobile apps',
    resources: [
      { type: 'YouTube', title: 'Flutter Full Course (freeCodeCamp)', url: 'https://youtu.be/VPvVD8t02U8' },
      { type: 'Docs', title: 'Flutter Official Docs', url: 'https://docs.flutter.dev/' },
      { type: 'Practice', title: 'Flutter Codelabs', url: 'https://docs.flutter.dev/codelabs' }
    ]
  },

  // Blockchain
  'Blockchain': {
    description: 'Learn Blockchain — distributed ledger technology',
    resources: [
      { type: 'YouTube', title: 'Blockchain Full Course (freeCodeCamp)', url: 'https://youtu.be/gyMwXuJrbJQ' },
      { type: 'Course', title: 'Ethereum Developer Course', url: 'https://www.coursera.org/learn/ethereum' },
      { type: 'Docs', title: 'Ethereum Docs', url: 'https://ethereum.org/en/developers/docs/' }
    ]
  },
  'Solidity': {
    description: 'Learn Solidity — smart contract programming',
    resources: [
      { type: 'YouTube', title: 'Solidity Full Course (freeCodeCamp)', url: 'https://youtu.be/umepbfKp5rI' },
      { type: 'Docs', title: 'Solidity Official Docs', url: 'https://docs.soliditylang.org/' },
      { type: 'Practice', title: 'Remix IDE', url: 'https://remix.ethereum.org/' }
    ]
  },

  // Soft Skills
  'Agile': {
    description: 'Learn Agile — iterative project management',
    resources: [
      { type: 'YouTube', title: 'Agile Full Course (freeCodeCamp)', url: 'https://youtu.be/0V30cLGx0XE' },
      { type: 'Docs', title: 'Agile Alliance', url: 'https://www.agilealliance.org/agile101/' },
      { type: 'Practice', title: 'Scrum Guide', url: 'https://www.scrumguides.org/' }
    ]
  },

  // Default fallback
  'default': {
    description: 'Learn this skill with curated resources',
    resources: [
      { type: 'YouTube', title: 'freeCodeCamp — Free Coding Courses', url: 'https://www.youtube.com/freecodecamp' },
      { type: 'Docs', title: 'MDN Web Docs', url: 'https://developer.mozilla.org/' },
      { type: 'Practice', title: 'Frontend Mentor', url: 'https://www.frontendmentor.io/' },
      { type: 'Project', title: 'Build Projects with FreeCodeCamp', url: 'https://www.freecodecamp.org/learn' }
    ]
  }
};

/**
 * Get resources for a given skill name.
 * Tries exact match, then partial, then fallback to default.
 */
function getResourcesForSkill(skillName) {
  const normalized = skillName.toLowerCase().trim();
  // Exact match
  for (const [key, value] of Object.entries(RESOURCE_DB)) {
    if (key.toLowerCase() === normalized) {
      return value;
    }
  }
  // Partial match
  for (const [key, value] of Object.entries(RESOURCE_DB)) {
    if (key.toLowerCase().includes(normalized) || normalized.includes(key.toLowerCase())) {
      return value;
    }
  }
  return RESOURCE_DB['default'];
}

/**
 * Generate a skill roadmap for a list of missing skills with priorities.
 * Returns an array of skill objects with categories.
 */
function generateSkillRoadmap(missingSkills, priorityMap) {
  const roadmap = [];
  const catMap = {
    'YouTube': '🎥 YouTube',
    'Docs': '📖 Official Docs',
    'Practice': '🛠 Practice',
    'Project': '🚀 Project Idea',
    'Course': '📚 Course'
  };

  for (const skill of missingSkills) {
    const priority = priorityMap[skill] || 'important';
    const resource = getResourcesForSkill(skill);
    const categories = {};
    if (resource && resource.resources) {
      for (const r of resource.resources) {
        const label = catMap[r.type] || r.type;
        if (!categories[label]) categories[label] = [];
        categories[label].push({ title: r.title, url: r.url });
      }
    }
    roadmap.push({
      skill,
      priority,
      description: resource?.description || `Learn ${skill}`,
      categories,
      hasResources: Object.keys(categories).length > 0
    });
  }
  return roadmap;
}