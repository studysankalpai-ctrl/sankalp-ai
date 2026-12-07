import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  MotionConfig,
} from 'framer-motion';
import { usePwaStore } from '../store/pwaStore';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Briefcase,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Copy,
  Download,
  FileCheck2,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  Menu,
  Mic,
  Minus,
  Play,
  Plus,
  RotateCcw,
  Star,
  Terminal,
  TrendingUp,
  X,
} from 'lucide-react';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

const OWL_MASCOT_MODES = [
  {
    id: 'hero',
    label: 'Exam Strategist',
    status: 'READY TO GUIDE',
    image: '/mascot/owl-hero.png',
    dotClass: 'bg-indigo-400',
    pillClass: 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30',
    auraStyle:
      'radial-gradient(closest-side, rgba(99,102,241,0.34), rgba(56,189,248,0.12) 55%, transparent)',
    title: 'Master 2, 5, 10 & 15-Mark University Answers',
    desc: 'Reads your official syllabus and textbook editions to draft examiner-ready answers with structured headings, diagrams, and crisp code blocks.',
    ctaLabel: 'Ask SANKALP',
    to: '/mentor',
  },
  {
    id: 'thinking',
    label: 'Code & Logic Coach',
    status: 'DEBUGGING MODE',
    image: '/mascot/owl-thinking.png',
    dotClass: 'bg-emerald-400',
    pillClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
    auraStyle:
      'radial-gradient(closest-side, rgba(16,185,129,0.34), rgba(20,184,166,0.12) 55%, transparent)',
    title: 'Trace Algorithms & Fix Errors Step-by-Step',
    desc: 'Explains compiler tracebacks, dry-runs loops line by line, and walks through DSA solutions across C, C++, Python, Java, JS, and TypeScript.',
    ctaLabel: 'Open Coding Lab',
    to: '/coding-lab',
  },
  {
    id: 'celebrating',
    label: 'Viva Examiner',
    status: 'ORAL VIVA BOOST',
    image: '/mascot/owl-celebrating.png',
    dotClass: 'bg-amber-400',
    pillClass: 'bg-amber-500/15 text-amber-300 border-amber-400/30',
    auraStyle:
      'radial-gradient(closest-side, rgba(245,158,11,0.32), rgba(16,185,129,0.14) 55%, transparent)',
    title: 'Rehearse Spoken Oral Vivas & Celebrate Mastery',
    desc: 'Simulates real voice questioning rounds with follow-ups and rewards you with an instant subject scorecard when you ace the viva.',
    ctaLabel: 'Start Oral Viva',
    to: '/viva',
  },
];

const SHOWCASE_TABS = [
  {
    id: 'coding',
    label: 'Coding Lab',
    dot: 'bg-emerald-400',
    glowStyle:
      'radial-gradient(closest-side, rgba(16,185,129,0.2), rgba(20,184,166,0.08) 55%, transparent)',
  },
  {
    id: 'library',
    label: 'Papers & Syllabus',
    dot: 'bg-sky-400',
    glowStyle:
      'radial-gradient(closest-side, rgba(56,189,248,0.2), rgba(99,102,241,0.08) 55%, transparent)',
  },
  {
    id: 'business',
    label: 'Business Studio',
    dot: 'bg-amber-400',
    glowStyle:
      'radial-gradient(closest-side, rgba(245,158,11,0.2), rgba(249,115,22,0.08) 55%, transparent)',
  },
];

const MINI_CODE_TEMPLATES = {
  C: {
    file: 'matrix_ops.c',
    badge: 'GCC 14.2',
    runtime: '0.012s',
    renderLines: (a, b) => [
      <>
        <span className="text-sky-400">#include</span>{' '}
        <span className="text-amber-300">&lt;stdio.h&gt;</span>
      </>,
      <>
        <span className="text-indigo-400">int</span>{' '}
        <span className="text-emerald-300">main</span>() &#123;
      </>,
      <>
        <span className="pl-3 text-indigo-400">int</span> x ={' '}
        <span className="text-cyan-300 font-semibold">{a}</span>, y ={' '}
        <span className="text-cyan-300 font-semibold">{b}</span>;
      </>,
      <>
        <span className="pl-3 text-sky-300">printf</span>(
        <span className="text-emerald-300">&quot;Sum=%d Prod=%d&quot;</span>, x+y, x*y);
      </>,
      <>&#125;</>,
    ],
    output: (a, b) => `Sum = ${a + b}   |   Product = ${a * b}   |   Diff = ${a - b}`,
  },
  Python: {
    file: 'solver.py',
    badge: 'Python 3.12',
    runtime: '0.024s',
    renderLines: (a, b) => [
      <>
        <span className="text-indigo-400">def</span>{' '}
        <span className="text-emerald-300">analyze</span>(x, y):
      </>,
      <>
        <span className="pl-3 text-indigo-400">return</span> &#123;
        <span className="text-emerald-300">&quot;sum&quot;</span>: x + y,{' '}
        <span className="text-emerald-300">&quot;gcd_pair&quot;</span>: (x, y)&#125;
      </>,
      <>
        a, b = <span className="text-cyan-300 font-semibold">{a}</span>,{' '}
        <span className="text-cyan-300 font-semibold">{b}</span>
      </>,
      <>
        <span className="text-sky-300">print</span>(analyze(a, b))
      </>,
    ],
    output: (a, b) => `{'sum': ${a + b}, 'avg': ${((a + b) / 2).toFixed(1)}, 'sq_sum': ${a * a + b * b}}`,
  },
  Java: {
    file: 'Main.java',
    badge: 'JDK 17',
    runtime: '0.089s',
    renderLines: (a, b) => [
      <>
        <span className="text-indigo-400">public class</span>{' '}
        <span className="text-emerald-300">Main</span> &#123;
      </>,
      <>
        <span className="pl-3 text-indigo-400">public static void</span>{' '}
        <span className="text-sky-300">main</span>(String[] args) &#123;
      </>,
      <>
        <span className="pl-6 text-indigo-400">int</span> a ={' '}
        <span className="text-cyan-300 font-semibold">{a}</span>, b ={' '}
        <span className="text-cyan-300 font-semibold">{b}</span>;
      </>,
      <>
        <span className="pl-6 text-zinc-200">System.out.println</span>(
        <span className="text-emerald-300">&quot;Max=&quot;</span> + Math.max(a, b));
      </>,
      <><span className="pl-3">&#125;</span> &#125;</>,
    ],
    output: (a, b) => `Max = ${Math.max(a, b)}   |   Min = ${Math.min(a, b)}   |   Power = ${Math.pow(a, Math.min(b, 5))}`,
  },
};

const LIBRARY_PREVIEW = {
  MCA: {
    subtitle: 'BMC • 4 Semesters • 21+ Exam Archives',
    items: [
      {
        title: 'Operating Systems & C Programming',
        meta: '2021–2025 Question Papers + Lab Manual',
        badge: 'Semester I–II',
      },
      {
        title: 'Data Structures & Algorithms',
        meta: 'Solved Bank, Linked Lists, Trees & Graphs',
        badge: 'Core Unit',
      },
      {
        title: 'Database Management Systems',
        meta: 'Official 2026–27 Syllabus + Reference Texts',
        badge: 'PDF Archive',
      },
    ],
  },
  MBA: {
    subtitle: 'BMB • Core Management • 7 Subject Vaults',
    items: [
      {
        title: 'Business Communication & Strategy',
        meta: '2021–2025 Past Papers & Structured Notes',
        badge: 'Semester I',
      },
      {
        title: 'Financial & Cost Accounting',
        meta: 'Balance Sheet Frameworks & Exam Keys',
        badge: 'Core Unit',
      },
      {
        title: 'Organizational Behavior & HR',
        meta: 'Prescribed Case Studies & Revision Sheets',
        badge: 'PDF Archive',
      },
    ],
  },
};

const BUSINESS_DECISIONS = {
  recall: {
    label: 'Voluntary Safety Recall',
    tag: 'High Integrity • Capital Heavy',
    summary:
      'Protect customer trust and regulatory standing immediately while absorbing short-term treasury burn.',
    metrics: [
      { label: 'Cash Runway', val: '₹2.45 Cr', pct: 46, bar: 'bg-amber-400' },
      { label: 'Brand Trust', val: '91%', pct: 91, bar: 'bg-emerald-400' },
      { label: 'Team Morale', val: '86%', pct: 86, bar: 'bg-sky-400' },
    ],
  },
  firmware: {
    label: 'Phased Audit + Patch',
    tag: 'Cash Preserved • Reputation Risk',
    summary:
      'Preserve operational runway for expansion while managing public scrutiny through targeted regional inspections.',
    metrics: [
      { label: 'Cash Runway', val: '₹4.05 Cr', pct: 78, bar: 'bg-emerald-400' },
      { label: 'Brand Trust', val: '64%', pct: 64, bar: 'bg-rose-400' },
      { label: 'Team Morale', val: '72%', pct: 72, bar: 'bg-amber-400' },
    ],
  },
};

