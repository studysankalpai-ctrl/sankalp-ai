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
  Layers,
  Award,
  ShieldCheck,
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
      'bg-gradient-to-br from-[#0B1220] via-[#10192B] to-[#080C15] border-slate-800/90 dark:border-white/[0.1] text-white shadow-[0_14px_30px_-14px_rgba(15,23,42,0.55)]',
    glowClass: 'bg-white/[0.07]',
    badgeClass: 'bg-white/[0.08] text-slate-100 border-white/[0.14]',
    ctaClass: 'bg-white text-slate-950 hover:bg-slate-100',
  },
  {
    id: 'resume',
    badge: 'ATS TRACKER • PDF',
    isLive: true,
    title: 'AI Resume Studio',
    subtitle: 'Role-ready templates, AI coaching & live ATS scoring.',
    cta: 'Build My Resume',
    to: '/resume',
    icon: Award,
    cardClass:
      'bg-gradient-to-br from-[#0A1514] via-[#0F1E1C] to-[#080D0D] border-emerald-950/80 dark:border-white/[0.1] text-white shadow-[0_14px_30px_-14px_rgba(15,23,42,0.55)]',
    glowClass: 'bg-emerald-400/[0.08]',
    badgeClass: 'bg-white/[0.08] text-emerald-200 border-white/[0.14]',
    ctaClass: 'bg-white text-slate-950 hover:bg-slate-100',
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
      'bg-gradient-to-br from-[#111319] via-[#171B24] to-[#0A0C10] border-slate-800/90 dark:border-white/[0.1] text-white shadow-[0_14px_30px_-14px_rgba(15,23,42,0.55)]',
    glowClass: 'bg-white/[0.07]',
    badgeClass: 'bg-white/[0.08] text-slate-200 border-white/[0.14]',
    ctaClass: 'bg-white text-slate-950 hover:bg-slate-100',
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
      'bg-gradient-to-br from-[#0D1117] via-[#141B26] to-[#090C11] border-slate-800/90 dark:border-white/[0.1] text-white shadow-[0_14px_30px_-14px_rgba(15,23,42,0.55)]',
    glowClass: 'bg-emerald-400/[0.06]',
    badgeClass: 'bg-white/[0.08] text-slate-200 border-white/[0.14]',
    ctaClass: 'bg-white text-slate-950 hover:bg-slate-100',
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
      'bg-gradient-to-br from-[#16120E] via-[#1E1812] to-[#0D0A08] border-stone-800/90 dark:border-white/[0.1] text-white shadow-[0_14px_30px_-14px_rgba(15,23,42,0.55)]',
    glowClass: 'bg-amber-400/[0.07]',
    badgeClass: 'bg-white/[0.08] text-amber-200/95 border-white/[0.14]',
    ctaClass: 'bg-white text-slate-950 hover:bg-slate-100',
  },
];

