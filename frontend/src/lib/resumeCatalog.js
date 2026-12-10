/**
 * SANKALP AI • Multi-Profession Resume Templates, Career Mentor Playbook & Live ATS Tracker
 */

export const RESUME_STORAGE_KEY = 'sankalp_resume_studio_v1';
export const RESUME_TO_VIVA_KEY = 'sankalp_resume_viva_handoff';

export const RESUME_ACCENTS = [
  { id: 'sky', label: 'Tech Cobalt', hex: '#0369a1' },
  { id: 'emerald', label: 'Corporate Emerald', hex: '#047857' },
  { id: 'obsidian', label: 'Harvard Black', hex: '#111827' },
  { id: 'teal', label: 'Clinical Teal', hex: '#0f766e' },
  { id: 'amber', label: 'Editorial Bronze', hex: '#b45309' },
];

export const RESUME_TEMPLATE_CATEGORIES = [
  { id: 'all', label: 'All Professions' },
  { id: 'tech', label: 'Tech & Engineering' },
  { id: 'business', label: 'MBA, Finance & HR' },
  { id: 'science', label: 'Science & Pharma' },
  { id: 'fresher', label: 'Fresher & Intern' },
  { id: 'creative', label: 'Law, Design & Media' },
];

export const RESUME_FORMATS = [
  {
    id: 'tech_ats',
    name: 'Tech & Engineering ATS',
    tagline: 'Single-Column Sharp Hierarchy',
    category: 'tech',
    layoutMode: 'single_sharp',
    defaultAccent: 'sky',
    atsScore: '99% ATS Safe',
    bestFor: ['Software Engineer / SDE', 'Data & AI', 'Mechanical / Civil / ECE'],
    description:
      'Recruiter-preferred single-column engineering format with categorized stack matrix, project links, and quantified delivery bullets.',
    starterKey: 'tech',
  },
  {
    id: 'harvard_exec',
    name: 'Executive Harvard Style',
    tagline: 'Traditional Corporate Authority',
    category: 'business',
    layoutMode: 'classic_serif',
    defaultAccent: 'obsidian',
    atsScore: '99% ATS Safe',
    bestFor: ['MBA / Consulting', 'Finance & Banking', 'HR & Operations'],
    description:
      'Timeless top-centered corporate header with clean horizontal rules crafted for B-School placements, CA, CFA, and leadership tracks.',
    starterKey: 'business',
  },
  {
    id: 'modern_split',
    name: 'Modern Two-Column Split',
    tagline: 'Clean 32/68 Structured Sidebar',
    category: 'creative',
    layoutMode: 'two_column',
    defaultAccent: 'emerald',
    atsScore: '94% ATS Safe',
    bestFor: ['Product Manager', 'UI/UX Design', 'Marketing & Analysts'],
    description:
      'Balances quick scanning on a crisp left sidebar (contact, categorized skills, certifications) with spacious work impact on the right.',
    starterKey: 'creative',
  },
  {
    id: 'academic_cv',
    name: 'Academic, Science & Clinical CV',
    tagline: 'Research, Lab & Credentials Focus',
    category: 'science',
    layoutMode: 'academic',
    defaultAccent: 'teal',
    atsScore: '98% ATS Safe',
    bestFor: ['Biotech & Pharma', 'B.Sc / M.Sc Lab', 'Teaching / Research Scholar'],
    description:
      'Prioritizes education, laboratory instrumentation, research papers, clinical QA/QC protocols, and academic credentials cleanly.',
    starterKey: 'science',
  },
  {
    id: 'fresher_onepage',
    name: 'Fresher & Intern 1-Page',
    tagline: 'Projects & Coursework First',
    category: 'fresher',
    layoutMode: 'compact_grid',
    defaultAccent: 'sky',
    atsScore: '98% ATS Safe',
    bestFor: ['BCA / MCA / B.Tech Freshers', 'Campus Internships', 'Graduate Trainees'],
    description:
      'Tailored for students without full-time experience—puts academic projects, verified skills, coursework, and campus leadership up front.',
    starterKey: 'fresher',
  },
  {
    id: 'editorial_minimal',
    name: 'Law, Media & Core Minimal',
    tagline: 'Swiss Typography Grid',
    category: 'creative',
    layoutMode: 'swiss_minimal',
    defaultAccent: 'amber',
    atsScore: '96% ATS Safe',
    bestFor: ['Corporate Law / LLB', 'Journalism & PR', 'Architecture & Core'],
    description:
      'Crisp left-aligned section rail with refined typography—ideal for portfolios, internships, moots, editorial work, or consulting.',
    starterKey: 'creative',
  },
];

export const EMPTY_RESUME_DATA = {
  profession: 'CS / IT & Software',
  targetRole: 'Software Development Engineer',
  experienceLevel: 'fresher',
  targetJd: '',
  contact: {
    fullName: '',
    headline: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
    portfolio: '',
  },
  summary: '',
  skills: [{ category: 'Core Skills', items: '' }],
  experience: [
    {
      role: '',
      organization: '',
      duration: '',
      location: '',
      bullets: [''],
    },
  ],
  projects: [
    {
      title: '',
      techStack: '',
      link: '',
      bullets: [''],
    },
  ],
  education: [
    {
      degree: '',
      institution: '',
      year: '',
      score: '',
    },
  ],
  certifications: [''],
  achievements: [''],
};