const DEGREE_TRACKS = {
  MCA: {
    code: 'BMC',
    title: 'Master of Computer Applications',
    summary:
      'Built around live programming labs, semester question banks, and structured exam preparation.',
    steps: [
      {
        num: '01',
        title: 'Write & Run Code Live',
        desc: 'Compile C, C++, Python, Java & JS directly in your browser with interactive terminal input and QR code sharing.',
        cta: 'Open Coding Lab',
        to: '/coding-lab',
        accent: 'text-emerald-400',
      },
      {
        num: '02',
        title: 'Access Official Syllabi & Books',
        desc: 'Browse organized MCA semester folders, prescribed textbooks, and 2021–2025 previous year question papers.',
        cta: 'Open Library',
        to: '/library',
        accent: 'text-sky-400',
      },
      {
        num: '03',
        title: 'Solve 5-Year Master Papers',
        desc: 'Download balanced Section A, B & C mock question papers distilled from repeated historical topics.',
        cta: 'Master Papers',
        to: '/predictions',
        accent: 'text-indigo-400',
      },
    ],
  },
  MBA: {
    code: 'BMB',
    title: 'Master of Business Administration',
    summary:
      'Built around executive case simulations, core management archives, and timed exam practice.',
    steps: [
      {
        num: '01',
        title: 'Lead Boardroom Crisis Cases',
        desc: 'Navigate strategic trade-offs with live company vitals covering cash runway, brand trust, and team morale.',
        cta: 'Open Business Studio',
        to: '/business-lab',
        accent: 'text-amber-400',
      },
      {
        num: '02',
        title: 'Study 7 Core Subject Vaults',
        desc: 'Read verified university syllabi, textbook summaries, and past year papers organized by semester.',
        cta: 'Open Library',
        to: '/library',
        accent: 'text-sky-400',
      },
      {
        num: '03',
        title: 'Take Timed Mock Exams',
        desc: 'Drill frequently repeated topics, timed practice papers, and single-page revision sheets before finals.',
        cta: 'Start Mock Test',
        to: '/tests',
        accent: 'text-emerald-400',
      },
    ],
  },
};

const SECONDARY_TOOLS = [
  { label: 'Important Topics', to: '/topics', icon: Star },
  { label: 'Practice Questions', to: '/practice', icon: FileCheck2 },
  { label: 'Timed Mock Tests', to: '/tests', icon: ClipboardCheck },
  { label: '1-Page Revision', to: '/revision', icon: RotateCcw },
  { label: 'Viva Practice Room', to: '/viva', icon: Mic },
  { label: 'Study Planner', to: '/planner', icon: Layers },
];

const NAV_ITEMS = [
  { id: 'overview', label: 'Home', href: '#top' },
  { id: 'programs', label: 'Programs', href: '#programs' },
  { id: 'workspaces', label: 'Workspaces', href: '#workspaces' },
  { id: 'creator', label: 'Creator', href: '#creator' },
  { id: 'guide', label: 'User Guide', to: '/guide' },
];

