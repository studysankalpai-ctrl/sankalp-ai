import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import {
  FileText,
  LayoutTemplate,
  Sparkles,
  Download,
  Upload,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Loader2,
  Briefcase,
  ShieldCheck,
  Eye,
  AlertTriangle,
  Wand2,
  RotateCcw,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from 'lucide-react';
import useAppStore from '../store/appStore';
import { aiApi } from '../lib/api';
import { PLACEMENT_DEPARTMENTS } from '../lib/placementCatalog';
import { processBrowserAttachment } from '../lib/localAttachmentProcessor';
import {
  RESUME_STORAGE_KEY,
  RESUME_TO_VIVA_KEY,
  RESUME_ACCENTS,
  RESUME_TEMPLATE_CATEGORIES,
  RESUME_FORMATS,
  EMPTY_RESUME_DATA,
  STARTER_RESUMES,
  SECTION_MENTOR_GUIDE,
  analyzeResumeAtsClient,
  formatResumeToPlainText,
} from '../lib/resumeCatalog';
import { exportResumePdf } from '../lib/pdfExport';
import { shareReportPdfOnWhatsApp } from '../lib/whatsappShare';
import ResumePaperPreview from '../components/resume/ResumePaperPreview';
import AtsTrackerPanel from '../components/resume/AtsTrackerPanel';
import WhatsAppIcon from '../components/common/WhatsAppIcon';

const BUILDER_SECTIONS = [
  { id: 'contact', label: 'Contact' },
  { id: 'summary', label: 'Summary' },
  { id: 'skills', label: 'Skills' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certs & Honors' },
];

const clone = (obj) => JSON.parse(JSON.stringify(obj));

/**
 * Scales the virtual A4 document proportionally inside any mobile, tablet, or desktop container
 * so multi-column & serif templates render crisp without squishing columns on phones.
 */
function ScaledResumeFrame({ data, templateId, accentId, compact = false, targetWidth = 700, maxHeight }) {
  const containerRef = useRef(null);
  const sheetRef = useRef(null);
  const [dims, setDims] = useState({ width: targetWidth, height: 920 });

  useEffect(() => {
    const el = containerRef.current;
    const sheet = sheetRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;

    const update = () => {
      const w = el.clientWidth || targetWidth;
      const h = sheet ? sheet.offsetHeight || 920 : 920;
      setDims((prev) => (prev.width === w && prev.height === h ? prev : { width: w, height: h }));
    };

    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    if (sheet) ro.observe(sheet);
    return () => ro.disconnect();
  }, [targetWidth, templateId, accentId, data]);

  const scale = Math.min(1, Math.max(0.28, dims.width / targetWidth));
  const scaledHeight = Math.round(dims.height * scale);

  return (
    <div
      ref={containerRef}
      className="w-full overflow-hidden relative"
      style={{
        height: maxHeight ? Math.min(maxHeight, scaledHeight) : scaledHeight,
      }}
    >
      <div
        ref={sheetRef}
        className="origin-top-left bg-white"
        style={{
          width: targetWidth,
          transform: `scale(${scale})`,
        }}
      >
        <ResumePaperPreview
          data={data}
          templateId={templateId}
          accentId={accentId}
          compact={compact}
        />
      </div>
    </div>
  );
}

export default function ResumeStudio() {
  const navigate = useNavigate();
  const { groqApiKey, groqModel, isAiConnected } = useAppStore();

  // Persisted draft state in browser localStorage only
  const [studioState, setStudioState] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(RESUME_STORAGE_KEY) || 'null');
      if (saved && saved.resumeData) {
        return {
          templateId: saved.templateId || 'tech_ats',
          accentId: saved.accentId || 'sky',
          resumeData: { ...clone(EMPTY_RESUME_DATA), ...saved.resumeData },
          hasStarted: Boolean(saved.hasStarted),
        };
      }
    } catch (_) {}
    return {
      templateId: 'tech_ats',
      accentId: 'sky',
      resumeData: clone(STARTER_RESUMES.tech),
      hasStarted: false,
    };
  });

  const [mainTab, setMainTab] = useState(() => (studioState.hasStarted ? 'builder' : 'templates'));
  const [templateCategory, setTemplateCategory] = useState('all');
  const [activeSection, setActiveSection] = useState('contact');
  const [rightPaneTab, setRightPaneTab] = useState('preview'); // 'preview' | 'ats'
  const [mobileSplitTab, setMobileSplitTab] = useState('editor'); // 'editor' | 'inspector'
  const [showMentorGuide, setShowMentorGuide] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // AI States
  const [sectionMentorFeedback, setSectionMentorFeedback] = useState({});
  const [loadingMentor, setLoadingMentor] = useState(false);
  const [aiAuditResult, setAiAuditResult] = useState(null);
  const [isAuditingAts, setIsAuditingAts] = useState(false);
  const [isParsingUpload, setIsParsingUpload] = useState(false);
  const [isSharingWhatsapp, setIsSharingWhatsapp] = useState(false);
  const fileInputRef = useRef(null);

  const { templateId, accentId, resumeData } = studioState;

  useEffect(() => {
    try {
      localStorage.setItem(RESUME_STORAGE_KEY, JSON.stringify(studioState));
    } catch (_) {}
  }, [studioState]);

  const activeFormat = useMemo(
    () => RESUME_FORMATS.find((f) => f.id === templateId) || RESUME_FORMATS[0],
    [templateId]
  );

  const activeAccentHex = useMemo(
    () => RESUME_ACCENTS.find((a) => a.id === accentId)?.hex || '#0369a1',
    [accentId]
  );

  // Real-Time Client ATS Tracker
  const clientAudit = useMemo(
    () => analyzeResumeAtsClient(resumeData, templateId),
    [resumeData, templateId]
  );

  const updateResumeData = (updater) => {
    setStudioState((prev) => ({
      ...prev,
      hasStarted: true,
      resumeData: typeof updater === 'function' ? updater(prev.resumeData) : { ...prev.resumeData, ...updater },
    }));
  };

  // Switch template from Templates Gallery
  const handleSelectTemplate = (fmt, loadSample = false) => {
    setStudioState((prev) => {
      const nextData = loadSample
        ? clone(STARTER_RESUMES[fmt.starterKey] || STARTER_RESUMES.tech)
        : prev.resumeData;
      return {
        templateId: fmt.id,
        accentId: fmt.defaultAccent || prev.accentId,
        resumeData: nextData,
        hasStarted: true,
      };
    });
    setMainTab('builder');
    toast.success(
      loadSample ? `Loaded "${fmt.name}" starter template` : `Switched format to "${fmt.name}"`
    );
  };

  // Upload old PDF/DOCX/TXT resume -> extract locally -> AI parse/upgrade
  const handleImportResumeFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      setIsParsingUpload(true);
      toast.loading('Reading resume locally in browser...', { id: 'resume-import' });
      const processed = await processBrowserAttachment(file);
      const rawText = processed?.extractedText || '';

      if (!rawText || rawText.trim().length < 25) {
        toast.error('Could not extract enough text from this file. Try a text-based PDF or DOCX.', {
          id: 'resume-import',
        });
        return;
      }

      if (!isAiConnected || !groqApiKey) {
        updateResumeData((prev) => ({
          ...prev,
          summary: prev.summary || rawText.slice(0, 450),
        }));
        toast.success('Text read! Connect Groq API in Settings for automatic full-section parsing.', {
          id: 'resume-import',
        });
        setMainTab('builder');
        return;
      }

      toast.loading('AI Career Architect is structuring your resume...', { id: 'resume-import' });
      const res = await aiApi.parseUpgradeResume({
        apiKey: groqApiKey,
        model: groqModel,
        rawText,
        profession: resumeData.profession,
        targetRole: resumeData.targetRole,
        experienceLevel: resumeData.experienceLevel,
      });

      const structured = res?.data?.data;
      if (structured && typeof structured === 'object') {
        updateResumeData((prev) => ({
          ...prev,
          contact: { ...EMPTY_RESUME_DATA.contact, ...(structured.contact || {}) },
          summary: structured.summary || prev.summary,
          skills: Array.isArray(structured.skills) && structured.skills.length ? structured.skills : prev.skills,
          experience:
            Array.isArray(structured.experience) && structured.experience.length
              ? structured.experience
              : prev.experience,
          projects:
            Array.isArray(structured.projects) && structured.projects.length
              ? structured.projects
              : prev.projects,
          education:
            Array.isArray(structured.education) && structured.education.length
              ? structured.education
              : prev.education,
          certifications:
            Array.isArray(structured.certifications) && structured.certifications.length
              ? structured.certifications
              : prev.certifications,
          achievements:
            Array.isArray(structured.achievements) && structured.achievements.length
              ? structured.achievements
              : prev.achievements,
        }));
        setMainTab('builder');
        setRightPaneTab('ats');
        toast.success('Resume imported & upgraded! Check your live ATS tracker.', { id: 'resume-import' });
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Failed to parse resume.', {
        id: 'resume-import',
      });
    } finally {
      setIsParsingUpload(false);
    }
  };

  // Section AI Mentor Assist & Rewrite
  const handleAskSectionMentor = async (userNotes = '') => {
    if (!isAiConnected || !groqApiKey) {
      toast.error('Please connect your Groq API key in Settings first.');
      return;
    }
    try {
      setLoadingMentor(true);
      const sectionPayload =
        activeSection === 'certifications'
          ? { certifications: resumeData.certifications, achievements: resumeData.achievements }
          : resumeData[activeSection];

      const res = await aiApi.mentorResumeSection({
        apiKey: groqApiKey,
        model: groqModel,
        section: activeSection,
        profession: resumeData.profession,
        targetRole: resumeData.targetRole,
        experienceLevel: resumeData.experienceLevel,
        targetJd: resumeData.targetJd,
        currentSectionData: sectionPayload,
        userNotes,
      });

      const payload = res?.data?.data;
      if (payload) {
        setSectionMentorFeedback((prev) => ({
          ...prev,
          [activeSection]: payload,
        }));
        toast.success('AI Mentor feedback ready!');
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Mentor review failed. Try again.');
    } finally {
      setLoadingMentor(false);
    }
  };

  // Apply 1-click AI Mentor Rewrite into current active section
  const handleApplyMentorDraft = (sectionId, improvedDraft) => {
    if (!improvedDraft) return;
    updateResumeData((prev) => {
      if (sectionId === 'summary' && typeof improvedDraft === 'string') {
        return { ...prev, summary: improvedDraft };
      }
      if (sectionId === 'contact' && typeof improvedDraft === 'object') {
        return { ...prev, contact: { ...prev.contact, ...improvedDraft } };
      }
      if (sectionId === 'skills' && Array.isArray(improvedDraft)) {
        return { ...prev, skills: improvedDraft };
      }
      if ((sectionId === 'experience' || sectionId === 'projects') && Array.isArray(improvedDraft)) {
        if (typeof improvedDraft[0] === 'string') {
          const targetArr = clone(prev[sectionId] || []);
          if (targetArr.length > 0) {
            targetArr[0].bullets = improvedDraft;
            return { ...prev, [sectionId]: targetArr };
          }
        }
        return { ...prev, [sectionId]: improvedDraft };
      }
      if (sectionId === 'certifications' && Array.isArray(improvedDraft)) {
        return { ...prev, certifications: improvedDraft };
      }
      return prev;
    });
    toast.success('Applied AI Mentor suggestion!');
  };

  // Full Deep AI ATS Audit
  const handleRunDeepAtsAudit = async () => {
    setRightPaneTab('ats');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setMobileSplitTab('inspector');
    }
    if (!isAiConnected || !groqApiKey) {
      toast('Showing instant real-time ATS checks. Connect Groq API in Settings for Deep AI Review.', {
        icon: 'ℹ️',
      });
      return;
    }
    try {
      setIsAuditingAts(true);
      const res = await aiApi.auditResumeAts({
        apiKey: groqApiKey,
        model: groqModel,
        resumeData,
        profession: resumeData.profession,
        targetRole: resumeData.targetRole,
        experienceLevel: resumeData.experienceLevel,
        targetJd: resumeData.targetJd,
        templateId,
      });
      if (res?.data?.data) {
        setAiAuditResult(res.data.data);
        toast.success(`Deep AI ATS Score: ${res.data.data.overallScore}/100`);
      }
    } catch (err) {
      toast.error(err?.response?.data?.message || 'AI ATS audit failed.');
    } finally {
      setIsAuditingAts(false);
    }
  };

  // PDF Export & WhatsApp Share
  const handleDownloadPdf = () => {
    try {
      exportResumePdf(resumeData, {
        templateId,
        accentHex: activeAccentHex,
        returnArtifact: false,
      });
      toast.success('ATS-Friendly Resume PDF downloaded!');
    } catch (err) {
      toast.error(err?.message || 'Failed to generate resume PDF.');
    }
  };

  const handleShareWhatsApp = async () => {
    if (isSharingWhatsapp) return;
    try {
      setIsSharingWhatsapp(true);
      await shareReportPdfOnWhatsApp(() =>
        exportResumePdf(resumeData, {
          templateId,
          accentHex: activeAccentHex,
          returnArtifact: true,
        })
      );
    } finally {
      setIsSharingWhatsapp(false);
    }
  };

  // Seamless handoff to Mock Interview in /viva
  const handlePracticeInterview = () => {
    const plainText = formatResumeToPlainText(resumeData);
    if (!plainText || plainText.length < 30) {
      toast.error('Add a few resume details first before starting a mock interview.');
      return;
    }
    try {
      sessionStorage.setItem(
        RESUME_TO_VIVA_KEY,
        JSON.stringify({
          candidateName: resumeData.contact?.fullName || '',
          profession: resumeData.profession || '',
          targetRole: resumeData.targetRole || '',
          experienceLevel: resumeData.experienceLevel || 'fresher',
          resumeText: plainText,
          fileName: `${(resumeData.contact?.fullName || 'Candidate').replace(/\s+/g, '_')}_Resume.pdf`,
        })
      );
      navigate('/viva?from=resume');
    } catch (_) {
      navigate('/viva');
    }
  };

  const filteredFormats = useMemo(
    () =>
      templateCategory === 'all'
        ? RESUME_FORMATS
        : RESUME_FORMATS.filter((f) => f.category === templateCategory),
    [templateCategory]
  );

  const staticMentor = SECTION_MENTOR_GUIDE[activeSection] || SECTION_MENTOR_GUIDE.summary;
  const aiSectionReview = sectionMentorFeedback[activeSection] || null;
  const effectiveWhatToWrite = aiSectionReview?.whatToWrite?.length
    ? aiSectionReview.whatToWrite
    : staticMentor.whatToWrite;
  const effectiveWhatNotToWrite = aiSectionReview?.whatNotToWrite?.length
    ? aiSectionReview.whatNotToWrite
    : staticMentor.whatNotToWrite;

  const insertVerbIntoFirstBullet = (verb) => {
    if (activeSection === 'summary') {
      updateResumeData((prev) => ({
        ...prev,
        summary: prev.summary ? `${prev.summary.trim()} ${verb}` : `${verb} `,
      }));
      toast.success(`Inserted "${verb}" into Summary`);
      return;
    }
    if (activeSection === 'experience' || activeSection === 'projects') {
      updateResumeData((prev) => {
        const list = clone(prev[activeSection] || []);
        if (!list.length) return prev;
        const bullets = list[0].bullets || [''];
        bullets[0] = bullets[0] ? `${verb} ${bullets[0]}` : `${verb} `;
        list[0].bullets = bullets;
        return { ...prev, [activeSection]: list };
      });
      toast.success(`Added "${verb}" starter`);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F6F7FB] dark:bg-black text-gray-950 dark:text-white overflow-hidden font-studio-sans">
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.doc,.txt,.md"
        onChange={handleImportResumeFile}
        className="hidden"
      />

      {/* Top Studio Header Toolbar (App-Clean 2-Row Mobile / 1-Row Desktop) */}
      <header className="px-3 sm:px-6 py-2 sm:py-2.5 border-b border-gray-200/80 dark:border-neutral-800/90 bg-white/95 dark:bg-[#090b10]/95 backdrop-blur-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2 shrink-0">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <FileText className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h1 className="font-studio-display text-sm sm:text-base font-bold tracking-tight truncate">
                <span className="sm:hidden">AI Resume</span>
                <span className="hidden sm:inline">AI Resume Studio</span>
              </h1>
              <p className="text-[10.5px] text-gray-500 dark:text-neutral-400 truncate hidden sm:block">
                {activeFormat.name} &bull; Live ATS {clientAudit.score}/100
              </p>
            </div>
          </div>

          {/* Primary Tab Switcher: Templates Page vs Resume Builder */}
          <div className="inline-flex p-0.5 sm:p-1 rounded-xl bg-gray-100 dark:bg-[#12151e] border border-gray-200/80 dark:border-neutral-800 shrink-0">
            {[
              { id: 'templates', label: 'Templates', mobileLabel: 'Templates', icon: LayoutTemplate },
              { id: 'builder', label: 'Builder & Mentor', mobileLabel: 'Builder', icon: Wand2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = mainTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMainTab(tab.id)}
                  className={`relative z-10 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-white dark:text-black'
                      : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="resumeStudioTab"
                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white shadow-2xs"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="sm:hidden">{tab.mobileLabel}</span>
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Strip (Symmetric 4-Button Grid on Mobile, Inline Pill Strip on Desktop) */}
        <div className="grid grid-cols-4 sm:flex items-center gap-1.5 w-full lg:w-auto">
          <button
            type="button"
            disabled={isParsingUpload}
            onClick={() => fileInputRef.current?.click()}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#12151e] dark:hover:bg-neutral-800 border border-gray-200/80 dark:border-neutral-800 text-[10.5px] sm:text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            title="Upload an existing PDF or DOCX resume to extract & upgrade"
          >
            {isParsingUpload ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-500 shrink-0" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0" />
            )}
            <span className="truncate">Import</span>
          </button>

          <button
            type="button"
            onClick={handlePracticeInterview}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/40 dark:hover:bg-sky-900/50 border border-sky-200/80 dark:border-sky-800/50 text-sky-700 dark:text-sky-300 text-[10.5px] sm:text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            title="Open Mock Interview panelist using this resume"
          >
            <Briefcase className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden truncate">Interview</span>
            <span className="hidden sm:inline truncate">Practice Interview</span>
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            disabled={isSharingWhatsapp}
            className="px-2 sm:px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/50 border border-emerald-200/80 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[10.5px] sm:text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            title="Share ATS Resume PDF via WhatsApp"
          >
            <WhatsAppIcon className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Share</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadPdf}
            className="px-2 sm:px-3 py-1.5 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black text-[10.5px] sm:text-[11px] font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer transition-all"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="sm:hidden truncate">PDF</span>
            <span className="hidden sm:inline truncate">Download PDF</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <AnimatePresence mode="wait">
        {mainTab === 'templates' ? (
          /* ============================================================ */
          /* 1. TEMPLATE GALLERY PAGE (Every Profession Formats)          */
          /* ============================================================ */
          <motion.div
            key="resume-templates-page"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1 overflow-y-auto px-3 sm:px-6 lg:px-8 py-5"
          >
            <div className="max-w-6xl mx-auto space-y-5">
              {/* Hero + Filter Bar */}
              <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 pb-3 border-b border-gray-200/80 dark:border-neutral-800">
                <div className="space-y-1">
                  <h2 className="font-studio-display text-xl sm:text-2xl font-bold tracking-tight">
                    Professional ATS Formats for Every Career
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-neutral-400">
                    Choose a recruiter-tested template tailored to your profession, then refine every line with AI Mentor &amp; Live ATS Tracking.
                  </p>
                </div>

                {/* Category Filter Pills (1-Row Horizontal Swipe on Mobile) */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0 sm:flex-wrap">
                  {RESUME_TEMPLATE_CATEGORIES.map((cat) => {
                    const active = templateCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setTemplateCategory(cat.id)}
                        className={`relative z-10 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                          active
                            ? 'text-white dark:text-black border-transparent'
                            : 'bg-white dark:bg-[#0d1017] border-gray-200/80 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 hover:border-gray-300'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="templateCatPill"
                            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-xl bg-gray-950 dark:bg-white shadow-xs"
                          />
                        )}
                        {cat.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Template Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                {filteredFormats.map((fmt) => {
                  const isCurrent = fmt.id === templateId;
                  const starterData = STARTER_RESUMES[fmt.starterKey] || STARTER_RESUMES.tech;
                  return (
                    <motion.div
                      key={fmt.id}
                      whileHover={{ y: -3 }}
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className={`flex flex-col rounded-2xl bg-white dark:bg-[#0b0e14] border overflow-hidden shadow-sm transition-colors ${
                        isCurrent
                          ? 'border-emerald-500/70 ring-1 ring-emerald-500/30'
                          : 'border-gray-200/90 dark:border-neutral-800/90 hover:border-sky-500/50'
                      }`}
                    >
                      {/* Auto-Scaled Live Miniature Paper Mockup */}
                      <div className="relative bg-gray-100 dark:bg-[#131722] overflow-hidden p-3 border-b border-gray-200/80 dark:border-neutral-800">
                        <div className="pointer-events-none rounded-lg overflow-hidden shadow-md border border-gray-200/70 bg-white">
                          <ScaledResumeFrame
                            data={starterData}
                            templateId={fmt.id}
                            accentId={fmt.defaultAccent}
                            compact
                            targetWidth={680}
                            maxHeight={224}
                          />
                        </div>
                        <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                          <span className="px-2 py-0.5 rounded-full bg-white/95 dark:bg-black/85 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold shadow-xs">
                            {fmt.atsScore}
                          </span>
                        </div>
                      </div>

                      {/* Template Meta & CTAs */}
                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-2">
                          <div>
                            <h3 className="font-studio-display text-sm sm:text-base font-bold text-gray-950 dark:text-white">
                              {fmt.name}
                            </h3>
                            <p className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                              {fmt.tagline}
                            </p>
                          </div>

                          <p className="text-xs text-gray-600 dark:text-neutral-400 leading-relaxed">
                            {fmt.description}
                          </p>

                          <div className="flex flex-wrap gap-1 pt-0.5">
                            {fmt.bestFor.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-[#141824] text-[10px] font-semibold text-gray-700 dark:text-neutral-300"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-2 border-t border-gray-100 dark:border-neutral-800/80">
                          <button
                            type="button"
                            onClick={() => handleSelectTemplate(fmt, false)}
                            className="flex-1 py-2 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black text-xs font-bold cursor-pointer transition-colors"
                          >
                            {isCurrent ? 'Open in Builder' : 'Apply to My Draft'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSelectTemplate(fmt, true)}
                            className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#141824] dark:hover:bg-neutral-800 text-gray-800 dark:text-neutral-200 text-xs font-semibold cursor-pointer transition-colors"
                            title="Replace editor content with a realistic starter sample for this profession"
                          >
                            Use Sample
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : (
          /* ============================================================ */
          /* 2. HORIZONTAL RESUME BUILDER + MENTOR + LIVE ATS TRACKER     */
          /* ============================================================ */
          <motion.div
            key="resume-builder-page"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="flex-1 overflow-hidden flex flex-col"
          >
            {/* Mobile Only Switcher (Editor vs Preview/ATS) */}
            <div className="lg:hidden px-3 pt-2.5 pb-1 shrink-0">
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-gray-200/75 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setMobileSplitTab('editor')}
                  className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mobileSplitTab === 'editor'
                      ? 'bg-white dark:bg-black text-gray-950 dark:text-white shadow-2xs'
                      : 'text-gray-600 dark:text-neutral-400'
                  }`}
                >
                  Editor &amp; AI Mentor
                </button>
                <button
                  type="button"
                  onClick={() => setMobileSplitTab('inspector')}
                  className={`py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    mobileSplitTab === 'inspector'
                      ? 'bg-white dark:bg-black text-gray-950 dark:text-white shadow-2xs'
                      : 'text-gray-600 dark:text-neutral-400'
                  }`}
                >
                  Preview &amp; ATS ({clientAudit.score}%)
                </button>
              </div>
            </div>

            {/* Dual-Pane Studio */}
            <div className="flex-1 min-h-0 overflow-hidden grid grid-cols-1 grid-rows-[minmax(0,1fr)] lg:grid-cols-12">
              {/* LEFT PANE: Target Bar + Sections + Mentor Coach + Fields */}
              <div
                className={`lg:col-span-6 h-full min-h-0 overflow-y-auto px-3 sm:px-5 py-4 space-y-4 lg:border-r border-gray-200/80 dark:border-neutral-800/90 ${
                  mobileSplitTab === 'editor' ? 'block' : 'hidden lg:block'
                }`}
              >
                {/* Target Role & Profession Strip */}
                <div className="p-3 rounded-2xl bg-white dark:bg-[#0b0e14] border border-gray-200/85 dark:border-neutral-800/90 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 dark:text-neutral-400">
                      Career Track &amp; Target
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        updateResumeData(clone(EMPTY_RESUME_DATA));
                        setAiAuditResult(null);
                        toast.success('Cleared resume to blank draft');
                      }}
                      className="px-2 py-0.5 rounded-lg text-[10px] font-semibold text-gray-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 flex items-center gap-1 cursor-pointer"
                      title="Start from blank draft"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Clear</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <select
                      value={resumeData.profession || 'CS / IT & Software'}
                      onChange={(e) => updateResumeData({ profession: e.target.value })}
                      aria-label="Profession"
                      className="w-full px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-sky-500"
                    >
                      {PLACEMENT_DEPARTMENTS.filter((d) => !d.isCustom).map((d) => (
                        <option key={d.id} value={d.label}>
                          {d.label}
                        </option>
                      ))}
                      <option value="Custom Profession">Custom / Other Field</option>
                    </select>

                    <input
                      type="text"
                      value={resumeData.targetRole || ''}
                      onChange={(e) => updateResumeData({ targetRole: e.target.value })}
                      placeholder="Target Role (e.g., SDE / MBA Analyst)"
                      aria-label="Target Role"
                      className="w-full px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>

                {/* Section Tabs Rail with Live Section ATS Indicator */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {BUILDER_SECTIONS.map((sec) => {
                    const active = activeSection === sec.id;
                    const secScore = clientAudit.sectionScores?.[sec.id] ?? 100;
                    const dotColor =
                      secScore >= 85 ? 'bg-emerald-500' : secScore >= 65 ? 'bg-amber-500' : 'bg-rose-500';
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setActiveSection(sec.id)}
                        className={`relative z-10 px-3 py-1.5 rounded-xl text-xs font-semibold border whitespace-nowrap flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                          active
                            ? 'text-white dark:text-black border-transparent'
                            : 'bg-white dark:bg-[#0b0e14] border-gray-200/80 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 hover:border-gray-300'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="builderSectionPill"
                            transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                            className="absolute inset-0 -z-10 rounded-xl bg-gray-950 dark:bg-white shadow-2xs"
                          />
                        )}
                        <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* BUILT-IN PROFESSIONAL RESUME MENTOR PANEL (Do's, Don'ts & AI Rewrite) */}
                <div className="rounded-2xl bg-white dark:bg-[#0b0e14] border border-sky-200/80 dark:border-sky-900/40 overflow-hidden">
                  <div
                    className={`px-3.5 py-2.5 bg-sky-50/70 dark:bg-sky-950/20 flex items-center justify-between gap-2 ${
                      showMentorGuide ? 'border-b border-sky-200/70 dark:border-sky-900/35' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setShowMentorGuide((v) => !v)}
                      className="flex items-center gap-2 text-xs font-bold text-gray-900 dark:text-white cursor-pointer min-w-0 flex-1 text-left"
                    >
                      <Lightbulb className="w-4 h-4 text-sky-600 dark:text-sky-400 shrink-0" />
                      <span className="truncate">
                        {showMentorGuide ? `Mentor: ${staticMentor.title}` : `Mentor Tips (What to Write & Avoid)`}
                      </span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-gray-500 transition-transform shrink-0 ${
                          showMentorGuide ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowMentorGuide(true);
                        handleAskSectionMentor();
                      }}
                      disabled={loadingMentor}
                      className="px-2.5 py-1 rounded-lg bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
                    >
                      {loadingMentor ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Sparkles className="w-3 h-3 text-emerald-400 dark:text-emerald-600" />
                      )}
                      <span className="sm:hidden">AI Coach</span>
                      <span className="hidden sm:inline">AI Coach &amp; Rewrite</span>
                    </button>
                  </div>

                  {showMentorGuide && (
                    <div className="p-3.5 space-y-3">
                      {aiSectionReview?.critique && (
                        <div className="p-2.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/50 text-xs text-gray-800 dark:text-neutral-200">
                          <span className="font-bold text-sky-700 dark:text-sky-300">Mentor Review: </span>
                          {aiSectionReview.critique}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {/* ✅ What to Write */}
                        <div className="p-2.5 rounded-xl bg-emerald-50/55 dark:bg-emerald-950/15 border border-emerald-200/75 dark:border-emerald-800/40 space-y-1.5">
                          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> What to Write
                          </p>
                          <ul className="space-y-1 text-[11px] text-gray-700 dark:text-neutral-300 leading-snug">
                            {effectiveWhatToWrite.map((tip, i) => (
                              <li key={i}>• {tip}</li>
                            ))}
                          </ul>
                        </div>

                        {/* ❌ What NOT to Write */}
                        <div className="p-2.5 rounded-xl bg-rose-50/55 dark:bg-rose-950/15 border border-rose-200/75 dark:border-rose-800/40 space-y-1.5">
                          <p className="text-[10.5px] font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300 flex items-center gap-1">
                            <XCircle className="w-3.5 h-3.5" /> What NOT to Write
                          </p>
                          <ul className="space-y-1 text-[11px] text-gray-700 dark:text-neutral-300 leading-snug">
                            {effectiveWhatNotToWrite.map((avoid, i) => (
                              <li key={i}>• {avoid}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Power Action Verbs + AI Apply Rewrite */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[10px] font-bold text-gray-500 dark:text-neutral-400 mr-1">
                            Action Verbs:
                          </span>
                          {(aiSectionReview?.powerVerbs || staticMentor.powerVerbs || []).map((v) => (
                            <button
                              key={v}
                              type="button"
                              onClick={() => insertVerbIntoFirstBullet(v)}
                              className="px-2 py-0.5 rounded-md bg-gray-100 hover:bg-gray-200 dark:bg-[#141824] dark:hover:bg-neutral-800 text-[10px] font-semibold text-gray-800 dark:text-neutral-200 cursor-pointer"
                            >
                              + {v}
                            </button>
                          ))}
                        </div>

                        {aiSectionReview?.improvedDraft && (
                          <button
                            type="button"
                            onClick={() => handleApplyMentorDraft(activeSection, aiSectionReview.improvedDraft)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer shadow-xs"
                          >
                            <Wand2 className="w-3 h-3" />
                            <span>Apply AI Rewrite</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* SECTION FORM FIELDS */}
                <div className="p-4 rounded-2xl bg-white dark:bg-[#0b0e14] border border-gray-200/85 dark:border-neutral-800/90 space-y-3.5">
                  {activeSection === 'contact' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { key: 'fullName', label: 'Full Name', placeholder: 'e.g., Aarav Sharma' },
                        { key: 'headline', label: 'Role Headline', placeholder: 'e.g., Full-Stack Developer | React & Node.js' },
                        { key: 'email', label: 'Email', placeholder: 'aarav.sharma@gmail.com' },
                        { key: 'phone', label: 'Phone', placeholder: '+91 98765 43210' },
                        { key: 'location', label: 'City & State', placeholder: 'Bengaluru, India' },
                        { key: 'linkedin', label: 'LinkedIn URL', placeholder: 'linkedin.com/in/aarav' },
                        { key: 'github', label: 'GitHub URL (Tech)', placeholder: 'github.com/aarav' },
                        { key: 'portfolio', label: 'Portfolio / Website', placeholder: 'aarav.dev' },
                      ].map((f) => (
                        <div key={f.key} className={f.key === 'headline' ? 'sm:col-span-2 space-y-1' : 'space-y-1'}>
                          <label className="text-[11px] font-bold text-gray-700 dark:text-neutral-300">
                            {f.label}
                          </label>
                          <input
                            type="text"
                            value={resumeData.contact?.[f.key] || ''}
                            onChange={(e) =>
                              updateResumeData((prev) => ({
                                ...prev,
                                contact: { ...(prev.contact || {}), [f.key]: e.target.value },
                              }))
                            }
                            placeholder={f.placeholder}
                            className="w-full px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs text-gray-950 dark:text-white focus:outline-none focus:border-sky-500"
                          />
                        </div>
                      ))}
                    </div>
                  )}

                  {activeSection === 'summary' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-gray-800 dark:text-neutral-200">
                          Professional Summary (2–3 concise lines)
                        </label>
                        <span className="text-[10.5px] font-semibold text-gray-500 dark:text-neutral-400">
                          {(resumeData.summary || '').trim()
                            ? `${resumeData.summary.trim().split(/\s+/).length} words (target: 30–55)`
                            : '0 words'}
                        </span>
                      </div>
                      <textarea
                        rows={4}
                        value={resumeData.summary || ''}
                        onChange={(e) => updateResumeData({ summary: e.target.value })}
                        placeholder="Summarize your degree/domain, top tools, and 1 measurable achievement without using I or My..."
                        className="w-full px-3 py-2.5 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs text-gray-950 dark:text-white leading-relaxed focus:outline-none focus:border-sky-500"
                      />
                    </div>
                  )}

                  {activeSection === 'skills' && (
                    <div className="space-y-3">
                      {(resumeData.skills || []).map((row, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={row.category || ''}
                            onChange={(e) =>
                              updateResumeData((prev) => {
                                const next = clone(prev.skills || []);
                                next[idx].category = e.target.value;
                                return { ...prev, skills: next };
                              })
                            }
                            placeholder="Category (e.g., Languages)"
                            className="sm:col-span-4 px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs font-semibold text-gray-950 dark:text-white focus:outline-none focus:border-sky-500"
                          />
                          <input
                            type="text"
                            value={row.items || ''}
                            onChange={(e) =>
                              updateResumeData((prev) => {
                                const next = clone(prev.skills || []);
                                next[idx].items = e.target.value;
                                return { ...prev, skills: next };
                              })
                            }
                            placeholder="Comma-separated skills (e.g., Java, Python, SQL)"
                            className="sm:col-span-7 px-2.5 py-2 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs text-gray-950 dark:text-white focus:outline-none focus:border-sky-500"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateResumeData((prev) => ({
                                ...prev,
                                skills: (prev.skills || []).filter((_, i) => i !== idx),
                              }))
                            }
                            className="sm:col-span-1 p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 justify-self-end cursor-pointer"
                            title="Delete skill group"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateResumeData((prev) => ({
                            ...prev,
                            skills: [...(prev.skills || []), { category: '', items: '' }],
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#12151e] dark:hover:bg-neutral-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Skill Category
                      </button>
                    </div>
                  )}

                  {activeSection === 'experience' && (
                    <div className="space-y-4">
                      {(resumeData.experience || []).map((exp, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-gray-50/80 dark:bg-[#12151e] border border-gray-200/80 dark:border-neutral-800 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                              Experience #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateResumeData((prev) => ({
                                  ...prev,
                                  experience: (prev.experience || []).filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={exp.role || ''}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.experience || []);
                                  next[idx].role = e.target.value;
                                  return { ...prev, experience: next };
                                })
                              }
                              placeholder="Role / Internship Title"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs font-semibold focus:outline-none focus:border-sky-500"
                            />
                            <input
                              type="text"
                              value={exp.organization || ''}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.experience || []);
                                  next[idx].organization = e.target.value;
                                  return { ...prev, experience: next };
                                })
                              }
                              placeholder="Company / Organization"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                            />
                            <input
                              type="text"
                              value={exp.duration || ''}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.experience || []);
                                  next[idx].duration = e.target.value;
                                  return { ...prev, experience: next };
                                })
                              }
                              placeholder="Jan 2026 – Jun 2026"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                            />
                            <input
                              type="text"
                              value={exp.location || ''}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.experience || []);
                                  next[idx].location = e.target.value;
                                  return { ...prev, experience: next };
                                })
                              }
                              placeholder="Remote / City"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <span className="text-[10px] font-bold uppercase text-gray-500 block">
                              Impact Bullets (Start with Action Verbs + Numbers)
                            </span>
                            {(exp.bullets || ['']).map((b, bi) => (
                              <div key={bi} className="flex items-start gap-1.5">
                                <textarea
                                  rows={2}
                                  value={b}
                                  onChange={(e) =>
                                    updateResumeData((prev) => {
                                      const next = clone(prev.experience || []);
                                      next[idx].bullets[bi] = e.target.value;
                                      return { ...prev, experience: next };
                                    })
                                  }
                                  placeholder="Engineered / Analyzed / Automated X resulting in Y% improvement..."
                                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateResumeData((prev) => {
                                      const next = clone(prev.experience || []);
                                      next[idx].bullets = next[idx].bullets.filter((_, k) => k !== bi);
                                      return { ...prev, experience: next };
                                    })
                                  }
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.experience || []);
                                  next[idx].bullets = [...(next[idx].bullets || []), ''];
                                  return { ...prev, experience: next };
                                })
                              }
                              className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Add Bullet
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateResumeData((prev) => ({
                            ...prev,
                            experience: [
                              ...(prev.experience || []),
                              { role: '', organization: '', duration: '', location: '', bullets: [''] },
                            ],
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#12151e] dark:hover:bg-neutral-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Experience / Internship
                      </button>
                    </div>
                  )}

                  {activeSection === 'projects' && (
                    <div className="space-y-4">
                      {(resumeData.projects || []).map((proj, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-gray-50/80 dark:bg-[#12151e] border border-gray-200/80 dark:border-neutral-800 space-y-2.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                              Project / Research #{idx + 1}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                updateResumeData((prev) => ({
                                  ...prev,
                                  projects: (prev.projects || []).filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1 rounded-md text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={proj.title || ''}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.projects || []);
                                  next[idx].title = e.target.value;
                                  return { ...prev, projects: next };
                                })
                              }
                              placeholder="Project / Thesis Title"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs font-semibold focus:outline-none focus:border-sky-500"
                            />
                            <input
                              type="text"
                              value={proj.link || ''}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.projects || []);
                                  next[idx].link = e.target.value;
                                  return { ...prev, projects: next };
                                })
                              }
                              placeholder="GitHub / Live URL (optional)"
                              className="px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                            />
                            <input
                              type="text"
                              value={proj.techStack || ''}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.projects || []);
                                  next[idx].techStack = e.target.value;
                                  return { ...prev, projects: next };
                                })
                              }
                              placeholder="Tools / Tech Stack / Methodology"
                              className="sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                            />
                          </div>
                          <div className="space-y-1.5">
                            {(proj.bullets || ['']).map((b, bi) => (
                              <div key={bi} className="flex items-start gap-1.5">
                                <textarea
                                  rows={2}
                                  value={b}
                                  onChange={(e) =>
                                    updateResumeData((prev) => {
                                      const next = clone(prev.projects || []);
                                      next[idx].bullets[bi] = e.target.value;
                                      return { ...prev, projects: next };
                                    })
                                  }
                                  placeholder="Designed / Validated X achieving measurable outcome Y..."
                                  className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                                />
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateResumeData((prev) => {
                                      const next = clone(prev.projects || []);
                                      next[idx].bullets = next[idx].bullets.filter((_, k) => k !== bi);
                                      return { ...prev, projects: next };
                                    })
                                  }
                                  className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                            <button
                              type="button"
                              onClick={() =>
                                updateResumeData((prev) => {
                                  const next = clone(prev.projects || []);
                                  next[idx].bullets = [...(next[idx].bullets || []), ''];
                                  return { ...prev, projects: next };
                                })
                              }
                              className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" /> Add Bullet
                            </button>
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateResumeData((prev) => ({
                            ...prev,
                            projects: [...(prev.projects || []), { title: '', techStack: '', link: '', bullets: [''] }],
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#12151e] dark:hover:bg-neutral-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Project / Case Study
                      </button>
                    </div>
                  )}

                  {activeSection === 'education' && (
                    <div className="space-y-3">
                      {(resumeData.education || []).map((ed, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-gray-50/80 dark:bg-[#12151e] border border-gray-200/80 dark:border-neutral-800 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                        >
                          <input
                            type="text"
                            value={ed.degree || ''}
                            onChange={(e) =>
                              updateResumeData((prev) => {
                                const next = clone(prev.education || []);
                                next[idx].degree = e.target.value;
                                return { ...prev, education: next };
                              })
                            }
                            placeholder="Degree (e.g., B.Tech CSE / MBA Finance)"
                            className="sm:col-span-6 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs font-semibold focus:outline-none focus:border-sky-500"
                          />
                          <input
                            type="text"
                            value={ed.institution || ''}
                            onChange={(e) =>
                              updateResumeData((prev) => {
                                const next = clone(prev.education || []);
                                next[idx].institution = e.target.value;
                                return { ...prev, education: next };
                              })
                            }
                            placeholder="College / University"
                            className="sm:col-span-5 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateResumeData((prev) => ({
                                ...prev,
                                education: (prev.education || []).filter((_, i) => i !== idx),
                              }))
                            }
                            className="sm:col-span-1 p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 justify-self-end cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="text"
                            value={ed.year || ''}
                            onChange={(e) =>
                              updateResumeData((prev) => {
                                const next = clone(prev.education || []);
                                next[idx].year = e.target.value;
                                return { ...prev, education: next };
                              })
                            }
                            placeholder="2022 – 2026"
                            className="sm:col-span-6 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                          />
                          <input
                            type="text"
                            value={ed.score || ''}
                            onChange={(e) =>
                              updateResumeData((prev) => {
                                const next = clone(prev.education || []);
                                next[idx].score = e.target.value;
                                return { ...prev, education: next };
                              })
                            }
                            placeholder="CGPA / % (e.g., 8.6 CGPA)"
                            className="sm:col-span-6 px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                          />
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() =>
                          updateResumeData((prev) => ({
                            ...prev,
                            education: [...(prev.education || []), { degree: '', institution: '', year: '', score: '' }],
                          }))
                        }
                        className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#12151e] dark:hover:bg-neutral-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Education
                      </button>
                    </div>
                  )}

                  {activeSection === 'certifications' && (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-800 dark:text-neutral-200 block">
                          Certifications
                        </label>
                        {(resumeData.certifications || ['']).map((cert, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={cert}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = [...(prev.certifications || [])];
                                  next[idx] = e.target.value;
                                  return { ...prev, certifications: next };
                                })
                              }
                              placeholder="e.g., AWS Cloud Practitioner (2025)"
                              className="flex-1 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateResumeData((prev) => ({
                                  ...prev,
                                  certifications: (prev.certifications || []).filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateResumeData((prev) => ({
                              ...prev,
                              certifications: [...(prev.certifications || []), ''],
                            }))
                          }
                          className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Certification
                        </button>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-neutral-800">
                        <label className="text-xs font-bold text-gray-800 dark:text-neutral-200 block">
                          Achievements &amp; Honors
                        </label>
                        {(resumeData.achievements || ['']).map((ach, idx) => (
                          <div key={idx} className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={ach}
                              onChange={(e) =>
                                updateResumeData((prev) => {
                                  const next = [...(prev.achievements || [])];
                                  next[idx] = e.target.value;
                                  return { ...prev, achievements: next };
                                })
                              }
                              placeholder="e.g., Smart India Hackathon 2025 Finalist (Top 8/240)"
                              className="flex-1 px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-sky-500"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateResumeData((prev) => ({
                                  ...prev,
                                  achievements: (prev.achievements || []).filter((_, i) => i !== idx),
                                }))
                              }
                              className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        <button
                          type="button"
                          onClick={() =>
                            updateResumeData((prev) => ({
                              ...prev,
                              achievements: [...(prev.achievements || []), ''],
                            }))
                          }
                          className="text-[11px] font-bold text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" /> Add Achievement
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile & Desktop Guided Prev / Next Section Stepper */}
                {(() => {
                  const secIdx = BUILDER_SECTIONS.findIndex((s) => s.id === activeSection);
                  const prevSec = secIdx > 0 ? BUILDER_SECTIONS[secIdx - 1] : null;
                  const nextSec =
                    secIdx >= 0 && secIdx < BUILDER_SECTIONS.length - 1
                      ? BUILDER_SECTIONS[secIdx + 1]
                      : null;
                  return (
                    <div className="flex items-center justify-between gap-2 pt-1 pb-2">
                      <button
                        type="button"
                        disabled={!prevSec}
                        onClick={() => prevSec && setActiveSection(prevSec.id)}
                        className="px-3 py-2 rounded-xl bg-white dark:bg-[#0b0e14] border border-gray-200 dark:border-neutral-800 text-xs font-semibold text-gray-700 dark:text-neutral-200 flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        <span>{prevSec ? prevSec.label : 'Start'}</span>
                      </button>
                      <span className="text-[11px] font-semibold text-gray-400">
                        Step {secIdx + 1} / {BUILDER_SECTIONS.length}
                      </span>
                      {nextSec ? (
                        <button
                          type="button"
                          onClick={() => setActiveSection(nextSec.id)}
                          className="px-3.5 py-2 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <span>Next: {nextSec.label}</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setRightPaneTab('preview');
                            setMobileSplitTab('inspector');
                          }}
                          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview &amp; ATS</span>
                        </button>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* RIGHT PANE: Sticky Live A4 Paper Preview & ATS Mistake Tracker */}
              <div
                className={`lg:col-span-6 h-full min-h-0 overflow-y-auto px-3 sm:px-5 py-4 bg-gray-100/75 dark:bg-[#05070b] space-y-3 ${
                  mobileSplitTab === 'inspector' ? 'block' : 'hidden lg:block'
                }`}
              >
                {/* Right Pane Top Bar: Preview vs ATS Tracker + Format & Accent Dots */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 bg-white dark:bg-[#0b0e14] p-2.5 rounded-2xl border border-gray-200/85 dark:border-neutral-800">
                  <div className="grid grid-cols-2 sm:inline-flex p-1 rounded-xl bg-gray-100 dark:bg-[#12151e] border border-gray-200/70 dark:border-neutral-800">
                    <button
                      type="button"
                      onClick={() => setRightPaneTab('preview')}
                      className={`relative z-10 px-3 py-1.5 sm:py-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        rightPaneTab === 'preview'
                          ? 'text-white dark:text-black'
                          : 'text-gray-600 dark:text-neutral-400'
                      }`}
                    >
                      {rightPaneTab === 'preview' && (
                        <motion.span
                          layoutId="resumeInspectorTab"
                          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white"
                        />
                      )}
                      <Eye className="w-3.5 h-3.5" />
                      <span>A4 Preview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRightPaneTab('ats')}
                      className={`relative z-10 px-3 py-1.5 sm:py-1 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                        rightPaneTab === 'ats'
                          ? 'text-white dark:text-black'
                          : 'text-gray-600 dark:text-neutral-400'
                      }`}
                    >
                      {rightPaneTab === 'ats' && (
                        <motion.span
                          layoutId="resumeInspectorTab"
                          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                          className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white"
                        />
                      )}
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>ATS ({aiAuditResult?.overallScore ?? clientAudit.score})</span>
                      {clientAudit.mistakes.length > 0 && (
                        <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 text-[9.5px] font-extrabold">
                          {clientAudit.mistakes.length}
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Format Switcher + Accent Dots */}
                  <div className="flex items-center justify-between sm:justify-end gap-2">
                    <select
                      value={templateId}
                      onChange={(e) => setStudioState((p) => ({ ...p, templateId: e.target.value }))}
                      aria-label="Resume Template Format"
                      className="flex-1 sm:flex-initial px-2.5 py-1.5 sm:py-1 rounded-lg bg-gray-50 dark:bg-[#12151e] border border-gray-200 dark:border-neutral-800 text-[11px] font-semibold text-gray-800 dark:text-neutral-200 focus:outline-none cursor-pointer"
                    >
                      {RESUME_FORMATS.map((f) => (
                        <option key={f.id} value={f.id}>
                          {f.name}
                        </option>
                      ))}
                    </select>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {RESUME_ACCENTS.map((acc) => (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setStudioState((p) => ({ ...p, accentId: acc.id }))}
                          title={acc.label}
                          className={`w-4 h-4 rounded-full cursor-pointer transition-transform ${
                            accentId === acc.id ? 'ring-2 ring-offset-2 ring-gray-950 dark:ring-white scale-110' : 'opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: acc.hex }}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Live ATS Mistake Alert Strip when in Preview Tab */}
                {rightPaneTab === 'preview' && clientAudit.mistakes.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setRightPaneTab('ats')}
                    className="w-full px-3.5 py-2 rounded-xl bg-amber-50/90 hover:bg-amber-100/80 dark:bg-amber-950/25 dark:hover:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/50 flex items-center justify-between gap-2 text-left cursor-pointer transition-colors"
                  >
                    <span className="text-[11px] font-semibold text-amber-800 dark:text-amber-300 flex items-center gap-1.5 min-w-0">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        ATS spotted {clientAudit.mistakes.length} mistake
                        {clientAudit.mistakes.length > 1 ? 's' : ''}: {clientAudit.mistakes[0]?.issue}
                      </span>
                    </span>
                    <span className="text-[10.5px] font-bold underline text-amber-900 dark:text-amber-200 shrink-0">
                      Fix Now
                    </span>
                  </button>
                )}

                {rightPaneTab === 'preview' ? (
                  <div className="max-w-[700px] mx-auto rounded-2xl overflow-hidden shadow-xl border border-gray-200/80 dark:border-neutral-800 bg-white">
                    <ScaledResumeFrame
                      data={resumeData}
                      templateId={templateId}
                      accentId={accentId}
                      targetWidth={700}
                    />
                  </div>
                ) : (
                  <AtsTrackerPanel
                    clientAudit={clientAudit}
                    aiAudit={aiAuditResult}
                    isAuditing={isAuditingAts}
                    targetJd={resumeData.targetJd || ''}
                    onChangeTargetJd={(val) => updateResumeData({ targetJd: val })}
                    onRunDeepAudit={handleRunDeepAtsAudit}
                    onJumpToSection={(secId) => {
                      const valid = BUILDER_SECTIONS.some((b) => b.id === secId) ? secId : 'summary';
                      setActiveSection(valid);
                      setMobileSplitTab('editor');
                    }}
                    isAiConnected={isAiConnected && Boolean(groqApiKey)}
                  />
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
