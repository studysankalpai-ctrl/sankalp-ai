import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Mic,
  Bot,
  FileCheck2,
  Zap,
  TrendingUp,
  ArrowRight,
  FileText,
  BookOpen,
  Terminal,
  Briefcase,
  Sparkles,
  Star,
  ClipboardCheck,
  RotateCcw,
  PenTool,
  Calendar,
  Bookmark,
  ChevronDown,
  Layers,
} from 'lucide-react';
import { publicApi } from '../lib/api';
import useAppStore from '../store/appStore';
import LoadingSpinner from '../components/common/LoadingSpinner';

const HERO_SLIDES = [
  {
    id: 'viva',
    badge: 'LIVE ORAL EXAM',
    isLive: true,
    title: 'AI Oral Viva Room',
    subtitle: 'Speak answers live with AI Examiner & get scorecard.',
    cta: 'Start Oral Viva',
    to: '/viva',
    icon: Mic,
    cardClass:
      'bg-gradient-to-br from-[#0f172a] via-[#131a2e] to-[#064e3b] border-emerald-500/30 text-white',
    glowClass: 'bg-emerald-500/20',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
    ctaClass: 'bg-white text-black hover:bg-emerald-50',
  },
  {
    id: 'mentor',
    badge: '2–15 MARKS',
    title: 'AI Exam Mentor',
    subtitle: 'Model answers from syllabus & prescribed textbooks.',
    cta: 'Ask AI Mentor',
    to: '/mentor',
    icon: Bot,
    cardClass:
      'bg-gradient-to-br from-[#0c0a1d] via-[#1e1b4b] to-[#312e81] border-indigo-400/30 text-white',
    glowClass: 'bg-indigo-500/25',
    badgeClass: 'bg-indigo-500/25 text-indigo-200 border-indigo-400/30',
    ctaClass: 'bg-white text-black hover:bg-indigo-50',
  },
  {
    id: 'coding',
    badge: 'C • C++ • PY • JAVA',
    title: 'Coding Practice Lab',
    subtitle: 'Run code, interactive terminal & DSA problems live.',
    cta: 'Open Coding IDE',
    to: '/coding-lab',
    icon: Terminal,
    cardClass:
      'bg-gradient-to-br from-[#052e16] via-[#064e3b] to-[#0a0a0a] border-emerald-400/30 text-white',
    glowClass: 'bg-emerald-400/20',
    badgeClass: 'bg-emerald-400/20 text-emerald-200 border-emerald-400/30',
    ctaClass: 'bg-emerald-400 text-black hover:bg-emerald-300',
  },
  {
    id: 'business',
    badge: 'MBA SIMULATOR',
    title: 'Business War Room',
    subtitle: 'Boardroom crisis decisions under cash-burn pressure.',
    cta: 'Enter War Room',
    to: '/business-lab',
    icon: Briefcase,
    cardClass:
      'bg-gradient-to-br from-[#1f1206] via-[#451a03] to-[#0a0a0a] border-amber-400/30 text-white',
    glowClass: 'bg-amber-500/20',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/30',
    ctaClass: 'bg-amber-400 text-black hover:bg-amber-300',
  },
];