function BrandMark({ className = 'w-5 h-5' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M2.75 5.75C5.2 4.95 8.5 5.25 12 7.25C15.5 5.25 18.8 4.95 21.25 5.75V17.75C18.8 16.95 15.5 17.25 12 19.25C8.5 17.25 5.2 16.95 2.75 17.75V5.75Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 7.25V19.25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Dual-layer sculptural wave transition seam joining adjacent contrasting sections.
 */
function WaveJoint({
  topBg,
  bottomBg,
  rimColor = '#162c46',
  variant = 'a',
}) {
  const paths = {
    a: {
      back: 'M0,48 C240,8 480,78 720,46 C960,14 1200,66 1440,34 L1440,120 L0,120 Z',
      front: 'M0,58 C260,22 500,88 760,54 C1010,22 1230,72 1440,46 L1440,120 L0,120 Z',
    },
    b: {
      back: 'M0,36 C280,74 560,12 860,48 C1120,78 1300,26 1440,44 L1440,120 L0,120 Z',
      front: 'M0,48 C290,84 570,24 870,58 C1130,86 1310,38 1440,54 L1440,120 L0,120 Z',
    },
    c: {
      back: 'M0,52 C320,16 620,76 940,38 C1160,14 1320,56 1440,40 L1440,120 L0,120 Z',
      front: 'M0,62 C330,28 630,84 950,48 C1170,24 1330,66 1440,52 L1440,120 L0,120 Z',
    },
  };

  const shape = paths[variant] || paths.a;

  return (
    <div
      className="relative w-full overflow-hidden leading-none select-none pointer-events-none -my-px z-10"
      style={{ backgroundColor: topBg }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="block w-full h-[54px] sm:h-[76px] md:h-[92px]"
      >
        {/* Layered translucent crest ribbon behind the main wave */}
        <path d={shape.back} fill={rimColor} fillOpacity="0.9" />
        {/* Smooth foreground wave filling seamlessly into the section below */}
        <path d={shape.front} fill={bottomBg} />
      </svg>
    </div>
  );
}

function FlippingSheet({
  progress,
  range,
  restAngle = -14,
  endAngle = -166,
  borderClass = 'border-sky-300/20',
  glowClass = 'from-sky-400/[0.09] via-white/[0.03] to-transparent',
  linesOffset = 0,
}) {
  const rotateY = useTransform(progress, range, [restAngle, endAngle]);
  const mid = (range[0] + range[1]) / 2;
  const sheenOpacity = useTransform(progress, [range[0], mid, range[1]], [0.45, 0.9, 0.4]);

  return (
    <motion.div
      style={{
        rotateY,
        transformOrigin: 'left center',
        transformStyle: 'preserve-3d',
        opacity: sheenOpacity,
      }}
      className={`absolute left-1/2 top-[3%] w-[48.5%] h-[94%] rounded-r-2xl border ${borderClass} bg-gradient-to-br ${glowClass} p-4 sm:p-7 flex flex-col justify-between will-change-transform shadow-[0_0_20px_rgba(56,189,248,0.05)]`}
    >
      <div className="space-y-2.5 sm:space-y-3.5 pt-2">
        <div className="h-1.5 w-16 sm:w-24 rounded-full bg-white/[0.14]" />
        <div className="h-px w-full bg-white/[0.09]" />
        <div className="space-y-2 pt-1">
          {[78, 92, 66, 86, 54].map((w, idx) => (
            <div
              key={idx}
              className="h-px rounded-full bg-white/[0.1]"
              style={{ width: `${Math.max(40, (w + linesOffset) % 98)}%` }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
        <div className="h-1 w-10 rounded-full bg-white/[0.1]" />
        <div className="w-2 h-2 rounded-full border border-white/[0.2]" />
      </div>
    </motion.div>
  );
}

/**
 * Scroll-reactive + ambient floating 3D architectural open book backdrop.
 * Renders delicately between section backgrounds (z-0..10) and foreground content (z-30).
 */
function ScrollBookBackdrop({ scrollYProgress }) {
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 70,
    damping: 22,
    mass: 0.6,
  });

  const bookRotateX = useTransform(smoothScroll, [0, 0.35, 0.7, 1], [24, 10, 18, 9]);
  const bookRotateZ = useTransform(smoothScroll, [0, 0.5, 1], [-4, 3, -2]);
  const bookScale = useTransform(smoothScroll, [0, 0.35, 0.75, 1], [0.95, 1.12, 1.04, 0.96]);
  const bookY = useTransform(smoothScroll, [0, 1], [18, -28]);
  const leftWingRotate = useTransform(smoothScroll, [0, 0.4, 1], [26, 12, 16]);
  const rightWingRotate = useTransform(smoothScroll, [0, 0.4, 1], [-26, -12, -16]);

  return (
    <div
      className="fixed inset-0 pointer-events-none z-20 flex items-center justify-center overflow-hidden"
      style={{ perspective: '1600px' }}
      aria-hidden="true"
    >
      {/* Subtle GPU radial glow behind center spine */}
      <div
        className="absolute w-[560px] sm:w-[820px] h-[380px] sm:h-[520px] rounded-full"
        style={{
          background:
            'radial-gradient(closest-side, rgba(56,189,248,0.08), rgba(16,185,129,0.04) 55%, transparent)',
        }}
      />

      {/* Continuous gentle idle float + scroll-driven 3D rotation */}
      <motion.div
        animate={{ y: [-7, 7, -7] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="w-full flex items-center justify-center will-change-transform"
      >
        <motion.div
          style={{
            rotateX: bookRotateX,
            rotateZ: bookRotateZ,
            scale: bookScale,
            y: bookY,
            transformStyle: 'preserve-3d',
          }}
          className="relative w-[320px] sm:w-[560px] md:w-[720px] h-[220px] sm:h-[360px] md:h-[430px] will-change-transform"
        >
          {/* Left Book Cover & Base Pages */}
          <motion.div
            style={{
              rotateY: leftWingRotate,
              transformOrigin: 'right center',
              transformStyle: 'preserve-3d',
            }}
            className="absolute left-0 top-0 w-1/2 h-full rounded-l-3xl border border-sky-300/[0.16] bg-gradient-to-br from-sky-400/[0.05] via-white/[0.015] to-transparent shadow-[inset_-14px_0_30px_rgba(0,0,0,0.45)] p-5 sm:p-8 flex flex-col justify-between"
          >
            {/* Outer left page-stack ridges */}
            <div className="pointer-events-none absolute -left-1.5 top-2 bottom-2 w-1.5 rounded-l-xl border-l border-y border-white/[0.1]" />

            <div className="space-y-3 opacity-80">
              <div className="flex items-center gap-2">
                <div className="w-6 h-1.5 rounded-full bg-sky-300/25" />
                <div className="w-12 h-1.5 rounded-full bg-white/[0.1]" />
              </div>
              <div className="h-px w-full bg-white/[0.08]" />
              <div className="space-y-2.5 pt-2">
                {[82, 68, 90, 62, 76, 48].map((w, idx) => (
                  <div
                    key={idx}
                    className="h-px rounded-full bg-white/[0.1]"
                    style={{ width: `${w}%` }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between opacity-70 pt-2 border-t border-white/[0.06]">
              <div className="w-14 h-1 rounded-full bg-white/[0.1]" />
              <div className="w-4 h-1 rounded-full bg-sky-300/25" />
            </div>
          </motion.div>

          {/* Right Book Cover & Base Pages */}
          <motion.div
            style={{
              rotateY: rightWingRotate,
              transformOrigin: 'left center',
              transformStyle: 'preserve-3d',
            }}
            className="absolute left-1/2 top-0 w-1/2 h-full rounded-r-3xl border border-emerald-300/[0.16] bg-gradient-to-bl from-emerald-400/[0.05] via-white/[0.015] to-transparent shadow-[inset_14px_0_30px_rgba(0,0,0,0.45)] p-5 sm:p-8 flex flex-col justify-between"
          >
            {/* Outer right page-stack ridges */}
            <div className="pointer-events-none absolute -right-1.5 top-2 bottom-2 w-1.5 rounded-r-xl border-r border-y border-white/[0.1]" />

            <div className="space-y-3 opacity-80">
              <div className="flex items-center justify-between">
                <div className="w-16 h-1.5 rounded-full bg-emerald-300/25" />
                <div className="w-5 h-5 rounded-lg border border-white/[0.12]" />
              </div>
              <div className="h-px w-full bg-white/[0.08]" />
              {/* Subtle geometric diagram frame inside right sheet */}
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.015] p-3 space-y-2">
                <div className="w-1/2 h-1 rounded-full bg-emerald-300/25" />
                <div className="w-4/5 h-1 rounded-full bg-white/[0.08]" />
                <div className="w-3/5 h-1 rounded-full bg-white/[0.08]" />
              </div>
            </div>

            <div className="flex items-center justify-between opacity-70 pt-2 border-t border-white/[0.06]">
              <div className="w-4 h-1 rounded-full bg-emerald-300/25" />
              <div className="w-12 h-1 rounded-full bg-white/[0.1]" />
            </div>
          </motion.div>

          {/* 3 Turning 3D Glass Pages Sequenced on Scroll */}
          <FlippingSheet
            progress={smoothScroll}
            range={[0.62, 0.92]}
            restAngle={-6}
            endAngle={-164}
            borderClass="border-amber-300/20"
            glowClass="from-amber-400/[0.08] via-white/[0.02] to-transparent"
            linesOffset={11}
          />
          <FlippingSheet
            progress={smoothScroll}
            range={[0.32, 0.6]}
            restAngle={-10}
            endAngle={-166}
            borderClass="border-emerald-300/20"
            glowClass="from-emerald-400/[0.09] via-white/[0.02] to-transparent"
            linesOffset={5}
          />
          <FlippingSheet
            progress={smoothScroll}
            range={[0.04, 0.3]}
            restAngle={-15}
            endAngle={-169}
            borderClass="border-sky-300/25"
            glowClass="from-sky-400/[0.1] via-white/[0.03] to-transparent"
            linesOffset={0}
          />

          {/* Center Spine Crease & Bookmark Ribbon */}
          <div className="absolute left-1/2 top-0 -translate-x-1/2 w-3.5 sm:w-4 h-full rounded-full bg-gradient-to-b from-sky-300/25 via-white/15 to-amber-300/25 blur-[0.5px]" />
          <motion.div
            animate={{ rotateZ: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: 'top center' }}
            className="absolute left-1/2 -bottom-7 sm:-bottom-9 -translate-x-1/2 w-2.5 sm:w-3 h-8 sm:h-11 bg-gradient-to-b from-amber-300/35 to-amber-500/15 rounded-b-sm [clip-path:polygon(0_0,100%_0,100%_100%,50%_76%,0_100%)]"
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(255, 255, 255, 0.08)',
  delay = 0,
}) {
  const cardRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--sx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--sy', `${e.clientY - rect.top}px`);
  };

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.5, delay, ease: EASE_SMOOTH }}
      onMouseMove={handleMouseMove}
      className={`group relative rounded-3xl bg-[#0b101b]/90 border border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] overflow-hidden transition-colors duration-300 hover:border-white/[0.18] ${className}`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-60 group-hover:opacity-100 transition-opacity" />
      <div
        className="pointer-events-none absolute -inset-px opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          background: `radial-gradient(460px circle at var(--sx, 50%) var(--sy, 50%), ${spotlightColor}, transparent 55%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

export default function Landing() {
  const { isInstalled, promptInstall } = usePwaStore();
  const [activePreview, setActivePreview] = useState('coding');
  const [autoCycleLocked, setAutoCycleLocked] = useState(false);
  const [isHoveringStage, setIsHoveringStage] = useState(false);
  const [activeOwlMode, setActiveOwlMode] = useState('hero');
  const [owlLocked, setOwlLocked] = useState(false);
  const [isHeroOwlHovered, setIsHeroOwlHovered] = useState(false);

  // Interactive mini-sandbox states inside Hero Stage
  const [miniLang, setMiniLang] = useState('C');
  const [valA, setValA] = useState(12);
  const [valB, setValB] = useState(18);
  const [isRunningMini, setIsRunningMini] = useState(false);
  const [runCount, setRunCount] = useState(1);

  const [libCourseTab, setLibCourseTab] = useState('MCA');
  const [bizChoice, setBizChoice] = useState('recall');

  // Degree pathway & email copy feedback
  const [activeDegree, setActiveDegree] = useState('MCA');
  const [emailCopied, setEmailCopied] = useState(false);

  // Floating navbar scroll spy & drawer
  const [activeNavId, setActiveNavId] = useState('overview');
  const activeNavRef = useRef('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Ref-based smooth wheel & anchor inertia engine
  const smoothScrollRef = useRef({
    currentY: 0,
    targetY: 0,
    rafId: 0,
    lastTs: 0,
    active: false,
    kick: null,
  });

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    const previousTitle = document.title;
    const originalBodyBg = document.body.style.backgroundColor;
    const originalHtmlBg = document.documentElement.style.backgroundColor;
    const originalHtmlScrollBehavior = document.documentElement.style.scrollBehavior;
    const originalBodyOverflowY = document.body.style.overflowY;
    const originalBodyOverflowX = document.body.style.overflowX;

    document.title = 'SANKALP • University Learning, Syllabus & Coding Workspace';
    document.body.style.backgroundColor = '#040508';
    document.documentElement.style.backgroundColor = '#040508';
    document.documentElement.style.scrollBehavior = 'auto';
    document.documentElement.classList.add('dark');
    document.body.style.overflowY = 'auto';
    document.body.style.overflowX = 'hidden';

    const state = smoothScrollRef.current;
    state.currentY = window.scrollY;
    state.targetY = window.scrollY;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const stopInertia = () => {
      if (state.rafId) {
        cancelAnimationFrame(state.rafId);
        state.rafId = 0;
      }
      state.active = false;
      state.currentY = window.scrollY;
      state.targetY = window.scrollY;
    };

    const tick = (ts) => {
      const maxY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      state.targetY = Math.min(Math.max(0, state.targetY), maxY);

      const dt = state.lastTs ? Math.min(0.05, (ts - state.lastTs) / 1000) : 1 / 60;
      state.lastTs = ts;

      const diff = state.targetY - state.currentY;
      if (Math.abs(diff) <= 0.4) {
        window.scrollTo(0, state.targetY);
        state.currentY = state.targetY;
        state.active = false;
        state.rafId = 0;
        return;
      }

      // Frame-rate independent exponential smoothing
      const factor = 1 - Math.exp(-12 * dt);
      state.currentY += diff * factor;
      window.scrollTo(0, state.currentY);
      state.rafId = requestAnimationFrame(tick);
    };

    const startTick = () => {
      if (!state.active) {
        state.currentY = window.scrollY;
        state.lastTs = 0;
        state.active = true;
        state.rafId = requestAnimationFrame(tick);
      }
    };
    state.kick = startTick;

    const handleWheel = (e) => {
      if (prefersReducedMotion || e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaY) < 0.5 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      e.preventDefault();
      let delta = e.deltaY;
      if (e.deltaMode === 1) delta *= 16;
      else if (e.deltaMode === 2) delta *= window.innerHeight;

      if (!state.active) {
        state.currentY = window.scrollY;
        state.targetY = window.scrollY;
      }

      const maxY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      state.targetY = Math.min(Math.max(0, state.targetY + delta), maxY);
      startTick();
    };

    const handleKeyCancel = (e) => {
      if (
        ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(
          e.key
        )
      ) {
        stopInertia();
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('pointerdown', stopInertia, { passive: true });
    window.addEventListener('touchstart', stopInertia, { passive: true });
    window.addEventListener('keydown', handleKeyCancel, { passive: true });

    // Zero-reflow scroll spy using IntersectionObserver + top check
    const setNavSafely = (id) => {
      if (activeNavRef.current !== id) {
        activeNavRef.current = id;
        setActiveNavId(id);
      }
    };

    const handleTopCheck = () => {
      if (window.scrollY < 220) {
        setNavSafely('overview');
      }
    };
    window.addEventListener('scroll', handleTopCheck, { passive: true });

    const observedIds = ['programs', 'workspaces', 'creator'];
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
          (entries) => {
            if (window.scrollY < 220) return;
            for (const entry of entries) {
              if (entry.isIntersecting) {
                setNavSafely(entry.target.id);
              }
            }
          },
          { rootMargin: '-32% 0px -48% 0px', threshold: 0 }
        )
        : null;

    if (observer) {
      observedIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }

    return () => {
      if (state.rafId) cancelAnimationFrame(state.rafId);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('pointerdown', stopInertia);
      window.removeEventListener('touchstart', stopInertia);
      window.removeEventListener('keydown', handleKeyCancel);
      window.removeEventListener('scroll', handleTopCheck);
      if (observer) observer.disconnect();
      document.title = previousTitle;
      document.body.style.backgroundColor = originalBodyBg;
      document.documentElement.style.backgroundColor = originalHtmlBg;
      document.documentElement.style.scrollBehavior = originalHtmlScrollBehavior;
      document.body.style.overflowY = originalBodyOverflowY;
      document.body.style.overflowX = originalBodyOverflowX;
    };
  }, []);

  const scrollToSection = (e, href, navId) => {
    if (!href || !href.startsWith('#')) return;
    e.preventDefault();
    setMobileMenuOpen(false);
    if (navId) {
      activeNavRef.current = navId;
      setActiveNavId(navId);
    }

    const targetId = href.slice(1);
    const el = document.getElementById(targetId);
    const destY = targetId === 'top' || !el ? 0 : Math.max(0, el.offsetTop - 92);

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      window.scrollTo(0, destY);
      return;
    }

    const state = smoothScrollRef.current;
    if (!state.active) {
      state.currentY = window.scrollY;
    }
    const maxY = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    state.targetY = Math.min(Math.max(0, destY), maxY);
    if (typeof state.kick === 'function') {
      state.kick();
    } else {
      window.scrollTo(0, state.targetY);
    }
  };

  // Gentle auto-cycle until user clicks or hovers the hero preview stage
  useEffect(() => {
    if (autoCycleLocked || isHoveringStage) return undefined;
    const timer = setInterval(() => {
      setActivePreview((curr) => {
        const idx = SHOWCASE_TABS.findIndex((t) => t.id === curr);
        return SHOWCASE_TABS[(idx + 1) % SHOWCASE_TABS.length].id;
      });
    }, 6500);
    return () => clearInterval(timer);
  }, [autoCycleLocked, isHoveringStage]);

  // Gentle auto-cycle across Scholar Owl animated poses until clicked
  useEffect(() => {
    if (owlLocked) return undefined;
    const timer = setInterval(() => {
      setActiveOwlMode((curr) => {
        const idx = OWL_MASCOT_MODES.findIndex((m) => m.id === curr);
        return OWL_MASCOT_MODES[(idx + 1) % OWL_MASCOT_MODES.length].id;
      });
    }, 4800);
    return () => clearInterval(timer);
  }, [owlLocked]);

  const handleRunMiniCode = () => {
    setAutoCycleLocked(true);
    setIsRunningMini(true);
    setTimeout(() => {
      setIsRunningMini(false);
      setRunCount((c) => c + 1);
    }, 280);
  };

  const handleCopyEmail = async (e) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText('study.sankalp.ai@gmail.com');
      setEmailCopied(true);
      setTimeout(() => setEmailCopied(false), 2000);
    } catch {
      window.location.href = 'mailto:study.sankalp.ai@gmail.com';
    }
  };

  const currentTabMeta =
    SHOWCASE_TABS.find((t) => t.id === activePreview) || SHOWCASE_TABS[0];
  const currentOwlMeta =
    OWL_MASCOT_MODES.find((m) => m.id === activeOwlMode) || OWL_MASCOT_MODES[0];
  const currentDegree = DEGREE_TRACKS[activeDegree];
  const currentCode = MINI_CODE_TEMPLATES[miniLang];
  const currentBiz = BUSINESS_DECISIONS[bizChoice];
  const currentLib = LIBRARY_PREVIEW[libCourseTab];

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className="min-h-screen bg-[#040508] text-zinc-100 selection:bg-white selection:text-zinc-950 overflow-x-hidden font-sans relative"
      >
        {/* Top Scroll Progress Line */}
        <motion.div
          className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-sky-400 via-emerald-400 to-amber-400 origin-left z-[60]"
          style={{ scaleX }}
        />

        {/* Scroll-Driven & Ambient 3D Architectural Book Backdrop */}
        <ScrollBookBackdrop scrollYProgress={scrollYProgress} />

        {/* FLOATING PILL NAVBAR (Inspired by modern detached floating glass dock) */}
        <header className="fixed top-3 sm:top-4 left-0 right-0 z-50 px-4 sm:px-6 pt-[var(--mobile-top-safe)] md:pt-[env(safe-area-inset-top,0px)] pointer-events-none">
          <div className="max-w-6xl mx-auto pointer-events-auto">
            <div className="h-14 sm:h-[60px] px-3 sm:px-4 rounded-full bg-[#0a0e18]/90 backdrop-blur-md border border-white/[0.12] shadow-[0_20px_50px_-14px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.12)] flex items-center justify-between gap-3">
              {/* Brand */}
              <Link to="/" className="flex items-center gap-2.5 pl-1 group shrink-0">
                <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/[0.08] border border-white/[0.14] flex items-center justify-center text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] group-hover:bg-white/[0.14] transition-all">
                  <BrandMark className="w-4 h-4" />
                </div>
                <div className="leading-none">
                  <span className="font-display font-bold text-sm sm:text-[15px] tracking-tight text-white block">
                    SANKALP
                  </span>
                  <span className="text-[9.5px] font-medium text-sky-300/80 tracking-wide">
                    Academic &amp; Lab Suite
                  </span>
                </div>
              </Link>

              {/* Center Floating Pill Nav Links */}
              <nav className="hidden lg:flex items-center gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeNavId === item.id;
                  const baseClass = `relative px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${isActive ? 'text-sky-200' : 'text-zinc-300 hover:text-white'
                    }`;

                  if (item.to) {
                    return (
                      <Link key={item.id} to={item.to} className={baseClass}>
                        <span>{item.label}</span>
                      </Link>
                    );
                  }

                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => scrollToSection(e, item.href, item.id)}
                      className={baseClass}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="nav-active-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-sky-500/15 border border-sky-400/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </a>
                  );
                })}
              </nav>

              {/* Right Pill CTA Cluster */}
              <div className="flex items-center gap-2 shrink-0">
                {!isInstalled && (
                  <button
                    type="button"
                    onClick={promptInstall}
                    className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-zinc-200 text-xs font-medium transition-all cursor-pointer"
                    title="Install App"
                  >
                    <Download className="w-3.5 h-3.5 text-zinc-300" />
                    <span className="hidden md:inline">Install</span>
                  </button>
                )}

                <Link
                  to="/coding-lab"
                  className="hidden md:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/25 text-emerald-300 text-xs font-semibold transition-all"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Coding Lab</span>
                </Link>

                <Link
                  to="/dashboard"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-sky-400 via-sky-300 to-emerald-300 hover:brightness-105 text-slate-950 text-xs font-bold tracking-tight shadow-[0_8px_24px_-6px_rgba(56,189,248,0.45)] transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  <span>Open Workspace</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="lg:hidden p-2 rounded-full bg-white/[0.06] border border-white/[0.1] text-zinc-200 hover:text-white transition-colors cursor-pointer"
                  aria-label="Toggle Menu"
                >
                  {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Mobile/Tablet Floating Dropdown */}
            <AnimatePresence>
              {mobileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.2, ease: EASE_SMOOTH }}
                  className="lg:hidden mt-2.5 rounded-3xl bg-[#0b101b]/95 backdrop-blur-md border border-white/[0.12] p-4 shadow-2xl space-y-2"
                >
                  <Link
                    to="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-sky-500/15 border border-sky-400/25 text-sm font-semibold text-sky-200"
                  >
                    <span>Open Study Desk</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/coding-lab"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-sm font-semibold text-emerald-300"
                  >
                    <span>Coding Lab</span>
                    <Terminal className="w-4 h-4 text-emerald-400" />
                  </Link>
                  <Link
                    to="/business-lab"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-sm font-semibold text-amber-300"
                  >
                    <span>Business Studio</span>
                    <Briefcase className="w-4 h-4 text-amber-400" />
                  </Link>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <a
                      href="#programs"
                      onClick={(e) => scrollToSection(e, '#programs', 'programs')}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.04] text-xs font-medium text-zinc-300 hover:text-white"
                    >
                      Programs
                    </a>
                    <a
                      href="#workspaces"
                      onClick={(e) => scrollToSection(e, '#workspaces', 'workspaces')}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.04] text-xs font-medium text-zinc-300 hover:text-white"
                    >
                      Workspaces
                    </a>
                    <a
                      href="#creator"
                      onClick={(e) => scrollToSection(e, '#creator', 'creator')}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.04] text-xs font-medium text-zinc-300 hover:text-white"
                    >
                      About Creator
                    </a>
                    <Link
                      to="/guide"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3.5 py-2 rounded-xl bg-white/[0.04] text-xs font-medium text-zinc-300 hover:text-white"
                    >
                      User Guide
                    </Link>
                  </div>
                  {!isInstalled && (
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        promptInstall();
                      }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl bg-white/[0.05] border border-white/[0.1] text-xs font-semibold text-zinc-200 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Install App</span>
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>

        {/* SECTION 1: HERO BAND (#040508) — Clean Copy + Big Transparent Blended Mascot */}
        <section
          onMouseEnter={() => setIsHeroOwlHovered(true)}
          onMouseLeave={() => setIsHeroOwlHovered(false)}
          className="relative bg-[#040508] pt-24 pb-6 sm:pt-32 sm:pb-12 overflow-hidden"
        >
          {/* Radial architectural grid & breathing auroras */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div
              className="absolute inset-0 opacity-[0.18]"
              style={{
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                backgroundSize: '44px 44px',
                maskImage:
                  'radial-gradient(ellipse 85% 65% at 50% 15%, black 25%, transparent 90%)',
                WebkitMaskImage:
                  'radial-gradient(ellipse 85% 65% at 50% 15%, black 25%, transparent 90%)',
              }}
            />
            <div
              className="animate-landing-aurora absolute -top-32 left-1/4 w-[660px] h-[480px] rounded-full will-change-transform"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(56,189,248,0.11), rgba(16,185,129,0.06) 50%, transparent)',
              }}
            />
          </div>

          <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-30">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center lg:items-end">
              {/* Left Column */}
              <div className="lg:col-span-6 space-y-6 text-left pb-2 lg:pb-10">
                <motion.h1
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.08, ease: EASE_SMOOTH }}
                  className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-[-0.035em] leading-[1.06] text-white"
                >
                  <span className="block">Your Complete Study</span>
                  <span className="block bg-gradient-to-r from-white via-sky-100 to-zinc-400 bg-clip-text text-transparent">
                    &amp; Coding Workspace.
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.16, ease: EASE_SMOOTH }}
                  className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-xl"
                >
                  Explore official university syllabi, 5-year past question papers, prescribed textbooks, a live multi-language coding IDE, and executive case simulations organized cleanly by semester.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.24, ease: EASE_SMOOTH }}
                  className="flex flex-wrap items-center gap-3.5 pt-1"
                >
                  <Link
                    to="/dashboard"
                    className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-white hover:bg-zinc-100 text-zinc-950 text-sm font-bold tracking-tight shadow-[0_14px_34px_-10px_rgba(255,255,255,0.38)] transition-all hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <span>Enter Study Desk</span>
                    <ArrowRight className="w-4 h-4 text-zinc-900 group-hover:translate-x-0.5 transition-transform" />
                  </Link>

                  <Link
                    to="/coding-lab"
                    className="group inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-white/[0.04] hover:bg-emerald-500/[0.12] border border-white/[0.12] hover:border-emerald-400/40 text-zinc-100 hover:text-emerald-200 text-sm font-semibold transition-all hover:-translate-y-0.5 backdrop-blur-md"
                  >
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span>Launch Coding Lab</span>
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.34, ease: EASE_SMOOTH }}
                  className="pt-4 border-t border-white/[0.08] grid grid-cols-3 gap-4 max-w-lg"
                >
                  <div>
                    <p className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                      2021–2025
                    </p>
                    <p className="text-[11px] sm:text-xs text-zinc-400">
                      Past Paper Archive
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                      6 Languages
                    </p>
                    <p className="text-[11px] sm:text-xs text-zinc-400">
                      Live Browser IDE
                    </p>
                  </div>
                  <div>
                    <p className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                      Zero Setup
                    </p>
                    <p className="text-[11px] sm:text-xs text-zinc-400">
                      Direct Access
                    </p>
                  </div>
                </motion.div>
              </div>

              {/* Right Column: Large Steady Blended Transparent Owl + Smooth Idea Hover */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.16, ease: EASE_SMOOTH }}
                className="lg:col-span-6 relative flex flex-col items-center justify-end -mb-8 sm:-mb-10 lg:-mb-12"
              >
                {/* Ambient Studio Halo behind Owl */}
                <div
                  className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[440px] lg:w-[500px] h-[340px] sm:h-[440px] lg:h-[500px] rounded-full blur-3xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    isHeroOwlHovered ? 'opacity-90 scale-105' : 'opacity-50 scale-95'
                  }`}
                  style={{
                    background: isHeroOwlHovered
                      ? 'radial-gradient(closest-side, rgba(16,185,129,0.28), rgba(99,102,241,0.16) 56%, transparent)'
                      : 'radial-gradient(closest-side, rgba(99,102,241,0.22), rgba(56,189,248,0.1) 56%, transparent)',
                  }}
                />

                {/* Blended Face-to-Chest Transparent PNG Pair (Hover on Desktop / Tap on Mobile) */}
                <div
                  onClick={() => setIsHeroOwlHovered((v) => !v)}
                  className="relative w-[300px] sm:w-[380px] lg:w-[440px] xl:w-[480px] aspect-square select-none cursor-pointer active:scale-[0.99] transition-transform"
                  style={{
                    maskImage:
                      'linear-gradient(to top, transparent 4%, rgba(0,0,0,0.75) 22%, black 50%)',
                    WebkitMaskImage:
                      'linear-gradient(to top, transparent 4%, rgba(0,0,0,0.75) 22%, black 50%)',
                  }}
                >
                  <img
                    src="/mascot/owl-portrait.png"
                    alt="SANKALP AI"
                    className={`absolute inset-0 w-full h-full object-contain drop-shadow-[0_18px_40px_rgba(99,102,241,0.24)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHeroOwlHovered
                        ? 'opacity-0 scale-[1.035]'
                        : 'opacity-100 scale-100'
                    }`}
                  />
                  <img
                    src="/mascot/owl-idea-portrait.png"
                    alt="SANKALP AI Idea Mode"
                    className={`absolute inset-0 w-full h-full object-contain drop-shadow-[0_18px_45px_rgba(16,185,129,0.3)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isHeroOwlHovered
                        ? 'opacity-100 scale-[1.035]'
                        : 'opacity-0 scale-[0.985]'
                    }`}
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* WAVE JOINT 1: Obsidian Hero (#040508) -> Deep Midnight Navy (#09111f) */}
        <WaveJoint topBg="#040508" bottomBg="#09111f" rimColor="#143252" variant="a" />

        {/* SECTION 2: LIVE INTERACTIVE PREVIEW & MASCOT SUITE + PROGRAMS (#09111f) */}
        <section className="relative bg-[#09111f] py-14 sm:py-20">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-sky-500/[0.06] to-transparent" />

          <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-30 space-y-16 sm:space-y-20">
            {/* 2A. Dedicated Interactive Previews & Multi-Pose Owl Studio */}
            <div id="preview" className="scroll-mt-24 space-y-8">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <span className="text-xs font-mono uppercase tracking-widest text-sky-300 block mb-2">
                    Live Preview &amp; AI Companion
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                    Try Live Workspaces &amp; SANKALP Modes.
                  </h2>
                </div>
                <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
                  Test real browser compilation, browse semester vaults, simulate MBA boardroom cases, and switch SANKALP AI modes.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
                {/* Left 7 Cols: Interactive Mini-Sandboxes */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, ease: EASE_SMOOTH }}
                  onMouseEnter={() => setIsHoveringStage(true)}
                  onMouseLeave={() => setIsHoveringStage(false)}
                  className="lg:col-span-7 relative flex flex-col"
                >
                  <div
                    className="absolute -inset-4 rounded-[36px] opacity-80 transition-all duration-500 pointer-events-none -z-10"
                    style={{ background: currentTabMeta.glowStyle }}
                  />

                  <div className="flex-1 rounded-3xl bg-[#050912]/95 backdrop-blur-md border border-white/[0.11] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] p-4 sm:p-5 overflow-hidden flex flex-col justify-between">
                    {/* Window Header + Mode Tabs */}
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 mb-4 border-b border-white/[0.08]">
                      <div className="flex items-center gap-2">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-400/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400/70" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/70" />
                        <span className="ml-2 text-[11px] font-mono text-zinc-400">
                          interactive preview
                        </span>
                      </div>

                      <div className="flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/[0.08]">
                        {SHOWCASE_TABS.map((tab) => {
                          const isActive = activePreview === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => {
                                setActivePreview(tab.id);
                                setAutoCycleLocked(true);
                              }}
                              className={`relative px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${isActive ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                                }`}
                            >
                              {isActive && (
                                <motion.span
                                  layoutId="hero-tab-pill"
                                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                                  className="absolute inset-0 rounded-lg bg-white shadow-sm"
                                />
                              )}
                              <span className="relative z-10 flex items-center gap-1.5">
                                {!isActive && (
                                  <span className={`w-1.5 h-1.5 rounded-full ${tab.dot}`} />
                                )}
                                <span>{tab.label}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Interactive Sandbox Body */}
                    <div className="min-h-[260px] sm:min-h-[330px] flex flex-col justify-between">
                      <AnimatePresence mode="wait">
                        {activePreview === 'coding' && (
                          <motion.div
                            key="coding"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                            className="space-y-3"
                          >
                            {/* Interactive Mini Language Switcher + Input Steppers */}
                            <div className="rounded-2xl bg-[#050810] border border-white/[0.08] p-3.5 font-mono text-[11.5px]">
                              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/[0.07]">
                                <div className="flex items-center gap-1.5">
                                  {Object.keys(MINI_CODE_TEMPLATES).map((lang) => (
                                    <button
                                      key={lang}
                                      type="button"
                                      onClick={() => {
                                        setMiniLang(lang);
                                        setAutoCycleLocked(true);
                                      }}
                                      className={`px-2 py-0.5 rounded-md text-[10.5px] font-semibold transition-all cursor-pointer ${miniLang === lang
                                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35'
                                          : 'text-zinc-400 hover:text-zinc-200'
                                        }`}
                                    >
                                      {lang}
                                    </button>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  onClick={handleRunMiniCode}
                                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-zinc-950 font-sans text-[11px] font-bold transition-all active:scale-95 cursor-pointer"
                                >
                                  <Play className="w-3 h-3 fill-current" />
                                  <span>{isRunningMini ? 'Running...' : 'Run Try'}</span>
                                </button>
                              </div>

                              <div className="space-y-1 text-zinc-300 leading-relaxed min-h-[108px]">
                                {currentCode.renderLines(valA, valB).map((line, i) => (
                                  <p key={`${miniLang}-${i}`} className="truncate">
                                    <span className="text-zinc-600 select-none mr-3">{i + 1}</span>
                                    {line}
                                  </p>
                                ))}
                              </div>

                              {/* Interactive Value Steppers */}
                              <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 font-sans text-[11px]">
                                <span className="text-zinc-400">Adjust inputs live:</span>
                                <div className="flex items-center gap-3">
                                  <div className="flex items-center gap-1.5 bg-white/[0.04] rounded-lg px-2 py-1 border border-white/[0.08]">
                                    <span className="font-mono text-zinc-400">a:</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAutoCycleLocked(true);
                                        setValA((v) => Math.max(1, v - 1));
                                      }}
                                      className="p-0.5 rounded hover:bg-white/10 text-zinc-300 cursor-pointer"
                                      aria-label="Decrease a"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="font-mono font-bold text-emerald-300 min-w-[18px] text-center">
                                      {valA}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAutoCycleLocked(true);
                                        setValA((v) => Math.min(99, v + 1));
                                      }}
                                      className="p-0.5 rounded hover:bg-white/10 text-zinc-300 cursor-pointer"
                                      aria-label="Increase a"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>

                                  <div className="flex items-center gap-1.5 bg-white/[0.04] rounded-lg px-2 py-1 border border-white/[0.08]">
                                    <span className="font-mono text-zinc-400">b:</span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAutoCycleLocked(true);
                                        setValB((v) => Math.max(1, v - 1));
                                      }}
                                      className="p-0.5 rounded hover:bg-white/10 text-zinc-300 cursor-pointer"
                                      aria-label="Decrease b"
                                    >
                                      <Minus className="w-3 h-3" />
                                    </button>
                                    <span className="font-mono font-bold text-sky-300 min-w-[18px] text-center">
                                      {valB}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setAutoCycleLocked(true);
                                        setValB((v) => Math.min(99, v + 1));
                                      }}
                                      className="p-0.5 rounded hover:bg-white/10 text-zinc-300 cursor-pointer"
                                      aria-label="Increase b"
                                    >
                                      <Plus className="w-3 h-3" />
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Live Output Console */}
                            <div className="rounded-2xl bg-black/80 border border-emerald-500/20 p-3.5 font-mono text-[11.5px] space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] text-zinc-400 pb-1.5 border-b border-white/[0.06]">
                                <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                  {currentCode.file} ({currentCode.badge})
                                </span>
                                <span>{currentCode.runtime}</span>
                              </div>
                              <motion.p
                                key={`${miniLang}-${valA}-${valB}-${runCount}`}
                                initial={{ opacity: 0.4, x: -4 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.2 }}
                                className="text-emerald-300 font-semibold"
                              >
                                {isRunningMini ? 'Executing sandbox...' : currentCode.output(valA, valB)}
                              </motion.p>
                            </div>

                            <div className="flex items-center justify-between pt-1 text-xs">
                              <span className="text-[11px] text-zinc-400">
                                Try adjusting inputs or switching languages above
                              </span>
                              <Link
                                to="/coding-lab"
                                className="inline-flex items-center gap-1 font-semibold text-emerald-400 hover:text-emerald-300"
                              >
                                <span>Open Full IDE</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </motion.div>
                        )}

                        {activePreview === 'library' && (
                          <motion.div
                            key="library"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                            className="space-y-3"
                          >
                            <div className="rounded-2xl bg-[#050810] border border-white/[0.08] p-3.5 space-y-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5">
                                  {['MCA', 'MBA'].map((c) => (
                                    <button
                                      key={c}
                                      type="button"
                                      onClick={() => {
                                        setLibCourseTab(c);
                                        setAutoCycleLocked(true);
                                      }}
                                      className={`px-3 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${libCourseTab === c
                                          ? 'bg-sky-500/20 border border-sky-400/35 text-sky-200'
                                          : 'bg-white/[0.04] border border-white/[0.08] text-zinc-400 hover:text-white'
                                        }`}
                                    >
                                      {c} ({c === 'MCA' ? 'BMC' : 'BMB'})
                                    </button>
                                  ))}
                                </div>
                                <span className="text-[11px] font-mono text-zinc-400">
                                  {currentLib.subtitle}
                                </span>
                              </div>

                              <div className="space-y-2">
                                {currentLib.items.map((item) => (
                                  <Link
                                    key={item.title}
                                    to="/library"
                                    className="group/row flex items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] hover:border-sky-400/30 transition-all"
                                  >
                                    <div className="flex items-center gap-3 min-w-0">
                                      <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 shrink-0">
                                        <FileText className="w-4 h-4" />
                                      </div>
                                      <div className="min-w-0">
                                        <p className="text-xs font-semibold text-white truncate">
                                          {item.title}
                                        </p>
                                        <p className="text-[11px] text-zinc-400 truncate">
                                          {item.meta}
                                        </p>
                                      </div>
                                    </div>
                                    <span className="px-2 py-0.5 rounded-md bg-white/[0.05] text-[10px] font-mono text-zinc-300 shrink-0">
                                      {item.badge}
                                    </span>
                                  </Link>
                                ))}
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-1 text-xs">
                              <span className="text-[11px] text-zinc-400">
                                Click MCA or MBA to preview semester vaults
                              </span>
                              <Link
                                to="/library"
                                className="inline-flex items-center gap-1 font-semibold text-sky-400 hover:text-sky-300"
                              >
                                <span>Browse Archives</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </motion.div>
                        )}

                        {activePreview === 'business' && (
                          <motion.div
                            key="business"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -8 }}
                            transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                            className="space-y-3"
                          >
                            <div className="rounded-2xl bg-[#050810] border border-amber-500/20 p-4 space-y-3.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                                    <Briefcase className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <p className="text-xs font-bold text-white">
                                      VoltRide Mobility Case
                                    </p>
                                    <p className="text-[11px] text-zinc-400">
                                      Test an executive response below
                                    </p>
                                  </div>
                                </div>
                                <span className="px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 font-mono text-[10px] font-bold">
                                  MBA SIM
                                </span>
                              </div>

                              {/* Interactive Decision Buttons */}
                              <div className="grid grid-cols-2 gap-2">
                                {Object.entries(BUSINESS_DECISIONS).map(([key, opt]) => (
                                  <button
                                    key={key}
                                    type="button"
                                    onClick={() => {
                                      setBizChoice(key);
                                      setAutoCycleLocked(true);
                                    }}
                                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${bizChoice === key
                                        ? 'bg-amber-500/15 border-amber-400/45 text-white'
                                        : 'bg-white/[0.025] border-white/[0.07] text-zinc-400 hover:text-zinc-200'
                                      }`}
                                  >
                                    <span className="text-[11px] font-bold block truncate">
                                      {opt.label}
                                    </span>
                                    <span className="text-[10px] text-zinc-400 block truncate">
                                      {opt.tag}
                                    </span>
                                  </button>
                                ))}
                              </div>

                              <div className="grid grid-cols-3 gap-2.5">
                                {currentBiz.metrics.map((metric) => (
                                  <div
                                    key={metric.label}
                                    className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] space-y-2"
                                  >
                                    <div>
                                      <span className="text-[10px] text-zinc-400 block">
                                        {metric.label}
                                      </span>
                                      <span className="text-xs font-bold text-white font-mono">
                                        {metric.val}
                                      </span>
                                    </div>
                                    <div className="h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
                                      <motion.div
                                        animate={{ width: `${metric.pct}%` }}
                                        transition={{ duration: 0.45, ease: EASE_SMOOTH }}
                                        className={`h-full rounded-full ${metric.bar}`}
                                      />
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <p className="text-[11.5px] text-zinc-300 leading-relaxed">
                                {currentBiz.summary}
                              </p>
                            </div>

                            <div className="flex items-center justify-between pt-1 text-xs">
                              <span className="text-[11px] text-zinc-400">
                                Click decisions to simulate company metrics
                              </span>
                              <Link
                                to="/business-lab"
                                className="inline-flex items-center gap-1 font-semibold text-amber-400 hover:text-amber-300"
                              >
                                <span>Enter Business Studio</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </Link>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </motion.div>

                {/* Right 5 Cols: Multi-Pose Scholar Owl Studio Card */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: 0.08, ease: EASE_SMOOTH }}
                  className="lg:col-span-5 rounded-3xl bg-[#050912]/95 border border-indigo-400/20 p-5 sm:p-6 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.08)] flex flex-col justify-between gap-5 relative overflow-hidden"
                >
                  <div
                    className="pointer-events-none absolute -top-20 -right-20 w-72 h-72 rounded-full opacity-55 transition-all duration-700"
                    style={{ background: currentOwlMeta.auraStyle }}
                  />

                  <div className="relative z-10 space-y-4">
                    {/* Header Pill + Pose Switcher */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono uppercase tracking-wider text-indigo-300 font-semibold">
                        SANKALP AI Modes
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${currentOwlMeta.pillClass}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${currentOwlMeta.dotClass}`} />
                        <span>{currentOwlMeta.status}</span>
                      </span>
                    </div>

                    {/* Centered Large Unboxed Transparent SANKALP Pose Stage */}
                    <div className="flex justify-center py-1">
                      <motion.div
                        whileHover={{ scale: 1.03 }}
                        onClick={() => {
                          setOwlLocked(true);
                          const idx = OWL_MASCOT_MODES.findIndex((m) => m.id === activeOwlMode);
                          setActiveOwlMode(OWL_MASCOT_MODES[(idx + 1) % OWL_MASCOT_MODES.length].id);
                        }}
                        className="relative w-[228px] h-[228px] sm:w-[264px] sm:h-[264px] cursor-pointer select-none"
                        title="Click to switch SANKALP AI mode"
                      >
                        <AnimatePresence mode="wait">
                          <motion.img
                            key={currentOwlMeta.id}
                            src={currentOwlMeta.image}
                            alt={`SANKALP AI - ${currentOwlMeta.label}`}
                            initial={{ opacity: 0, scale: 0.94 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                            className="w-full h-full object-contain drop-shadow-[0_18px_38px_rgba(99,102,241,0.22)]"
                          />
                        </AnimatePresence>
                      </motion.div>
                    </div>

                    {/* Pose Switcher Pills */}
                    <div className="grid grid-cols-3 gap-1.5">
                      {OWL_MASCOT_MODES.map((mode) => {
                        const isActive = activeOwlMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => {
                              setActiveOwlMode(mode.id);
                              setOwlLocked(true);
                            }}
                            className={`px-2.5 py-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer border truncate flex items-center justify-center gap-1.5 ${
                              isActive
                                ? 'bg-white text-zinc-950 border-white shadow-sm'
                                : 'bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 border-white/[0.09]'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${mode.dotClass}`} />
                            <span className="truncate">{mode.label.split(' ')[0]}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Active Mode Copy */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={currentOwlMeta.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                        className="p-3.5 rounded-2xl bg-black/45 border border-white/[0.07] space-y-1.5"
                      >
                        <h3 className="font-display text-sm sm:text-base font-bold text-white leading-snug">
                          {currentOwlMeta.title}
                        </h3>
                        <p className="text-[11.5px] text-zinc-400 leading-relaxed line-clamp-2">
                          {currentOwlMeta.desc}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  <div className="relative z-10 flex items-center justify-between gap-3 pt-1">
                    <Link
                      to={currentOwlMeta.to}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-zinc-100 text-zinc-950 text-xs font-bold transition-all"
                    >
                      <span>{currentOwlMeta.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>

                    <Link
                      to="/guide"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                      <span>Handbook</span>
                    </Link>
                  </div>
                </motion.div>
              </div>
            </div>

            {/* 2B. DEGREE PATHWAY BAND (#programs) */}
            <motion.div
              id="programs"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="scroll-mt-24 rounded-3xl bg-[#050912]/90 border border-sky-300/[0.12] p-6 sm:p-8 lg:p-10 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(255,255,255,0.08)]"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 pb-6 border-b border-white/[0.08]">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-sky-300">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Tailored By Program</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                    Start Directly With Your Course
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
                    {currentDegree.summary}
                  </p>
                </div>

                {/* Course Toggle Pill Switcher */}
                <div className="inline-flex self-start md:self-auto items-center gap-1 p-1.5 rounded-full bg-black/60 border border-white/[0.1]">
                  {['MCA', 'MBA'].map((deg) => {
                    const isActive = activeDegree === deg;
                    return (
                      <button
                        key={deg}
                        type="button"
                        onClick={() => setActiveDegree(deg)}
                        className={`relative px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${isActive ? 'text-zinc-950' : 'text-zinc-400 hover:text-white'
                          }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="degree-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-white shadow-sm"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          <GraduationCap className="w-3.5 h-3.5" />
                          <span>
                            {deg} ({DEGREE_TRACKS[deg].code})
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeDegree}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: EASE_SMOOTH }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6"
                >
                  {currentDegree.steps.map((step) => (
                    <Link
                      key={step.num}
                      to={step.to}
                      className="group p-5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.07] hover:border-sky-400/30 transition-all duration-300 flex flex-col justify-between gap-4 hover:-translate-y-0.5"
                    >
                      <div className="space-y-2">
                        <span className="text-[11px] font-mono font-semibold text-sky-400/80">
                          STEP {step.num}
                        </span>
                        <h3 className="font-display text-base font-bold text-white">
                          {step.title}
                        </h3>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${step.accent}`}
                      >
                        <span>{step.cta}</span>
                        <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </span>
                    </Link>
                  ))}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </div>
        </section>

        {/* WAVE JOINT 2: Midnight Navy (#09111f) -> Obsidian Void (#040508) */}
        <WaveJoint topBg="#09111f" bottomBg="#040508" rimColor="#0f3d33" variant="b" />

        {/* SECTION 3: CORE WORKSPACES BENTO GRID (#040508) */}
        <section id="workspaces" className="relative bg-[#040508] py-14 sm:py-20 scroll-mt-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-30">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, ease: EASE_SMOOTH }}
              className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10"
            >
              <div>
                <span className="text-xs font-mono uppercase tracking-widest text-emerald-400/90 block mb-2">
                  Workspaces
                </span>
                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                  Everything You Need. Nothing Extra.
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-md leading-relaxed">
                Focused workspaces built to handle lab coding, past papers, syllabi, and semester practice without distractions.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-6 gap-4 sm:gap-5">
              {/* Bento 1: Coding Lab (Span 4) */}
              <SpotlightCard
                className="md:col-span-4 p-6 sm:p-7"
                spotlightColor="rgba(16, 185, 129, 0.14)"
                delay={0.04}
              >
                <Link to="/coding-lab" className="flex flex-col justify-between h-full gap-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-3 max-w-lg">
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-mono font-semibold">
                        <Terminal className="w-3.5 h-3.5" />
                        <span>INTERACTIVE IDE</span>
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight">
                        Coding Lab &amp; DSA Practice
                      </h3>
                      <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                        Compile and run programs directly in the browser with live terminal inputs, one-click formatting, QR classroom sharing, and 18+ university DSA challenges.
                      </p>
                    </div>

                    <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-zinc-300 group-hover:bg-emerald-400 group-hover:text-zinc-950 group-hover:border-emerald-300 transition-all shrink-0">
                      <ArrowUpRight className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/[0.07]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {['C (GCC 14)', 'C++', 'Python 3', 'Java 17', 'JS / TS'].map((lang) => (
                        <span
                          key={lang}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.07] text-[11px] font-mono text-zinc-300"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-emerald-400 inline-flex items-center gap-1">
                      <Play className="w-3 h-3 fill-current" />
                      <span>Open Coding Lab</span>
                    </span>
                  </div>
                </Link>
              </SpotlightCard>

              {/* Bento 2: Business Lab (Span 2) */}
              <SpotlightCard
                className="md:col-span-2 p-6 sm:p-7"
                spotlightColor="rgba(245, 158, 11, 0.14)"
                delay={0.08}
              >
                <Link to="/business-lab" className="flex flex-col justify-between h-full gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[11px] font-mono font-semibold">
                        <Briefcase className="w-3.5 h-3.5" />
                        <span>MBA STUDIO</span>
                      </div>
                      <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-zinc-300 group-hover:bg-amber-400 group-hover:text-zinc-950 transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                      Business Case War Room
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      Step into boardroom dilemmas with dynamic cash runway, brand trust, and strategic outcome modeling.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs font-semibold text-amber-400">
                    <span>Executive Simulations</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </SpotlightCard>

              {/* Bento 3: Library & Syllabus (Span 2) */}
              <SpotlightCard
                className="md:col-span-2 p-6 sm:p-7"
                spotlightColor="rgba(56, 189, 248, 0.14)"
                delay={0.12}
              >
                <Link to="/library" className="flex flex-col justify-between h-full gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-500/25 flex items-center justify-center text-sky-400">
                        <BookOpen className="w-4.5 h-4.5" />
                      </div>
                      <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-zinc-300 group-hover:bg-white group-hover:text-zinc-950 transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                      Papers &amp; Syllabus Library
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      Official 2026–2027 course syllabi, prescribed textbooks, and organized 5-year exam archives.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs font-semibold text-sky-400">
                    <span>Browse Library</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </SpotlightCard>

              {/* Bento 4: 5-Year Master Paper (Span 2) */}
              <SpotlightCard
                className="md:col-span-2 p-6 sm:p-7"
                spotlightColor="rgba(129, 140, 248, 0.14)"
                delay={0.16}
              >
                <Link to="/predictions" className="flex flex-col justify-between h-full gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-400">
                        <TrendingUp className="w-4.5 h-4.5" />
                      </div>
                      <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-zinc-300 group-hover:bg-white group-hover:text-zinc-950 transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                      5-Year Master Papers
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      Section A, B &amp; C practice papers compiled from recurring university exam patterns, ready to print as PDF.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs font-semibold text-indigo-400">
                    <span>Open Master Papers</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </SpotlightCard>

              {/* Bento 5: Mock Tests & Quick Revision (Span 2) */}
              <SpotlightCard
                className="md:col-span-2 p-6 sm:p-7"
                spotlightColor="rgba(168, 85, 247, 0.14)"
                delay={0.2}
              >
                <Link to="/tests" className="flex flex-col justify-between h-full gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
                        <ClipboardCheck className="w-4.5 h-4.5" />
                      </div>
                      <div className="w-9 h-9 rounded-full bg-white/[0.04] border border-white/[0.1] flex items-center justify-center text-zinc-300 group-hover:bg-white group-hover:text-zinc-950 transition-all">
                        <ArrowUpRight className="w-4 h-4" />
                      </div>
                    </div>
                    <h3 className="font-display text-lg sm:text-xl font-bold text-white tracking-tight">
                      Timed Mock Tests
                    </h3>
                    <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                      Test exam readiness under timed university patterns alongside quick topic drills and revision sheets.
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between text-xs font-semibold text-purple-400">
                    <span>Take Mock Test</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </SpotlightCard>
            </div>

            {/* Clean Quick-Access Tool Pill Strip */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.15, ease: EASE_SMOOTH }}
              className="mt-5 p-3 sm:p-3.5 rounded-full bg-[#0b101b]/70 border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 px-5"
            >
              <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                Quick Tools
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {SECONDARY_TOOLS.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <Link
                      key={tool.to}
                      to={tool.to}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/[0.07] hover:border-white/[0.2] text-xs font-medium text-zinc-300 hover:text-white transition-all hover:-translate-y-0.5"
                    >
                      <Icon className="w-3.5 h-3.5 text-zinc-400" />
                      <span>{tool.label}</span>
                    </Link>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </section>

        {/* WAVE JOINT 3: Obsidian Void (#040508) -> Warm Charcoal Slate (#0c111d) */}
        <WaveJoint topBg="#040508" bottomBg="#0c111d" rimColor="#402b12" variant="c" />

        {/* SECTION 4: ABOUT THE CREATOR (#0c111d) */}
        <section id="creator" className="relative bg-[#0c111d] py-14 sm:py-20 scroll-mt-24">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-30">
            <SpotlightCard
              className="p-6 sm:p-10 lg:p-12 bg-[#070b14]/80 border-amber-200/[0.1]"
              spotlightColor="rgba(245, 158, 11, 0.12)"
              delay={0.05}
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
                {/* Portrait Frame with Soft Warm Backlight */}
                <div className="md:col-span-4 lg:col-span-3 flex flex-col items-center md:items-start">
                  <div className="relative group/avatar">
                    <div
                      className="pointer-events-none absolute -inset-5 rounded-3xl opacity-75 group-hover/avatar:opacity-100 transition-opacity duration-500"
                      style={{
                        background:
                          'radial-gradient(closest-side, rgba(245,158,11,0.25), rgba(255,255,255,0.06) 55%, transparent)',
                      }}
                    />
                    <div className="relative w-36 h-44 sm:w-44 sm:h-52 rounded-2xl overflow-hidden border border-white/[0.16] bg-zinc-900 p-1.5 shadow-[0_24px_50px_-15px_rgba(0,0,0,0.9)]">
                      <img
                        src="/sameer.png"
                        alt="Sameer Singh  Creator of SANKALP"
                        width="176"
                        height="208"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-top rounded-xl transition-transform duration-500 group-hover/avatar:scale-[1.03]"
                      />
                    </div>
                  </div>
                </div>

                {/* Editorial Creator Details */}
                <div className="md:col-span-8 lg:col-span-9 space-y-4 text-center md:text-left">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                    <span className="text-[11px] font-mono uppercase tracking-widest text-amber-300/90">
                      About the Creator
                    </span>
                    <span className="text-zinc-600 hidden sm:inline">•</span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-white/[0.05] border border-white/[0.1] text-[11px] font-medium text-zinc-200">
                      <GraduationCap className="w-3 h-3 text-amber-400" />
                      <span>St. John&apos;s College, Agra</span>
                    </span>
                  </div>

                  <div>
                    <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      Sameer Singh
                    </h2>
                    <p className="text-xs sm:text-sm font-medium text-amber-300/90 mt-0.5">
                      Creator &amp; Platform Architect
                    </p>
                  </div>

                  <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-2xl mx-auto md:mx-0">
                    &ldquo;Built at St. John&apos;s College, Agra to give students one calm, structured workspacebringing together official syllabi, 5-year question archives, live browser coding labs, and practical business simulations without unnecessary friction.&rdquo;
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-white/[0.08] text-left">
                    <div className="p-3.5 rounded-2xl bg-white/[0.025] border border-white/[0.07]">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mb-1">
                        Institution
                      </span>
                      <p className="text-xs font-semibold text-white">
                        St. John&apos;s College, Agra
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white/[0.025] border border-white/[0.07]">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mb-1">
                        Built For
                      </span>
                      <p className="text-xs font-semibold text-white">
                        MCA (BMC) &amp; MBA (BMB)
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="group/mail p-3.5 rounded-2xl bg-white/[0.025] hover:bg-white/[0.07] border border-white/[0.07] hover:border-amber-300/35 transition-all flex items-center justify-between gap-2 text-left cursor-pointer"
                      title="Click to copy support email"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 block mb-1">
                          {emailCopied ? 'Copied to Clipboard' : 'Direct Contact'}
                        </span>
                        <p className="text-xs font-semibold text-white truncate">
                          study.sankalp.ai@gmail.com
                        </p>
                      </div>
                      {emailCopied ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-zinc-400 group-hover/mail:text-white shrink-0" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </section>

        {/* WAVE JOINT 4: Charcoal Slate (#0c111d) -> Obsidian Base (#040508) */}
        <WaveJoint topBg="#0c111d" bottomBg="#040508" rimColor="#182a45" variant="a" />

        {/* SECTION 5: REFINED LAUNCH BANNER & FOOTER (#040508) */}
        <section className="relative bg-[#040508] pt-12 pb-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 relative z-30">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: EASE_SMOOTH }}
              className="relative rounded-3xl bg-gradient-to-b from-[#0d1424] via-[#070b12] to-[#040508] border border-white/[0.1] p-8 sm:p-12 lg:p-14 text-center overflow-hidden shadow-[inset_0_1px_0_rgba(255,255,255,0.09)]"
            >
              <div
                className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 w-[620px] h-[260px] rounded-full"
                style={{
                  background:
                    'radial-gradient(closest-side, rgba(56,189,248,0.14), rgba(56,189,248,0.03) 55%, transparent)',
                }}
              />

              <div className="relative z-10 max-w-xl mx-auto space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/[0.05] border border-white/[0.1] text-[11px] font-medium text-zinc-300">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Direct Browser Access • No Account Required</span>
                </div>

                <h2 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
                  Ready to Prepare With Clarity?
                </h2>

                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Open the full study desk, launch the live code compiler, or browse your semester archives in seconds.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                  <Link
                    to="/dashboard"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white hover:bg-zinc-100 text-zinc-950 text-sm font-bold shadow-[0_12px_30px_-8px_rgba(255,255,255,0.3)] transition-all hover:-translate-y-0.5"
                  >
                    <span>Open Study Desk</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <Link
                    to="/guide"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.12] text-zinc-200 text-sm font-semibold transition-all"
                  >
                    <BookOpen className="w-4 h-4 text-zinc-400" />
                    <span>Read Student Guide</span>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* STREAMLINED EDITORIAL FOOTER */}
        <footer className="relative z-30 border-t border-white/[0.08] bg-[#040508] overflow-hidden">
                  {/* Bottom-Centered Face & Chest SANKALP Background (Desktop Center Corridor) */}
          <div className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0 hidden md:block">
            <div
              className="absolute left-1/2 -translate-x-1/2 bottom-0 w-96 h-72 rounded-full blur-3xl opacity-55"
              style={{
                background:
                  'radial-gradient(closest-side, rgba(99,102,241,0.24), rgba(56,189,248,0.08) 58%, transparent)',
              }}
            />
            <div
              className="absolute left-1/2 -translate-x-1/2 -bottom-5 sm:-bottom-7 w-[270px] sm:w-[320px] md:w-[350px] aspect-square opacity-[0.54]"
              style={{
                maskImage:
                  'linear-gradient(to top, transparent 3%, rgba(0,0,0,0.74) 22%, black 52%)',
                WebkitMaskImage:
                  'linear-gradient(to top, transparent 3%, rgba(0,0,0,0.74) 22%, black 52%)',
              }}
            >
              <img
                src="/mascot/owl-portrait.png"
                alt=""
                aria-hidden="true"
                className="w-full h-full object-contain drop-shadow-[0_14px_34px_rgba(99,102,241,0.2)]"
              />
            </div>
            <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#040508] via-[#040508]/60 to-transparent" />
          </div>

          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start pb-10 border-b border-white/[0.08]">
              <div className="md:col-span-4 space-y-4">
                <Link to="/" className="inline-flex items-center gap-3 group">
                  <div className="w-9 h-9 rounded-full bg-white/[0.06] border border-white/[0.12] flex items-center justify-center text-white">
                    <BrandMark className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="font-display font-bold text-base text-white tracking-tight block">
                      SANKALP
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      University Academic Workspace
                    </span>
                  </div>
                </Link>

                <p className="text-xs text-zinc-400 leading-relaxed max-w-sm">
                  Organized university question archives, official course syllabi, interactive code labs, and executive case practice for MCA and MBA students.
                </p>

                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-zinc-300">
                  <GraduationCap className="w-3.5 h-3.5 text-zinc-400" />
                  <span>St. John&apos;s College, Agra</span>
                </div>
              </div>

              {/* Open Center Window for Bottom-Anchored Background Portrait */}
              <div className="hidden md:block md:col-span-4" aria-hidden="true" />

              <div className="md:col-span-4 grid grid-cols-2 gap-6">
                <div className="space-y-3.5">
                  <h4 className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 font-semibold">
                    Workspaces
                  </h4>
                  <ul className="space-y-2 text-xs text-zinc-300">
                    <li>
                      <Link to="/dashboard" className="hover:text-white transition-colors">
                        Study Desk
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/coding-lab"
                        className="text-emerald-400 hover:text-emerald-300 transition-colors font-medium"
                      >
                        Coding Lab
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/business-lab"
                        className="text-amber-400 hover:text-amber-300 transition-colors font-medium"
                      >
                        Business Studio
                      </Link>
                    </li>
                    <li>
                      <Link to="/library" className="hover:text-white transition-colors">
                        Papers &amp; Syllabus
                      </Link>
                    </li>
                    <li>
                      <Link to="/predictions" className="hover:text-white transition-colors">
                        Master Papers
                      </Link>
                    </li>
                    <li>
                      <Link to="/tests" className="hover:text-white transition-colors">
                        Mock Tests
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="space-y-3.5">
                  <h4 className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 font-semibold">
                    Resources
                  </h4>
                  <ul className="space-y-2 text-xs text-zinc-300">
                    <li>
                      <Link to="/guide" className="hover:text-white transition-colors">
                        Student User Guide
                      </Link>
                    </li>
                    <li>
                      <Link to="/privacy" className="hover:text-white transition-colors">
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link to="/terms" className="hover:text-white transition-colors">
                        Terms &amp; Conditions
                      </Link>
                    </li>
                    <li className="pt-1">
                      <a
                        href="mailto:study.sankalp.ai@gmail.com"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/[0.09] text-zinc-200 transition-colors"
                      >
                        <Mail className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        <span>Support</span>
                      </a>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Mobile Bottom-Anchored Portrait (Visible cleanly above divider on small screens) */}
              <div className="md:hidden flex justify-center relative pt-3 -mb-10 overflow-hidden select-none">
                <div
                  className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-60 h-44 rounded-full blur-2xl opacity-55"
                  style={{
                    background:
                      'radial-gradient(closest-side, rgba(99,102,241,0.22), rgba(56,189,248,0.08) 58%, transparent)',
                  }}
                />
                <div
                  className="relative w-52 h-52 -mb-6"
                  style={{
                    maskImage:
                      'linear-gradient(to top, transparent 4%, rgba(0,0,0,0.76) 24%, black 52%)',
                    WebkitMaskImage:
                      'linear-gradient(to top, transparent 4%, rgba(0,0,0,0.76) 24%, black 52%)',
                  }}
                >
                  <img
                    src="/mascot/owl-portrait.png"
                    alt="SANKALP AI"
                    className="w-full h-full object-contain drop-shadow-[0_14px_30px_rgba(99,102,241,0.22)]"
                  />
                </div>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-zinc-500">
              <p>
                &copy; {new Date().getFullYear()} SANKALP. Crafted for university students at St. John&apos;s College, Agra.
              </p>
              <div className="flex items-center gap-4">
                <Link to="/dashboard" className="hover:text-zinc-300 transition-colors">
                  Study Desk
                </Link>
                <Link to="/coding-lab" className="hover:text-zinc-300 transition-colors">
                  Coding Lab
                </Link>
                <a
                  href="#creator"
                  onClick={(e) => scrollToSection(e, '#creator', 'creator')}
                  className="hover:text-zinc-300 transition-colors"
                >
                  Creator
                </a>
                <Link to="/guide" className="hover:text-zinc-300 transition-colors">
                  Guide
                </Link>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
