import React, { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Code2,
  Play,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Circle,
  Copy,
  Check,
  Lightbulb,
  Eye,
  EyeOff,
  Sparkles,
  ListChecks,
  Terminal,
  AlertCircle,
  Compass,
  Wrench,
  ListOrdered,
  Bot,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function LearningLessonPanel({
  languageLabel,
  trackTitle,
  lessons = [],
  activeLesson,
  activeLessonIndex = 0,
  completedLessonIds = [],
  onSelectLessonByIndex,
  onOpenLessonBrowser,
  onToggleLessonComplete,
  onLoadCodeInEditor,
  onLoadAndRunCode,
  onAskAiTutor,
}) {
  const [subTab, setSubTab] = useState('concept'); // 'concept' | 'example' | 'practice'
  const [practiceFilter, setPracticeFilter] = useState('All');
  const [completedProgramIds, setCompletedProgramIds] = useState(() => {
    try {
      const saved = localStorage.getItem('sankalp_completed_practice_programs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [copiedId, setCopiedId] = useState(null);
  const [openSteps, setOpenSteps] = useState({});
  const [openHints, setOpenHints] = useState({});
  const [openSolutions, setOpenSolutions] = useState({});
  const scrollBodyRef = useRef(null);

  useEffect(() => {
    setSubTab('concept');
    setPracticeFilter('All');
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [activeLesson?.id]);

  const toggleProgramDone = (progId) => {
    setCompletedProgramIds((prev) => {
      const exists = prev.includes(progId);
      const next = exists ? prev.filter((id) => id !== progId) : [...prev, progId];
      try {
        localStorage.setItem('sankalp_completed_practice_programs', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const switchSubTab = (tab) => {
    setSubTab(tab);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  };

  if (!activeLesson) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-white dark:bg-[#0a0a0a] rounded-xl border border-gray-200 dark:border-neutral-800 text-gray-500">
        <BookOpen className="w-10 h-10 text-gray-300 dark:text-neutral-700 mb-3" />
        <p className="text-sm font-bold text-gray-900 dark:text-white">No Lessons Available</p>
      </div>
    );
  }

  const isCompleted = completedLessonIds.includes(activeLesson.id);
  const totalLessons = lessons.length;
  const completedCount = lessons.filter((l) => completedLessonIds.includes(l.id)).length;
  const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const handleCopy = async (text, key) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      toast.success('Copied to clipboard');
      setTimeout(() => setCopiedId(null), 1600);
    } catch (_) {}
  };

  const levelBadgeClass =
    activeLesson.level === 'Beginner'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
      : activeLesson.level === 'Intermediate'
      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
      : 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800/60';

  return (
    <div className="w-full h-full flex flex-col bg-white dark:bg-[#0a0a0a] rounded-xl border border-gray-200/85 dark:border-neutral-800/85 overflow-hidden shadow-2xs dark:shadow-xl">
      {/* ============================================================ */}
      {/* TOP LESSON HEADER & PROGRESS                                 */}
      {/* ============================================================ */}
      <div className="p-2.5 sm:p-3 bg-gray-50/95 dark:bg-[#101218] border-b border-gray-200/85 dark:border-neutral-800/85 space-y-2 shrink-0">
        {/* Top Row: Lesson Catalog Button & Prev/Next Controls */}
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onOpenLessonBrowser}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:border-indigo-400 transition-colors cursor-pointer"
          >
            <ListChecks className="w-3.5 h-3.5" />
            <span>
              All {languageLabel?.split(' ')[0]} Lessons ({totalLessons})
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={activeLessonIndex <= 0}
              onClick={() => onSelectLessonByIndex(activeLessonIndex - 1)}
              className="p-1.5 rounded-lg bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-35 cursor-pointer"
              title="Previous Lesson"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono font-bold text-gray-500 dark:text-gray-400 px-1">
              {activeLessonIndex + 1}/{totalLessons}
            </span>
            <button
              type="button"
              disabled={activeLessonIndex >= totalLessons - 1}
              onClick={() => onSelectLessonByIndex(activeLessonIndex + 1)}
              className="p-1.5 rounded-lg bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-35 cursor-pointer"
              title="Next Lesson"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Title & Completion Toggle */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {activeLesson.number === 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-950/60 dark:text-cyan-300 dark:border-cyan-800/60">
                  Start Here • Zero Coding
                </span>
              )}
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${levelBadgeClass}`}>
                {activeLesson.level}
              </span>
              <span className="text-[10px] font-semibold text-gray-400">
                Lesson {activeLesson.number} • {activeLesson.duration}
              </span>
            </div>
            <h2 className="md:font-display text-sm sm:text-base font-extrabold text-gray-950 dark:text-white leading-snug tracking-tight">
              {activeLesson.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onToggleLessonComplete(activeLesson.id)}
            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all shrink-0 cursor-pointer ${
              isCompleted
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                : 'bg-white dark:bg-neutral-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-neutral-800 hover:border-emerald-400'
            }`}
            title={isCompleted ? 'Marked Completed' : 'Mark Lesson Completed'}
          >
            {isCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
            <span>{isCompleted ? 'Done' : 'Mark Done'}</span>
          </button>
        </div>

        {/* Mini Language Progress Strip */}
        <div className="flex items-center gap-2 pt-0.5">
          <div className="flex-1 h-1.5 bg-gray-200 dark:bg-neutral-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-[10px] font-mono font-bold text-gray-500 dark:text-gray-400 shrink-0">
            {completedCount}/{totalLessons} Done
          </span>
        </div>

        {/* Sub-Tabs: Concept & Syntax | Example Code | Practice Programs */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-gray-200/70 dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => switchSubTab('concept')}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
              subTab === 'concept'
                ? 'bg-white dark:bg-neutral-800 text-gray-950 dark:text-white shadow-2xs'
                : 'text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="truncate">Concept &amp; Syntax</span>
          </button>

          <button
            type="button"
            onClick={() => switchSubTab('example')}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
              subTab === 'example'
                ? 'bg-white dark:bg-neutral-800 text-gray-950 dark:text-white shadow-2xs'
                : 'text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span className="truncate">Example</span>
          </button>

          <button
            type="button"
            onClick={() => switchSubTab('practice')}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
              subTab === 'practice'
                ? 'bg-white dark:bg-neutral-800 text-gray-950 dark:text-white shadow-2xs'
                : 'text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">
              Practice ({activeLesson.practicePrograms?.length || 0})
            </span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* SCROLLABLE LESSON BODY                                       */}
      {/* ============================================================ */}
      <div ref={scrollBodyRef} className="flex-1 overflow-y-auto p-2.5 sm:p-3 space-y-3">
        {/* TAB 1: CONCEPT DEFINITION, RULES & SYNTAX */}
        {subTab === 'concept' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            {/* Definition */}
            <div className="p-3.5 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-200/80 dark:border-indigo-900/50 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block">
                  Simple Definition
                </span>
                {onAskAiTutor && (
                  <button
                    type="button"
                    onClick={() => onAskAiTutor(null)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white dark:bg-indigo-950 border border-indigo-200 dark:border-indigo-800 text-[10px] font-bold text-indigo-700 dark:text-indigo-300 hover:border-indigo-400 cursor-pointer"
                    title="Ask AI Tutor to explain this topic even more simply"
                  >
                    <Bot className="w-3 h-3" />
                    <span>Explain Simply (AI)</span>
                  </button>
                )}
              </div>
              <p className="text-xs sm:text-[13px] text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
                {activeLesson.definition}
              </p>
            </div>

            {/* Real-Life Analogy for Zero-Code Learners */}
            {activeLesson.analogy && (
              <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-900/50 space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Real-Life Example (No Coding Needed)</span>
                </span>
                <p className="text-xs sm:text-[13px] text-gray-800 dark:text-gray-200 leading-relaxed">
                  {activeLesson.analogy}
                </p>
              </div>
            )}

            {/* Why Do Programmers Use This? */}
            {activeLesson.whyWeNeedIt && (
              <div className="p-3 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/70 dark:border-emerald-900/50 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                  Why Do We Need This?
                </span>
                <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                  {activeLesson.whyWeNeedIt}
                </p>
              </div>
            )}

            {/* Key Rules & Mistakes to Avoid */}
            {activeLesson.keyPoints?.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-neutral-900/70 border border-gray-200 dark:border-neutral-800 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                  <span>Key Points &amp; Beginner Rules</span>
                </span>
                <ul className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300">
                  {activeLesson.keyPoints.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-indigo-500 font-bold mt-0.5">•</span>
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Proper Syntax Block */}
            <div className="rounded-2xl border border-gray-200 dark:border-neutral-800 overflow-hidden bg-white dark:bg-[#0d0d0d]">
              <div className="px-3.5 py-2 bg-gray-100 dark:bg-[#161616] border-b border-gray-200 dark:border-neutral-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold text-gray-800 dark:text-gray-200">
                  {activeLesson.syntaxTitle || 'Syntax Template'}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(activeLesson.syntax, 'syntax')}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-[10px] font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                >
                  {copiedId === 'syntax' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === 'syntax' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-3.5 text-xs font-mono text-gray-900 dark:text-emerald-300 overflow-x-auto leading-relaxed bg-gray-50/70 dark:bg-black/80">
                <code>{activeLesson.syntax}</code>
              </pre>
            </div>

            {/* Line-by-Line Syntax Breakdown */}
            {activeLesson.syntaxBreakdown?.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-gray-500 dark:text-gray-400 block px-0.5">
                  Syntax Explained Step-by-Step
                </span>
                <div className="space-y-1.5">
                  {activeLesson.syntaxBreakdown.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-gray-50 dark:bg-neutral-900/60 border border-gray-200/80 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3"
                    >
                      <code className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 shrink-0 self-start">
                        {item.token}
                      </code>
                      <span className="text-xs text-gray-600 dark:text-gray-300 leading-snug">
                        {item.desc}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Common Beginner Mistakes & Fixes */}
            {activeLesson.commonErrors?.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5 px-0.5">
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Common Beginner Errors &amp; Quick Fixes</span>
                </span>
                <div className="space-y-2">
                  {activeLesson.commonErrors.map((err, eIdx) => (
                    <div
                      key={eIdx}
                      className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/50 space-y-1 text-xs"
                    >
                      <div className="font-bold text-rose-700 dark:text-rose-300">
                        Mistake: <code className="font-mono">{err.mistake}</code>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 leading-snug">
                        <strong className="text-gray-800 dark:text-gray-200">Why:</strong> {err.why}
                      </p>
                      <p className="text-emerald-700 dark:text-emerald-300 leading-snug">
                        <strong>Fix:</strong> {err.fix}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Bottom Jump Actions */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => switchSubTab('example')}
                className="flex-1 py-2 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>See Working Example</span>
              </button>
              <button
                type="button"
                onClick={() => switchSubTab('practice')}
                className="flex-1 py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Practice Programs →</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: WORKING EXAMPLE & TRY IN EDITOR */}
        {subTab === 'example' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="space-y-1">
              <h3 className="text-sm font-extrabold text-gray-950 dark:text-white">
                {activeLesson.exampleTitle}
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                {activeLesson.exampleExplanation}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 dark:border-neutral-800 overflow-hidden">
              <div className="px-3.5 py-2 bg-gray-100 dark:bg-[#161616] border-b border-gray-200 dark:border-neutral-800 flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono font-bold text-gray-600 dark:text-gray-300">
                  Working Code Example
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(activeLesson.exampleCode, 'example')}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-[10px] font-bold text-gray-600 dark:text-gray-300 cursor-pointer"
                >
                  {copiedId === 'example' ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedId === 'example' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
              <pre className="p-3.5 text-xs font-mono text-gray-900 dark:text-gray-100 overflow-x-auto leading-relaxed bg-gray-50/70 dark:bg-black/80">
                <code>{activeLesson.exampleCode}</code>
              </pre>
            </div>

            {activeLesson.expectedOutput && (
              <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/20 p-3 space-y-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block">
                  Sample Terminal Output
                </span>
                <pre className="text-xs font-mono text-gray-800 dark:text-emerald-200 whitespace-pre-wrap leading-relaxed">
                  {activeLesson.expectedOutput}
                </pre>
              </div>
            )}

            {/* Line-by-Line Plain English Walkthrough */}
            {activeLesson.lineByLine?.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block px-0.5">
                  Every Line Explained (Beginner Walkthrough)
                </span>
                <div className="rounded-2xl border border-gray-200 dark:border-neutral-800 overflow-hidden divide-y divide-gray-200/80 dark:divide-neutral-800 bg-gray-50/60 dark:bg-neutral-900/40">
                  {activeLesson.lineByLine.map((row, rIdx) => (
                    <div key={rIdx} className="p-2.5 space-y-1">
                      <code className="block text-[11px] font-mono font-bold text-indigo-700 dark:text-indigo-300 bg-indigo-50/70 dark:bg-indigo-950/50 px-2 py-1 rounded-md overflow-x-auto whitespace-pre">
                        {row.line}
                      </code>
                      <p className="text-xs text-gray-700 dark:text-gray-300 leading-snug px-0.5">
                        {row.meaning}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step-by-Step Dry Run / Memory Trace */}
            {activeLesson.dryRunSteps?.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-sky-50/60 dark:bg-sky-950/20 border border-sky-200/80 dark:border-sky-900/50 space-y-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-400 flex items-center gap-1.5">
                  <ListOrdered className="w-3.5 h-3.5" />
                  <span>How Computer Runs This Step-by-Step</span>
                </span>
                <ol className="space-y-1.5 text-xs text-gray-800 dark:text-gray-200">
                  {activeLesson.dryRunSteps.map((step, sIdx) => (
                    <li key={sIdx} className="flex items-start gap-2 leading-relaxed">
                      <span className="w-4 h-4 rounded-full bg-sky-100 dark:bg-sky-900 text-sky-700 dark:text-sky-300 text-[10px] font-extrabold flex items-center justify-center shrink-0 mt-0.5">
                        {sIdx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onLoadCodeInEditor(activeLesson.exampleCode, `Loaded example: ${activeLesson.exampleTitle}`)}
                className="py-2.5 px-3 rounded-xl bg-gray-100 dark:bg-neutral-900 hover:bg-gray-200 dark:hover:bg-neutral-800 border border-gray-200 dark:border-neutral-800 text-xs font-bold text-gray-900 dark:text-white flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Code2 className="w-3.5 h-3.5 text-indigo-500" />
                <span>Load into Editor</span>
              </button>

              <button
                type="button"
                onClick={() => onLoadAndRunCode(activeLesson.exampleCode)}
                className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Load &amp; Run Live</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => switchSubTab('practice')}
              className="w-full py-2 px-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Ready? Try Practice Programs ({activeLesson.practicePrograms?.length || 0}) →</span>
            </button>
          </div>
        )}

        {/* TAB 3: TOPIC PRACTICE PROGRAMS */}
        {subTab === 'practice' && (() => {
          const allPrograms = activeLesson.practicePrograms || [];
          const solvedInLesson = allPrograms.filter((p) => completedProgramIds.includes(p.id)).length;
          const visiblePrograms = allPrograms.filter((p) => {
            if (practiceFilter === 'Unsolved') return !completedProgramIds.includes(p.id);
            if (practiceFilter !== 'All') return p.difficulty === practiceFilter;
            return true;
          });

          return (
          <div className="space-y-3.5 animate-in fade-in duration-150">
            <div className="p-2.5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-200/70 dark:border-indigo-900/50 space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-indigo-900 dark:text-indigo-200">
                <span>Topic Practice Progress</span>
                <span className="font-mono text-indigo-700 dark:text-indigo-300">
                  {solvedInLesson} / {allPrograms.length} Solved
                </span>
              </div>
              <div className="flex items-center gap-1 flex-wrap">
                {['All', 'Easy', 'Medium', 'Unsolved'].map((flt) => (
                  <button
                    key={flt}
                    type="button"
                    onClick={() => setPracticeFilter(flt)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                      practiceFilter === flt
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white dark:bg-neutral-900 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-neutral-800'
                    }`}
                  >
                    {flt}
                    {flt === 'All' ? ` (${allPrograms.length})` : ''}
                  </button>
                ))}
              </div>
              <p className="text-[11px] font-medium text-indigo-900/80 dark:text-indigo-200/80 leading-relaxed">
                Click <strong>Solve in Editor</strong>, follow the commented steps inside the editor, then hit <strong>Run Code</strong>.
              </p>
            </div>

            {visiblePrograms.length === 0 ? (
              <div className="p-6 text-center rounded-2xl border border-dashed border-gray-200 dark:border-neutral-800 text-xs text-gray-500">
                No programs match "{practiceFilter}". Switch back to All to see every question.
              </div>
            ) : visiblePrograms.map((prog) => {
              const pIdx = allPrograms.findIndex((x) => x.id === prog.id);
              const isProgDone = completedProgramIds.includes(prog.id);
              const stepsVisible = !!openSteps[prog.id];
              const hintVisible = !!openHints[prog.id];
              const solVisible = !!openSolutions[prog.id];
              const diffStyle =
                prog.difficulty === 'Easy'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800'
                  : prog.difficulty === 'Medium'
                  ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800'
                  : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';

              return (
                <div
                  key={prog.id}
                  className={`p-3.5 rounded-2xl border space-y-2.5 transition-colors ${
                    isProgDone
                      ? 'bg-emerald-50/40 dark:bg-emerald-950/15 border-emerald-300/70 dark:border-emerald-800/60'
                      : 'bg-gray-50 dark:bg-neutral-900/60 border-gray-200 dark:border-neutral-800'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 block">
                        Program {pIdx + 1}
                      </span>
                      <h4 className="text-xs sm:text-sm font-extrabold text-gray-950 dark:text-white leading-snug">
                        {prog.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${diffStyle}`}>
                        {prog.difficulty}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleProgramDone(prog.id)}
                        className={`p-1 rounded-lg border transition-colors cursor-pointer ${
                          isProgDone
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-white dark:bg-neutral-900 text-gray-400 border-gray-200 dark:border-neutral-700 hover:text-emerald-500'
                        }`}
                        title={isProgDone ? 'Marked Solved' : 'Mark Program Solved'}
                      >
                        {isProgDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                    {prog.statement}
                  </p>

                  {/* Sample I/O */}
                  {(prog.sampleInput || prog.sampleOutput) && (
                    <div className="p-2.5 rounded-xl bg-white dark:bg-black border border-gray-200/80 dark:border-neutral-800 space-y-1 text-[11px] font-mono">
                      {prog.sampleInput && (
                        <div className="text-gray-500 dark:text-gray-400">
                          <strong className="text-gray-800 dark:text-gray-200">Input: </strong>
                          {prog.sampleInput.replace(/\n/g, ' | ')}
                        </div>
                      )}
                      {prog.sampleOutput && (
                        <div className="text-emerald-700 dark:text-emerald-400 whitespace-pre-wrap">
                          <strong className="text-gray-800 dark:text-gray-200">Expected Output:</strong>
                          {'\n'}
                          {prog.sampleOutput}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Step-by-Step Guide Box */}
                  {stepsVisible && prog.stepsToSolve?.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-sky-50/80 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60 text-xs text-sky-950 dark:text-sky-100 space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-sky-700 dark:text-sky-300 flex items-center gap-1">
                        <ListOrdered className="w-3.5 h-3.5" />
                        <span>Steps to Write This Code</span>
                      </span>
                      <ol className="space-y-1">
                        {prog.stepsToSolve.map((st, sIdx) => (
                          <li key={sIdx} className="flex items-start gap-1.5 leading-snug">
                            <span className="font-bold text-sky-600 dark:text-sky-400">{sIdx + 1}.</span>
                            <span>{st}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  {/* Hint Box */}
                  {hintVisible && prog.hint && (
                    <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                      <span>{prog.hint}</span>
                    </div>
                  )}

                  {/* Solution Preview */}
                  {solVisible && prog.solutionCode && (
                    <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 overflow-hidden bg-white dark:bg-black">
                      <div className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/50 border-b border-indigo-200/60 dark:border-indigo-900/60 flex items-center justify-between">
                        <span className="text-[10px] font-bold text-indigo-700 dark:text-indigo-300 uppercase">
                          Model Solution
                        </span>
                        <button
                          type="button"
                          onClick={() => onLoadAndRunCode(prog.solutionCode)}
                          className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3 h-3" /> Load &amp; Run Solution
                        </button>
                      </div>
                      <pre className="p-3 text-[11px] font-mono text-gray-800 dark:text-gray-200 overflow-x-auto leading-relaxed">
                        <code>{prog.solutionCode}</code>
                      </pre>
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onLoadCodeInEditor(prog.starterCode, `Loaded starter: ${prog.title}`)}
                      className="flex-1 min-w-[130px] py-2 px-3 rounded-xl bg-black dark:bg-white text-white dark:text-black text-[11px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Solve in Editor</span>
                    </button>

                    {prog.stepsToSolve?.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setOpenSteps((prev) => ({ ...prev, [prog.id]: !prev[prog.id] }))}
                        className="px-2.5 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-[11px] font-bold text-sky-600 dark:text-sky-400 flex items-center gap-1 cursor-pointer"
                      >
                        <ListOrdered className="w-3.5 h-3.5" />
                        <span>Steps</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setOpenHints((prev) => ({ ...prev, [prog.id]: !prev[prog.id] }))}
                      className="px-2.5 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1 cursor-pointer"
                    >
                      <Lightbulb className="w-3.5 h-3.5" />
                      <span>Hint</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setOpenSolutions((prev) => ({ ...prev, [prog.id]: !prev[prog.id] }))}
                      className="px-2.5 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-[11px] font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1 cursor-pointer"
                    >
                      {solVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{solVisible ? 'Hide' : 'Solution'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onAskAiTutor(prog)}
                      className="px-2.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1 cursor-pointer"
                      title="Ask AI Coding Mentor about this practice problem"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          );
        })()}
      </div>
    </div>
  );
}
