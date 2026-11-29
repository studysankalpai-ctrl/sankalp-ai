import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  ChevronRight,
  GraduationCap,
} from 'lucide-react';

const LEVELS = ['All', 'Beginner', 'Intermediate', 'Exam Prep'];

export default function LessonListModal({
  isOpen,
  onClose,
  languageLabel,
  trackTitle,
  lessons = [],
  completedLessonIds = [],
  activeLessonId,
  onSelectLesson,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('All');

  const completedSet = useMemo(() => new Set(completedLessonIds || []), [completedLessonIds]);

  const filteredLessons = useMemo(() => {
    return lessons.filter((lesson) => {
      if (selectedLevel !== 'All' && lesson.level !== selectedLevel) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = lesson.title?.toLowerCase().includes(q);
        const matchDef = lesson.definition?.toLowerCase().includes(q);
        const matchAnalogy = lesson.analogy?.toLowerCase().includes(q);
        const matchPrograms = (lesson.practicePrograms || []).some((p) =>
          p.title?.toLowerCase().includes(q)
        );
        if (!matchTitle && !matchDef && !matchAnalogy && !matchPrograms) return false;
      }
      return true;
    });
  }, [lessons, selectedLevel, searchQuery]);

  if (!isOpen) return null;

  const doneCount = lessons.filter((l) => completedSet.has(l.id)).length;
  const pct = lessons.length > 0 ? Math.round((doneCount / lessons.length) * 100) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md animate-in fade-in duration-150">
      <div className="w-full max-w-2xl max-h-[86dvh] bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-neutral-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-[#121212] space-y-3 shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/70 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 block">
                  {languageLabel} Curriculum
                </span>
                <h3 className="text-sm sm:text-base font-extrabold text-gray-950 dark:text-white truncate">
                  {trackTitle}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-xl text-gray-400 hover:text-gray-800 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer shrink-0"
              aria-label="Close lessons modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Track Progress */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-2 bg-gray-200 dark:bg-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 font-mono shrink-0">
              {doneCount}/{lessons.length} Done ({pct}%)
            </span>
          </div>

          {/* Search & Level Filters */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search lessons, syntax, or practice programs..."
                className="w-full pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar shrink-0">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedLevel === lvl
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'bg-white dark:bg-neutral-900 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-neutral-800'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lessons List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2">
          {filteredLessons.length === 0 ? (
            <div className="text-center py-10 text-xs text-gray-500">
              No lessons matched "{searchQuery}".
            </div>
          ) : (
            filteredLessons.map((lesson) => {
              const isDone = completedSet.has(lesson.id);
              const isSelected = lesson.id === activeLessonId;
              const lvlBadge =
                lesson.level === 'Beginner'
                  ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/60'
                  : lesson.level === 'Intermediate'
                  ? 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800/60'
                  : 'bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800/60';

              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    onSelectLesson(lesson);
                    onClose();
                  }}
                  className={`w-full text-left p-3 sm:p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/70 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-700 shadow-xs'
                      : 'bg-white dark:bg-[#111] border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="mt-0.5 shrink-0">
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-300 dark:text-neutral-700" />
                      )}
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        {lesson.number === 0 && (
                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                            Start Here • Zero Coding
                          </span>
                        )}
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-neutral-800 text-gray-700 dark:text-gray-300">
                          Lesson {lesson.number}
                        </span>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${lvlBadge}`}>
                          {lesson.level}
                        </span>
                        <span className="text-[10px] text-gray-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {lesson.duration}
                        </span>
                      </div>

                      <h4 className="text-xs sm:text-sm font-extrabold text-gray-950 dark:text-white truncate">
                        {lesson.title}
                      </h4>

                      <p className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                        <Code2 className="w-3 h-3 text-indigo-500 shrink-0" />
                        <span>{lesson.practicePrograms?.length || 0} Practice Programs included</span>
                      </p>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