const QUICK_APPS = [
  { label: '5-Yr Paper', to: '/predictions', icon: TrendingUp, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/70 dark:border-indigo-900/60' },
  { label: 'Topics',     to: '/topics',      icon: Star,       color: 'text-amber-600 dark:text-amber-400',   bg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/70 dark:border-amber-900/60' },
  { label: 'Mock Test',  to: '/tests',       icon: ClipboardCheck, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/70 dark:border-emerald-900/60' },
  { label: 'Revision',   to: '/revision',    icon: RotateCcw,  color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950/60 border-purple-200/70 dark:border-purple-900/60' },
  { label: 'Practice',   to: '/practice',    icon: PenTool,    color: 'text-blue-600 dark:text-blue-400',     bg: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200/70 dark:border-blue-900/60' },
  { label: 'Planner',    to: '/planner',     icon: Calendar,   color: 'text-rose-600 dark:text-rose-400',     bg: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200/70 dark:border-rose-900/60' },
  { label: 'Saved',      to: '/bookmarks',   icon: Bookmark,   color: 'text-gray-700 dark:text-gray-300',     bg: 'bg-gray-100 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800' },
  { label: 'Guide',      to: '/guide',       icon: BookOpen,   color: 'text-cyan-600 dark:text-cyan-400',     bg: 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200/70 dark:border-cyan-900/60' },
];

export default function Home() {
  const {
    selectedCourse,
    selectedSemester,
    selectedSubject,
    subjects,
    setSelectedSubject,
    setAcademicSheetOpen,
    isAiConnected,
  } = useAppStore();

  const selectFullSubject = (subSummary) => {
    const fullSub = subjects?.find((s) => s._id === subSummary._id);
    if (fullSub) setSelectedSubject(fullSub);
  };
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeCourseTab, setActiveCourseTab] = useState(selectedCourse?.code || 'BMC');
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeStepSlide, setActiveStepSlide] = useState(0);
  const [activeSubjectSlide, setActiveSubjectSlide] = useState(0);
  const slidesRef = useRef(null);
  const stepsRef = useRef(null);
  const subjectsCarouselRef = useRef(null);

  useEffect(() => {
    if (selectedCourse?.code) {
      setActiveCourseTab(selectedCourse.code);
    }
  }, [selectedCourse]);

  useEffect(() => {
    setActiveSubjectSlide(0);
    if (subjectsCarouselRef.current) {
      subjectsCarouselRef.current.scrollTo({ left: 0 });
    }
  }, [activeCourseTab]);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await publicApi.getStats(
          selectedCourse ? { course_id: selectedCourse._id || selectedCourse.code } : {}
        );

        if (res.data?.success) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Dashboard data load failed:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [selectedCourse]);

  const handleTrackScroll = (ref, count, setter) => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    setter(Math.min(count - 1, Math.max(0, idx)));
  };

  const scrollTrackTo = (ref, idx, setter) => {
    const el = ref.current;
    if (!el || !el.clientWidth) return;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    setter(idx);
  };

  if (loading && !stats) {
    return <LoadingSpinner text="Loading Examination Desk..." fullPage />;
  }

  const currentCourseData =
    stats?.courses_breakdown?.find(
      (cb) => cb.course_code.toUpperCase() === activeCourseTab.toUpperCase()
    ) || stats?.courses_breakdown?.[0];

  return (
    <div className="animate-in fade-in duration-200 select-none">
      {/* ===================================================================== */}
      {/* MOBILE APP HOME EXPERIENCE (md:hidden — Swipeable Slide Cards & Bento) */}
      {/* ===================================================================== */}
      <div className="md:hidden space-y-5 pb-3">
        {/* 1. Compact App Greeting + Active Course/Subject Switcher + Stats Strip */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setAcademicSheetOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-neutral-800 shadow-2xs active:scale-95 transition-transform cursor-pointer max-w-[68%]"
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="text-[11px] font-extrabold text-gray-900 dark:text-white truncate">
                {selectedCourse ? `${selectedCourse.code} • ${selectedSemester?.name || 'Sem 1'}` : 'Select Course'}
              </span>
              <ChevronDown className="w-3 h-3 text-gray-400 shrink-0" />
            </button>

            <Link
              to="/settings"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold border shrink-0 ${
                isAiConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isAiConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span>{isAiConnected ? 'AI Ready' : 'Connect AI'}</span>
            </Link>
          </div>

          <div className="flex items-end justify-between gap-3 px-0.5">
            <div className="min-w-0">
              <h1 className="text-xl font-black tracking-tight text-gray-950 dark:text-white leading-tight">
                Study Studios
              </h1>
              <button
                type="button"
                onClick={() => setAcademicSheetOpen(true)}
                className="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate max-w-[235px] block text-left mt-0.5"
              >
                {selectedSubject ? (
                  <>
                    Focusing on{' '}
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {selectedSubject.code || selectedSubject.name}
                    </span>
                  </>
                ) : (
                  'Tap to pick your active subject'
                )}
              </button>
            </div>

            {/* Compact Live Stat Pills */}
            <div className="flex items-center gap-1.5 shrink-0">
              <div className="px-2 py-1 rounded-xl bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-neutral-800 text-center">
                <span className="block text-xs font-black text-gray-950 dark:text-white leading-none">
                  {stats?.total_subjects || 0}
                </span>
                <span className="text-[8px] font-bold uppercase text-gray-400 tracking-wider">Sub</span>
              </div>
              <div className="px-2 py-1 rounded-xl bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-neutral-800 text-center">
                <span className="block text-xs font-black text-gray-950 dark:text-white leading-none">
                  {stats?.total_papers || 0}
                </span>
                <span className="text-[8px] font-bold uppercase text-gray-400 tracking-wider">PYQs</span>
              </div>
              <div className="px-2 py-1 rounded-xl bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-neutral-800 text-center">
                <span className="block text-xs font-black text-gray-950 dark:text-white leading-none">
                  {stats?.total_topics || 0}
                </span>
                <span className="text-[8px] font-bold uppercase text-gray-400 tracking-wider">Topics</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. FEATURED FULL-WIDTH SWIPEABLE SLIDE CARDS */}
        <div className="space-y-2.5">
          <div
            ref={slidesRef}
            onScroll={() => handleTrackScroll(slidesRef, HERO_SLIDES.length, setActiveSlide)}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-3"
          >
            {HERO_SLIDES.map((slide) => {
              const Icon = slide.icon;
              return (
                <div key={slide.id} className="w-full shrink-0 snap-start px-3">
                  <div
                    className={`relative w-full rounded-3xl p-4 border shadow-lg overflow-hidden flex flex-col justify-between min-h-[164px] ${slide.cardClass}`}
                  >
                    {/* Ambient Glowing Corner Aura */}
                    <div
                      className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none ${slide.glowClass}`}
                    />

                    <div className="relative z-10 space-y-2">
                      {/* Top Badge & Icon */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider border ${slide.badgeClass}`}
                        >
                          {slide.isLive && (
                            <span className="relative flex h-1.5 w-1.5">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400" />
                            </span>
                          )}
                          <span>{slide.badge}</span>
                        </span>

                        <div className="w-8 h-8 rounded-xl bg-white/10 backdrop-blur-xs border border-white/15 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                      </div>

                      {/* Minimal Title & 1-Line Subtitle */}
                      <div>
                        <h2 className="text-lg font-extrabold tracking-tight text-white leading-snug">
                          {slide.title}
                        </h2>
                        <p className="text-xs text-white/75 leading-snug mt-0.5 truncate">
                          {slide.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* CTA Action Button */}
                    <div className="relative z-10 pt-3">
                      <Link
                        to={slide.to}
                        className={`inline-flex items-center justify-between w-full px-4 py-2 rounded-2xl text-xs font-extrabold shadow-sm active:scale-[0.98] transition-transform ${slide.ctaClass}`}
                      >
                        <span>{slide.cta}</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollTrackTo(slidesRef, idx, setActiveSlide)}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlide === idx
                    ? 'w-6 bg-indigo-600 dark:bg-indigo-400'
                    : 'w-1.5 bg-gray-300 dark:bg-neutral-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 3. QUICK EXAM TOOLBOX (2x4 App Icon Launcher Grid) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Quick Tools</span>
            </h2>
            <Link
              to="/subjects"
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-0.5"
            >
              <span>All Subjects</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {QUICK_APPS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex flex-col items-center gap-1.5 p-2 rounded-2xl bg-white dark:bg-[#0b0b0b] border border-gray-200/80 dark:border-neutral-800/90 shadow-2xs active:scale-95 transition-transform"
                >
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center ${item.bg}`}
                  >
                    <Icon className={`w-4.5 h-4.5 ${item.color}`} />
                  </div>
                  <span className="text-[10px] font-bold text-gray-800 dark:text-gray-200 text-center leading-tight truncate w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 4. 3-STEP EXAM ROADMAP FULL-WIDTH SLIDE CARDS */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              <span>3-Step Exam Strategy</span>
            </h2>
            <span className="text-[10px] font-bold text-gray-400 font-mono">
              {activeStepSlide + 1} / 3
            </span>
          </div>

          <div
            ref={stepsRef}
            onScroll={() => handleTrackScroll(stepsRef, 3, setActiveStepSlide)}
            className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-3"
          >
            {/* Step 1 Slide */}
            <div className="w-full shrink-0 snap-start px-3">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b0b0b] border border-gray-200 dark:border-neutral-800 shadow-xs flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                      Step 1 • What to Study
                    </span>
                    <TrendingUp className="w-4 h-4 text-indigo-500" />
                  </div>
                  <h3 className="text-sm font-extrabold text-gray-950 dark:text-white pt-0.5">
                    5-Year Recurring Topics
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    High-probability questions repeated over 5 papers.
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-neutral-800">
                  <Link
                    to="/predictions"
                    className="flex-1 py-2 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-[11px] font-bold text-center"
                  >
                    5-Yr Paper
                  </Link>
                  <Link
                    to="/topics"
                    className="py-2 px-3 rounded-xl bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-gray-300 text-[11px] font-bold"
                  >
                    Topics
                  </Link>
                </div>
              </div>
            </div>

            {/* Step 2 Slide */}
            <div className="w-full shrink-0 snap-start px-3">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b0b0b] border border-gray-200 dark:border-neutral-800 shadow-xs flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                      Step 2 • How to Write
                    </span>
                    <FileText className="w-4 h-4 text-emerald-500" />
                  </div>
                  <h3 className="text-sm font-extrabold text-gray-950 dark:text-white pt-0.5">
                    2–15M Model Answers
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    Exam-format headings, tables &amp; 1-page cheatsheets.
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-neutral-800">
                  <Link
                    to="/mentor"
                    className="flex-1 py-2 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-[11px] font-bold text-center"
                  >
                    Ask Mentor
                  </Link>
                  <Link
                    to="/revision"
                    className="py-2 px-3 rounded-xl bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-gray-300 text-[11px] font-bold"
                  >
                    Revision
                  </Link>
                </div>
              </div>
            </div>

            {/* Step 3 Slide */}
            <div className="w-full shrink-0 snap-start px-3">
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b0b0b] border border-gray-200 dark:border-neutral-800 shadow-xs flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-purple-50 dark:bg-purple-950/70 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                      Step 3 • Test Readiness
                    </span>
                    <Mic className="w-4 h-4 text-purple-500" />
                  </div>
                  <h3 className="text-sm font-extrabold text-gray-950 dark:text-white pt-0.5">
                    Oral Viva &amp; Timed Mocks
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 truncate">
                    Practice real cross-questions &amp; timed mock exams.
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-neutral-800">
                  <Link
                    to="/viva"
                    className="flex-1 py-2 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-[11px] font-bold text-center"
                  >
                    Start Viva
                  </Link>
                  <Link
                    to="/tests"
                    className="py-2 px-3 rounded-xl bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-gray-300 text-[11px] font-bold"
                  >
                    Mock Test
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Step Pagination Dots */}
          <div className="flex items-center justify-center gap-1.5">
            {[0, 1, 2].map((idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollTrackTo(stepsRef, idx, setActiveStepSlide)}
                aria-label={`Step ${idx + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeStepSlide === idx
                    ? 'w-5 bg-black dark:bg-white'
                    : 'w-1.5 bg-gray-300 dark:bg-neutral-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 5. FULL-WIDTH SWIPEABLE SUBJECT SLIDE CARDS */}
        {stats?.courses_breakdown && stats.courses_breakdown.length > 0 && currentCourseData && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-2">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Subjects &amp; Papers</span>
                </h2>
                {currentCourseData.subjects?.length > 0 && (
                  <span className="text-[10px] font-bold text-gray-400 font-mono">
                    {activeSubjectSlide + 1}/{currentCourseData.subjects.length}
                  </span>
                )}
              </div>

              {/* Course Pill Switcher */}
              {stats.courses_breakdown.length > 1 && (
                <div className="flex items-center gap-1 p-0.5 rounded-xl bg-gray-200/80 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800">
                  {stats.courses_breakdown.map((cb) => {
                    const isActive = activeCourseTab.toUpperCase() === cb.course_code.toUpperCase();
                    return (
                      <button
                        key={cb.course_code}
                        type="button"
                        onClick={() => setActiveCourseTab(cb.course_code)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-black text-white dark:bg-white dark:text-black shadow-2xs'
                            : 'text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        {cb.course_code}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Full-Width Swipeable Subject Cards */}
            <div
              ref={subjectsCarouselRef}
              onScroll={() =>
                handleTrackScroll(
                  subjectsCarouselRef,
                  currentCourseData.subjects?.length || 1,
                  setActiveSubjectSlide
                )
              }
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-3"
            >
              {currentCourseData.subjects?.map((sub) => {
                const hasPapers = sub.papers_count > 0;
                const isSelected = selectedSubject?._id === sub._id || selectedSubject?.code === sub.code;
                return (
                  <div key={sub._id || sub.code} className="w-full shrink-0 snap-start px-3">
                    <div
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                        isSelected
                          ? 'bg-indigo-50/60 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-700 shadow-sm'
                          : 'bg-white dark:bg-[#0b0b0b] border-gray-200 dark:border-neutral-800 shadow-2xs'
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-gray-100 dark:bg-neutral-800 text-gray-800 dark:text-gray-200">
                            {sub.code}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                              hasPapers
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400'
                                : 'bg-gray-100 dark:bg-neutral-800 text-gray-400'
                            }`}
                          >
                            {sub.papers_count} {sub.papers_count === 1 ? 'Paper' : 'Papers'}
                          </span>
                        </div>
                        <h4 className="text-sm font-extrabold text-gray-950 dark:text-white truncate">
                          {sub.name}
                        </h4>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-neutral-800/80 text-[11px] font-bold">
                        <Link
                          to={`/mentor?subjectId=${sub._id}`}
                          onClick={() => selectFullSubject(sub)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black"
                        >
                          <Bot className="w-3.5 h-3.5" />
                          <span>Mentor</span>
                        </Link>
                        <Link
                          to="/viva"
                          onClick={() => selectFullSubject(sub)}
                          className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 border border-emerald-200/70 dark:border-emerald-800/60"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>Viva</span>
                        </Link>
                        <Link
                          to={`/library?subject=${sub._id}`}
                          className="inline-flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-gray-300"
                          title="Open Papers"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Papers</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Subject Pagination Dots */}
            {currentCourseData.subjects?.length > 1 && (
              <div className="flex items-center justify-center gap-1.5">
                {currentCourseData.subjects.map((sub, idx) => (
                  <button
                    key={sub._id || sub.code}
                    type="button"
                    onClick={() => scrollTrackTo(subjectsCarouselRef, idx, setActiveSubjectSlide)}
                    aria-label={sub.name}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      activeSubjectSlide === idx
                        ? 'w-5 bg-indigo-600 dark:bg-indigo-400'
                        : 'w-1.5 bg-gray-300 dark:bg-neutral-700'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP EXAM DESK (hidden md:block — Original Layout Preserved 100%) */}
      {/* ===================================================================== */}
      <div className="hidden md:block space-y-6 md:space-y-8 pb-8">
        {/* 1. Calm Exam Desk Header Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gray-950 dark:bg-black text-white p-6 md:p-8 shadow-xl border border-gray-800 flex flex-row items-center justify-between gap-6">
          <div className="space-y-3 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-gray-200 text-xs font-semibold border border-white/15 backdrop-blur-xs">
              <GraduationCap className="w-3.5 h-3.5 text-white shrink-0" />
              <span>
                {selectedCourse ? `${selectedCourse.code} • ${selectedSemester?.name || 'Semester'}` : 'Exam Desk'}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              <span className="text-[10px] text-gray-300 font-bold">Active Scope</span>
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-white leading-tight">
              Prepare for Your University Examinations.
            </h1>

            <p className="text-gray-300 text-xs md:text-sm leading-relaxed max-w-lg">
              Syllabus-grounded question papers, 15-mark model answers, and interactive oral viva voce — all in one centralized preparation desk.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/viva"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-neutral-100 text-black font-extrabold text-xs shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <Mic className="w-4 h-4 text-black" />
                <span>AI Viva Room</span>
                <span className="px-1 py-0.2 rounded text-[8px] font-black bg-black text-white">LIVE</span>
              </Link>

              <Link
                to="/mentor"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs border border-neutral-700 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Bot className="w-4 h-4 text-neutral-300" />
                <span>Ask AI Mentor</span>
              </Link>

              <Link
                to="/coding-lab"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 font-bold text-xs border border-emerald-500/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-emerald-400" />
                <span>Coding Lab</span>
                <span className="px-1 py-0.2 rounded text-[8px] font-mono font-bold bg-emerald-500/20 text-emerald-300">IDE</span>
              </Link>

              <Link
                to="/business-lab"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-300 font-bold text-xs border border-amber-500/40 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <Briefcase className="w-4 h-4 text-amber-400" />
                <span>Business War Room</span>
                <span className="px-1 py-0.2 rounded text-[8px] font-mono font-bold bg-amber-500/20 text-amber-300">MBA</span>
              </Link>

              <Link
                to="/predictions"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-semibold text-xs border border-neutral-700 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
              >
                <FileCheck2 className="w-4 h-4 text-neutral-300" />
                <span>5-Year Final Paper</span>
              </Link>
            </div>
          </div>

          {/* Quick Statistics Ribbon in Header */}
          <div className="grid grid-cols-1 gap-2.5 w-44 shrink-0 border-l border-white/10 pl-6 text-left">
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Subjects</p>
              <p className="text-lg md:text-xl font-extrabold text-white">{stats?.total_subjects || 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">PYQ Papers</p>
              <p className="text-lg md:text-xl font-extrabold text-white">{stats?.total_papers || 0}</p>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Top Topics</p>
              <p className="text-lg md:text-xl font-extrabold text-white">{stats?.total_topics || 0}</p>
            </div>
          </div>
        </div>

        {/* 2. THE 3-STEP EXAM PREPARATION WORKFLOW */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base md:text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>3-Step Examination Preparation Workflow</span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Structured preparation methodology: analyze recurring trends, learn model answers, and verify retention.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {/* STEP 1: What to Study */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-900">
                    Step 1 • High-Yield Questions
                  </span>
                  <span className="text-[11px] font-bold text-gray-400">Past 5 Years</span>
                </div>
                <h3 className="font-bold text-sm md:text-base text-gray-950 dark:text-white mb-1.5 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <span>5-Year Final Exam Paper &amp; Topics</span>
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                  Curated high-probability questions and syllabus topics recurring consistently across 5-year university archives.
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-neutral-800">
                <Link
                  to="/predictions"
                  className="w-full inline-flex items-center justify-between py-2 px-3 rounded-xl text-xs font-bold bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black transition-all cursor-pointer shadow-xs"
                >
                  <span>Open 5-Year Final Paper</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/topics"
                  className="w-full inline-flex items-center justify-center py-1.5 px-3 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-900 transition-colors"
                >
                  Important Topics List →
                </Link>
              </div>
            </div>

            {/* STEP 2: How to Write */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                    Step 2 • Model Answers
                  </span>
                  <span className="text-[11px] font-bold text-gray-400">Scoring Format</span>
                </div>
                <h3 className="font-bold text-sm md:text-base text-gray-950 dark:text-white mb-1.5 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  <span>Model Answers &amp; 1-Page Revision</span>
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                  Master 2, 5, 10, and 15-mark answers structured with technical headings, architectural diagrams, and mark distribution.
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-neutral-800">
                <Link
                  to="/mentor"
                  className="w-full inline-flex items-center justify-between py-2 px-3 rounded-xl text-xs font-bold bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black transition-all cursor-pointer shadow-xs"
                >
                  <span>Ask AI Mentor a Question</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/revision"
                  className="w-full inline-flex items-center justify-center py-1.5 px-3 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-900 transition-colors"
                >
                  1-Page Quick Cheatsheet →
                </Link>
              </div>
            </div>

            {/* STEP 3: Test Readiness */}
            <div className="p-5 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between group">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-900">
                    Step 3 • Test Readiness
                  </span>
                  <span className="text-[11px] font-bold text-gray-400">Zero Typing</span>
                </div>
                <h3 className="font-bold text-sm md:text-base text-gray-950 dark:text-white mb-1.5 flex items-center gap-2">
                  <Mic className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                  <span>Oral Viva Voce &amp; Timed Mock Exam</span>
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mb-4">
                  Simulate authentic oral examinations with the AI External Examiner and receive an immediate conceptual report card.
                </p>
              </div>

              <div className="space-y-2 pt-3 border-t border-gray-100 dark:border-neutral-800">
                <Link
                  to="/viva"
                  className="w-full inline-flex items-center justify-between py-2 px-3 rounded-xl text-xs font-bold bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black transition-all cursor-pointer shadow-xs"
                >
                  <div className="flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5" />
                    <span>Start Oral Viva Room</span>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to="/tests"
                  className="w-full inline-flex items-center justify-center py-1.5 px-3 rounded-lg text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-900 transition-colors"
                >
                  Take Timed Mock Test →
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Curriculum Subjects & Papers */}
        {stats?.courses_breakdown && stats.courses_breakdown.length > 0 && currentCourseData && (
          <div className="p-6 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <h2 className="text-base font-bold text-gray-950 dark:text-white">
                    Curriculum Subjects &amp; Papers
                  </h2>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Select a subject to access previous year papers, unit syllabus, or oral viva simulation.
                </p>
              </div>

              {stats.courses_breakdown.length > 1 && (
                <div className="flex items-center gap-1 p-1 rounded-xl bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800">
                  {stats.courses_breakdown.map((cb) => {
                    const isActive = activeCourseTab.toUpperCase() === cb.course_code.toUpperCase();
                    return (
                      <button
                        key={cb.course_code}
                        onClick={() => setActiveCourseTab(cb.course_code)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                            : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                        }`}
                      >
                        {cb.course_code}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {currentCourseData.subjects?.map((sub) => {
                const hasPapers = sub.papers_count > 0;
                return (
                  <div
                    key={sub._id || sub.code}
                    className="p-4 rounded-2xl bg-gray-50 dark:bg-neutral-900/60 border border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 transition-all flex flex-col justify-between group"
                  >
                    <div className="space-y-1 mb-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-md bg-gray-200/70 dark:bg-neutral-800 text-gray-800 dark:text-gray-200">
                          {sub.code}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                            hasPapers
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-bold'
                              : 'bg-gray-100 dark:bg-neutral-800 text-gray-500'
                          }`}
                        >
                          {sub.papers_count} {sub.papers_count === 1 ? 'Paper' : 'Papers'}
                        </span>
                      </div>
                      <h4 className="text-xs md:text-sm font-bold text-gray-950 dark:text-white line-clamp-2 leading-snug pt-0.5">
                        {sub.name}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-gray-200/60 dark:border-neutral-800 flex items-center justify-between text-xs font-bold">
                      <Link
                        to={`/library?subject=${sub._id}`}
                        className="inline-flex items-center gap-1.5 text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        <span>Papers</span>
                      </Link>
                      <div className="flex items-center gap-3">
                        <Link
                          to="/viva"
                          className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          <Mic className="w-3.5 h-3.5" />
                          <span>Viva</span>
                        </Link>
                        <Link
                          to={`/mentor?subjectId=${sub._id}`}
                          className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline"
                        >
                          <Bot className="w-3.5 h-3.5" />
                          <span>Mentor</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
