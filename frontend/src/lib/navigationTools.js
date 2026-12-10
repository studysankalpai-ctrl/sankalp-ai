/**
 * Shared Navigation Registry & Course-Aware / Pinned Tool Helpers for SANKALP AI
 * Keeps Desktop Sidebar & Mobile Bottom Navigation 100% synchronized.
 */

export const DEFAULT_PINNED_TOOL_PATHS = ['/tests', '/predictions', '/revision', '/resume'];
export const MAX_PINNED_TOOLS = 4;

export const RESUME_WORKSPACE_TOOL = {
  label: 'AI Resume',
  sidebarLabel: 'AI Resume Studio',
  path: '/resume',
  icon: 'FileText',
  badge: 'ATS',
  isNew: true,
};

export const PRIMARY_WORKSPACE_TOOLS = [
  {
    label: 'Home',
    sidebarLabel: 'Exam Desk (Home)',
    path: '/dashboard',
    icon: 'Home',
  },
  {
    label: 'Mentor',
    sidebarLabel: 'AI Exam Mentor',
    path: '/mentor',
    icon: 'Bot',
    badge: 'AI',
    showAiDot: true,
    highlight: true,
  },
  {
    label: 'AI Viva',
    sidebarLabel: 'AI Viva Room',
    path: '/viva',
    icon: 'Mic',
    badge: 'Live',
    isNew: true,
    showLiveDot: true,
    highlight: true,
  },
  {
    label: 'Library',
    sidebarLabel: 'Papers & Syllabus',
    path: '/library',
    icon: 'FolderTree',
  },
];

export const ALL_SECONDARY_TOOLS = [
  {
    label: 'Mock Tests',
    sidebarLabel: 'Timed Mock Tests',
    path: '/tests',
    icon: 'ClipboardCheck',
    group: 'prep',
  },
  {
    label: '5-Yr Paper',
    sidebarLabel: '5-Year Final Paper',
    path: '/predictions',
    icon: 'TrendingUp',
    badge: '5-Yr',
    group: 'prep',
  },
  {
    label: 'Topics',
    sidebarLabel: 'Important Topics',
    path: '/topics',
    icon: 'Star',
    group: 'prep',
  },
  {
    label: '1-Page Rev',
    sidebarLabel: '1-Page Revision',
    path: '/revision',
    icon: 'RotateCcw',
    group: 'prep',
  },
  {
    label: 'Practice Qs',
    sidebarLabel: 'Practice Questions',
    path: '/practice',
    icon: 'PenTool',
    group: 'prep',
  },
  {
    label: 'AI Resume',
    sidebarLabel: 'AI Resume Studio',
    path: '/resume',
    icon: 'FileText',
    badge: 'ATS',
    group: 'labs',
  },
  {
    label: 'Coding Lab',
    sidebarLabel: 'Coding Practice Lab',
    path: '/coding-lab',
    icon: 'Terminal',
    badge: 'LAB',
    group: 'labs',
    domain: 'tech',
  },
  {
    label: 'Business Lab',
    sidebarLabel: 'Business Case Lab',
    path: '/business-lab',
    icon: 'Briefcase',
    badge: 'MBA',
    group: 'labs',
    domain: 'business',
  },
  {
    label: 'Planner',
    sidebarLabel: 'Study Planner',
    path: '/planner',
    icon: 'Calendar',
    group: 'tools',
  },
  {
    label: 'Subjects',
    sidebarLabel: 'My Subjects',
    path: '/subjects',
    icon: 'Layers',
    group: 'tools',
  },
  {
    label: 'Saved Notes',
    sidebarLabel: 'Saved Notes',
    path: '/bookmarks',
    icon: 'Bookmark',
    group: 'tools',
  },
  {
    label: 'Guide',
    sidebarLabel: 'User Guide',
    path: '/guide',
    icon: 'BookOpen',
    group: 'tools',
  },
  {
    label: 'Settings',
    sidebarLabel: 'Settings',
    path: '/settings',
    icon: 'Settings',
    group: 'tools',
  },
];

export function findSecondaryTool(path) {
  return ALL_SECONDARY_TOOLS.find((t) => path && path.startsWith(t.path)) || null;
}

export function isManagementCourse(course) {
  if (!course) return false;
  const hay = `${course.code || ''} ${course.name || ''}`.toLowerCase();
  return /\b(mba|bba|pgdm|mgmt|management|commerce|bcom|mcom)\b/.test(hay);
}

/**
 * Sorts lab items gently so the active degree's primary lab appears first cleanly
 */
export function getCourseOrderedLabs(selectedCourse) {
  const labs = ALL_SECONDARY_TOOLS.filter((t) => t.group === 'labs');
  if (isManagementCourse(selectedCourse)) {
    return [...labs].sort((a, b) => (a.domain === 'business' ? -1 : b.domain === 'business' ? 1 : 0));
  }
  return labs;
}