export const STARTER_RESUMES = {
  tech: {
    profession: 'CS / IT & Software',
    targetRole: 'Full-Stack Software Engineer',
    experienceLevel: 'fresher',
    targetJd: '',
    contact: {
      fullName: 'Aarav Sharma',
      headline: 'Full-Stack Software Engineer | React, Node.js, Distributed APIs',
      email: 'aarav.sharma@example.com',
      phone: '+91 98765 43210',
      location: 'Bengaluru, India',
      linkedin: 'linkedin.com/in/aarav-sharma',
      github: 'github.com/aarav-dev',
      portfolio: '',
    },
    summary:
      'Software Engineering graduate specializing in TypeScript, React, and Node.js microservices. Engineered production web platforms handling 12K+ monthly sessions with sub-180ms API latency and automated CI/CD checks.',
    skills: [
      { category: 'Languages', items: 'JavaScript (ES6+), TypeScript, Java, Python, SQL' },
      { category: 'Frameworks & Cloud', items: 'React, Node.js, Express, Tailwind CSS, Docker, AWS EC2' },
      { category: 'Databases & Tools', items: 'PostgreSQL, MongoDB, Redis, Git, Linux, Jest' },
    ],
    experience: [
      {
        role: 'Software Engineering Intern',
        organization: 'FinStack Technologies',
        duration: 'Jan 2026 – Jun 2026',
        location: 'Remote',
        bullets: [
          'Refactored invoice reconciliation API endpoints in Node.js and PostgreSQL, reducing p95 response latency by 38%.',
          'Built reusable React dashboard filters and CSV export workflows serving 1,400+ daily active operations users.',
          'Added 45+ integration tests with Jest and Supertest, cutting staging regression defects by 28%.',
        ],
      },
    ],
    projects: [
      {
        title: 'PulseQueue — Real-Time Study & Exam Prep Platform',
        techStack: 'React, Node.js, MongoDB, Redis, Docker',
        link: 'github.com/aarav-dev/pulsequeue',
        bullets: [
          'Architected role-based assessment engine supporting 500+ concurrent mock test attempts with sub-second autosave.',
          'Implemented Redis caching on high-traffic question queries, reducing database read load by 62%.',
        ],
      },
      {
        title: 'CodeSandbox Runner',
        techStack: 'Node.js, Child Process Isolation, React, Monaco Editor',
        link: 'github.com/aarav-dev/code-runner',
        bullets: [
          'Designed multi-language test harness enforcing 5s execution timeouts and memory bounds across 120+ coding problems.',
        ],
      },
    ],
    education: [
      {
        degree: 'Master of Computer Applications (MCA)',
        institution: 'National Institute of Technology',
        year: '2024 – 2026',
        score: '8.9 CGPA',
      },
    ],
    certifications: [
      'AWS Certified Cloud Practitioner (2025)',
      'Postman API Fundamentals Student Expert',
    ],
    achievements: [
      'Finalist (Top 8 of 240 teams) at Smart India Hackathon 2025 for Automated Exam Analytics.',
      'Solved 350+ Data Structures & Algorithms problems across LeetCode and CodeStudio.',
    ],
  },

  business: {
    profession: 'Management, MBA & HR',
    targetRole: 'Business & Financial Analyst',
    experienceLevel: 'internship',
    targetJd: '',
    contact: {
      fullName: 'Ananya Verma',
      headline: 'MBA Finance & Strategy Candidate | Financial Modeling, Market Research, Excel & SQL',
      email: 'ananya.verma@example.com',
      phone: '+91 98111 22334',
      location: 'Mumbai, India',
      linkedin: 'linkedin.com/in/ananya-verma',
      github: '',
      portfolio: '',
    },
    summary:
      'MBA candidate in Finance & Strategy with hands-on exposure to DCF valuation, FMCG category pricing analytics, and executive MIS reporting. Delivered quarterly margin analysis identifying Rs 1.8 Cr in annual procurement savings.',
    skills: [
      { category: 'Finance & Strategy', items: 'Financial Modeling, DCF Valuation, Variance Analysis, P&L Forecasting, M&A Screening' },
      { category: 'Analytics & BI', items: 'Advanced Excel (VBA, Pivot), Power BI, Tableau, SQL, Google Looker Studio' },
      { category: 'Management', items: 'Stakeholder Alignment, Go-to-Market Strategy, KPI Dashboards, Executive Decks' },
    ],
    experience: [
      {
        role: 'Summer Finance & Strategy Intern',
        organization: 'Horizon Consumer Goods Ltd.',
        duration: 'Apr 2026 – Jun 2026',
        location: 'Mumbai',
        bullets: [
          'Evaluated SKU-level gross margins across 18 regional distributors, identifying Rs 1.8 Cr in annual freight optimization.',
          'Automated weekly CFO KPI scorecard in Excel and Power BI, saving 9 analyst hours per week.',
          'Presented 3 market-entry pricing scenarios to VP Strategy, influencing Q3 Tier-2 city rollout.',
        ],
      },
    ],
    projects: [
      {
        title: 'EV Battery Swapping Unit Economics Model',
        techStack: 'Excel Financial Model, Sensitivity Analysis, Power BI',
        link: '',
        bullets: [
          'Built 5-year 3-statement financial model projecting break-even utilization at 64% station capacity across 3 cities.',
        ],
      },
    ],
    education: [
      {
        degree: 'MBA in Finance & Business Analytics',
        institution: 'Institute of Management Studies',
        year: '2024 – 2026',
        score: '8.7 / 10 CGPA',
      },
      {
        degree: 'B.Com (Honours)',
        institution: 'University of Delhi',
        year: '2021 – 2024',
        score: '82.4%',
      },
    ],
    certifications: [
      'Financial Modeling & Valuation Analyst (FMVA)',
      'NISM Series VIII Equity Derivatives Certification',
    ],
    achievements: [
      'National Winner — FinQuest Equity Valuation Case Challenge (180 B-School teams).',
      'Head Coordinator of Campus Investment Cell managing mock Rs 10L student equity fund.',
    ],
  },

  science: {
    profession: 'Science, Biotech & Pharma',
    targetRole: 'Pharmaceutical QA / Research Associate',
    experienceLevel: 'fresher',
    targetJd: '',
    contact: {
      fullName: 'Dr. Riya Nair',
      headline: 'M.Pharm Quality Assurance & Analytical R&D Candidate | HPLC, GMP, Regulatory Documentation',
      email: 'riya.nair@example.com',
      phone: '+91 97400 11223',
      location: 'Hyderabad, India',
      linkedin: 'linkedin.com/in/riya-nair-pharma',
      github: '',
      portfolio: '',
    },
    summary:
      'M.Pharm graduate trained in cGMP quality control, UV-Vis spectrophotometry, and stability testing per ICH Q1A guidelines. Authored validated analytical SOP reports achieving 100% audit readiness during college GLP inspection.',
    skills: [
      { category: 'Analytical Instruments', items: 'RP-HPLC, UV-Vis Spectrophotometer, FTIR, Dissolution Apparatus, Karl Fischer' },
      { category: 'Regulatory & Quality', items: 'cGMP / GLP Compliance, ICH Q1A-Q2 Guidelines, CAPA, OOS Investigation, SOP Drafting' },
      { category: 'Documentation & Stats', items: 'Minitab, GraphPad Prism, Pharmacovigilance Narratives, Literature Synthesis' },
    ],
    experience: [
      {
        role: 'Quality Control Trainee',
        organization: 'BioCore Formulations Pvt. Ltd.',
        duration: 'Jan 2026 – Apr 2026',
        location: 'Hyderabad',
        bullets: [
          'Executed RP-HPLC assay and impurity profiling across 45+ tablet batches in compliance with USP monograph limits.',
          'Documented deviation and Out-of-Specification (OOS) logs, maintaining 100% traceability during internal QA audit.',
        ],
      },
    ],
    projects: [
      {
        title: 'Stability-Indicating RP-HPLC Method Validation (Thesis)',
        techStack: 'RP-HPLC, ICH Q2(R1) Linearity & Precision, Minitab',
        link: '',
        bullets: [
          'Validated specificity, precision (RSD < 1.2%), and accuracy (98.8%–101.1% recovery) across forced degradation stress samples.',
        ],
      },
    ],
    education: [
      {
        degree: 'M.Pharm in Pharmaceutical Quality Assurance',
        institution: 'JSS College of Pharmacy',
        year: '2024 – 2026',
        score: '8.85 CGPA',
      },
      {
        degree: 'B.Pharm',
        institution: 'Manipal College of Pharmaceutical Sciences',
        year: '2020 – 2024',
        score: '81.6%',
      },
    ],
    certifications: [
      'Good Manufacturing Practices (WHO-GMP) & Data Integrity Workshop',
      'Pharmacovigilance & MedDRA Coding Certificate',
    ],
    achievements: [
      'Presented poster at Indian Pharmaceutical Congress (IPC) 2025 on Green Analytical Solvents.',
    ],
  },

  fresher: {
    profession: 'CS / IT & Software',
    targetRole: 'Graduate Engineer Trainee / Junior Developer',
    experienceLevel: 'fresher',
    targetJd: '',
    contact: {
      fullName: 'Karan Patel',
      headline: 'Final-Year B.Tech CSE Student | Java, Python, SQL & Web Development',
      email: 'karan.patel@example.com',
      phone: '+91 99001 55667',
      location: 'Pune, India',
      linkedin: 'linkedin.com/in/karan-patel',
      github: 'github.com/karan-codes',
      portfolio: '',
    },
    summary:
      'Final-year Computer Science undergraduate with solid foundations in Data Structures, DBMS, Operating Systems, and full-stack web apps. Built 3 deployed academic projects solving real campus attendance and library workflows.',
    skills: [
      { category: 'Programming', items: 'Java, Python, C, SQL, JavaScript' },
      { category: 'Web & Databases', items: 'React, Node.js, HTML5, CSS3, MySQL, MongoDB' },
      { category: 'CS Fundamentals', items: 'DSA, OOPs, DBMS, Operating Systems, Git & GitHub' },
    ],
    experience: [
      {
        role: 'Technical Club Lead',
        organization: 'Campus Developers Society',
        duration: 'Aug 2024 – Present',
        location: 'Pune',
        bullets: [
          'Organized 6 hands-on coding and Git workshops attended by 320+ first- and second-year engineering students.',
          'Mentored 4 junior teams through college internal hackathon submissions and UI reviews.',
        ],
      },
    ],
    projects: [
      {
        title: 'Campus Library Seat & PYQ Finder',
        techStack: 'React, Express.js, MySQL',
        link: 'github.com/karan-codes/pyq-finder',
        bullets: [
          'Built searchable past-paper archive indexed by semester and subject code used by 450+ classmates during end-sem exams.',
          'Designed SQL schema cutting duplicate file uploads cleanly via SHA-256 content checks.',
        ],
      },
    ],
    education: [
      {
        degree: 'B.Tech in Computer Science & Engineering',
        institution: 'MIT World Peace University',
        year: '2022 – 2026',
        score: '8.4 CGPA',
      },
      {
        degree: 'Class XII (CBSE Science)',
        institution: 'Delhi Public School',
        year: '2022',
        score: '91.2%',
      },
    ],
    certifications: [
      'NPTEL Programming in Java (Elite + Silver)',
      'SQL (Intermediate) — HackerRank',
    ],
    achievements: [
      'Top 5% in Institute Coding Aptitude Assessment (2025).',
    ],
  },

  creative: {
    profession: 'Law, Design, Media & Humanities',
    targetRole: 'UI/UX Product Designer',
    experienceLevel: 'internship',
    targetJd: '',
    contact: {
      fullName: 'Meera Kapoor',
      headline: 'UI/UX & Product Designer | Design Systems, Figma Prototyping, User Research',
      email: 'meera.kapoor@example.com',
      phone: '+91 98220 77889',
      location: 'New Delhi, India',
      linkedin: 'linkedin.com/in/meera-kapoor',
      github: '',
      portfolio: 'meeradesigns.in',
    },
    summary:
      'Product Designer skilled in translating complex B2B and EdTech workflows into accessible mobile and web interfaces. Conducted 25+ usability tests and maintained tokenized Figma component libraries speeding handoff by 40%.',
    skills: [
      { category: 'Design & Prototyping', items: 'Figma (Auto Layout, Variables), Framer, Adobe Illustrator, Wireframing' },
      { category: 'UX Research', items: 'Usability Testing, User Flows, Information Architecture, WCAG Accessibility' },
      { category: 'Collaboration', items: 'Design Tokens, Zeplin, Developer Handoff, A/B Heuristic Audits' },
    ],
    experience: [
      {
        role: 'Product Design Intern',
        organization: 'LearnCraft Studio',
        duration: 'Feb 2026 – May 2026',
        location: 'New Delhi',
        bullets: [
          'Redesigned student onboarding and course discovery flow in Figma, improving first-session task completion by 24%.',
          'Standardized 65+ dark/light responsive UI components using Figma Variables for consistent React implementation.',
        ],
      },
    ],
    projects: [
      {
        title: 'MetroEase — Commuter Accessibility Redesign Case Study',
        techStack: 'Figma, Maze Usability Testing, WCAG AA Contrast Audit',
        link: 'meeradesigns.in/metroease',
        bullets: [
          'Tested interactive prototype with 18 daily commuters, cutting ticket checkout taps from 7 steps down to 3.',
        ],
      },
    ],
    education: [
      {
        degree: 'B.Des in Interaction & Digital Design',
        institution: 'National Institute of Fashion & Design',
        year: '2022 – 2026',
        score: '8.6 CGPA',
      },
    ],
    certifications: [
      'Google UX Design Professional Certificate',
    ],
    achievements: [
      'Featured Student Case Study in DesignIndia Weekly Issue #42.',
    ],
  },
};

