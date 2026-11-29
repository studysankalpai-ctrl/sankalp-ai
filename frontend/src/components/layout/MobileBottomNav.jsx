import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Home,
  Bot,
  PenTool,
  FolderTree,
  Mic,
  Terminal,
  Briefcase,
  Calendar,
  RotateCcw,
  Bookmark,
  TrendingUp,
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
} from 'lucide-react';
import useAppStore from '../../store/appStore';
import { usePwaStore } from '../../store/pwaStore';
import toast from 'react-hot-toast';

// Bottom Nav — 5 primary tabs using SANKALP's exact icons
const PRIMARY_TABS = [
  { label: 'Home',    path: '/dashboard', icon: Home },
  { label: 'Mentor',  path: '/mentor',    icon: Bot,        showAiDot: true },
  { label: 'AI Viva', path: '/viva',      icon: Mic,        showLiveDot: true },
  { label: 'Library', path: '/library',   icon: FolderTree },
];

// All other SANKALP modules & tools inside the native "More" bottom sheet (100% feature parity with Sidebar)
const MORE_ITEMS = [
  { label: 'Practice Qs',       path: '/practice',     icon: PenTool },
  { label: 'Coding Lab',        path: '/coding-lab',   icon: Terminal,       badge: 'LAB' },
  { label: 'Business Lab',      path: '/business-lab', icon: Briefcase,      badge: 'MBA' },
  { label: '5-Yr Paper',        path: '/predictions',  icon: TrendingUp,     badge: '5-Yr' },
  { label: 'Important Topics',  path: '/topics',       icon: Star },
  { label: 'Timed Mock Tests',  path: '/tests',        icon: ClipboardCheck },
  { label: 'My Subjects',       path: '/subjects',     icon: Layers },
  { label: 'Study Planner',     path: '/planner',      icon: Calendar },
  { label: '1-Page Revision',   path: '/revision',     icon: RotateCcw },
  { label: 'Saved Notes',       path: '/bookmarks',    icon: Bookmark },
  { label: 'User Guide',        path: '/guide',        icon: BookOpen,       badge: 'Guide' },
  { label: 'Settings',          path: '/settings',     icon: Settings },
];

