import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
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
  { label: 'Topics', to: '/topics', icon: Star, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/60 border-amber-200/70 dark:border-amber-900/60' },
  { label: 'Mock Test', to: '/tests', icon: ClipboardCheck, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/70 dark:border-emerald-900/60' },
  { label: 'Revision', to: '/revision', icon: RotateCcw, color: 'text-purple-600 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950/60 border-purple-200/70 dark:border-purple-900/60' },
  { label: 'Practice', to: '/practice', icon: PenTool, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950/60 border-blue-200/70 dark:border-blue-900/60' },
  { label: 'Planner', to: '/planner', icon: Calendar, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950/60 border-rose-200/70 dark:border-rose-900/60' },
  { label: 'Saved', to: '/bookmarks', icon: Bookmark, color: 'text-gray-700 dark:text-gray-300', bg: 'bg-gray-100 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800' },
  { label: 'Guide', to: '/guide', icon: BookOpen, color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-950/60 border-cyan-200/70 dark:border-cyan-900/60' },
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
  const [isExamBannerHovered, setIsExamBannerHovered] = useState(false);
  const [activeCourseTab, setActiveCourseTab] = useState(selectedCourse?.code || 'BMC');
  const [activeSlide, setActiveSlide] = useState(0);
  const [activeSubjectSlide, setActiveSubjectSlide] = useState(0);
  const slidesRef = useRef(null);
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
      {/* MOBILE APP HOME EXPERIENCE (md:hidden  Swipeable Slide Cards & Bento) */}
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
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[10px] font-bold border shrink-0 ${isAiConnected
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/70'
                  : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/70'
                }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isAiConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <span>{isAiConnected ? 'AI Ready' : 'Connect AI'}</span>
            </Link>
          </div>

          {/* Desktop-Matched Interactive Mobile Exam Desk Banner (Tap for Idea Reaction) */}
          <div
            onClick={() => setIsExamBannerHovered((v) => !v)}
            className="relative overflow-hidden rounded-3xl bg-gray-950 dark:bg-black text-white p-4.5 border border-gray-800 dark:border-neutral-800 shadow-lg cursor-pointer active:scale-[0.99] transition-transform"
          >
            {/* Subtle Dot Texture */}
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(255, 255, 255, 0.65) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            />

            {/* Bottom-Right Anchored Face-to-Chest Portrait + Tap Idea Reaction */}
            <div className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0">
              <div
                className={`absolute -right-6 -bottom-4 w-44 h-44 rounded-full blur-2xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isExamBannerHovered ? 'opacity-80 scale-105' : 'opacity-40 scale-95'
                }`}
                style={{
                  background: isExamBannerHovered
                    ? 'radial-gradient(closest-side, rgba(16,185,129,0.34), rgba(99,102,241,0.18) 58%, transparent)'
                    : 'radial-gradient(closest-side, rgba(99,102,241,0.24), rgba(16,185,129,0.1) 58%, transparent)',
                }}
              />

              <div
                className={`absolute -right-3 -bottom-5 w-[170px] h-[170px] transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isExamBannerHovered ? 'opacity-85' : 'opacity-55'
                }`}
                style={{
                  maskImage:
                    'linear-gradient(to top, transparent 5%, rgba(0,0,0,0.75) 26%, black 55%)',
                  WebkitMaskImage:
                    'linear-gradient(to top, transparent 5%, rgba(0,0,0,0.75) 26%, black 55%)',
                }}
              >
                <img
                  src="/mascot/owl-portrait.png"
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-contain transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExamBannerHovered ? 'opacity-0 scale-[1.035]' : 'opacity-100 scale-100'
                  }`}
                />
                <img
                  src="/mascot/owl-idea-portrait.png"
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-contain transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExamBannerHovered ? 'opacity-100 scale-[1.035]' : 'opacity-0 scale-[0.985]'
                  }`}
                />
              </div>

              <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-950/35 to-transparent dark:from-black/95 dark:via-black/40" />
            </div>

            <div className="relative z-10 space-y-3">
              <div className="max-w-[70%] space-y-1.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAcademicSheetOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-[10px] font-semibold text-indigo-300 text-left truncate max-w-full"
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isExamBannerHovered ? 'bg-emerald-400 animate-ping' : 'bg-indigo-400'}`} />
                  <span className="truncate">
                    {selectedSubject ? `Focus: ${selectedSubject.code || selectedSubject.name}` : 'Tap to pick subject'}
                  </span>
                </button>

                <h1 className="font-display text-lg font-extrabold tracking-tight text-white leading-[1.15]">
                  Prepare for University Exams.
                </h1>

                <p className="text-[10.5px] font-mono text-gray-300/90">
                  {stats?.total_subjects || 0} Subjects • {stats?.total_papers || 0} Papers • {stats?.total_topics || 0} Topics
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-1" onClick={(e) => e.stopPropagation()}>
                <Link
                  to="/viva"
                  className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white text-black text-[11px] font-extrabold shadow-xs active:scale-95 transition-transform"
                >
                  <Mic className="w-3 h-3 shrink-0" />
                  <span>Viva</span>
                </Link>
                <Link
                  to="/mentor"
                  className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/[0.1] border border-white/[0.14] text-white text-[11px] font-bold active:scale-95 transition-transform"
                >
                  <Bot className="w-3 h-3 text-indigo-300 shrink-0" />
                  <span>SANKALP</span>
                </Link>
                <Link
                  to="/predictions"
                  className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/[0.06] border border-white/[0.1] text-gray-200 text-[11px] font-semibold active:scale-95 transition-transform"
                >
                  <FileCheck2 className="w-3 h-3 text-gray-300 shrink-0" />
                  <span>5-Yr</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 2. NATIVE QUICK STUDIO APPS (Coding Lab + Business Lab) */}
        <div className="grid grid-cols-2 gap-2.5">
          <Link
            to="/coding-lab"
            className="p-3.5 rounded-[22px] bg-gradient-to-br from-emerald-950/90 via-[#071f17] to-[#050b09] border border-emerald-500/30 text-white shadow-sm active:scale-[0.98] transition-transform flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                <Terminal className="w-4 h-4" />
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-300/80" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-white tracking-tight">Coding Lab</p>
              <p className="text-[10px] text-emerald-200/75 truncate">6 Languages IDE</p>
            </div>
          </Link>

          <Link
            to="/business-lab"
            className="p-3.5 rounded-[22px] bg-gradient-to-br from-amber-950/90 via-[#221205] to-[#0b0704] border border-amber-500/30 text-white shadow-sm active:scale-[0.98] transition-transform flex flex-col justify-between gap-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                <Briefcase className="w-4 h-4" />
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-amber-300/80" />
            </div>
            <div>
              <p className="text-xs font-extrabold text-white tracking-tight">Business Lab</p>
              <p className="text-[10px] text-amber-200/75 truncate">MBA Case Arena</p>
            </div>
          </Link>
        </div>

        {/* 3. FEATURED SWIPEABLE STUDIO HIGHLIGHTS */}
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
                    className={`relative w-full rounded-[26px] p-4 border shadow-md overflow-hidden flex flex-col justify-between min-h-[146px] ${slide.cardClass}`}
                  >
                    <div
                      className={`absolute -top-10 -right-10 w-32 h-32 rounded-full blur-2xl pointer-events-none ${slide.glowClass}`}
                    />

                    <div className="relative z-10 space-y-2">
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

                      <div>
                        <h2 className="text-base font-extrabold tracking-tight text-white leading-snug">
                          {slide.title}
                        </h2>
                        <p className="text-[11.5px] text-white/75 leading-snug mt-0.5 truncate">
                          {slide.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="relative z-10 pt-2.5">
                      <Link
                        to={slide.to}
                        className={`inline-flex items-center justify-between w-full px-4 py-2 rounded-2xl text-xs font-extrabold shadow-xs active:scale-[0.98] transition-transform ${slide.ctaClass}`}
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

          <div className="flex items-center justify-center gap-1.5">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => scrollTrackTo(slidesRef, idx, setActiveSlide)}
                aria-label={`Slide ${idx + 1}: ${s.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${activeSlide === idx
                    ? 'w-6 bg-indigo-600 dark:bg-indigo-400'
                    : 'w-1.5 bg-gray-300 dark:bg-neutral-700'
                  }`}
              />
            ))}
          </div>
        </div>

        {/* 4. GLOSSY 4x2 APP LAUNCHER GRID */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span>Study Tools</span>
            </h2>
            <Link
              to="/subjects"
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-0.5"
            >
              <span>All Subjects</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-3 rounded-[26px] bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 shadow-2xs grid grid-cols-4 gap-2.5">
            {QUICK_APPS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex flex-col items-center gap-1.5 py-1.5 rounded-2xl active:scale-90 transition-transform"
                >
                  <div
                    className={`w-11 h-11 rounded-[15px] border flex items-center justify-center shadow-2xs ${item.bg}`}
                  >
                    <Icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <span className="text-[10px] font-bold text-gray-800 dark:text-gray-200 text-center leading-tight truncate w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* 5. CONNECTED 3-STEP EXAM STRATEGY APP CARD */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-[11px] font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              <span>3-Step Exam Roadmap</span>
            </h2>
            <span className="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 font-bold">
              Step 1 → 3
            </span>
          </div>

          <div className="rounded-[26px] bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 shadow-2xs divide-y divide-gray-100 dark:divide-neutral-800/80 overflow-hidden">
            {/* Step 1 */}
            <Link
              to="/predictions"
              className="p-3.5 flex items-center justify-between gap-3 active:bg-gray-50 dark:active:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200/80 dark:border-indigo-800/60 flex items-center justify-center text-xs font-black text-indigo-600 dark:text-indigo-300 shrink-0">
                  01
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-gray-950 dark:text-white truncate">
                    5-Year Recurring Papers
                  </p>
                  <p className="text-[10.5px] text-gray-500 dark:text-neutral-400 truncate">
                    Spot high-probability questions &amp; topics
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-gray-200 text-[10px] font-bold shrink-0">
                Open →
              </span>
            </Link>

            {/* Step 2 */}
            <Link
              to="/mentor"
              className="p-3.5 flex items-center justify-between gap-3 active:bg-gray-50 dark:active:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-center text-xs font-black text-emerald-600 dark:text-emerald-300 shrink-0">
                  02
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-gray-950 dark:text-white truncate">
                    2–15M AI Model Answers
                  </p>
                  <p className="text-[10.5px] text-gray-500 dark:text-neutral-400 truncate">
                    Exam-format headings &amp; 1-page sheets
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200/70 dark:border-emerald-800/60 text-[10px] font-bold shrink-0">
                Ask AI →
              </span>
            </Link>

            {/* Step 3 */}
            <Link
              to="/viva"
              className="p-3.5 flex items-center justify-between gap-3 active:bg-gray-50 dark:active:bg-white/[0.03] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 border border-purple-200/80 dark:border-purple-800/60 flex items-center justify-center text-xs font-black text-purple-600 dark:text-purple-300 shrink-0">
                  03
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-gray-950 dark:text-white truncate">
                    Oral Viva &amp; Timed Mocks
                  </p>
                  <p className="text-[10.5px] text-gray-500 dark:text-neutral-400 truncate">
                    Live spoken viva checks &amp; mock scoring
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border border-purple-200/70 dark:border-purple-800/60 text-[10px] font-bold shrink-0">
                Start →
              </span>
            </Link>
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
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer ${isActive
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
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${isSelected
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
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${hasPapers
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
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${activeSubjectSlide === idx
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
      {/* DESKTOP EXAM DESK (hidden md:block — Refined Desktop Experience Only) */}
      {/* ===================================================================== */}
      <div className="hidden md:block space-y-6 md:space-y-8 pb-8">
        {/* 1. Clean Minimal Exam Desk Banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onMouseEnter={() => setIsExamBannerHovered(true)}
          onMouseLeave={() => setIsExamBannerHovered(false)}
          className="relative overflow-hidden rounded-3xl bg-gray-950 dark:bg-black text-white px-7 py-7 lg:px-9 lg:py-8 shadow-xl border border-gray-800 dark:border-neutral-800 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col lg:flex-row lg:items-center justify-between gap-8"
        >
          {/* Subtle Architectural Micro-Dot Texture & Soft Glow */}
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.06]"
            style={{
              backgroundImage:
                'radial-gradient(rgba(255, 255, 255, 0.65) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
          <div
            className="pointer-events-none absolute -top-24 right-8 w-80 h-60 rounded-full"
            style={{
              background:
                'radial-gradient(closest-side, rgba(255, 255, 255, 0.07), transparent)',
            }}
          />

          {/* Steady Face-to-Chest Owl Backdrop + Smooth Idea Reaction on Hover */}
          <div className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0 hidden md:block">
            <div
              className={`absolute right-10 lg:right-auto lg:left-[56%] lg:-translate-x-1/2 top-1/2 -translate-y-1/2 w-96 h-80 rounded-full blur-3xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isExamBannerHovered
                  ? 'opacity-80 scale-105'
                  : 'opacity-35 scale-95'
              }`}
              style={{
                background: isExamBannerHovered
                  ? 'radial-gradient(closest-side, rgba(16, 185, 129, 0.32), rgba(99, 102, 241, 0.18) 58%, transparent)'
                  : 'radial-gradient(closest-side, rgba(99, 102, 241, 0.24), rgba(16, 185, 129, 0.1) 58%, transparent)',
              }}
            />

            <div
              className={`absolute right-4 lg:right-auto lg:left-[56%] lg:-translate-x-1/2 -top-7 lg:-top-9 xl:-top-10 w-[300px] lg:w-[350px] xl:w-[375px] aspect-square transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                isExamBannerHovered ? 'opacity-[0.74]' : 'opacity-[0.46] lg:opacity-[0.52]'
              }`}
              style={{
                maskImage:
                  'linear-gradient(to top, transparent 6%, rgba(0,0,0,0.7) 24%, black 52%)',
                WebkitMaskImage:
                  'linear-gradient(to top, transparent 6%, rgba(0,0,0,0.7) 24%, black 52%)',
              }}
            >
              <div className="relative w-full h-full">
                <img
                  src="/mascot/owl-portrait.png"
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-contain drop-shadow-[0_0_24px_rgba(99,102,241,0.2)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExamBannerHovered
                      ? 'opacity-0 scale-[1.035]'
                      : 'opacity-100 scale-100'
                  }`}
                />
                <img
                  src="/mascot/owl-idea-portrait.png"
                  alt=""
                  aria-hidden="true"
                  className={`absolute inset-0 w-full h-full object-contain drop-shadow-[0_0_28px_rgba(16,185,129,0.28)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isExamBannerHovered
                      ? 'opacity-100 scale-[1.035]'
                      : 'opacity-0 scale-[0.985]'
                  }`}
                />
              </div>
            </div>

            {/* Protective Edge Scrim for Maximum Text & Stats Contrast */}
            <div className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-transparent to-gray-950/75 dark:from-black/95 dark:via-transparent dark:to-black/80" />
          </div>

          <div className="relative z-10 space-y-4 max-w-xl">
            <div className="flex items-center gap-2.5 flex-wrap">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/[0.06] text-gray-200 text-[11px] font-semibold border border-white/[0.12]">
                <GraduationCap className="w-3.5 h-3.5 text-white shrink-0" />
                <span>
                  {selectedCourse ? `${selectedCourse.code} • ${selectedSemester?.name || 'Semester'}` : 'Exam Desk'}
                </span>
                {selectedSubject && (
                  <>
                    <span className="text-gray-500">•</span>
                    <span className="text-gray-300 truncate max-w-[180px]">
                      {selectedSubject.code || selectedSubject.name}
                    </span>
                  </>
                )}
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              </div>
              <Link
                to="/mentor"
                className="inline-flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full bg-[#0b0d12]/90 hover:bg-[#131722] border border-indigo-500/30 hover:border-indigo-400/50 text-[11px] font-medium text-indigo-200 transition-colors"
              >
                <img src="/mascot/owl-avatar.jpg" alt="SANKALP AI" className="w-5 h-5 rounded-full object-cover" />
                <span>Ask SANKALP</span>
                <ArrowRight className="w-3 h-3 text-indigo-300" />
              </Link>
            </div>

            <h1 className="font-display text-2xl lg:text-[32px] font-extrabold tracking-[-0.03em] text-white leading-[1.14]">
              Prepare for University Exams.
            </h1>

            <p className="text-gray-400 text-xs md:text-sm leading-relaxed max-w-md">
              Past papers, structured model answers, and practice labs organized cleanly for your active semester.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                to="/viva"
                className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-full bg-white hover:bg-neutral-100 text-black font-extrabold text-xs shadow-sm transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <Mic className="w-3.5 h-3.5 text-black" />
                <span>Oral Viva Room</span>
              </Link>

              <Link
                to="/mentor"
                className="inline-flex items-center gap-2 px-4.5 py-2.5 rounded-full bg-white/[0.07] hover:bg-white/[0.12] text-white font-bold text-xs border border-white/[0.12] transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5 text-gray-300" />
                <span>Ask AI Mentor</span>
              </Link>

              <Link
                to="/predictions"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/[0.03] hover:bg-white/[0.08] text-gray-200 font-semibold text-xs border border-white/[0.09] transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <FileCheck2 className="w-3.5 h-3.5 text-gray-400" />
                <span>5-Year Final Paper</span>
              </Link>
            </div>
          </div>

          {/* Balanced Minimal Stats & Quick Labs Dock */}
          <div className="relative z-10 w-full lg:w-[320px] shrink-0 space-y-2.5">
            <div className="grid grid-cols-3 divide-x divide-white/[0.08] rounded-2xl bg-white/[0.035] border border-white/[0.09] py-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
              <div className="px-3 text-center">
                <span className="block font-display text-xl font-extrabold text-white leading-tight">
                  {stats?.total_subjects || 0}
                </span>
                <span className="block text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                  Subjects
                </span>
              </div>
              <div className="px-3 text-center">
                <span className="block font-display text-xl font-extrabold text-white leading-tight">
                  {stats?.total_papers || 0}
                </span>
                <span className="block text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                  Papers
                </span>
              </div>
              <div className="px-3 text-center">
                <span className="block font-display text-xl font-extrabold text-white leading-tight">
                  {stats?.total_topics > 0 ? stats.total_topics : stats?.courses_breakdown?.length || 2}
                </span>
                <span className="block text-[10px] text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                  {stats?.total_topics > 0 ? 'Topics' : 'Courses'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/coding-lab"
                className="group/lab px-3.5 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-emerald-950/60 border border-white/[0.08] hover:border-emerald-500/35 flex items-center justify-between text-xs font-semibold text-gray-200 hover:text-emerald-200 transition-all"
              >
                <span className="flex items-center gap-2 truncate">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">Coding Lab</span>
                </span>
                <ArrowRight className="w-3 h-3 text-gray-500 group-hover/lab:text-emerald-400 group-hover/lab:translate-x-0.5 transition-all shrink-0" />
              </Link>

              <Link
                to="/business-lab"
                className="group/lab px-3.5 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-amber-950/60 border border-white/[0.08] hover:border-amber-500/35 flex items-center justify-between text-xs font-semibold text-gray-200 hover:text-amber-200 transition-all"
              >
                <span className="flex items-center gap-2 truncate">
                  <Briefcase className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="truncate">Business Lab</span>
                </span>
                <ArrowRight className="w-3 h-3 text-gray-500 group-hover/lab:text-amber-400 group-hover/lab:translate-x-0.5 transition-all shrink-0" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* 2. THE 3-STEP EXAM PREPARATION WORKFLOW (Unified Connected Studio Rail) */}
        <div className="space-y-3">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-base md:text-lg font-bold text-gray-950 dark:text-white flex items-center gap-2 tracking-tight">
                <Zap className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>3-Step Preparation Workflow</span>
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Analyze recurring trends, master structured answers, and test recall.
              </p>
            </div>

            <div className="hidden lg:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gray-100 dark:bg-[#0f1117] border border-gray-200/80 dark:border-neutral-800 text-[11px] font-mono text-gray-500 dark:text-neutral-400 shrink-0">
              <span className="text-indigo-600 dark:text-indigo-400 font-semibold">01 Analyze</span>
              <span>→</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold">02 Master</span>
              <span>→</span>
              <span className="text-purple-600 dark:text-purple-400 font-semibold">03 Verify</span>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="rounded-3xl bg-white dark:bg-[#0a0a0c] border border-gray-200 dark:border-neutral-800/90 shadow-2xs dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] grid grid-cols-3 divide-x divide-gray-200/80 dark:divide-neutral-800/80 overflow-hidden"
          >
            {[
              {
                num: '01',
                tag: 'High-Yield',
                title: '5-Year Paper & Topics',
                desc: 'Pinpoint recurring university questions and syllabus hot-spots from the past 5-year archives.',
                icon: TrendingUp,
                iconWrap:
                  'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200/80 dark:border-indigo-800/50 text-indigo-600 dark:text-indigo-400',
                tagColor: 'text-indigo-600 dark:text-indigo-400',
                hoverNum: 'group-hover:text-indigo-500/70',
                primaryLabel: '5-Year Paper',
                primaryTo: '/predictions',
                secondaryLabel: 'Topics',
                secondaryTo: '/topics',
                hasNextConnector: true,
              },
              {
                num: '02',
                tag: 'Model Answers',
                title: 'Mentor & Structured Notes',
                desc: 'Master 2, 5, 10, and 15-mark university answers with headings, diagrams, and quick notes.',
                icon: FileText,
                iconWrap:
                  'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200/80 dark:border-emerald-800/50 text-emerald-600 dark:text-emerald-400',
                tagColor: 'text-emerald-600 dark:text-emerald-400',
                hoverNum: 'group-hover:text-emerald-500/70',
                primaryLabel: 'Ask AI Mentor',
                primaryTo: '/mentor',
                secondaryLabel: 'Revision',
                secondaryTo: '/revision',
                hasNextConnector: true,
              },
              {
                num: '03',
                tag: 'Test Readiness',
                title: 'Oral Viva & Mock Exam',
                desc: 'Practice voice oral viva with an external examiner persona or take a timed exam mock.',
                icon: Mic,
                iconWrap:
                  'bg-purple-50 dark:bg-purple-950/60 border-purple-200/80 dark:border-purple-800/50 text-purple-600 dark:text-purple-400',
                tagColor: 'text-purple-600 dark:text-purple-400',
                hoverNum: 'group-hover:text-purple-500/70',
                primaryLabel: 'Oral Viva',
                primaryTo: '/viva',
                primaryIcon: Mic,
                secondaryLabel: 'Mock Test',
                secondaryTo: '/tests',
                hasNextConnector: false,
              },
            ].map((step) => {
              const Icon = step.icon;
              const PrimaryIcon = step.primaryIcon;
              return (
                <div
                  key={step.num}
                  className="relative p-5 lg:p-6 flex flex-col justify-between gap-5 group hover:bg-gray-50/70 dark:hover:bg-white/[0.02] transition-colors"
                >
                  {step.hasNextConnector && (
                    <span
                      aria-hidden="true"
                      className="hidden lg:flex absolute -right-3 top-6 z-10 w-6 h-6 rounded-full bg-white dark:bg-[#11131a] border border-gray-200 dark:border-neutral-800 items-center justify-center text-gray-400 dark:text-neutral-500 shadow-2xs"
                    >
                      <ArrowRight className="w-3 h-3" />
                    </span>
                  )}

                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${step.iconWrap}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${step.tagColor}`}>
                          {step.tag}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-xs font-bold text-gray-300 dark:text-neutral-700 transition-colors ${step.hoverNum}`}
                      >
                        {step.num}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display font-bold text-sm lg:text-[15px] text-gray-950 dark:text-white tracking-tight">
                        {step.title}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed mt-1">
                        {step.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-white/[0.06]">
                    <Link
                      to={step.primaryTo}
                      className="flex-1 inline-flex items-center justify-between gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-gray-950 hover:bg-neutral-800 text-white dark:bg-white/95 dark:hover:bg-white dark:text-gray-950 transition-colors shadow-2xs cursor-pointer"
                    >
                      <span className="inline-flex items-center gap-1.5 truncate">
                        {PrimaryIcon && <PrimaryIcon className="w-3.5 h-3.5 shrink-0" />}
                        <span className="truncate">{step.primaryLabel}</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform shrink-0" />
                    </Link>

                    <Link
                      to={step.secondaryTo}
                      className="px-3 py-2 rounded-xl text-xs font-medium bg-gray-100 hover:bg-gray-200/80 dark:bg-white/[0.04] dark:hover:bg-white/[0.09] border border-gray-200/70 dark:border-white/[0.08] text-gray-700 dark:text-gray-300 transition-colors shrink-0 cursor-pointer"
                    >
                      {step.secondaryLabel}
                    </Link>
                  </div>
                </div>
              );
            })}
          </motion.div>
        </div>

        {/* 3. Curriculum Subjects & Papers */}
        {stats?.courses_breakdown && stats.courses_breakdown.length > 0 && currentCourseData && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="p-6 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 shadow-2xs dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  <h2 className="font-display text-base font-bold text-gray-950 dark:text-white tracking-tight">
                    Curriculum Subjects &amp; Papers
                  </h2>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Select a subject to access previous year papers, unit syllabus, or oral viva simulation.
                </p>
              </div>

              {stats.courses_breakdown.length > 1 && (
                <div className="flex items-center gap-1 p-1 rounded-full bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800">
                  {stats.courses_breakdown.map((cb) => {
                    const isActive = activeCourseTab.toUpperCase() === cb.course_code.toUpperCase();
                    return (
                      <button
                        key={cb.course_code}
                        onClick={() => setActiveCourseTab(cb.course_code)}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${isActive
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
                    className="p-4 rounded-2xl bg-gray-50 dark:bg-neutral-900/60 border border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 hover:-translate-y-0.5 hover:shadow-sm transition-all duration-200 flex flex-col justify-between group"
                  >
                    <div className="space-y-1 mb-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-gray-200/70 dark:bg-neutral-800 text-gray-800 dark:text-gray-200">
                          {sub.code}
                        </span>
                        <span
                          className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${hasPapers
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
          </motion.div>
        )}
      </div>
    </div>
  );
}
