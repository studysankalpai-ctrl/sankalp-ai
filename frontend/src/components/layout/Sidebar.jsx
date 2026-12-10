import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  FolderTree,
  BookOpen,
  Bot,
  Star,
  TrendingUp,
  PenTool,
  ClipboardCheck,
  Calendar,
  RotateCcw,
  Bookmark,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  GraduationCap,
  Sun,
  Moon,
  Mail,
  Smartphone,
  Mic,
  Terminal,
  Briefcase,
  Layers,
  Pin,
  FileText,
} from 'lucide-react';
import useAppStore from '../../store/appStore';
import { usePwaStore } from '../../store/pwaStore';
import { APP_NAME } from '../../lib/constants';
import {
  PRIMARY_WORKSPACE_TOOLS,
  RESUME_WORKSPACE_TOOL,
  ALL_SECONDARY_TOOLS,
  MAX_PINNED_TOOLS,
  getCourseOrderedLabs,
} from '../../lib/navigationTools';
import toast from 'react-hot-toast';

const ICONS = {
  Home,
  FolderTree,
  BookOpen,
  Bot,
  Star,
  TrendingUp,
  PenTool,
  ClipboardCheck,
  Calendar,
  RotateCcw,
  Bookmark,
  Settings,
  Mic,
  Terminal,
  Briefcase,
  Layers,
  FileText,
};