export default function MobileBottomNav() {
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const { isAiConnected, darkMode, toggleTheme, selectedSubject, setAcademicSheetOpen } = useAppStore();
  const { isInstalled, promptInstall } = usePwaStore();

  // Automatically close More sheet on route navigation
  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname, location.search]);

  // Close on Escape key
  useEffect(() => {
    if (!moreOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [moreOpen]);

  // Highlight "More" tab whenever active route is one of the More features
  const isMoreActive = MORE_ITEMS.some((item) =>
    location.pathname.startsWith(item.path)
  );

  return (
    <>
      {/* Backdrop overlay when More bottom sheet is open */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden animate-in fade-in duration-150"
          onClick={() => setMoreOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Native Mobile Bottom Sheet ("More Tools & Modules") */}
      {moreOpen && (
        <div
          onClick={(e) => e.stopPropagation()}
          className="fixed left-0 right-0 z-50 md:hidden bg-white dark:bg-[#0a0a0a] border-t border-gray-200 dark:border-neutral-800 rounded-t-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-6 duration-200 max-h-[78dvh] flex flex-col"
          style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom, 0px))' }}
        >
          {/* Sheet Drag Handle */}
          <div className="pt-2.5 pb-1 flex justify-center shrink-0">
            <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-neutral-700" />
          </div>

          {/* Sheet Header */}
          <div className="flex items-center justify-between px-4 pb-3 border-b border-gray-100 dark:border-neutral-800 shrink-0">
            <div className="min-w-0">
              <h3 className="text-xs font-extrabold text-gray-950 dark:text-white uppercase tracking-wider">
                All Study Modules
              </h3>
              <p className="text-[10px] text-gray-500 dark:text-gray-400 truncate mt-0.5">
                {selectedSubject
                  ? `${selectedSubject.code ? `${selectedSubject.code} • ` : ''}${selectedSubject.name}`
                  : 'Quick access to every SANKALP feature'}
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setAcademicSheetOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[10px] font-bold text-indigo-700 dark:text-indigo-300 cursor-pointer"
              >
                <GraduationCap className="w-3 h-3" />
                <span>Switch Subject</span>
              </button>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                className="p-1.5 rounded-xl text-gray-400 hover:text-gray-800 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Scrollable App Icon Grid */}
          <div className="overflow-y-auto overscroll-contain p-3 grid grid-cols-3 gap-2">
            {MORE_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname.startsWith(item.path);
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setMoreOpen(false)}
                  className={`flex flex-col items-center justify-center gap-1.5 py-3 px-2 rounded-2xl border transition-all relative cursor-pointer ${
                    isActive
                      ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-sm'
                      : 'bg-gray-50/80 dark:bg-neutral-900/70 border-gray-200/70 dark:border-neutral-800 text-gray-700 dark:text-gray-300 active:scale-95'
                  }`}
                >
                  {item.badge && (
                    <span
                      className={`absolute top-1.5 right-1.5 text-[8px] font-black uppercase px-1.5 py-0.5 rounded-md leading-none ${
                        item.isNew
                          ? 'bg-emerald-500 text-white'
                          : isActive
                          ? 'bg-white/20 dark:bg-black/15 text-white dark:text-black'
                          : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                  <Icon
                    className={`w-5 h-5 ${
                      isActive
                        ? 'text-white dark:text-black'
                        : item.isNew
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-gray-700 dark:text-gray-300'
                    }`}
                  />
                  <span className="text-[10px] font-bold text-center leading-tight line-clamp-2">
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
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
                <Moon className="w-3.5 h-3.5 text-indigo-500" />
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
                className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-indigo-600 text-white text-[11px] font-bold shadow-xs cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Install App</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ===== Fixed Bottom Navigation Bar (Mobile Only) ===== */}
      <nav
        aria-label="Mobile Bottom Navigation"
        className="fixed bottom-0 left-0 right-0 z-50 md:hidden bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-gray-200 dark:border-neutral-800 flex items-stretch shadow-[0_-4px_20px_rgba(0,0,0,0.06)] dark:shadow-[0_-4px_24px_rgba(0,0,0,0.6)]"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        {PRIMARY_TABS.map((tab) => {
          const Icon = tab.icon;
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
                return `flex-1 flex flex-col items-center justify-center gap-1 h-14 transition-all relative select-none outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] ${
                  active
                    ? 'text-black dark:text-white'
                    : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`;
              }}
            >
              {({ isActive }) => {
                const active = isActive || isLibraryGroup;
                return (
                  <>
                    {/* Top active pill bar */}
                    {active && (
                      <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-b-full" />
                    )}

                    <div
                      className={`relative px-3 py-1 rounded-full transition-all ${
                        active
                          ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400'
                          : ''
                      }`}
                    >
                      <Icon className={`w-4.5 h-4.5 transition-transform ${active ? 'scale-105' : ''}`} />
                      {tab.showAiDot && (
                        <span
                          className={`absolute top-0.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white dark:ring-black ${
                            isAiConnected ? 'bg-emerald-500' : 'bg-amber-400'
                          }`}
                        />
                      )}
                      {tab.showLiveDot && (
                        <span className="absolute top-0.5 right-1.5 flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500 ring-2 ring-white dark:ring-black" />
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-[10px] leading-none tracking-tight ${
                        active
                          ? 'font-extrabold text-gray-950 dark:text-white'
                          : 'font-semibold text-gray-500 dark:text-gray-400'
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
          className={`flex-1 flex flex-col items-center justify-center gap-1 h-14 transition-all relative select-none cursor-pointer outline-none focus:outline-none focus-visible:outline-none [-webkit-tap-highlight-color:transparent] ${
            moreOpen || isMoreActive
              ? 'text-black dark:text-white'
              : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
          }`}
        >
          {(moreOpen || isMoreActive) && (
            <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-b-full" />
          )}
          <div
            className={`px-3 py-1 rounded-full transition-all ${
              moreOpen || isMoreActive
                ? 'bg-indigo-50 dark:bg-indigo-950/70 text-indigo-600 dark:text-indigo-400'
                : ''
            }`}
          >
            {moreOpen ? (
              <X className="w-4.5 h-4.5" />
            ) : (
              <MoreHorizontal className="w-4.5 h-4.5" />
            )}
          </div>
          <span
            className={`text-[10px] leading-none tracking-tight ${
              moreOpen || isMoreActive
                ? 'font-extrabold text-gray-950 dark:text-white'
                : 'font-semibold text-gray-500 dark:text-gray-400'
            }`}
          >
            More
          </span>
        </button>
      </nav>
    </>
  );
}
