import React, { useEffect } from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import MobileBottomNav from './MobileBottomNav';
import MobileContextSheet from './MobileContextSheet';
import SearchModal from '../common/SearchModal';
import ErrorBoundary from '../common/ErrorBoundary';
import useAppStore from '../../store/appStore';
import { usePwaStore } from '../../store/pwaStore';

export default function AppLayout() {
  const { sidebarCollapsed, initTheme, initAiCredentials, setMobileNavOpen, setAcademicSheetOpen } = useAppStore();
  const { initPwa } = usePwaStore();
  const location = useLocation();
  const isPdfPage = location.pathname.startsWith('/pdf/');
  const isMentorPage = location.pathname.startsWith('/mentor');
  const isVivaPage = location.pathname.startsWith('/viva');
  const isCodingLabPage = location.pathname.startsWith('/coding-lab');
  const isBusinessLabPage = location.pathname.startsWith('/business-lab');
  const isFullBleedPage = isPdfPage || isMentorPage || isVivaPage || isCodingLabPage || isBusinessLabPage;

  useEffect(() => {
    initTheme();
    initAiCredentials();
    initPwa();
  }, [initTheme, initAiCredentials, initPwa]);

  // Automatically close mobile drawers/sheets whenever navigating to any page
  useEffect(() => {
    setMobileNavOpen(false);
    setAcademicSheetOpen(false);
  }, [location.pathname, location.search, setMobileNavOpen, setAcademicSheetOpen]);

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#F7F8FC] dark:bg-black text-gray-900 dark:text-gray-100 flex flex-col selection:bg-indigo-500 selection:text-white">
      {/* Desktop Sidebar Navigation */}
      <Sidebar />

      {/* Top App Header (Hidden on mobile for AI Mentor so chat gets full height) */}
      <Header hideOnMobile={isMentorPage} />

      {/* Main Content Area (Properly bounded between Header and Mobile Bottom Nav with safe-area support) */}
      <main
        className={`flex-1 min-w-0 min-h-0 h-full transition-all duration-300 ${
          isMentorPage ? 'pt-[env(safe-area-inset-top,0px)]' : 'pt-[calc(3.5rem+env(safe-area-inset-top,0px))]'
        } md:pt-[calc(4rem+env(safe-area-inset-top,0px))] pb-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:pb-0 ${
          sidebarCollapsed ? 'pl-0 md:pl-20' : 'pl-0 md:pl-64'
        } ${
          isFullBleedPage
            ? 'flex flex-col overflow-hidden'
            : 'overflow-y-auto overflow-x-hidden flex flex-col justify-between overscroll-contain'
        }`}
      >
        <div
          className={
            isFullBleedPage
              ? 'w-full h-full flex-1 min-w-0 min-h-0 overflow-hidden'
              : 'max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-3.5 sm:py-8 flex-1 w-full'
          }
        >
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </div>

        {/* Desktop Student App Footer (Hidden on Mobile App UI & Full-bleed workspaces) */}
        {!isFullBleedPage && (
          <footer className="hidden md:block mt-auto border-t border-gray-200/80 dark:border-neutral-800/80 bg-white/75 dark:bg-black/80 backdrop-blur-md py-4 px-4 sm:px-8 text-xs text-gray-500 dark:text-gray-400">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="font-extrabold text-gray-900 dark:text-gray-100 tracking-tight">
                  SANKALP AI
                </span>
                <span>&bull;</span>
                <span>St. John&apos;s College, Agra</span>
                <span className="hidden sm:inline">&bull;</span>
                <span className="text-[11px] text-gray-400 hidden sm:inline">
                  Autonomous University Exam Intelligence
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-4 text-[11px] sm:text-xs">
                <Link to="/privacy" className="hover:text-gray-900 dark:hover:text-white transition-colors">
                  Privacy Policy
                </Link>
                <Link to="/terms" className="hover:text-gray-900 dark:hover:text-white transition-colors">
                  Terms &amp; Conditions
                </Link>
                <a
                  href="mailto:study.sankalp.ai@gmail.com"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-mono"
                >
                  study.sankalp.ai@gmail.com
                </a>
                <span>&copy; {new Date().getFullYear()} SANKALP AI</span>
              </div>
            </div>
          </footer>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar + More Sheet (hidden on md+) */}
      <MobileBottomNav />

      {/* Mobile Course / Semester / Subject Bottom Sheet (hidden on md+) */}
      <MobileContextSheet />

      {/* Global Search Dialog */}
      <SearchModal />
    </div>
  );
}