export default function Sidebar() {
  const location = useLocation();
  const {
    sidebarCollapsed,
    toggleSidebar,
    mobileNavOpen,
    setMobileNavOpen,
    isAiConnected,
    darkMode,
    toggleTheme,
    courses,
    selectedCourse,
    setSelectedCourse,
    semesters,
    selectedSemester,
    setSelectedSemester,
    subjects,
    selectedSubject,
    setSelectedSubject,
    pinnedToolPaths,
    togglePinnedTool,
  } = useAppStore();

  const { isInstalled, promptInstall } = usePwaStore();

  const closeMobileNav = useCallback(() => {
    setMobileNavOpen(false);
  }, [setMobileNavOpen]);

  // Core 1-Click Workspace Links (includes dedicated AI Resume Studio tab on Desktop)
  const primaryLinks = useMemo(
    () =>
      [...PRIMARY_WORKSPACE_TOOLS, RESUME_WORKSPACE_TOOL].map((t) => ({
        ...t,
        label: t.sidebarLabel || t.label,
      })),
    []
  );

  // Synced Pinned Tools (exclude /resume on Desktop Sidebar since it's already in Workspace)
  const pinnedTools = useMemo(
    () =>
      (pinnedToolPaths || [])
        .filter((path) => path !== '/resume')
        .map((path) => ALL_SECONDARY_TOOLS.find((t) => t.path === path))
        .filter(Boolean)
        .map((t) => ({ ...t, label: t.sidebarLabel || t.label })),
    [pinnedToolPaths]
  );

  // Clean 3-Group Secondary Modules (Course-aware Lab ordering)
  const subLinkGroups = useMemo(() => {
    const prepItems = ALL_SECONDARY_TOOLS.filter((t) => t.group === 'prep').map((t) => ({
      ...t,
      label: t.sidebarLabel || t.label,
    }));
    const labItems = getCourseOrderedLabs(selectedCourse)
      .filter((t) => t.path !== '/resume')
      .map((t) => ({
        ...t,
        label: t.sidebarLabel || t.label,
      }));
    const appItems = ALL_SECONDARY_TOOLS.filter((t) => t.group === 'tools').map((t) => ({
      ...t,
      label: t.sidebarLabel || t.label,
    }));

    return [
      {
        id: 'prep',
        title: 'Exam Prep',
        icon: 'PenTool',
        items: prepItems,
      },
      {
        id: 'labs',
        title: 'Interactive Labs',
        icon: 'Terminal',
        items: labItems,
      },
      {
        id: 'tools',
        title: 'Plan & App',
        icon: 'Calendar',
        items: appItems,
      },
    ];
  }, [selectedCourse]);

  // Keep only Exam Prep open by default for low visual clutter
  const [openGroups, setOpenGroups] = useState({
    prep: true,
    labs: false,
    tools: false,
  });

  const handleTogglePin = (tool, e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = togglePinnedTool(tool.path);
    if (res.action === 'limit') {
      toast.error(`Pin up to ${MAX_PINNED_TOOLS} tools. Unpin one first.`);
    } else if (res.action === 'pinned') {
      toast.success(`Pinned ${tool.label}`, { duration: 1500 });
    } else if (res.action === 'unpinned') {
      toast.success(`Unpinned ${tool.label}`, { duration: 1500 });
    }
  };

  const toggleGroup = (groupId) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  // Keep group auto-open when user is visiting a link inside it
  useEffect(() => {
    const currentPath = location.pathname;
    subLinkGroups.forEach((group) => {
      if (group.items.some((item) => currentPath.startsWith(item.path))) {
        setOpenGroups((prev) => ({ ...prev, [group.id]: true }));
      }
    });
  }, [location.pathname, subLinkGroups]);

  // Whenever user navigates to any route or search params change, automatically close the mobile drawer
  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname, location.search, setMobileNavOpen]);

  // Prevent body scroll and handle Escape key when mobile drawer is open
  useEffect(() => {
    if (mobileNavOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileNavOpen) {
        closeMobileNav();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileNavOpen, closeMobileNav]);

  return (
    <>
      {/* Main Sidebar (Desktop Only — Mobile uses Native Bottom Nav & Context Sheet) */}
      <aside
        onClick={(e) => e.stopPropagation()}
        className={`hidden md:flex fixed top-0 bottom-0 left-0 z-50 flex-col bg-white/95 dark:bg-black/95 backdrop-blur-md border-r border-gray-200/80 dark:border-neutral-800/90 transition-all duration-300 ease-in-out shadow-[1px_0_0_rgba(0,0,0,0.02)] dark:shadow-[inset_-1px_0_0_rgba(255,255,255,0.04)] pt-0 pb-0 no-scrollbar scrollbar-transparent ${sidebarCollapsed ? 'md:w-20' : 'md:w-64'
          }`}
        aria-label="Sidebar Navigation"
      >
        {/* Brand Header */}
        <div
          className={`h-16 flex items-center justify-between px-4 ${sidebarCollapsed ? 'md:justify-center md:px-0' : 'md:justify-between md:px-4'
            } border-b border-gray-100/90 dark:border-neutral-800/80 shrink-0`}
        >
          <Link
            to="/"
            onClick={closeMobileNav}
            className="flex items-center gap-3 overflow-hidden focus:outline-none group"
          >
            <div className="w-9 h-9 rounded-2xl overflow-hidden flex items-center justify-center shrink-0 bg-gray-50 dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 shadow-2xs group-hover:shadow-sm transition-all">
              <img
                src="/Logo.png"
                alt="SANKALP"
                className="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
              />
            </div>
            <div className={`flex flex-col ${sidebarCollapsed ? 'md:hidden' : 'flex'}`}>
              <span className="font-display font-extrabold text-[15px] tracking-tight text-gray-950 dark:text-white leading-tight">
                {APP_NAME}
              </span>
              <span className="text-[10px] text-gray-400 font-semibold tracking-wider uppercase">
                Exam Desk
              </span>
            </div>
          </Link>

          {/* Subtle Header Collapse Icon on Desktop when expanded */}
          {!sidebarCollapsed && (
            <button
              type="button"
              onClick={toggleSidebar}
              className="hidden md:inline-flex p-1.5 rounded-full text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
              title="Collapse Sidebar"
              aria-label="Collapse Sidebar"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Navigation Links & Modules (Smoothly scrollable, scrollbar 100% transparent/invisible) */}
        <div className="flex-1 overflow-y-auto overscroll-contain py-3 px-3 space-y-3.5 no-scrollbar scrollbar-transparent [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden [&::-webkit-scrollbar]:w-0 [&::-webkit-scrollbar]:bg-transparent">
          {/* Mobile Academic Degree, Semester & Subject Switcher (md:hidden) */}
          {courses && courses.length > 0 && (
            <div className="md:hidden p-3 rounded-2xl bg-gray-50 dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-gray-900 dark:text-gray-100">
                  <GraduationCap className="w-4 h-4 text-indigo-500 shrink-0" />
                  <span>Academic Degree & Subject</span>
                </div>
                <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-bold uppercase">
                  Context
                </span>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Course</label>
                  <select
                    value={selectedCourse?._id || ''}
                    onChange={(e) => {
                      const c = courses.find((x) => x._id === e.target.value);
                      if (c) setSelectedCourse(c);
                    }}
                    className="w-full px-2.5 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 font-semibold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer"
                  >
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.code} ({c.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Semester</label>
                    <select
                      value={selectedSemester?._id || ''}
                      onChange={(e) => {
                        const s = semesters.find((x) => x._id === e.target.value);
                        if (s) setSelectedSemester(s);
                      }}
                      className="w-full px-2 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 font-semibold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer"
                    >
                      {semesters.length === 0 ? (
                        <option value="">No Semesters</option>
                      ) : (
                        semesters.map((s) => (
                          <option key={s._id} value={s._id}>
                            {s.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block mb-1">Subject</label>
                    <select
                      value={selectedSubject?._id || ''}
                      onChange={(e) => {
                        const sub = subjects.find((x) => x._id === e.target.value);
                        if (sub) setSelectedSubject(sub);
                      }}
                      className="w-full px-2 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 font-semibold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer"
                    >
                      {subjects.length === 0 ? (
                        <option value="">No Subjects</option>
                      ) : (
                        subjects.map((sub) => (
                          <option key={sub._id} value={sub._id}>
                            {sub.code || sub.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Full Navigation View (Always shown on Mobile, shown on Desktop when expanded) */}
          <div className={`space-y-5 ${sidebarCollapsed ? 'md:hidden' : 'block'}`}>
            {/* Primary 1-Click Core Tools */}
            <div className="space-y-1">
              <p className="px-3 pt-1 pb-1 text-[10px] font-mono font-semibold tracking-widest uppercase text-gray-400 dark:text-neutral-500">
                Workspace
              </p>
              {primaryLinks.map((item) => {
                const Icon = ICONS[item.icon] || Home;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={closeMobileNav}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-2xl font-medium text-[13px] transition-all duration-200 group relative cursor-pointer ${isActive
                        ? 'bg-gray-950 text-white dark:bg-white dark:text-black shadow-sm font-bold'
                        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100/80 dark:hover:bg-white/[0.05] hover:text-gray-950 dark:hover:text-white hover:translate-x-0.5'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-transform duration-200 group-hover:scale-105 ${isActive
                              ? 'text-white dark:text-black'
                              : item.highlight
                                ? 'text-indigo-600 dark:text-indigo-400'
                                : 'text-gray-400 dark:text-gray-400'
                            }`}
                        />
                        <span className="truncate flex-1">{item.label}</span>
                        {item.badge && (
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold tracking-wider uppercase transition-all ${item.isNew
                                ? isActive
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25'
                                : isActive
                                  ? 'bg-white/20 dark:bg-black/10 text-white dark:text-black'
                                  : item.highlight
                                    ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400'
                                    : 'bg-gray-100 dark:bg-neutral-800 text-gray-500'
                              }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>

            {/* Pinned Tools Quick Section (Synced with Mobile Bottom Sheet) */}
            {pinnedTools.length > 0 && (
              <div className="space-y-1 pt-0.5">
                <p className="px-3 pb-0.5 text-[10px] font-mono font-semibold tracking-widest uppercase text-sky-600 dark:text-sky-400 flex items-center gap-1.5">
                  <Pin className="w-3 h-3" />
                  <span>Pinned</span>
                </p>
                {pinnedTools.map((tool) => {
                  const Icon = ICONS[tool.icon] || Star;
                  return (
                    <NavLink
                      key={`sb-pin-${tool.path}`}
                      to={tool.path}
                      onClick={closeMobileNav}
                      className={({ isActive }) =>
                        `flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all group/pin cursor-pointer ${
                          isActive
                            ? 'bg-sky-600 text-white font-bold shadow-2xs'
                            : 'text-gray-700 dark:text-gray-300 font-semibold hover:bg-sky-50/70 dark:hover:bg-sky-950/30 hover:text-gray-950 dark:hover:text-white'
                        }`
                      }
                    >
                      {({ isActive }) => (
                        <>
                          <Icon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActive ? 'text-white' : 'text-sky-600 dark:text-sky-400'
                            }`}
                          />
                          <span className="truncate flex-1">{tool.label}</span>
                          <button
                            type="button"
                            onClick={(e) => handleTogglePin(tool, e)}
                            title="Unpin tool"
                            aria-label={`Unpin ${tool.label}`}
                            className={`opacity-0 group-hover/pin:opacity-100 p-0.5 rounded transition-opacity ${
                              isActive
                                ? 'text-white/80 hover:text-white'
                                : 'text-gray-400 hover:text-sky-600 dark:hover:text-sky-400'
                            }`}
                          >
                            <Pin className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            )}

            {/* Collapsible Sub-link Groups */}
            <div className="pt-1 space-y-2">
              <p className="px-3 text-[10px] font-mono font-semibold tracking-widest uppercase text-gray-400 dark:text-neutral-500">
                Modules
              </p>
              {subLinkGroups.map((group) => {
                const GroupIcon = ICONS[group.icon] || FolderTree;
                const isOpen = openGroups[group.id];
                const hasActiveChild = group.items.some((item) =>
                  location.pathname.startsWith(item.path)
                );

                return (
                  <div key={group.id} className="space-y-0.5">
                    {/* Accordion Group Header */}
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer select-none ${hasActiveChild
                          ? 'text-gray-950 dark:text-white bg-gray-100/70 dark:bg-white/[0.04]'
                          : 'text-gray-600 dark:text-gray-400 hover:text-gray-950 dark:hover:text-white hover:bg-gray-100/50 dark:hover:bg-white/[0.03]'
                        }`}
                    >
                      <div className="flex items-center gap-2.5 truncate">
                        <GroupIcon
                          className={`w-3.5 h-3.5 shrink-0 ${hasActiveChild
                              ? 'text-gray-950 dark:text-white'
                              : 'text-gray-400 dark:text-neutral-500'
                            }`}
                        />
                        <span className="truncate">{group.title}</span>
                      </div>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-400 dark:text-neutral-500 transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    {/* Smooth Accordion Sub-links with refined tree hairline */}
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="ml-4 pl-2.5 border-l border-gray-200/90 dark:border-neutral-800/90 space-y-0.5 py-1">
                            {group.items.map((sub) => {
                              const SubIcon = ICONS[sub.icon] || Star;
                              const isPinned = (pinnedToolPaths || []).includes(sub.path);
                              return (
                                <NavLink
                                  key={sub.path}
                                  to={sub.path}
                                  onClick={closeMobileNav}
                                  className={({ isActive }) =>
                                    `flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-xs transition-all duration-150 cursor-pointer border group/sub ${isActive
                                      ? 'bg-gray-900/5 dark:bg-white/[0.08] text-gray-950 dark:text-white font-semibold border-gray-200/80 dark:border-white/[0.1] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
                                      : 'border-transparent text-gray-600 dark:text-gray-400 font-medium hover:text-gray-950 dark:hover:text-white hover:bg-gray-100/60 dark:hover:bg-white/[0.04] hover:translate-x-0.5'
                                    }`
                                  }
                                >
                                  {({ isActive }) => (
                                    <>
                                      <SubIcon
                                        className={`w-3.5 h-3.5 shrink-0 ${isActive
                                            ? 'text-sky-600 dark:text-white'
                                            : 'text-gray-400 dark:text-neutral-500'
                                          }`}
                                      />
                                      <span className="truncate flex-1">{sub.label}</span>
                                      <button
                                        type="button"
                                        onClick={(e) => handleTogglePin(sub, e)}
                                        title={isPinned ? 'Unpin shortcut' : 'Pin shortcut'}
                                        aria-label={isPinned ? `Unpin ${sub.label}` : `Pin ${sub.label}`}
                                        className={`p-0.5 rounded transition-opacity ${
                                          isPinned
                                            ? 'opacity-100 text-sky-600 dark:text-sky-400'
                                            : 'opacity-0 group-hover/sub:opacity-100 text-gray-400 hover:text-sky-600 dark:hover:text-sky-400'
                                        }`}
                                      >
                                        <Pin className="w-3 h-3" />
                                      </button>
                                      {sub.badge && !isActive && (
                                        <span className="px-1.5 py-0.2 rounded-full text-[8.5px] font-mono font-semibold uppercase bg-gray-100 dark:bg-neutral-900 text-gray-500 dark:text-gray-400 border border-gray-200/60 dark:border-neutral-800">
                                          {sub.badge}
                                        </span>
                                      )}
                                      {isActive && (
                                        <span className="w-1.5 h-1.5 rounded-full bg-sky-600 dark:bg-white shrink-0" />
                                      )}
                                    </>
                                  )}
                                </NavLink>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Desktop Mini Icon Sidebar (ONLY rendered on Desktop when collapsed) */}
          <div className={`space-y-3 ${sidebarCollapsed ? 'hidden md:block' : 'hidden'}`}>
            <div className="space-y-1.5">
              {primaryLinks.map((item) => {
                const Icon = ICONS[item.icon] || Home;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    onClick={closeMobileNav}
                    className={({ isActive }) =>
                      `flex items-center justify-center p-2.5 rounded-2xl transition-all ${isActive
                        ? 'bg-gray-950 text-white dark:bg-white dark:text-black shadow-sm'
                        : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-gray-950 dark:hover:text-white'
                      }`
                    }
                    title={item.label}
                  >
                    <Icon className="w-4.5 h-4.5 shrink-0" />
                  </NavLink>
                );
              })}
            </div>
            <div className="border-t border-gray-200/80 dark:border-neutral-800/80 pt-2.5 space-y-1">
              {subLinkGroups.flatMap((g) => g.items).map((item) => {
                const Icon = ICONS[item.icon] || Star;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={closeMobileNav}
                    className={({ isActive }) =>
                      `flex items-center justify-center p-2.5 rounded-xl transition-all border ${isActive
                        ? 'bg-gray-900/5 dark:bg-white/[0.1] text-indigo-600 dark:text-white border-gray-200 dark:border-white/[0.12]'
                        : 'border-transparent text-gray-500 hover:bg-gray-100 dark:hover:bg-white/[0.05] hover:text-gray-950 dark:hover:text-white'
                      }`
                    }
                    title={item.label}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                  </NavLink>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sleek Streamlined Bottom Utility Dock */}
        <div className="p-3 border-t border-gray-100/90 dark:border-neutral-800/80 space-y-2 shrink-0 bg-white/60 dark:bg-black/60">
          {/* Compact AI Status & Support Row (when expanded) */}
          {!sidebarCollapsed && (
            <div className="p-2.5 rounded-2xl bg-gray-50/90 dark:bg-[#09090b] border border-gray-200/80 dark:border-neutral-800/90 flex items-center justify-between gap-2">
              <Link
                to="/settings"
                onClick={closeMobileNav}
                className="flex items-center gap-2 min-w-0 flex-1 group/st"
                title={isAiConnected ? 'SANKALP AI Connected' : 'Connect Groq key in Settings'}
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  {isAiConnected && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${isAiConnected ? 'bg-emerald-500' : 'bg-amber-400'
                      }`}
                  />
                </span>
                <span className="text-[11px] font-semibold text-gray-800 dark:text-gray-200 truncate group-hover/st:underline">
                  {isAiConnected ? 'AI Mentor Active' : 'Connect Key'}
                </span>
              </Link>

              <a
                href="mailto:study.sankalp.ai@gmail.com"
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/60 dark:hover:bg-neutral-800 transition-colors shrink-0"
                title="Support: study.sankalp.ai@gmail.com"
                aria-label="Contact Support"
              >
                <Mail className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Compact Action Row: Install + Theme Toggle (+ Expand when collapsed) */}
          <div className={`flex items-center gap-1.5 ${sidebarCollapsed ? 'flex-col' : 'flex-row'}`}>
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                toast.success(darkMode ? 'Switched to Light Mode' : 'Switched to Dark Mode', { id: 'sidebar-theme-toast' });
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-[11px] font-semibold rounded-xl transition-all border border-gray-200/70 dark:border-neutral-800/90 bg-gray-50/70 dark:bg-neutral-900/60 text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer ${sidebarCollapsed ? 'w-full' : 'flex-1'
                }`}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {darkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              )}
              {!sidebarCollapsed && <span>{darkMode ? 'Light' : 'Dark'}</span>}
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={() => {
                  promptInstall();
                  closeMobileNav();
                }}
                className={`flex items-center justify-center gap-1.5 py-2 px-2.5 text-[11px] font-bold rounded-xl transition-all bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 cursor-pointer ${sidebarCollapsed ? 'w-full' : 'flex-1'
                  }`}
                title="Install App"
              >
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                {!sidebarCollapsed && <span>Install</span>}
              </button>
            )}

            {sidebarCollapsed && (
              <button
                type="button"
                onClick={toggleSidebar}
                className="w-full flex items-center justify-center py-2 rounded-xl text-gray-500 hover:text-gray-950 dark:text-gray-400 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
                title="Expand Sidebar"
                aria-label="Expand Sidebar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