export const SECTION_MENTOR_GUIDE = {
  contact: {
    title: 'Header, Role Headline & Links',
    whatToWrite: [
      'Full Name cleanly capitalized + one sharp headline naming your Target Role and top 3 skills.',
      'Verified Email, active Phone number with country code, and City/State only.',
      'Clickable LinkedIn profile (and GitHub for Tech, Portfolio/Behance for Design/Media).',
    ],
    whatNotToWrite: [
      'Never include Date of Birth, Gender, Marital Status, Father’s Name, Religion, or full street address.',
      'Avoid unprofessional emails like cooldude99@gmail.com or placing a selfie/photo unless required overseas.',
      'Avoid vague headers like "CURRICULUM VITAE" or "RESUME" at the top—your Name is the title.',
    ],
    proTip: 'ATS scanners read the top 5 lines first. Matching your Headline to the exact job title boosts shortlist rate immediately.',
    powerVerbs: ['Full-Stack Engineer', 'Financial Analyst', 'Quality Specialist', 'Product Designer'],
  },
  summary: {
    title: 'Professional Summary',
    whatToWrite: [
      'Write 2–3 crisp third-person lines: Who you are + Core domains/tools + 1 measurable proof or strong academic highlight.',
      'Mirror 3–4 essential keywords from the job description naturally.',
      'Freshers should anchor on final degree, key projects built, or internships—not generic ambition.',
    ],
    whatNotToWrite: [
      'Never write "Looking for a challenging opportunity to grow with the company and prove my skills."',
      'Avoid first-person words ("I", "Me", "My") and empty clichés ("hardworking", "fast learner", "passionate individual").',
      'Never exceed 4 lines—recruiters spend 6 seconds on the first scan.',
    ],
    proTip: 'Think of Summary as a movie trailer of your best proof, not a Career Objective begging for a job.',
    powerVerbs: ['Specialized in', 'Engineered', 'Analyzed', 'Validated', 'Delivered'],
  },
  skills: {
    title: 'Categorized Skills Matrix',
    whatToWrite: [
      'Group skills into 2–4 clean categories (e.g., Languages, Frameworks, Databases; or Financial Modeling, BI Tools, Compliance).',
      'List exact industry spellings ATS searches for (e.g., "React, Node.js, PostgreSQL" or "RP-HPLC, cGMP, ICH Guidelines").',
      'Put your strongest, interview-ready skills first in each line.',
    ],
    whatNotToWrite: [
      'Never paste a messy 30-word uncategorized comma wall mixing soft traits ("Good Communication, Honesty") with hard skills.',
      'Avoid fake progress bars or star ratings ("Python: 4/5 stars")—ATS ignores graphics and hiring managers distrust self-scores.',
      'Do not list MS Word / PowerPoint for senior tech or specialized roles unless explicitly requested.',
    ],
    proTip: 'Only list technologies or domain tools you can explain clearly if questioned in an interview.',
    powerVerbs: ['Core Stack', 'Tools & Platforms', 'Domain Methods', 'Compliance'],
  },
  experience: {
    title: 'Experience & Internships',
    whatToWrite: [
      'Start every bullet with a strong past-tense Action Verb + What you built/did + Measurable Outcome (%, Rs, hours saved, scale).',
      'Use XYZ formula: Accomplished [X] as measured by [Y], by doing [Z].',
      'Freshers with no corporate job can include Internships, Industrial Training, Lab Traineeships, Freelance, or Campus Leadership here.',
    ],
    whatNotToWrite: [
      'Never start bullets with "Responsible for...", "Worked on...", "Helped team with...", or "Duties included...".',
      'Never copy-paste generic job descriptions—show YOUR personal contribution.',
      'Avoid paragraphs longer than 2 lines per bullet.',
    ],
    proTip: 'Even one quantified detail (e.g. "across 40+ batches" or "cutting latency by 30%") outperforms 5 vague bullets.',
    powerVerbs: ['Engineered', 'Architected', 'Automated', 'Analyzed', 'Spearheaded', 'Reduced', 'Validated'],
  },
  projects: {
    title: 'Projects / Research / Case Work',
    whatToWrite: [
      'Give each project a clear descriptive title, concise tech stack / methodology line, and clickable link if public.',
      'Write 2–3 tight bullets explaining the problem solved, architecture/method, and verifiable impact or test scale.',
      'Non-Tech students: list Case Studies, Lab Theses, Audit Projects, Legal Moot Briefs, or Campaign Launches here.',
    ],
    whatNotToWrite: [
      'Do not list trivial "Calculator app" or "To-do list" tutorials unless heavily extended.',
      'Avoid "We made..." or storytelling ("First I created login page then database"). Focus on technical/domain engineering decisions.',
      'Do not leave broken localhost links as project URLs.',
    ],
    proTip: 'In interviews, 70% of fresher questions come directly from your top 2 Projects—make them crystal clear.',
    powerVerbs: ['Designed', 'Implemented', 'Benchmarked', 'Validated', 'Optimized', 'Modeled'],
  },
  education: {
    title: 'Education & Academic Record',
    whatToWrite: [
      'Reverse chronological order: highest or current degree first (with expected graduation year if studying).',
      'Include full degree name, university/college name, duration/year, and CGPA/% (if strong, e.g. >= 7.0 CGPA or 70%).',
    ],
    whatNotToWrite: [
      'Do not list Class 10th or school exams if you already hold a Postgraduate/Experienced track unless company requires it.',
      'Never falsify grades or inflate CGPA conversion formulas.',
    ],
    proTip: 'Students with lower CGPA can leave out weak Class 12/10 percentages and highlight relevant coursework or ranks instead.',
    powerVerbs: ['Bachelor of Technology', 'Master of Business Administration', 'B.Pharm / M.Sc', 'CGPA'],
  },
  certifications: {
    title: 'Certifications & Achievements',
    whatToWrite: [
      'Include industry-recognized credentials (AWS, NPTEL Silver/Gold, NISM, CFA L1, WHO-GMP, Google UX) with issuing body/year.',
      'List measurable achievements: Hackathon Top 10, Case Challenge Winner, Published Paper, Merit Scholarship.',
    ],
    whatNotToWrite: [
      'Avoid stuffing 15 basic 1-hour "Attended Webinar on AI" certificates—quality beats quantity.',
      'Never include a "Hobbies: Listening to Music, Cricket" or "I hereby declare..." signature block at the bottom.',
    ],
    proTip: '2 verified achievements beat 8 participation certificates every time.',
    powerVerbs: ['Awarded', 'Ranked Top', 'Certified in', 'Published', 'Finalist'],
  },
};