const QUICK_APPS = [
  {
    label: '5-Yr Paper',
    to: '/predictions',
    icon: TrendingUp,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
  {
    label: 'Topics',
    to: '/topics',
    icon: Star,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
  {
    label: 'Mock Test',
    to: '/tests',
    icon: ClipboardCheck,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
  {
    label: 'Revision',
    to: '/revision',
    icon: RotateCcw,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
  {
    label: 'Practice',
    to: '/practice',
    icon: PenTool,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
  {
    label: 'Planner',
    to: '/planner',
    icon: Calendar,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
  {
    label: 'Saved',
    to: '/bookmarks',
    icon: Bookmark,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
  {
    label: 'Guide',
    to: '/guide',
    icon: BookOpen,
    color: 'text-slate-800 dark:text-slate-100',
    bg: 'bg-slate-100/90 dark:bg-white/[0.05] border-slate-200/90 dark:border-white/[0.09]',
  },
];

const STUDIO_LABS = [
  {
    to: '/coding-lab',
    title: 'Coding Lab',
    subtitle: '6 Languages IDE',
    badge: 'LIVE IDE',
    icon: Terminal,
    cardClass:
      'bg-white dark:bg-[#0D1017] border-slate-200/90 dark:border-white/[0.09] shadow-[0_6px_18px_-10px_rgba(15,23,42,0.12)]',
    iconWrap:
      'bg-slate-900 dark:bg-white/[0.08] text-emerald-400 dark:text-emerald-300 border border-slate-800 dark:border-white/[0.1]',
    badgeClass:
      'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/[0.09]',
    arrowClass: 'text-slate-400 dark:text-slate-400',
    subClass: 'text-slate-500 dark:text-slate-400',
  },
  {
    to: '/business-lab',
    title: 'Business Lab',
    subtitle: 'MBA Case Arena',
    badge: 'WAR ROOM',
    icon: Briefcase,
    cardClass:
      'bg-white dark:bg-[#0D1017] border-slate-200/90 dark:border-white/[0.09] shadow-[0_6px_18px_-10px_rgba(15,23,42,0.12)]',
    iconWrap:
      'bg-slate-900 dark:bg-white/[0.08] text-amber-300 dark:text-amber-300 border border-slate-800 dark:border-white/[0.1]',
    badgeClass:
      'bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/[0.09]',
    arrowClass: 'text-slate-400 dark:text-slate-400',
    subClass: 'text-slate-500 dark:text-slate-400',
  },
];

const ROADMAP_STEPS = [
  {
    num: '01',
    to: '/predictions',
    title: '5-Year Recurring Papers',
    desc: 'Spot high-probability questions & topics',
    cta: 'Explore',
    nodeClass:
      'bg-slate-900 dark:bg-white/[0.1] text-white border border-slate-800 dark:border-white/[0.14]',
    rowTint: 'hover:bg-slate-50 dark:hover:bg-white/[0.03]',
    ctaClass:
      'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-white/[0.09]',
  },
  {
    num: '02',
    to: '/mentor',
    title: '2–15M AI Model Answers',
    desc: 'Exam-format headings & 1-page sheets',
    cta: 'Ask AI',
    nodeClass:
      'bg-slate-900 dark:bg-white/[0.1] text-white border border-slate-800 dark:border-white/[0.14]',
    rowTint: 'hover:bg-slate-50 dark:hover:bg-white/[0.03]',
    ctaClass:
      'bg-slate-100 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border-slate-200/80 dark:border-white/[0.09]',
  },
  {
    num: '03',
    to: '/viva',
    title: 'Oral Viva & Timed Mocks',
    desc: 'Live spoken viva checks & mock scoring',
    cta: 'Practice',
    nodeClass:
      'bg-emerald-700 dark:bg-emerald-500/20 text-white dark:text-emerald-300 border border-emerald-700 dark:border-emerald-400/30',
    rowTint: 'hover:bg-slate-50 dark:hover:bg-white/[0.03]',
    ctaClass:
      'bg-slate-950 dark:bg-white text-white dark:text-slate-950 border-slate-950 dark:border-white',
  },
];

export default function Home() {
  const {
    selectedCourse,
    selectedSemester,
    selectedSubject,
    subjects,
    setSelectedSubject,
    setAcademicSheetOpen,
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
    if (!el || !el.children?.length) return;
    if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 8 && count > 1) {
      setter(count - 1);
      return;
    }
    const paddingLeft = parseFloat(window.getComputedStyle(el).paddingLeft || '0');
    const anchorX = el.getBoundingClientRect().left + paddingLeft;
    let closestIdx = 0;
    let closestDist = Infinity;
    for (let i = 0; i < el.children.length; i += 1) {
      const dist = Math.abs(el.children[i].getBoundingClientRect().left - anchorX);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = i;
      }
    }
    setter(Math.min(count - 1, Math.max(0, closestIdx)));
  };

  const scrollTrackTo = (ref, idx, setter) => {
    const el = ref.current;
    if (!el) return;
    const targetChild = el.children?.[idx];
    if (targetChild) {
      const paddingLeft = parseFloat(window.getComputedStyle(el).paddingLeft || '0');
      const delta =
        targetChild.getBoundingClientRect().left - (el.getBoundingClientRect().left + paddingLeft);
      el.scrollTo({ left: el.scrollLeft + delta, behavior: 'smooth' });
    } else if (el.clientWidth) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
    }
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
      <div className="md:hidden space-y-5 pb-4">
        {/* 1. Interactive Mobile Exam Desk Banner (Tap for Idea Reaction) */}
        <div className="space-y-3">
          <div
            onClick={() => setIsExamBannerHovered((v) => !v)}
            className="relative overflow-hidden rounded-[26px] bg-gray-950 dark:bg-black text-white p-4.5 border border-gray-800/90 dark:border-white/[0.1] shadow-[0_14px_34px_-14px_rgba(15,23,42,0.55)] cursor-pointer active:scale-[0.99] transition-transform"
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
                  isExamBannerHovered ? 'opacity-85 scale-105' : 'opacity-45 scale-95'
                }`}
                style={{
                  background: isExamBannerHovered
                    ? 'radial-gradient(closest-side, rgba(16,185,129,0.28), rgba(255,255,255,0.08) 58%, transparent)'
                    : 'radial-gradient(closest-side, rgba(255,255,255,0.12), rgba(16,185,129,0.08) 58%, transparent)',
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

              <div className="absolute inset-0 bg-gradient-to-r from-gray-950/92 via-gray-950/40 to-transparent dark:from-black/95 dark:via-black/45" />
            </div>

            <div className="relative z-10 space-y-3">
              <div className="max-w-[72%] space-y-2">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAcademicSheetOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/[0.08] border border-white/[0.14] text-[10px] font-semibold text-slate-200 text-left truncate max-w-full"
                >
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${isExamBannerHovered ? 'bg-emerald-400 animate-ping' : 'bg-emerald-400'}`} />
                  <span className="truncate">
                    {selectedSubject ? `Focus: ${selectedSubject.code || selectedSubject.name}` : 'Tap to pick subject'}
                  </span>
                </button>

                <h1 className="font-studio-display text-[19px] font-bold tracking-tight text-white leading-[1.15]">
                  Prepare for University Exams.
                </h1>

                <p className="text-[10.5px] font-mono text-gray-300/90">
                  {stats?.total_subjects || 0} Subjects • {stats?.total_papers || 0} Papers • {stats?.total_topics || 0} Topics
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1.5 pt-0.5" onClick={(e) => e.stopPropagation()}>
                <Link
                  to="/viva"
                  className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white text-slate-950 text-[11px] font-extrabold shadow-xs active:scale-95 transition-transform"
                >
                  <Mic className="w-3 h-3 shrink-0" />
                  <span>Viva</span>
                </Link>
                <Link
                  to="/mentor"
                  className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/[0.1] border border-white/[0.14] text-white text-[11px] font-bold active:scale-95 transition-transform"
                >
                  <Bot className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>SANKALP</span>
                </Link>
                <Link
                  to="/predictions"
                  className="inline-flex items-center justify-center gap-1 py-2 px-2 rounded-xl bg-white/[0.06] border border-white/[0.11] text-slate-200 text-[11px] font-semibold active:scale-95 transition-transform"
                >
                  <FileCheck2 className="w-3 h-3 text-slate-300 shrink-0" />
                  <span>5-Yr</span>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* 2. NATIVE QUICK STUDIO APPS (Coding Lab + Business Lab) */}
        <div className="grid grid-cols-2 gap-2.5">
          {STUDIO_LABS.map((lab) => {
            const Icon = lab.icon;
            return (
              <Link
                key={lab.to}
                to={lab.to}
                className={`p-3.5 rounded-[22px] border active:scale-[0.98] transition-all flex flex-col justify-between gap-2.5 ${lab.cardClass}`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-xs ${lab.iconWrap}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-black tracking-wider border ${lab.badgeClass}`}>
                    {lab.badge}
                  </span>
                </div>
                <div className="flex items-end justify-between gap-1">
                  <div className="min-w-0">
                    <p className="font-studio-display text-[13px] font-bold text-gray-950 dark:text-white tracking-tight truncate">
                      {lab.title}
                    </p>
                    <p className={`text-[10px] font-medium truncate ${lab.subClass}`}>{lab.subtitle}</p>
                  </div>
                  <ArrowRight className={`w-3.5 h-3.5 shrink-0 ${lab.arrowClass}`} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* 3. FEATURED SWIPEABLE STUDIO DECK (With Peek Preview) */}
        <div className="space-y-2.5">
          <div
            ref={slidesRef}
            onScroll={() => handleTrackScroll(slidesRef, HERO_SLIDES.length, setActiveSlide)}
            className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-pl-3 no-scrollbar -mx-3 px-3 pr-5"
          >
            {HERO_SLIDES.map((slide) => {
              const Icon = slide.icon;
              return (
                <div key={slide.id} className="w-[90%] shrink-0 snap-start">
                  <div
                    className={`relative w-full rounded-[26px] p-4 border shadow-md overflow-hidden flex flex-col justify-between min-h-[148px] ${slide.cardClass}`}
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
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-80" />
                              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-300" />
                            </span>
                          )}
                          <span>{slide.badge}</span>
                        </span>

                        <div className="w-8 h-8 rounded-xl bg-white/15 backdrop-blur-xs border border-white/20 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4 text-white" />
                        </div>
                      </div>

                      <div>
                        <h2 className="font-studio-display text-[17px] font-bold tracking-tight text-white leading-snug">
                          {slide.title}
                        </h2>
                        <p className="text-[11.5px] text-white/90 leading-snug mt-0.5 truncate">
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
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  activeSlide === idx
                    ? 'w-6 bg-slate-900 dark:bg-white'
                    : 'w-1.5 bg-slate-300 dark:bg-neutral-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 4. ELEVATED 4x2 STUDY TOOLKIT LAUNCHER */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.32, ease: 'easeOut' }}
          className="space-y-2.5"
        >
          <div className="flex items-center justify-between px-0.5">
            <h2 className="font-studio-display text-[13px] font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-lg bg-slate-900/5 dark:bg-white/[0.07] text-slate-700 dark:text-slate-200 flex items-center justify-center">
                <Sparkles className="w-3 h-3" />
              </span>
              <span>Study Toolkit</span>
            </h2>
            <Link
              to="/subjects"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.09] text-[10.5px] font-bold text-slate-700 dark:text-slate-200 active:scale-95 transition-transform"
            >
              <span>All Subjects</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="p-3.5 rounded-[26px] bg-white dark:bg-[#0B0E14] border border-slate-200/90 dark:border-white/[0.08] shadow-[0_6px_22px_-12px_rgba(15,23,42,0.1)] grid grid-cols-4 gap-x-2 gap-y-3">
            {QUICK_APPS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className="group flex flex-col items-center gap-1.5 py-1 rounded-2xl active:scale-90 transition-transform"
                >
                  <div
                    className={`w-11 h-11 rounded-[16px] border flex items-center justify-center ${item.bg}`}
                  >
                    <Icon className={`w-[18px] h-[18px] ${item.color}`} />
                  </div>
                  <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200 text-center leading-tight truncate w-full">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </motion.div>

        {/* 5. CONNECTED 3-STEP EXAM ROADMAP TIMELINE */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.34, ease: 'easeOut' }}
          className="space-y-2.5"
        >
          <div className="flex items-center justify-between px-0.5">
            <h2 className="font-studio-display text-[13px] font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
              <span className="w-5 h-5 rounded-lg bg-slate-900/5 dark:bg-white/[0.07] text-slate-700 dark:text-slate-200 flex items-center justify-center">
                <Zap className="w-3 h-3" />
              </span>
              <span>3-Step Exam Roadmap</span>
            </h2>
            <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.09] text-[9.5px] font-mono text-slate-600 dark:text-slate-300 font-bold">
              01 → 03
            </span>
          </div>

          <div className="relative p-3.5 rounded-[26px] bg-white dark:bg-[#0B0E14] border border-slate-200/90 dark:border-white/[0.08] shadow-[0_8px_24px_-14px_rgba(15,23,42,0.1)] overflow-hidden">
            {/* Subtle Connecting Vertical Track */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[31px] top-9 bottom-9 w-[2px] rounded-full bg-slate-200 dark:bg-white/[0.1]"
            />

            <div className="relative space-y-2">
              {ROADMAP_STEPS.map((step) => (
                <Link
                  key={step.to}
                  to={step.to}
                  className={`flex items-center justify-between gap-2.5 p-2 rounded-2xl active:scale-[0.985] transition-all ${step.rowTint}`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`relative z-10 w-8 h-8 rounded-xl flex items-center justify-center text-[11px] font-black shrink-0 ${step.nodeClass}`}
                    >
                      {step.num}
                    </div>
                    <div className="min-w-0">
                      <p className="font-studio-sans text-[12.5px] font-bold text-slate-950 dark:text-white truncate">
                        {step.title}
                      </p>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400 truncate">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full border text-[10px] font-bold shrink-0 ${step.ctaClass}`}
                  >
                    {step.cta} →
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </motion.div>

        {/* 6. SWIPEABLE SUBJECTS & PAPERS DECK (Peek Carousel) */}
        {stats?.courses_breakdown && stats.courses_breakdown.length > 0 && currentCourseData && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex items-center gap-2">
                <h2 className="font-studio-display text-[13px] font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span className="w-5 h-5 rounded-lg bg-slate-900/5 dark:bg-white/[0.07] text-slate-700 dark:text-slate-200 flex items-center justify-center">
                    <Layers className="w-3 h-3" />
                  </span>
                  <span>Subjects &amp; Papers</span>
                </h2>
                {currentCourseData.subjects?.length > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.09] text-[9.5px] font-bold text-slate-600 dark:text-slate-300 font-mono">
                    {activeSubjectSlide + 1}/{currentCourseData.subjects.length}
                  </span>
                )}
              </div>

              {/* Course Pill Switcher */}
              {stats.courses_breakdown.length > 1 && (
                <div className="flex items-center gap-1 p-0.5 rounded-xl bg-slate-200/80 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800">
                  {stats.courses_breakdown.map((cb) => {
                    const isActive = activeCourseTab.toUpperCase() === cb.course_code.toUpperCase();
                    return (
                      <button
                        key={cb.course_code}
                        type="button"
                        onClick={() => setActiveCourseTab(cb.course_code)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-slate-950 text-white dark:bg-white dark:text-slate-950 shadow-2xs'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {cb.course_code}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Peek Swipeable Subject Cards */}
            <div
              ref={subjectsCarouselRef}
              onScroll={() =>
                handleTrackScroll(
                  subjectsCarouselRef,
                  currentCourseData.subjects?.length || 1,
                  setActiveSubjectSlide
                )
              }
              className="flex gap-2.5 overflow-x-auto snap-x snap-mandatory scroll-pl-3 no-scrollbar -mx-3 px-3 pr-5"
            >
              {currentCourseData.subjects?.map((sub) => {
                const hasPapers = sub.papers_count > 0;
                const isSelected = selectedSubject?._id === sub._id || selectedSubject?.code === sub.code;
                return (
                  <div key={sub._id || sub.code} className="w-[87%] shrink-0 snap-start">
                    <div
                      className={`relative p-4 rounded-[24px] border overflow-hidden transition-all flex flex-col justify-between gap-3 h-full ${
                        isSelected
                          ? 'bg-slate-50 dark:bg-[#111622] border-slate-900 dark:border-emerald-400/50 shadow-[0_10px_24px_-14px_rgba(15,23,42,0.28)]'
                          : 'bg-white dark:bg-[#0B0E14] border-slate-200/90 dark:border-white/[0.08] shadow-[0_6px_20px_-12px_rgba(15,23,42,0.1)]'
                      }`}
                    >
                      <div
                        className={`pointer-events-none absolute top-0 left-0 right-0 h-[2px] ${
                          isSelected
                            ? 'bg-slate-900 dark:bg-emerald-400'
                            : 'bg-transparent'
                        }`}
                      />

                      <div className="space-y-2 pt-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-lg border ${
                              isSelected
                                ? 'bg-slate-900 text-white border-slate-900 dark:bg-white/[0.12] dark:border-white/[0.16] dark:text-white'
                                : 'bg-slate-100 dark:bg-white/[0.06] border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
                            <span>{sub.code}</span>
                          </span>

                          <span
                            className={`text-[9.5px] font-bold px-2.5 py-0.5 rounded-full border ${
                              hasPapers
                                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                                : 'bg-slate-100 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/[0.08] text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {sub.papers_count} {sub.papers_count === 1 ? 'Paper' : 'Papers'}
                          </span>
                        </div>

                        <h4 className="font-studio-display text-[15px] font-bold text-slate-950 dark:text-white leading-snug line-clamp-2 min-h-[2.45rem]">
                          {sub.name}
                        </h4>
                      </div>

                      <div className="grid grid-cols-3 gap-1.5 pt-2.5 border-t border-slate-100 dark:border-white/[0.07] text-[11px] font-bold">
                        <Link
                          to={`/mentor?subjectId=${sub._id}`}
                          onClick={() => selectFullSubject(sub)}
                          className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 active:scale-95 transition-transform"
                        >
                          <Bot className="w-3.5 h-3.5 shrink-0" />
                          <span>Mentor</span>
                        </Link>
                        <Link
                          to="/viva"
                          onClick={() => selectFullSubject(sub)}
                          className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 active:scale-95 transition-transform"
                        >
                          <Mic className="w-3.5 h-3.5 shrink-0" />
                          <span>Viva</span>
                        </Link>
                        <Link
                          to={`/library?subject=${sub._id}`}
                          className="inline-flex items-center justify-center gap-1 py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-200 active:scale-95 transition-transform"
                          title="Open Papers"
                        >
                          <FileText className="w-3.5 h-3.5 shrink-0" />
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
              <div className="flex items-center justify-center gap-1.5 pt-0.5">
                {currentCourseData.subjects.map((sub, idx) => (
                  <button
                    key={sub._id || sub.code}
                    type="button"
                    onClick={() => scrollTrackTo(subjectsCarouselRef, idx, setActiveSubjectSlide)}
                    aria-label={sub.name}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      activeSubjectSlide === idx
                        ? 'w-5 bg-slate-900 dark:bg-white'
                        : 'w-1.5 bg-slate-300 dark:bg-neutral-700'
                    }`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* 7. CLOSING CAREER & ATS RESUME SPOTLIGHT CARD */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.36, ease: 'easeOut' }}
          className="relative overflow-hidden rounded-[22px] bg-gradient-to-br from-gray-950 via-[#0E131B] to-[#080B10] border border-slate-800 dark:border-white/[0.1] text-white p-4 shadow-[0_12px_28px_-14px_rgba(15,23,42,0.5)]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 w-32 h-32 rounded-full bg-white/[0.05] blur-2xl"
          />

          <div className="relative z-10 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-white/[0.07] border border-white/[0.12] text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="w-3 h-3 shrink-0" />
                <span>Career Studio</span>
              </span>
              <span className="text-[9.5px] font-mono text-slate-400">ATS Ready</span>
            </div>

            <div>
              <h3 className="font-studio-display text-[15px] font-bold tracking-tight text-white leading-snug">
                ATS Resume &amp; HR Mock Prep
              </h3>
              <p className="text-[11px] text-slate-400 leading-snug mt-0.5 truncate">
                Pro templates, live ATS score &amp; instant PDF export.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-0.5">
              <Link
                to="/resume"
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-[11.5px] font-bold whitespace-nowrap shadow-xs active:scale-95 transition-transform"
              >
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span>Resume</span>
              </Link>
              <Link
                to="/viva"
                className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-white/[0.08] border border-white/[0.14] text-white text-[11.5px] font-semibold whitespace-nowrap active:scale-95 transition-transform"
              >
                <Mic className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
                <span>Mock Viva</span>
              </Link>
            </div>
          </div>
        </motion.div>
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
              <span className="text-sky-600 dark:text-sky-400 font-semibold">03 Verify</span>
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
                  'bg-sky-50 dark:bg-sky-950/60 border-sky-200/80 dark:border-sky-800/50 text-sky-600 dark:text-sky-400',
                tagColor: 'text-sky-600 dark:text-sky-400',
                hoverNum: 'group-hover:text-sky-500/70',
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
