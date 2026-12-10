import React, { useState, useEffect, useMemo } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  FolderTree,
  Bot,
  Mic,
  Terminal,
  Briefcase,
  PenTool,
  TrendingUp,
  Calendar,
  RotateCcw,
  Bookmark,
  Star,
  BookOpen,
  Layers,
  Settings,
  MoreHorizontal,
  X,
  ClipboardCheck,
  Smartphone,
  Sun,
  Moon,
  GraduationCap,
  Pin,
  Clock,
  FileText,
} from 'lucide-react';
import useAppStore from '../../store/appStore';
import { usePwaStore } from '../../store/pwaStore';
import {
  PRIMARY_WORKSPACE_TOOLS,
  ALL_SECONDARY_TOOLS,
  MAX_PINNED_TOOLS,
  getCourseOrderedLabs,
} from '../../lib/navigationTools';
import toast from 'react-hot-toast';

const ICON_MAP = {
  Home,
  FolderTree,
  Bot,
  Mic,
  Terminal,
  Briefcase,
  PenTool,
  TrendingUp,
  Calendar,
  RotateCcw,
  Bookmark,
  Star,
  BookOpen,
  Layers,
  Settings,
  ClipboardCheck,
  FileText,
};

export default function MobileBottomNav() {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [editingPins, setEditingPins] = useState(false);
  const {
    isAiConnected,
    darkMode,
    toggleTheme,
    selectedCourse,
    selectedSubject,
    setAcademicSheetOpen,
    pinnedToolPaths,
    recentToolPaths,
    togglePinnedTool,
  } = useAppStore();
  const { isInstalled, promptInstall } = usePwaStore();

  useEffect(() => {
    setMoreOpen(false);
    setEditingPins(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setMoreOpen(false);
        setEditingPins(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [moreOpen]);

  const pinnedTools = useMemo(() => {
    return (pinnedToolPaths || [])
      .map((path) => ALL_SECONDARY_TOOLS.find((t) => t.path === path))
      .filter(Boolean);
  }, [pinnedToolPaths]);

  const recentTools = useMemo(() => {
    const pinnedSet = new Set(pinnedToolPaths || []);
    return (recentToolPaths || [])
      .filter((path) => !pinnedSet.has(path))
      .map((path) => ALL_SECONDARY_TOOLS.find((t) => t.path === path))
      .filter(Boolean)
      .slice(0, 3);
  }, [recentToolPaths, pinnedToolPaths]);

  const prepTools = useMemo(
    () => ALL_SECONDARY_TOOLS.filter((t) => t.group === 'prep'),
    []
  );
  const labTools = useMemo(
    () => getCourseOrderedLabs(selectedCourse),
    [selectedCourse]
  );
  const otherTools = useMemo(
    () => ALL_SECONDARY_TOOLS.filter((t) => t.group === 'tools'),
    []
  );

  const isMoreActive = ALL_SECONDARY_TOOLS.some((item) =>
    location.pathname.startsWith(item.path)
  );

  const handleTogglePin = (tool, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const res = togglePinnedTool(tool.path);
    if (res.action === 'limit') {
      toast.error(`You can pin up to ${MAX_PINNED_TOOLS} tools. Unpin one first.`);
    } else if (res.action === 'pinned') {
      toast.success(`Pinned ${tool.label}`, { duration: 1500 });
    } else if (res.action === 'unpinned') {
      toast.success(`Unpinned ${tool.label}`, { duration: 1500 });
    }
  };

  const renderModuleGrid = (items) => (
    <div className="grid grid-cols-3 gap-2">
      {items.map((item) => {
        const Icon = ICON_MAP[item.icon] || Star;
        const isActive = location.pathname.startsWith(item.path);
        const isPinned = (pinnedToolPaths || []).includes(item.path);

        if (editingPins) {
          return (
            <button
              key={item.path}
              type="button"
              onClick={(e) => handleTogglePin(item, e)}
              className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border transition-all relative cursor-pointer active:scale-95 ${
                isPinned
                  ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-100'
                  : 'bg-gray-50/80 dark:bg-neutral-900/70 border-gray-200/70 dark:border-neutral-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <span
                className={`absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center ${
                  isPinned
                    ? 'bg-sky-600 text-white'
                    : 'bg-gray-200 dark:bg-neutral-800 text-gray-500 dark:text-neutral-400'
                }`}
              >
                <Pin className="w-2.5 h-2.5" />
              </span>
              <Icon className="w-4.5 h-4.5" />
              <span className="text-[10px] font-bold text-center leading-tight line-clamp-1">
                {item.label}
              </span>
            </button>
          );
        }

        return (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setMoreOpen(false)}
            className={`flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-2xl border transition-all relative cursor-pointer ${
              isActive
                ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white shadow-sm'
                : 'bg-gray-50/80 dark:bg-neutral-900/70 border-gray-200/70 dark:border-neutral-800 text-gray-700 dark:text-gray-300 active:scale-95'
            }`}
          >
            {item.badge && (
              <span
                className={`absolute top-1.5 right-1.5 text-[7.5px] font-black uppercase px-1.5 py-0.5 rounded-md leading-none ${
                  isActive
                    ? 'bg-white/20 dark:bg-black/15 text-white dark:text-black'
                    : 'bg-sky-100 dark:bg-sky-950 text-blue-700 dark:text-sky-300'
                }`}
              >
                {item.badge}
              </span>
            )}
            <Icon
              className={`w-4.5 h-4.5 ${
                isActive ? 'text-white dark:text-black' : 'text-gray-700 dark:text-gray-300'
              }`}
            />
            <span className="text-[10px] font-bold text-center leading-tight line-clamp-1">
              {item.label}
            </span>
          </NavLink>
        );
      })}
    </div>
  );

  return (
    <>
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden animate-in fade-in duration-150"
          onClick={() => {
            setMoreOpen(false);
            setEditingPins(false);
          }}
          aria-hidden="true"
        />
      )}

      {/* Native Mobile Bottom Sheet ("Study Hub & Pinned Tools") */}
      {moreOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed left-2.5 right-2.5 z-50 md:hidden bg-white dark:bg-[#0d0f15] border border-gray-200/90 dark:border-neutral-800 rounded-[28px] shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 duration-200 max-h-[78dvh] flex flex-col"
          style={{ bottom: 'calc(4.75rem + env(safe-area-inset-bottom, 0px))' }}
        >
          {/* Sheet Drag Handle */}
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-neutral-700" />
          </div>

          {/* Sheet Header */}
          <div className="flex items-center justify-between px-4 pb-3 border-b border-gray-100 dark:border-neutral-800 shrink-0 gap-2">
            <div className="min-w-0">
              <h3 className="text-xs font-extrabold text-gray-950 dark:text-white uppercase tracking-wider">
                Study Hub
              </h3>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                {selectedSubject
                  ? `${selectedSubject.code ? `${selectedSubject.code} • ` : ''}${selectedSubject.name}`
                  : 'Quick access to every tool'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setEditingPins((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[10px] font-bold transition-colors cursor-pointer ${
                  editingPins
                    ? 'bg-sky-600 border-sky-500 text-white'
                    : 'bg-gray-100 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300'
                }`}
                title="Customize your pinned shortcuts"
              >
                <Pin className="w-3 h-3" />
                <span>{editingPins ? 'Done' : 'Pin'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setAcademicSheetOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-50 dark:bg-sky-950/60 border border-sky-200 dark:border-sky-800 text-[10px] font-bold text-blue-700 dark:text-sky-300 cursor-pointer"
              >
                <GraduationCap className="w-3 h-3" />
                <span>Subject</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setEditingPins(false);
                }}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable Categorized Content */}
          <div className="overflow-y-auto overscroll-contain p-3.5 space-y-4">
            {/* 1. Pinned Quick Tools */}
            <div className="space-y-2">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400 flex items-center gap-1">
                  <Pin className="w-3 h-3" />
                  <span>Pinned Tools</span>
                </span>
                <span className="text-[10px] text-gray-400">
                  {editingPins ? `Tap tools below (${pinnedTools.length}/${MAX_PINNED_TOOLS})` : `${pinnedTools.length}/${MAX_PINNED_TOOLS} Pinned`}
                </span>
              </div>

              {pinnedTools.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {pinnedTools.map((tool) => {
                    const Icon = ICON_MAP[tool.icon] || Star;
                    const isActive = location.pathname.startsWith(tool.path);
                    return (
                      <div key={`pin-${tool.path}`} className="relative">
                        <NavLink
                          to={tool.path}
                          onClick={(e) => {
                            if (editingPins) {
                              handleTogglePin(tool, e);
                            } else {
                              setMoreOpen(false);
                            }
                          }}
                          className={`flex items-center gap-2.5 p-2.5 rounded-2xl border transition-all cursor-pointer ${
                            isActive && !editingPins
                              ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white shadow-sm'
                              : 'bg-sky-50/60 dark:bg-sky-950/25 border-sky-200/80 dark:border-sky-800/50 text-gray-900 dark:text-white active:scale-[0.98]'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                              isActive && !editingPins
                                ? 'bg-white/15 dark:bg-black/10 text-white dark:text-black'
                                : 'bg-sky-600 text-white shadow-2xs'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="text-xs font-extrabold truncate flex-1">{tool.label}</span>
                          {editingPins && (
                            <span className="w-5 h-5 rounded-full bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                              <X className="w-3 h-3" />
                            </span>
                          )}
                        </NavLink>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-gray-500 dark:text-neutral-400 px-1">
                  Tap <strong>Pin</strong> above to keep up to {MAX_PINNED_TOOLS} favorite tools here.
                </p>
              )}

              {/* Recent Quick Strip */}
              {!editingPins && recentTools.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5 touch-pan-x">
                  <span className="text-[9.5px] font-bold text-gray-400 flex items-center gap-1 shrink-0 pr-0.5">
                    <Clock className="w-3 h-3" /> Recent:
                  </span>
                  {recentTools.map((tool) => {
                    const Icon = ICON_MAP[tool.icon] || Star;
                    return (
                      <NavLink
                        key={`rec-${tool.path}`}
                        to={tool.path}
                        onClick={() => setMoreOpen(false)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gray-100 dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-[10.5px] font-bold text-gray-700 dark:text-gray-200 shrink-0 active:scale-95"
                      >
                        <Icon className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                        <span>{tool.label}</span>
                      </NavLink>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 2. Exam Preparation */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 dark:text-neutral-500 px-0.5">
                Exam Prep
              </p>
              {renderModuleGrid(prepTools)}
            </div>

            {/* 3. Interactive Labs */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 dark:text-neutral-500 px-0.5">
                Interactive Labs
              </p>
              <div className="grid grid-cols-2 gap-2">
                {labTools.map((item) => {
                  const Icon = ICON_MAP[item.icon] || Star;
                  const isActive = location.pathname.startsWith(item.path);
                  const isPinned = (pinnedToolPaths || []).includes(item.path);
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={(e) => {
                        if (editingPins) {
                          handleTogglePin(item, e);
                        } else {
                          setMoreOpen(false);
                        }
                      }}
                      className={`flex items-center gap-2.5 p-2.5 rounded-2xl border transition-all relative cursor-pointer ${
                        editingPins && isPinned
                          ? 'bg-sky-50 dark:bg-sky-950/50 border-sky-400 dark:border-sky-600 text-sky-900 dark:text-sky-100'
                          : isActive
                            ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white shadow-sm'
                            : 'bg-gray-50/80 dark:bg-neutral-900/70 border-gray-200/70 dark:border-neutral-800 text-gray-800 dark:text-gray-200 active:scale-95'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200/70 dark:border-neutral-700 flex items-center justify-center shrink-0">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-gray-950 dark:text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-bold block truncate">{item.label}</span>
                        {item.badge && (
                          <span className="text-[9px] font-mono uppercase opacity-70">{item.badge}</span>
                        )}
                      </div>
                      {editingPins && (
                        <Pin className={`w-3.5 h-3.5 shrink-0 ${isPinned ? 'text-sky-600' : 'text-gray-400'}`} />
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>

            {/* 4. Schedule, Notes & App */}
            <div className="space-y-1.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-gray-400 dark:text-neutral-500 px-0.5">
                Planner &amp; App
              </p>
              {renderModuleGrid(otherTools)}
            </div>
          </div>

          {/* Footer Quick Actions (Install App & Theme) */}
          <div className="px-3 py-2.5 border-t border-gray-100 dark:border-neutral-800 bg-gray-50/70 dark:bg-black flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                toggleTheme();
                toast.success(darkMode ? 'Light mode enabled' : 'Dark mode enabled', {
                  id: 'mobile-theme-toast',
                });
              }}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[11px] font-bold text-gray-800 dark:text-gray-200 cursor-pointer"
            >
              {darkMode ? (
                <Sun className="w-3.5 h-3.5 text-amber-400" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-sky-600" />
              )}
              <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            {!isInstalled && (
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  promptInstall();
                }}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 text-white text-[11px] font-bold shadow-xs cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Install App</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Floating Capsule Bottom Navigation Bar (Mobile Only) */}
      <div
        aria-label="Mobile Bottom Navigation Dock"
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden pointer-events-none px-3 pt-2 bg-gradient-to-t from-[#F7F8FC] via-[#F7F8FC]/85 to-transparent dark:from-black dark:via-black/85"
        style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom, 0px))' }}
      >
        <nav
          aria-label="Mobile Bottom Navigation"
          className="pointer-events-auto mx-auto max-w-md rounded-[26px] p-1.5 bg-white dark:bg-[#0d0f15] border border-gray-200/90 dark:border-neutral-800/90 shadow-[0_8px_28px_rgba(15,23,42,0.12)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.85)] grid grid-cols-5 items-center gap-1"
        >
          {PRIMARY_WORKSPACE_TOOLS.map((tab) => {
            const Icon = ICON_MAP[tab.icon] || Home;
            const isLibraryGroup =
              tab.path === '/library' &&
              (location.pathname.startsWith('/library') || location.pathname.startsWith('/pdf/'));

            return (
              <NavLink
                key={tab.path}
                to={tab.path}
                onClick={() => setMoreOpen(false)}
                className={({ isActive }) => {
                  const active = isActive || isLibraryGroup;
                  return `flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-[20px] transition-all duration-200 relative select-none outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] active:scale-95 ${
                    active
                      ? 'bg-gray-950 text-white dark:bg-white dark:text-gray-950 shadow-sm'
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100/80 dark:hover:bg-white/[0.06] hover:text-gray-900 dark:hover:text-white'
                  }`;
                }}
              >
                {({ isActive }) => {
                  const active = isActive || isLibraryGroup;
                  return (
                    <>
                      <div className="relative inline-flex items-center justify-center w-6 h-5">
                        <Icon className={`w-[18px] h-[18px] transition-transform duration-200 ${active ? 'scale-105' : ''}`} />
                        {tab.showAiDot && (
                          <span
                            className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ${
                              active ? 'ring-gray-950 dark:ring-white' : 'ring-white dark:ring-[#0d0f15]'
                            } ${isAiConnected ? 'bg-emerald-500' : 'bg-amber-400'}`}
                          />
                        )}
                        {tab.showLiveDot && (
                          <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span
                              className={`relative inline-flex rounded-full h-2 w-2 bg-emerald-500 ring-2 ${
                                active ? 'ring-gray-950 dark:ring-white' : 'ring-white dark:ring-[#0d0f15]'
                              }`}
                            />
                          </span>
                        )}
                      </div>

                      <span
                        className={`text-[9.5px] leading-none tracking-tight ${
                          active ? 'font-extrabold' : 'font-semibold opacity-90'
                        }`}
                      >
                        {tab.label}
                      </span>
                    </>
                  );
                }}
              </NavLink>
            );
          })}

          {/* More Tab */}
          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-[20px] transition-all duration-200 relative select-none cursor-pointer outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] active:scale-95 ${
              moreOpen || isMoreActive
                ? 'bg-gray-950 text-white dark:bg-white dark:text-gray-950 shadow-sm'
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100/80 dark:hover:bg-white/[0.06] hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <div className="inline-flex items-center justify-center w-6 h-5">
              {moreOpen ? <X className="w-[18px] h-[18px]" /> : <MoreHorizontal className="w-[18px] h-[18px]" />}
            </div>
            <span
              className={`text-[9.5px] leading-none tracking-tight ${
                moreOpen || isMoreActive ? 'font-extrabold' : 'font-semibold opacity-90'
              }`}
            >
              More
            </span>
          </button>
        </nav>
      </div>
    </>
  );
}