const CLICHE_TERMS = [
  'hardworking',
  'hard working',
  'team player',
  'fast learner',
  'quick learner',
  'self motivated',
  'self-motivated',
  'go-getter',
  'detail oriented',
  'good communication skills',
  'seeking a challenging',
  'to work in a dynamic organization',
  'dynamic environment',
  'proven track record',
];

const WEAK_STARTER_REGEX = /^(responsible for|worked on|helped with|helped in|assisted in|did |made |handled |duties included|tasked with)/i;

const FORBIDDEN_RESUME_TERMS = [
  'father name',
  "father's name",
  'marital status',
  'date of birth',
  'nationality:',
  'i hereby declare',
  'declaration',
  'hobbies:',
];

const STOP_WORDS = new Set([
  'with', 'that', 'this', 'from', 'your', 'will', 'have', 'been', 'they', 'their', 'about',
  'which', 'when', 'where', 'would', 'could', 'should', 'other', 'than', 'then', 'into',
  'over', 'such', 'only', 'also', 'more', 'most', 'very', 'good', 'strong', 'experience',
  'knowledge', 'skills', 'ability', 'work', 'working', 'role', 'team', 'years', 'year',
  'using', 'build', 'building', 'candidate', 'required', 'preferred', 'must', 'plus',
]);

