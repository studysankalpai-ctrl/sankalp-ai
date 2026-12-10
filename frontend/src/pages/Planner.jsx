import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Sparkles,
  Clock,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
  BookOpen,
  ArrowRight,
  ListTodo,
  Layers,
  GraduationCap,
  Printer,
  FileText,
  Target,
  Trophy,
  Loader2,
  Check,
  ChevronDown,
  SlidersHorizontal,
  Download,
} from 'lucide-react';
import { aiApi, publicApi } from '../lib/api';
import useAppStore from '../store/appStore';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PageHeader from '../components/common/PageHeader';
import { exportStudyPlanPdf } from '../lib/pdfExport';
import { shareReportPdfOnWhatsApp } from '../lib/whatsappShare';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import toast from 'react-hot-toast';

export default function Planner() {
  const {
    groqApiKey,
    groqModel,
    isAiConnected,
    courses,
    selectedCourse,
    selectedSemester,
    setSelectedCourse,
    setSelectedSemester,
  } = useAppStore();

  // Plan scope: 'semester' (All subjects of semester) | 'custom' (Specific subjects)
  const [planScope, setPlanScope] = useState('semester');
  const [semesterSubjects, setSemesterSubjects] = useState([]);
  const [selectedSubjects, setSelectedSubjects] = useState([]);

  // Default exam date: 30 days from today
  const defaultExamDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [examDate, setExamDate] = useState(defaultExamDate);
  const [dailyHours, setDailyHours] = useState(4);
  const [preferredTime, setPreferredTime] = useState('Evening');
  const [prepLevel, setPrepLevel] = useState('Beginner');
  const [loading, setLoading] = useState(false);
  const [studyPlan, setStudyPlan] = useState(null);
  const [completedTasks, setCompletedTasks] = useState({});
  const [mobileConfigOpen, setMobileConfigOpen] = useState(() => !localStorage.getItem('sankalp_study_plan'));
  const [mobileStrategyOpen, setMobileStrategyOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [sharingWhatsapp, setSharingWhatsapp] = useState(false);

  // Load semester subjects when selectedSemester is active
  useEffect(() => {
    async function fetchSubjects() {
      if (!selectedSemester) return;
      try {
        const res = await publicApi.getSubjects(selectedSemester._id);
        if (res.data?.success) {
          setSemesterSubjects(res.data.data);
          // By default, select all subjects for custom mode
          setSelectedSubjects(res.data.data.map((s) => s.name));
        }
      } catch (err) {
        console.warn('Could not load subjects for planner:', err);
      }
    }
    fetchSubjects();
  }, [selectedSemester]);

  // Load saved plan from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sankalp_study_plan');
    if (saved) {
      try {
        setStudyPlan(JSON.parse(saved));
      } catch (e) { }
    }
    const savedCompleted = JSON.parse(localStorage.getItem('sankalp_planner_completed_tasks') || '{}');
    setCompletedTasks(savedCompleted);
  }, []);

  const handleGeneratePlan = async () => {
    if (!isAiConnected) {
      toast.error('Connect your API key in Settings to generate a study plan with SANKALP AI');
      return;
    }
    if (!examDate) {
      toast.error('Please specify your upcoming examination date');
      return;
    }

    setLoading(true);
    try {
      const res = await aiApi.generateStudyPlan({
        apiKey: groqApiKey,
        model: groqModel,
        examDate,
        semesterId: selectedSemester?._id,
        planScope,
        subjects: planScope === 'custom' && selectedSubjects.length > 0 ? selectedSubjects : undefined,
        dailyHours,
        preferredTime,
        prepLevel,
      });

      if (res.data?.success && res.data.data) {
        setStudyPlan(res.data.data);
        localStorage.setItem('sankalp_study_plan', JSON.stringify(res.data.data));
        setMobileConfigOpen(false);
        toast.success(
          planScope === 'semester'
            ? 'Generated Entire Semester Master Study Plan!'
            : 'Generated targeted exam sprint schedule!'
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Plan generation failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleTask = (taskId) => {
    const next = { ...completedTasks, [taskId]: !completedTasks[taskId] };
    setCompletedTasks(next);
    localStorage.setItem('sankalp_planner_completed_tasks', JSON.stringify(next));
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPlanPdf = async () => {
    if (!studyPlan || downloadingPdf) return;
    setDownloadingPdf(true);
    const toastId = toast.loading('Generating Study Timetable PDF...');
    try {
      await exportStudyPlanPdf({
        studyPlan,
        courseName: selectedCourse?.name || 'University Exam',
        semesterName: selectedSemester?.name || 'Semester',
        dailyHours,
        examDate,
      });
      toast.success('Study Timetable PDF downloaded!', { id: toastId });
    } catch (err) {
      toast.error('Failed to generate PDF: ' + (err?.message || 'Error'), { id: toastId });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleSharePlanWhatsApp = async () => {
    if (!studyPlan || sharingWhatsapp) return;
    setSharingWhatsapp(true);
    try {
      await shareReportPdfOnWhatsApp(() =>
        exportStudyPlanPdf({
          studyPlan,
          courseName: selectedCourse?.name || 'University Exam',
          semesterName: selectedSemester?.name || 'Semester',
          dailyHours,
          examDate,
          returnArtifact: true,
        })
      );
    } finally {
      setSharingWhatsapp(false);
    }
  };

  // Progress calculations
  const totalDays = studyPlan?.daily_schedule?.length || 0;
  const completedCount = studyPlan?.daily_schedule?.filter((item, idx) => {
    const taskId = `day_${item.day || idx + 1}`;
    return !!completedTasks[taskId];
  }).length || 0;
  const progressPercent = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  return (
    <div className="space-y-4 md:space-y-6 select-none animate-in fade-in duration-200">
      {/* =================================================================== */}
      {/* MOBILE STUDY PLANNER UI (md:hidden  Clean Native App View)         */}
      {/* =================================================================== */}
      <div className="md:hidden space-y-4 pb-4">
        {/* Compact Header */}
        <div className="flex items-center justify-between gap-2 px-0.5 print:hidden">
          <div className="min-w-0">
            <h1 className="text-xl font-black tracking-tight text-gray-950 dark:text-white leading-tight">
              Study Planner
            </h1>
            <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 truncate">
              {selectedCourse ? `${selectedCourse.code} • ${selectedSemester?.name || 'Semester'}` : 'Personalized Roadmap'}
            </p>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {studyPlan && (
              <button
                type="button"
                onClick={() => setMobileConfigOpen((v) => !v)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors cursor-pointer ${mobileConfigOpen
                    ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                    : 'bg-white dark:bg-[#0b0b0b] border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300'
                  }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Setup</span>
              </button>
            )}
            {studyPlan && (
              <>
                <button
                  type="button"
                  onClick={handleExportPlanPdf}
                  disabled={downloadingPdf}
                  className="p-2 rounded-xl bg-white dark:bg-[#0b0b0b] border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300 cursor-pointer disabled:opacity-50"
                  title="Download Timetable PDF"
                >
                  {downloadingPdf ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleSharePlanWhatsApp}
                  disabled={sharingWhatsapp}
                  className="p-2 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white cursor-pointer disabled:opacity-50"
                  title="Share Timetable PDF via WhatsApp"
                >
                  {sharingWhatsapp ? <Loader2 className="w-4 h-4 animate-spin" /> : <WhatsAppIcon className="w-4 h-4" />}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Collapsible Mobile Config Card */}
        {(mobileConfigOpen || !studyPlan) && (
          <div className="p-4 rounded-2xl bg-white dark:bg-[#0b0b0b] border border-gray-200 dark:border-neutral-800 shadow-2xs space-y-4 print:hidden animate-in fade-in duration-150">
            {/* Segmented Scope Toggle */}
            <div className="grid grid-cols-2 p-1 rounded-xl bg-gray-100 dark:bg-neutral-900 border border-gray-200/70 dark:border-neutral-800 text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setPlanScope('semester')}
                className={`py-2 rounded-lg transition-all cursor-pointer ${planScope === 'semester'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-2xs'
                    : 'text-gray-500 dark:text-gray-400'
                  }`}
              >
                Full Semester
              </button>
              <button
                type="button"
                onClick={() => setPlanScope('custom')}
                className={`py-2 rounded-lg transition-all cursor-pointer ${planScope === 'custom'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-2xs'
                    : 'text-gray-500 dark:text-gray-400'
                  }`}
              >
                Custom Subjects
              </button>
            </div>

            {/* Subject Chips */}
            {semesterSubjects.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                  {planScope === 'semester'
                    ? `Included Subjects (${semesterSubjects.length})`
                    : 'Tap to toggle subjects'}
                </span>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                  {semesterSubjects.map((sub) => {
                    const isChecked = selectedSubjects.includes(sub.name);
                    if (planScope === 'semester') {
                      return (
                        <span
                          key={sub._id}
                          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60"
                        >
                          {sub.code || sub.name}
                        </span>
                      );
                    }
                    return (
                      <button
                        key={sub._id}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setSelectedSubjects(selectedSubjects.filter((n) => n !== sub.name));
                          } else {
                            setSelectedSubjects([...selectedSubjects, sub.name]);
                          }
                        }}
                        className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold border transition-colors cursor-pointer ${isChecked
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-gray-50 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-400'
                          }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                        <span>{sub.code || sub.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Compact 2x2 Form Grid */}
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 mb-1 block">
                  Exam Date
                </label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 mb-1 block">
                  Daily Hours
                </label>
                <select
                  value={dailyHours}
                  onChange={(e) => setDailyHours(Number(e.target.value))}
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none"
                >
                  <option value={2}>2 Hrs / Day</option>
                  <option value={4}>4 Hrs / Day</option>
                  <option value={6}>6 Hrs / Day</option>
                  <option value={8}>8+ Hrs / Day</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 mb-1 block">
                  Study Slot
                </label>
                <select
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none"
                >
                  <option value="Early Morning">Morning</option>
                  <option value="Afternoon">Afternoon</option>
                  <option value="Evening">Evening</option>
                  <option value="Night Owl">Night Owl</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase text-gray-400 mb-1 block">
                  Prep Level
                </label>
                <select
                  value={prepLevel}
                  onChange={(e) => setPrepLevel(e.target.value)}
                  className="w-full px-2.5 py-2 rounded-xl border border-gray-200 dark:border-neutral-800 bg-gray-50 dark:bg-neutral-900 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Revision Ready">Revision</option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGeneratePlan}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-extrabold bg-black hover:bg-neutral-800 text-white dark:bg-white dark:text-black shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{loading ? 'Creating Roadmap...' : studyPlan ? 'Regenerate Plan' : 'Generate Study Plan'}</span>
            </button>
          </div>
        )}

        {/* Mobile Generated Schedule */}
        {studyPlan && (
          <div className="space-y-4">
            {/* Compact Progress Hero Card */}
            <div className="p-4 rounded-2xl bg-gray-950 dark:bg-[#0d0d0d] text-white border border-gray-800 shadow-lg space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[9px] font-black uppercase tracking-wider text-indigo-400 block">
                    {studyPlan.plan_title || 'Study Roadmap'}
                  </span>
                  <h2 className="text-base font-extrabold text-white mt-0.5">
                    {completedCount} of {totalDays} Days Done
                  </h2>
                </div>
                <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 font-mono font-black text-xs shrink-0">
                  {progressPercent}%
                </span>
              </div>

              <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-400 rounded-full transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              {studyPlan.strategy_overview && (
                <div>
                  <button
                    type="button"
                    onClick={() => setMobileStrategyOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-300 cursor-pointer"
                  >
                    <span>{mobileStrategyOpen ? 'Hide Strategy' : 'View AI Strategy'}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${mobileStrategyOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {mobileStrategyOpen && (
                    <p className="text-[11px] text-gray-300 leading-relaxed mt-2 pt-2 border-t border-white/10">
                      {studyPlan.strategy_overview}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Daily Checklist Cards */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-0.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-gray-500 dark:text-gray-400 flex items-center gap-1.5">
                  <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Daily Roadmap</span>
                </h3>
                <span className="text-[10px] text-gray-400">Tap check to complete</span>
              </div>

              {studyPlan.daily_schedule?.map((item, idx) => {
                const taskId = `day_${item.day || idx + 1}`;
                const isDone = !!completedTasks[taskId];

                return (
                  <div
                    key={idx}
                    onClick={() => toggleTask(taskId)}
                    className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 cursor-pointer active:scale-[0.99] ${isDone
                        ? 'border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/15'
                        : 'border-gray-200 dark:border-neutral-800 bg-white dark:bg-[#0b0b0b]'
                      }`}
                  >
                    <div
                      className={`mt-0.5 shrink-0 ${isDone ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-300 dark:text-neutral-600'
                        }`}
                    >
                      <CheckCircle2 className="w-5 h-5" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-[11px] font-black font-mono text-indigo-600 dark:text-indigo-400">
                            Day {item.day || idx + 1}
                          </span>
                          <span className="px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[9px] font-bold uppercase truncate">
                            {item.session_type || 'Study'}
                          </span>
                        </div>
                        <span className="text-[10px] font-bold text-gray-400 shrink-0">
                          {item.target_hours || dailyHours}h
                        </span>
                      </div>

                      <h4
                        className={`text-xs font-extrabold leading-snug ${isDone ? 'line-through text-gray-400' : 'text-gray-950 dark:text-white'
                          }`}
                      >
                        {item.subject}
                      </h4>

                      {item.topics?.length > 0 && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 leading-snug">
                          {item.topics.join(' • ')}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Compact Pre-Exam Checklist */}
            {studyPlan.final_revision_checklist?.length > 0 && (
              <div className="p-4 rounded-2xl bg-white dark:bg-[#0b0b0b] border border-gray-200 dark:border-neutral-800 space-y-2.5">
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Pre-Exam Checklist</span>
                </h4>
                <ul className="space-y-1.5 text-[11px] text-gray-600 dark:text-gray-300">
                  {studyPlan.final_revision_checklist.map((chk, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>

      {/* =================================================================== */}
      {/* DESKTOP STUDY PLANNER (hidden md:block  Original Desktop Layout)   */}
      {/* =================================================================== */}
      <div className="hidden md:block space-y-6">
        <PageHeader
          title="Study Planner"
          description="Create a personalized day-by-day exam preparation schedule for your semester."
          badge={selectedSemester ? selectedSemester.name : 'Study Plan'}
          actions={
            studyPlan && (
              <div className="flex items-center gap-2 print:hidden">
                <button
                  type="button"
                  onClick={handleExportPlanPdf}
                  disabled={downloadingPdf}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black transition-colors cursor-pointer disabled:opacity-50"
                >
                  {downloadingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span>Export PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleSharePlanWhatsApp}
                  disabled={sharingWhatsapp}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#25D366] hover:bg-[#1fb858] text-white transition-colors cursor-pointer disabled:opacity-50"
                  title="Share Study Plan PDF via WhatsApp"
                >
                  {sharingWhatsapp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <WhatsAppIcon className="w-3.5 h-3.5" />}
                  <span>Share PDF</span>
                </button>
                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Timetable</span>
                </button>
              </div>
            )
          }
        />

        {/* Configuration Box (Hidden in Print) */}
        <div className="p-4 sm:p-8 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-gray-800 shadow-xs space-y-6 print:hidden">
          {/* Semester Context & Plan Scope Toggle */}
          <div className="space-y-4 pb-6 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                    {selectedCourse?.name || 'Academic Degree'} • {selectedSemester?.name || 'Semester'}
                  </h3>
                  <p className="text-xs text-gray-400">
                    Choose whether to schedule all semester subjects or create a single-subject sprint.
                  </p>
                </div>
              </div>

              {/* Scope Toggle */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2 p-1 bg-gray-100 dark:bg-gray-800 rounded-2xl text-xs font-semibold w-full sm:w-auto">
                <button
                  onClick={() => setPlanScope('semester')}
                  className={`px-3.5 py-1.5 rounded-xl transition-all text-center ${planScope === 'semester'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                    }`}
                >
                  Entire Semester (All Subjects)
                </button>
                <button
                  onClick={() => setPlanScope('custom')}
                  className={`px-3.5 py-1.5 rounded-xl transition-all text-center ${planScope === 'custom'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900'
                    }`}
                >
                  Custom / Single Subject
                </button>
              </div>
            </div>

            {/* Subjects in Current Semester */}
            <div className="pt-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                {planScope === 'semester'
                  ? `Subjects Automatically Included in Semester Plan (${semesterSubjects.length}):`
                  : 'Select Specific Subjects to Include:'}
              </p>
              {semesterSubjects.length === 0 ? (
                <p className="text-xs text-gray-400 italic">
                  No subjects registered for this semester yet. SANKALP AI will extrapolate standard university curriculum.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {semesterSubjects.map((sub) => {
                    const isChecked = selectedSubjects.includes(sub.name);
                    if (planScope === 'semester') {
                      return (
                        <span
                          key={sub._id}
                          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800"
                        >
                          <BookOpen className="w-3 h-3 text-indigo-500" />
                          <span>{sub.name}</span>
                        </span>
                      );
                    }

                    return (
                      <button
                        key={sub._id}
                        onClick={() => {
                          if (isChecked) {
                            setSelectedSubjects(selectedSubjects.filter((n) => n !== sub.name));
                          } else {
                            setSelectedSubjects([...selectedSubjects, sub.name]);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-medium border transition-colors ${isChecked
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300'
                          }`}
                      >
                        {isChecked && <Check className="w-3 h-3" />}
                        <span>{sub.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Form Inputs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs">
            <div>
              <label className="font-semibold text-gray-700 dark:text-gray-300 mb-1.5 block">
                Target Examination Date
              </label>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="font-semibold text-gray-700 dark:text-gray-300 mb-1.5 block">
                Daily Available Study Hours
              </label>
              <select
                value={dailyHours}
                onChange={(e) => setDailyHours(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-indigo-500"
              >
                <option value={2}>2 Hours / Day</option>
                <option value={4}>4 Hours / Day (Recommended)</option>
                <option value={6}>6 Hours / Day</option>
                <option value={8}>8+ Hours / Day (Intensive Sprint)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-gray-700 dark:text-gray-300 mb-1.5 block">
                Preferred Study Slot
              </label>
              <select
                value={preferredTime}
                onChange={(e) => setPreferredTime(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="Early Morning">Early Morning (5am - 9am)</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Evening">Evening (6pm - 10pm)</option>
                <option value="Night Owl">Night Owl (10pm - 2am)</option>
              </select>
            </div>

            <div>
              <label className="font-semibold text-gray-700 dark:text-gray-300 mb-1.5 block">
                Current Preparation Level
              </label>
              <select
                value={prepLevel}
                onChange={(e) => setPrepLevel(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:outline-none focus:border-indigo-500"
              >
                <option value="Beginner">Beginner (Starting from scratch)</option>
                <option value="Intermediate">Intermediate (Basic concept familiarity)</option>
                <option value="Revision Ready">Revision Ready (Practicing PYQs)</option>
              </select>
            </div>
          </div>

          {/* Generate Button */}
          <div className="flex justify-end pt-2 w-full">
            <button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-xs font-bold bg-black hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black shadow-sm transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 w-full sm:w-auto text-center cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Sparkles className="w-4 h-4 shrink-0" />}
              <span>
                {loading
                  ? 'Synthesizing Semester Roadmap...'
                  : planScope === 'semester'
                    ? 'Generate Entire Semester Plan'
                    : 'Generate Custom Plan'}
              </span>
            </button>
          </div>
        </div>

        {/* Generated Schedule View */}
        {studyPlan && (
          <div className="space-y-6">
            {/* Header Summary & Progress Card */}
            <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-gray-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {studyPlan.plan_title || 'Semester Examination Roadmap'}
                  </span>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mt-0.5">
                    Preparation Progress: {completedCount} / {totalDays} Milestones Completed ({progressPercent}%)
                  </h3>
                </div>

                {/* Progress Bar */}
                <div className="w-full sm:w-64 space-y-1.5">
                  <div className="h-3 w-full bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] text-gray-400 font-medium">
                    <span>Start</span>
                    <span>Exam Day</span>
                  </div>
                </div>
              </div>

              {/* Strategy Overview */}
              <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30 text-xs text-gray-700 dark:text-gray-300 leading-relaxed">
                <strong className="text-indigo-950 dark:text-indigo-200 block mb-1">
                  Strategy & Subject Rotation Plan:
                </strong>
                {studyPlan.strategy_overview}
              </div>

              {/* Included Subjects Chips */}
              {studyPlan.subjects_included?.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap pt-1 text-xs">
                  <span className="text-gray-400 font-semibold">Subjects Scheduled:</span>
                  {studyPlan.subjects_included.map((s, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-0.5 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-[11px] font-medium"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Daily Schedule Timeline List */}
            <div className="space-y-3">
              <h3 className="text-base font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                <ListTodo className="w-5 h-5 text-indigo-500" />
                <span>Daily Study Schedule & Rotation</span>
              </h3>

              {studyPlan.daily_schedule?.map((item, idx) => {
                const taskId = `day_${item.day || idx + 1}`;
                const isDone = !!completedTasks[taskId];

                return (
                  <div
                    key={idx}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-start gap-4 ${isDone
                        ? 'border-emerald-200 bg-emerald-50/30 dark:bg-emerald-950/10 dark:border-emerald-900'
                        : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-[#0a0a0a]'
                      }`}
                  >
                    <button
                      onClick={() => toggleTask(taskId)}
                      className={`p-1 rounded-lg shrink-0 transition-colors mt-0.5 print:hidden ${isDone
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-gray-400 hover:text-gray-600'
                        }`}
                      title={isDone ? 'Mark as incomplete' : 'Mark as completed'}
                    >
                      <CheckCircle2 className="w-6 h-6" />
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                            Day {item.day || idx + 1}
                          </span>
                          {item.date && (
                            <span className="text-xs text-gray-400 font-mono">
                              • {item.date}
                            </span>
                          )}
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300">
                            {item.session_type || 'Study Session'}
                          </span>
                        </div>
                        <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                          Target: {item.target_hours || dailyHours} Hours
                        </span>
                      </div>

                      <h4
                        className={`text-sm font-bold text-gray-900 dark:text-gray-100 ${isDone ? 'line-through text-gray-400' : ''
                          }`}
                      >
                        {item.subject}
                      </h4>

                      {item.topics?.length > 0 && (
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          <strong>Focus Topics:</strong> {item.topics.join(', ')}
                        </p>
                      )}

                      {item.tips && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 italic mt-1.5 flex items-center gap-1.5">
                          <Sparkles className="w-3 h-3 text-amber-500 shrink-0" />
                          <span>Study Tip: {item.tips}</span>
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Final Revision Checklist */}
            {studyPlan.final_revision_checklist?.length > 0 && (
              <div className="p-6 rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-gray-800 shadow-xs space-y-3">
                <h4 className="text-sm font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-500" />
                  <span>Pre-Exam Revision Checklist</span>
                </h4>
                <ul className="space-y-2 text-xs text-gray-700 dark:text-gray-300">
                  {studyPlan.final_revision_checklist.map((chk, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{chk}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
