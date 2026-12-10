/**
 * SANKALP AI • Placement & HR Mock Interview Catalog
 * Covers all major academic/industry streams plus a dedicated Custom / Self-Type mode.
 */

export const PLACEMENT_DEPARTMENTS = [
  {
    id: 'cs_it',
    label: 'CS / IT & Software',
    shortLabel: 'CS / IT',
    degreeTags: 'MCA • BCA • B.Tech CSE • IT',
    accentClass: 'sky',
    roles: [
      'Software Development Engineer (SDE)',
      'Full-Stack Web Developer (MERN)',
      'DSA & Coding Interview',
      'Frontend Developer (React)',
      'Backend Engineer (Node / Java / Python)',
      'Data Analyst & SQL',
      'Machine Learning / AI Engineer',
      'Cloud & DevOps Engineer',
      'Cybersecurity Analyst',
      'QA & Automation Test Engineer',
    ],
  },
  {
    id: 'management_mba',
    label: 'Management, MBA & HR',
    shortLabel: 'MBA / HR',
    degreeTags: 'MBA • BBA • PGDM • HR',
    accentClass: 'amber',
    roles: [
      'HR Generalist & Talent Acquisition',
      'Business / Management Consultant',
      'Associate Product Manager',
      'Marketing & Brand Strategist',
      'Business Development / Sales',
      'Operations & Supply Chain Analyst',
      'Strategy & Growth Associate',
    ],
  },
  {
    id: 'commerce_finance',
    label: 'Commerce, Finance & Banking',
    shortLabel: 'Finance',
    degreeTags: 'B.Com • M.Com • CA • CFA',
    accentClass: 'emerald',
    roles: [
      'Financial Analyst',
      'Investment Banking Analyst',
      'Chartered Accountant / Audit Associate',
      'Corporate & Retail Banking Officer',
      'Taxation & GST Executive',
      'Risk & Wealth Advisory',
      'FinTech Operations Analyst',
    ],
  },
  {
    id: 'core_engineering',
    label: 'Core Engineering (ME / CE / EE / ECE)',
    shortLabel: 'Core Engg',
    degreeTags: 'Mech • Civil • Electrical • ECE',
    accentClass: 'blue',
    roles: [
      'Mechanical Design / CAD Engineer',
      'Civil Site & Structural Engineer',
      'Electrical Power Systems Engineer',
      'Embedded Systems & IoT Engineer',
      'VLSI & Semiconductor Engineer',
      'Production & Quality Engineer',
      'EV & Automotive Systems Engineer',
    ],
  },
  {
    id: 'science_pharma',
    label: 'Science, Biotech & Pharma',
    shortLabel: 'Science / Pharma',
    degreeTags: 'B.Pharm • Biotech • M.Sc • Life Sci',
    accentClass: 'teal',
    roles: [
      'Pharmaceutical QA / QC Executive',
      'Clinical Research Associate',
      'Biotech Research Analyst',
      'Medical Coding & Healthcare Ops',
      'Microbiology / Lab Specialist',
      'Regulatory Affairs Associate',
    ],
  },
  {
    id: 'arts_law_media',
    label: 'Law, Design, Media & Humanities',
    shortLabel: 'Law / Media',
    degreeTags: 'LLB • B.Des • BJMC • BA',
    accentClass: 'rose',
    roles: [
      'UI / UX Product Designer',
      'Corporate Legal Associate',
      'Journalist & Content Strategist',
      'Digital Media & PR Executive',
      'Brand & Visual Designer',
      'Public Policy Research Associate',
    ],
  },
  {
    id: 'teaching_competitive',
    label: 'Teaching & Competitive Panels',
    shortLabel: 'Teaching / Govt',
    degreeTags: 'B.Ed • UPSC • PSU • Bank PO',
    accentClass: 'orange',
    roles: [
      'University / School Lecturer Demo',
      'UPSC / State PCS Personality Test',
      'PSU / GATE Technical Interview',
      'IBPS / SBI Bank PO Interview',
      'Academic Research Scholar',
    ],
  },
  {
    id: 'custom',
    label: 'Custom / Self-Type',
    shortLabel: 'Self-Type',
    degreeTags: 'Any Department • Any Job Role',
    accentClass: 'emerald',
    isCustom: true,
    roles: [],
  },
];

export const INTERVIEW_ROUND_TYPES = [
  {
    id: 'mixed',
    label: 'Full Panel (Tech + HR)',
    shortLabel: 'Full Panel',
    description: 'Intro & resume hook, domain technicals, problem solving & HR close',
  },
  {
    id: 'technical',
    label: 'Domain Technical',
    shortLabel: 'Technical',
    description: 'Deep role fundamentals, real scenarios, architecture & tools',
  },
  {
    id: 'hr',
    label: 'HR & Behavioral',
    shortLabel: 'HR / STAR',
    description: 'Teamwork, leadership, conflict resolution & situational judgment',
  },
  {
    id: 'project_resume',
    label: 'Resume & Project Drill',
    shortLabel: 'Resume Drill',
    description: 'Line-by-line probing on your uploaded resume projects & claims',
  },
];

export const EXPERIENCE_LEVELS = [
  { id: 'fresher', label: 'Fresher (0 yrs)' },
  { id: 'internship', label: 'Intern / Trainee' },
  { id: 'experienced', label: '1-3 yrs Exp' },
];