/**
 * Instant, deterministic real-time ATS Mistake Tracker running directly in the browser.
 * Tracks structural gaps, weak phrasing, missing metrics, personal-detail red flags, and JD overlap.
 */
export function analyzeResumeAtsClient(resumeData = EMPTY_RESUME_DATA, templateId = 'tech_ats') {
  const mistakes = [];
  const contact = resumeData.contact || {};
  const skills = Array.isArray(resumeData.skills) ? resumeData.skills : [];
  const experience = Array.isArray(resumeData.experience) ? resumeData.experience : [];
  const projects = Array.isArray(resumeData.projects) ? resumeData.projects : [];
  const education = Array.isArray(resumeData.education) ? resumeData.education : [];
  const certs = (resumeData.certifications || []).filter((c) => c && c.trim());

  let contactPts = 100;
  let summaryPts = 100;
  let skillsPts = 100;
  let expProjPts = 100;
  let eduPts = 100;

  // 1. Contact checks
  if (!contact.fullName?.trim()) {
    contactPts -= 35;
    mistakes.push({
      severity: 'critical',
      section: 'contact',
      issue: 'Missing Full Name in Header',
      reason: 'ATS parsers index your resume under your full name first.',
      howToFix: 'Enter your full name in Title Case at the top.',
    });
  }
  if (!contact.email?.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
    contactPts -= 30;
    mistakes.push({
      severity: 'critical',
      section: 'contact',
      issue: 'Invalid or Missing Email Address',
      reason: 'Automated interview invites cannot reach you without a valid email.',
      howToFix: 'Add a clean professional email (e.g. firstname.lastname@gmail.com).',
    });
  }
  if (!contact.phone?.trim()) {
    contactPts -= 15;
    mistakes.push({
      severity: 'warning',
      section: 'contact',
      issue: 'Phone Number Missing',
      reason: 'Recruiters call candidates directly for screening.',
      howToFix: 'Add mobile number with country code (+91 ...).',
    });
  }
  if (!contact.headline?.trim()) {
    contactPts -= 12;
    mistakes.push({
      severity: 'warning',
      section: 'contact',
      issue: 'No Target Role Headline Below Name',
      reason: 'Without a role headline, neither ATS nor recruiters know which role you target in 3 seconds.',
      howToFix: `Add a crisp line like "${resumeData.targetRole || 'Software Engineer'} | Top 3 Skills".`,
    });
  }
  const isTechOrDesign = /tech|software|it|data|design|cs|fresher/i.test(
    `${resumeData.profession || ''} ${resumeData.targetRole || ''}`
  );
  if (isTechOrDesign && !contact.linkedin?.trim() && !contact.github?.trim() && !contact.portfolio?.trim()) {
    contactPts -= 12;
    mistakes.push({
      severity: 'tip',
      section: 'contact',
      issue: 'No LinkedIn, GitHub, or Portfolio Link',
      reason: 'Technical & design hiring managers look for clickable proof links immediately.',
      howToFix: 'Add at least your LinkedIn and GitHub/Portfolio handle.',
    });
  }

  // 2. Summary checks
  const summaryText = (resumeData.summary || '').trim();
  const summaryWords = summaryText ? summaryText.split(/\s+/).length : 0;
  if (!summaryText) {
    summaryPts -= 45;
    mistakes.push({
      severity: 'warning',
      section: 'summary',
      issue: 'Professional Summary is Empty',
      reason: 'Missing the top pitch reduces relevance matching for role keywords.',
      howToFix: 'Write 2–3 crisp lines summarizing your expertise + core skills + proof.',
    });
  } else {
    if (summaryWords > 68) {
      summaryPts -= 20;
      mistakes.push({
        severity: 'warning',
        section: 'summary',
        issue: `Summary Too Long (${summaryWords} words)`,
        reason: 'Walls of text fail the 6-second recruiter scan.',
        howToFix: 'Tighten summary under 45–55 words (2–3 punchy sentences).',
      });
    }
    if (/\b(i|me|my|myself)\b/i.test(summaryText)) {
      summaryPts -= 15;
      mistakes.push({
        severity: 'warning',
        section: 'summary',
        issue: 'First-Person Pronouns ("I" / "My") in Summary',
        reason: 'Professional ATS resumes avoid "I/My" pronouns and use implied third-person phrasing.',
        howToFix: 'Start with a role noun or past participle (e.g. "Software Engineer specializing in...").',
      });
    }
    const foundCliche = CLICHE_TERMS.find((c) => summaryText.toLowerCase().includes(c));
    if (foundCliche) {
      summaryPts -= 20;
      mistakes.push({
        severity: 'warning',
        section: 'summary',
        issue: `Generic Cliché Phrase Detected: "${foundCliche}"`,
        reason: 'Recruiters ignore subjective buzzwords unless backed by measurable proof.',
        howToFix: 'Replace clichés with concrete tools, domain scope, or quantified project results.',
      });
    }
  }

  // 3. Skills checks
  const nonEmptySkillRows = skills.filter((s) => s.items && s.items.trim());
  const allSkillTokens = nonEmptySkillRows
    .flatMap((s) => s.items.split(/[,|•;]+/))
    .map((t) => t.trim())
    .filter(Boolean);

  if (allSkillTokens.length === 0) {
    skillsPts -= 60;
    mistakes.push({
      severity: 'critical',
      section: 'skills',
      issue: 'Skills Section is Empty',
      reason: 'ATS keyword filtering relies heavily on exact skill tokens.',
      howToFix: 'Add 2–3 grouped categories with 8–16 domain-relevant hard skills.',
    });
  } else if (allSkillTokens.length < 5) {
    skillsPts -= 25;
    mistakes.push({
      severity: 'warning',
      section: 'skills',
      issue: `Too Few Indexed Skills (${allSkillTokens.length} found)`,
      reason: 'Sparse skill lists reduce ATS keyword coverage against job descriptions.',
      howToFix: 'Expand to 8–15 accurate technical/domain tools grouped by category.',
    });
  } else if (nonEmptySkillRows.length === 1 && allSkillTokens.length >= 8) {
    skillsPts -= 12;
    mistakes.push({
      severity: 'tip',
      section: 'skills',
      issue: 'Skills Not Grouped by Category',
      reason: 'Categorized rows (e.g. Languages | Frameworks | Tools) scan 2x faster.',
      howToFix: 'Split your skills across 2–3 labeled category rows.',
    });
  }

  // 4. Experience & Projects bullet checks
  const expEntries = experience.filter((e) => e.role?.trim() || e.organization?.trim());
  const projEntries = projects.filter((p) => p.title?.trim());
  const allBullets = [
    ...expEntries.flatMap((e) => (e.bullets || []).map((b) => ({ text: b, section: 'experience', parent: e.role || e.organization }))),
    ...projEntries.flatMap((p) => (p.bullets || []).map((b) => ({ text: b, section: 'projects', parent: p.title }))),
  ].filter((b) => b.text && b.text.trim());

  if (expEntries.length === 0 && projEntries.length === 0) {
    expProjPts -= 60;
    mistakes.push({
      severity: 'critical',
      section: 'projects',
      issue: 'No Experience or Projects Listed',
      reason: 'Employers cannot judge practical capability from education alone.',
      howToFix: 'Add at least 1–2 practical projects, internships, labs, or case studies.',
    });
  } else {
    const weakBullet = allBullets.find((b) => WEAK_STARTER_REGEX.test(b.text.trim()));
    if (weakBullet) {
      expProjPts -= 18;
      mistakes.push({
        severity: 'warning',
        section: weakBullet.section,
        issue: `Weak Passive Phrasing in "${weakBullet.parent || weakBullet.section}"`,
        reason: `Bullets starting like "${weakBullet.text.slice(0, 32)}..." sound passive instead of results-driven.`,
        howToFix: 'Rewrite with a strong Action Verb (e.g., Engineered, Analyzed, Automated, Reduced).',
      });
    }

    const quantifiedCount = allBullets.filter((b) => /\d+|%|\$|₹|x\b/i.test(b.text)).length;
    if (allBullets.length > 0 && quantifiedCount === 0) {
      expProjPts -= 20;
      mistakes.push({
        severity: 'warning',
        section: expEntries.length ? 'experience' : 'projects',
        issue: 'Zero Quantified Metrics Found in Bullets',
        reason: 'Numbers (%, time saved, users, batch size, Rs/$, sample count) dramatically lift recruiter trust.',
        howToFix: 'Add measurable scope or outcomes to at least 2–3 bullets.',
      });
    }

    const tooLongBullet = allBullets.find((b) => b.text.trim().split(/\s+/).length > 38);
    if (tooLongBullet) {
      expProjPts -= 10;
      mistakes.push({
        severity: 'tip',
        section: tooLongBullet.section,
        issue: 'Overly Dense Bullet (> 38 words)',
        reason: 'Long 3+ line bullets reduce readability on ATS viewer panes.',
        howToFix: 'Keep each bullet punchy within 1–2 lines (14–28 words).',
      });
    }
  }

  // 5. Education check
  const eduEntries = education.filter((e) => e.degree?.trim() || e.institution?.trim());
  if (eduEntries.length === 0) {
    eduPts -= 50;
    mistakes.push({
      severity: 'critical',
      section: 'education',
      issue: 'Education Entry Missing',
      reason: 'Campus & early-career ATS pipelines screen strictly on degree & graduation year.',
      howToFix: 'Add your degree, college/university, and graduation year.',
    });
  }

  // 6. Red-flag personal details check across entire resume JSON string
  const flatBlob = JSON.stringify(resumeData).toLowerCase();
  const redFlag = FORBIDDEN_RESUME_TERMS.find((term) => flatBlob.includes(term));
  if (redFlag) {
    contactPts -= 15;
    mistakes.push({
      severity: 'critical',
      section: 'contact',
      issue: `Outdated / Unwanted Resume Item Detected ("${redFlag}")`,
      reason: 'Modern corporate ATS & global hiring standards penalize DOB, Father’s Name, Declaration, and Hobbies.',
      howToFix: 'Remove personal bio-data fields and declaration lines completely.',
    });
  }

  // 7. Two-column advisory for strict corporate roles
  if (templateId === 'modern_split' && /upsc|govt|banking|psu|finance/i.test(resumeData.targetRole || '')) {
    mistakes.push({
      severity: 'tip',
      section: 'target',
      issue: 'Consider Single-Column Format for Legacy Portals',
      reason: 'Some traditional government/PSU or legacy Taleo ATS portals parse single-column layouts cleaner than 2-column ones.',
      howToFix: 'You can switch to "Executive Harvard Style" or "Tech & Engineering ATS" in 1 click.',
    });
  }

  // 8. Target JD Keyword Match
  const jdText = (resumeData.targetJd || '').trim().toLowerCase();
  let matchedKeywords = [];
  let missingKeywords = [];
  if (jdText.length >= 25) {
    const jdWords = Array.from(
      new Set(
        jdText
          .replace(/[^a-z0-9+.#/\s-]/g, ' ')
          .split(/\s+/)
          .filter((w) => w.length >= 3 && !STOP_WORDS.has(w))
      )
    ).slice(0, 28);

    const resumeLower = flatBlob;
    matchedKeywords = jdWords.filter((k) => resumeLower.includes(k)).slice(0, 12);
    missingKeywords = jdWords.filter((k) => !resumeLower.includes(k)).slice(0, 10);

    if (missingKeywords.length >= 5) {
      skillsPts -= 15;
      mistakes.push({
        severity: 'warning',
        section: 'skills',
        issue: `Missing ${missingKeywords.length} Key Terms from Target JD`,
        reason: 'ATS scores keyword overlap heavily before passing your CV to human recruiters.',
        howToFix: `Incorporate truthful JD keywords (e.g. ${missingKeywords.slice(0, 4).join(', ')}) across Skills and Summary.`,
      });
    }
  }

  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const sectionScores = {
    contact: clamp(contactPts),
    summary: clamp(summaryPts),
    skills: clamp(skillsPts),
    experience: clamp(expProjPts),
    projects: clamp(expProjPts),
    education: clamp(eduPts),
  };

  let overall =
    sectionScores.contact * 0.18 +
    sectionScores.summary * 0.16 +
    sectionScores.skills * 0.22 +
    sectionScores.experience * 0.28 +
    sectionScores.education * 0.16;

  if (certs.length > 0) overall += 2;
  if (matchedKeywords.length >= 4) overall += 3;

  const finalScore = clamp(overall);
  const readiness =
    finalScore >= 85
      ? 'Strong ATS Ready'
      : finalScore >= 68
        ? 'Competitive • Fix Warnings'
        : 'Needs Major Improvement';

  return {
    score: finalScore,
    readiness,
    sectionScores,
    mistakes,
    matchedKeywords,
    missingKeywords,
    stats: {
      bulletCount: allBullets.length,
      quantifiedBullets: allBullets.filter((b) => /\d+|%|\$|₹|x\b/i.test(b.text)).length,
      skillCount: allSkillTokens.length,
    },
  };
}

/**
 * Serializes structured resume data into clean text so Mock Interview (/viva) can immediately probe it.
 */
export function formatResumeToPlainText(data = EMPTY_RESUME_DATA) {
  const c = data.contact || {};
  const lines = [];
  if (c.fullName) lines.push(c.fullName);
  if (c.headline) lines.push(c.headline);
  const meta = [c.email, c.phone, c.location, c.linkedin, c.github, c.portfolio].filter(Boolean);
  if (meta.length) lines.push(meta.join(' | '));
  if (data.summary?.trim()) {
    lines.push('\nSUMMARY\n' + data.summary.trim());
  }
  const skills = (data.skills || []).filter((s) => s.items?.trim());
  if (skills.length) {
    lines.push('\nSKILLS\n' + skills.map((s) => `${s.category || 'Skills'}: ${s.items}`).join('\n'));
  }
  const exp = (data.experience || []).filter((e) => e.role?.trim() || e.organization?.trim());
  if (exp.length) {
    lines.push('\nEXPERIENCE');
    exp.forEach((e) => {
      lines.push(`${e.role} at ${e.organization} (${e.duration || ''})`);
      (e.bullets || []).filter(Boolean).forEach((b) => lines.push(`- ${b}`));
    });
  }
  const proj = (data.projects || []).filter((p) => p.title?.trim());
  if (proj.length) {
    lines.push('\nPROJECTS');
    proj.forEach((p) => {
      lines.push(`${p.title}${p.techStack ? ` [${p.techStack}]` : ''}`);
      (p.bullets || []).filter(Boolean).forEach((b) => lines.push(`- ${b}`));
    });
  }
  const edu = (data.education || []).filter((e) => e.degree?.trim());
  if (edu.length) {
    lines.push('\nEDUCATION');
    edu.forEach((e) => lines.push(`${e.degree} - ${e.institution} (${e.year || ''}) ${e.score || ''}`));
  }
  const certs = (data.certifications || []).filter((x) => x?.trim());
  if (certs.length) lines.push('\nCERTIFICATIONS\n' + certs.map((x) => `- ${x}`).join('\n'));
  const ach = (data.achievements || []).filter((x) => x?.trim());
  if (ach.length) lines.push('\nACHIEVEMENTS\n' + ach.map((x) => `- ${x}`).join('\n'));
  return lines.join('\n').trim();
}
