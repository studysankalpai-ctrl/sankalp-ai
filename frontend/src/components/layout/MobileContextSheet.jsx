import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Layers,
  X,
  Check,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import useAppStore from '../../store/appStore';

export default function MobileContextSheet() {
  const {
    academicSheetOpen,
    setAcademicSheetOpen,
    courses,
    selectedCourse,
    setSelectedCourse,
    semesters,
    selectedSemester,
    setSelectedSemester,
    subjects,
    selectedSubject,
    setSelectedSubject,
  } = useAppStore();

  useEffect(() => {
    if (!academicSheetOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setAcademicSheetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [academicSheetOpen, setAcademicSheetOpen]);

  if (!academicSheetOpen) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden flex flex-col justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
        onClick={() => setAcademicSheetOpen(false)}
        aria-hidden="true"
      />

      {/* Native Bottom Sheet */}
      <div
        className="relative z-10 bg-white dark:bg-[#0a0a0a] border-t border-gray-200 dark:border-neutral-800 rounded-t-3xl shadow-2xl px-4 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] space-y-4 max-h-[82dvh] overflow-y-auto animate-in slide-in-from-bottom-6 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle */}
        <div className="w-10 h-1 rounded-full bg-gray-300 dark:bg-neutral-700 mx-auto" />

        {/* Title Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-gray-950 dark:text-white">
                Course, Semester &amp; Subject
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Switch active syllabus across the entire app
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAcademicSheetOpen(false)}
            className="p-2 rounded-xl text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            aria-label="Close selector"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 1. Course & Semester Selectors */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-1">
              Course
            </label>
            <select
              value={selectedCourse?._id || ''}
              onChange={(e) => {
                const c = courses.find((x) => x._id === e.target.value);
                if (c) setSelectedCourse(c);
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              {courses.length === 0 ? (
                <option value="">No Courses</option>
              ) : (
                courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.code} - {c.name}
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-1">
              Semester
            </label>
            <select
              value={selectedSemester?._id || ''}
              onChange={(e) => {
                const s = semesters.find((x) => x._id === e.target.value);
                if (s) setSelectedSemester(s);
              }}
              className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-bold text-gray-900 dark:text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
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
        </div>

        {/* 2. Subject Tap List (App-style tappable cards) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
              <BookOpen className="w-3 h-3 text-indigo-500" />
              Select Active Subject ({subjects.length})
            </label>
            <Link
              to="/subjects"
              onClick={() => setAcademicSheetOpen(false)}
              className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-0.5"
            >
              <span>All Subjects</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          {subjects.length === 0 ? (
            <div className="p-4 rounded-2xl bg-gray-50 dark:bg-neutral-900 text-center text-xs text-gray-400">
              No subjects published for this semester yet.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5 no-scrollbar">
              {subjects.map((sub) => {
                const isActive = selectedSubject?._id === sub._id;
                return (
                  <button
                    key={sub._id}
                    type="button"
                    onClick={() => {
                      setSelectedSubject(sub);
                      setAcademicSheetOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white shadow-sm'
                        : 'bg-gray-50 dark:bg-neutral-900/70 border-gray-200 dark:border-neutral-800 text-gray-900 dark:text-gray-100 hover:border-gray-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {sub.code && (
                          <span
                            className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                              isActive
                                ? 'bg-white/20 text-white dark:bg-black/15 dark:text-black'
                                : 'bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300'
                            }`}
                          >
                            {sub.code}
                          </span>
                        )}
                        <span className="text-xs font-bold truncate">{sub.name}</span>
                      </div>
                      <p
                        className={`text-[10px] mt-0.5 ${
                          isActive ? 'text-gray-300 dark:text-gray-600' : 'text-gray-400'
                        }`}
                      >
                        {sub.units?.length || 0} Syllabus Units Connected
                      </p>
                    </div>
                    {isActive && <Check className="w-4 h-4 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Done Button */}
        <button
          type="button"
          onClick={() => setAcademicSheetOpen(false)}
          className="w-full py-2.5 rounded-2xl bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-bold text-gray-900 dark:text-white cursor-pointer"
        >
          Done
        </button>
      </div>
    </div>
  );
}
