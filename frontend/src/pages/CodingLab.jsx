import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import QRCode from 'qrcode';
import {
  Play,
  CheckCircle2,
  RotateCcw,
  Save,
  Download,
  FileText,
  QrCode,
  Copy,
  Check,
  RefreshCw,
  Clock,
  FolderDown,
  Trash2,
  Maximize2,
  Minimize2,
  Flame,
  Award,
  Layers,
  Code2,
  BookOpen,
  ChevronDown,
  Terminal,
  Loader2,
  Settings,
  Sparkles,
  Search,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';

import CodeEditor from '../components/coding/CodeEditor';
import ConsolePanel from '../components/coding/ConsolePanel';
import ProblemDetail from '../components/coding/ProblemDetail';
import ProblemListModal from '../components/coding/ProblemListModal';
import LearningLessonPanel from '../components/coding/LearningLessonPanel';
import LessonListModal from '../components/coding/LessonListModal';
import CodingStatsModal from '../components/coding/CodingStatsModal';
import AiAssistantPanel from '../components/coding/AiAssistantPanel';

import { codingApi } from '../lib/api';
import {
  buildDefaultCodeFilename,
  formatDownloadFilename,
  getLanguageExtension,
  downloadCodeFile,
  downloadCodeAsPdf,
} from '../lib/codeFileExport';
import {
  saveReceivedSharedCode,
  getAllReceivedSharedCodes,
  deleteReceivedSharedCode,
} from '../lib/codingStorage';
import { getLessonsForLanguage } from '../data/lessons';
import { getStudentId } from '../lib/studentIdentity';
import useAppStore from '../store/appStore';

const PLAYGROUND_STARTERS = {
  c: `#include <stdio.h>

int main() {
    printf("Hello from Sankalp Coding Lab!\\n");
    return 0;
}
`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello from Sankalp Coding Lab!" << endl;
    return 0;
}
`,
  python: `def main():
    print("Hello from Sankalp Coding Lab!")

if __name__ == "__main__":
    main()
`,
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello from Sankalp Coding Lab!");
    }
}
`,
  javascript: `console.log("Hello from Sankalp Coding Lab!");
`,
  typescript: `const greeting: string = "Hello from Sankalp Coding Lab!";
console.log(greeting);
`,
};

const LANGUAGES = [
  { id: 'python', name: 'Python 3', ext: '.py' },
  { id: 'cpp', name: 'C++ (G++ 14)', ext: '.cpp' },
  { id: 'c', name: 'C (GCC 14)', ext: '.c' },
  { id: 'java', name: 'Java (JDK 17)', ext: '.java' },
  { id: 'javascript', name: 'JavaScript (Node 22)', ext: '.js' },
  { id: 'typescript', name: 'TypeScript (TS 5.6)', ext: '.ts' },
];

export default function CodingLab() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { groqApiKey } = useAppStore();

  const studentId = useMemo(() => getStudentId(), []);

  // UI Modes: 'playground' (Free IDE) | 'learn' (Interactive Language Lessons) | 'dsa' (DSA Practice Lab)
  const [mode, setMode] = useState('playground');
  const [mobileWorkspaceTab, setMobileWorkspaceTab] = useState('panel'); // 'panel' | 'editor' on < lg screens

  // Languages & Problems state (Remembers last selected language, defaults to C)
  const [selectedLanguage, setSelectedLanguage] = useState(() => {
    return localStorage.getItem('sankalp_coding_last_lang') || 'c';
  });
  const [problems, setProblems] = useState([]);
  const [currentProblem, setCurrentProblem] = useState(null);
  const [isLoadingProblems, setIsLoadingProblems] = useState(true);

  // Editor code state
  const [code, setCode] = useState('');
  const [fontSize, setFontSize] = useState(14);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Console state
  const [consoleTab, setConsoleTab] = useState('console');
  const [customInput, setCustomInput] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [executionStats, setExecutionStats] = useState(null);
  const [testResults, setTestResults] = useState(null);
  const [selectedTestCaseIndex, setSelectedTestCaseIndex] = useState(0);
  const [isConsoleExpanded, setIsConsoleExpanded] = useState(false);
  const [isTerminalVisible, setIsTerminalVisible] = useState(false);

  // Left Problem Detail active tab ('description', 'submissions', 'ai')
  const [detailTab, setDetailTab] = useState('description');

  // Execution states
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals state
  const [isProblemListOpen, setIsProblemListOpen] = useState(false);
  const [isLessonListOpen, setIsLessonListOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [saveFileName, setSaveFileName] = useState('');
  const [saveFileExt, setSaveFileExt] = useState('.txt');
  const saveInputRef = useRef(null);

  // Classroom 2-Minute QR Share & Phone IndexedDB Receive State
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSharingLoading, setIsSharingLoading] = useState(false);
  const [activeShare, setActiveShare] = useState(null);
  const [shareSecondsLeft, setShareSecondsLeft] = useState(0);
  const [shareLinkCopied, setShareLinkCopied] = useState(false);
  const [receivedBanner, setReceivedBanner] = useState(null);
  const [loadingSharedLink, setLoadingSharedLink] = useState(false);
  const [receivedCodes, setReceivedCodes] = useState([]);
  const [isReceivedModalOpen, setIsReceivedModalOpen] = useState(false);
  const pendingSharedLoadRef = useRef(null);
  const lastHandledShareParamRef = useRef(null);

  // Language Learning Lessons State
  const currentLessonTrack = useMemo(() => getLessonsForLanguage(selectedLanguage), [selectedLanguage]);
  const [lessonIndexByLang, setLessonIndexByLang] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sankalp_lesson_idx_by_lang') || '{}');
    } catch {
      return {};
    }
  });
  const [completedLessonIds, setCompletedLessonIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('sankalp_completed_coding_lessons') || '[]');
    } catch {
      return [];
    }
  });
  const [aiLessonContextTitle, setAiLessonContextTitle] = useState(null);

  const activeLessonIndex = Math.min(
    Math.max(0, lessonIndexByLang[selectedLanguage] || 0),
    Math.max(0, (currentLessonTrack?.lessons?.length || 1) - 1)
  );
  const activeLesson = currentLessonTrack?.lessons?.[activeLessonIndex] || null;

  // Progress state
  const [progress, setProgress] = useState(null);

  const containerRef = useRef(null);
  const consolePanelRef = useRef(null);
  const pendingAutoRunRef = useRef(false);

  // Load initial problems and student progress
  useEffect(() => {
    fetchInitialData();
  }, [slug]);

  const fetchInitialData = async () => {
    setIsLoadingProblems(true);
    try {
      const [probRes, progRes] = await Promise.all([
        codingApi.getProblems(),
        codingApi.getProgress(studentId),
      ]);

      let allProblems = [];
      if (probRes.data?.success) {
        allProblems = probRes.data.data.problems || probRes.data.data || [];
        setProblems(allProblems);
      }

      if (progRes.data?.success) {
        setProgress(progRes.data.data.progress || progRes.data.data);
      }

      // Determine active problem
      if (allProblems.length > 0) {
        let matched = null;
        if (slug) {
          matched = allProblems.find((p) => p.slug === slug);
        }
        if (!matched) {
          matched = allProblems[0];
        }
        setCurrentProblem(matched);
      }
    } catch (err) {
      console.error('Failed to load coding lab data:', err);
      toast.error('Could not load coding questions');
    } finally {
      setIsLoadingProblems(false);
    }
  };

  // Switch or initialize code when problem, language, or mode changes
  useEffect(() => {
    // Reset console results on mode or problem switch
    setOutput('');
    setError('');
    setExecutionStats(null);
    setTestResults(null);
    setConsoleTab('console');

    if (pendingSharedLoadRef.current) {
      const pending = pendingSharedLoadRef.current;
      if (mode === 'playground' && selectedLanguage === pending.language) {
        pendingSharedLoadRef.current = null;
        setCode(pending.code);
        return;
      }
    }

    if (mode === 'playground') {
      const savedPlayground = localStorage.getItem(`sankalp_draft_playground_${selectedLanguage}`);
      setCode(savedPlayground || PLAYGROUND_STARTERS[selectedLanguage] || '');
      return;
    }

    if (mode === 'learn') {
      if (activeLesson) {
        const savedLessonCode = localStorage.getItem(`sankalp_draft_lesson_${activeLesson.id}`);
        setCode(savedLessonCode || activeLesson.exampleCode || PLAYGROUND_STARTERS[selectedLanguage] || '');
      }
      return;
    }

    if (!currentProblem) return;

    // Check localStorage cache or problem templates
    const savedLocal = localStorage.getItem(
      `sankalp_draft_${currentProblem._id}_${selectedLanguage}`
    );

    if (savedLocal) {
      setCode(savedLocal);
    } else {
      const starter =
        currentProblem.starterTemplates?.[selectedLanguage] ||
        currentProblem.starter_templates?.[selectedLanguage] ||
        PLAYGROUND_STARTERS[selectedLanguage] ||
        '';
      setCode(starter);
    }
  }, [currentProblem?._id, selectedLanguage, mode, activeLesson?.id]);

  // Execute queued auto-run right after React updates `code` & passes it to ConsolePanel
  useEffect(() => {
    if (pendingAutoRunRef.current) {
      pendingAutoRunRef.current = false;
      handleRunCode();
    }
  }, [code]);

  // Handle Code Change
  const handleCodeChange = (newCode) => {
    setCode(newCode);
    if (mode === 'playground') {
      localStorage.setItem(`sankalp_draft_playground_${selectedLanguage}`, newCode);
    } else if (mode === 'learn' && activeLesson?.id) {
      localStorage.setItem(`sankalp_draft_lesson_${activeLesson.id}`, newCode);
    } else if (currentProblem?._id) {
      localStorage.setItem(`sankalp_draft_${currentProblem._id}_${selectedLanguage}`, newCode);
    }
  };

  // Execution lifecycle callbacks from ConsolePanel
  const handleExecutionStart = () => {
    setIsTerminalVisible(true);
    setIsRunning(true);
    setConsoleTab('console');
    setOutput('');
    setError('');
    setExecutionStats(null);
  };

  const handleExecutionSuccess = (result) => {
    setIsRunning(false);
    setOutput(result.stdout || '');
    setError('');
    setConsoleTab('console');
    setExecutionStats({
      time: result.time ? `${result.time}s` : (result.executionTime || null),
      memory: result.memory ? `${Math.round(result.memory / 1024)}MB` : (result.memoryUsage || null),
      status: result.status || 'Accepted',
    });
    toast.success('Execution finished successfully');
  };

  const handleExecutionError = (errText, result) => {
    setIsRunning(false);
    setError(errText);
    setConsoleTab('console');
    const isCompile = errText.includes('Compilation') || (result && (result.compileOutput || result.compile_output));
    setExecutionStats({
      time: result?.time ? `${result.time}s` : (result?.executionTime || null),
      memory: result?.memory ? `${Math.round(result.memory / 1024)}MB` : (result?.memoryUsage || null),
      status: isCompile ? 'Compilation Error' : 'Runtime Error',
    });
    toast.error(isCompile ? 'Compilation Error: See Diagnostics' : 'Runtime Error during execution', {
      icon: isCompile ? '⚠️' : '❌',
    });
  };

  // Run Code (Playground & Sample Test Cases)
  const handleRunCode = (overrideStdin) => {
    if (isSubmitting) return;
    if (!code || code.trim().length === 0) {
      toast.error('Editor is empty. Write some code first!');
      return;
    }

    setIsTerminalVisible(true);

    if (consolePanelRef.current) {
      const stdinArg =
        typeof overrideStdin === 'string'
          ? overrideStdin
          : mode === 'dsa' &&
            !customInput.trim() &&
            (currentProblem?.sampleTestCases?.[0]?.input || currentProblem?.sample_test_cases?.[0]?.input)
          ? (currentProblem?.sampleTestCases?.[0]?.input || currentProblem?.sample_test_cases?.[0]?.input)
          : undefined;
      consolePanelRef.current.startExecution(stdinArg);
    }
  };

  // Run a specific Sample Test Case from Test Cases tab
  const handleRunSampleTestCase = (sampleInput) => {
    setIsTerminalVisible(true);
    setCustomInput(sampleInput);
    if (consolePanelRef.current) {
      consolePanelRef.current.startExecution(sampleInput);
    }
  };

  // Submit Solution (Graded against Hidden Test Cases)
  const handleSubmitSolution = async () => {
    if (isRunning || isSubmitting) return;
    if (mode !== 'dsa' || !currentProblem) {
      toast.error('Submit is only available for DSA Practice Problems');
      return;
    }

    if (!code || code.trim().length === 0) {
      toast.error('Editor is empty. Write your solution before submitting!');
      return;
    }

    setIsTerminalVisible(true);
    setIsSubmitting(true);
    setConsoleTab('testcases');
    setOutput('');
    setError('');
    setExecutionStats(null);
    setTestResults(null);

    try {
      const res = await codingApi.submitSolution({
        studentId,
        problemId: currentProblem._id,
        language: selectedLanguage,
        code,
      });

      if (res.data?.success) {
        const submission = res.data.data.submission || res.data.data;
        const compileOut = submission.compileOutput || submission.compile_output || '';
        setTestResults(submission);
        setExecutionStats({
          time: submission.time || submission.executionTime,
          memory: submission.memory || submission.memoryUsed,
          status: submission.status,
        });

        if (submission.status === 'Accepted') {
          setError('');
          toast.success('🎉 Solution Accepted! Great work!', {
            duration: 4000,
            icon: '🏆',
          });
          fetchStudentProgress();
        } else if (submission.status === 'Compilation Error') {
          setError(compileOut || 'Compilation Error during evaluation');
          setConsoleTab('errors');
          toast.error('Compilation Error: See Compiler Errors tab', { icon: '⚠️' });
        } else {
          setError(submission.stderr || compileOut || '');
          toast.error(
            `${submission.status}: ${submission.passedTests ?? submission.test_cases_passed ?? 0}/${
              submission.totalTests ?? submission.total_test_cases ?? 0
            } passed`
          );
        }
      } else {
        toast.error(res.data?.message || 'Submission failed');
      }
    } catch (err) {
      console.error('Submit solution error:', err);
      const errMsg = err.response?.data?.message || err.message || 'Submission failed';
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const fetchStudentProgress = async () => {
    try {
      const res = await codingApi.getProgress(studentId);
      if (res.data?.success) {
        setProgress(res.data.data.progress || res.data.data);
      }
    } catch (_) {}
  };

  // Reset code to starter template
  const handleResetCode = () => {
    if (window.confirm('Reset code back to the initial starter template? Your unsaved edits will be lost.')) {
      const starter =
        mode === 'dsa'
          ? currentProblem?.starterTemplates?.[selectedLanguage] ||
            currentProblem?.starter_templates?.[selectedLanguage] ||
            PLAYGROUND_STARTERS[selectedLanguage]
          : mode === 'learn'
          ? activeLesson?.exampleCode || PLAYGROUND_STARTERS[selectedLanguage]
          : PLAYGROUND_STARTERS[selectedLanguage];
      setCode(starter || '');
      if (mode === 'playground') {
        localStorage.removeItem(`sankalp_draft_playground_${selectedLanguage}`);
      } else if (mode === 'learn' && activeLesson?.id) {
        localStorage.removeItem(`sankalp_draft_lesson_${activeLesson.id}`);
      } else if (currentProblem?._id) {
        localStorage.removeItem(`sankalp_draft_${currentProblem._id}_${selectedLanguage}`);
      }
      toast.success('Reset to starter template');
    }
  };

  // Open Save-to-Computer (.txt) modal pre-filled with sensible filename
  const handleOpenSaveModal = useCallback(() => {
    if (!code || code.trim().length === 0) {
      toast.error('Editor is empty. Write some code first!');
      return;
    }
    const defaultBase = buildDefaultCodeFilename({
      mode,
      activeLesson,
      currentProblem,
      language: selectedLanguage,
    });
    setSaveFileName(defaultBase);
    setSaveFileExt('.txt');
    setIsSaveModalOpen(true);
  }, [code, mode, activeLesson, currentProblem, selectedLanguage]);

  // Download code as a .txt (or language source) file directly to computer + backup draft quietly
  const handleConfirmSaveFile = (e) => {
    if (e) e.preventDefault();
    const defaultBase = buildDefaultCodeFilename({
      mode,
      activeLesson,
      currentProblem,
      language: selectedLanguage,
    });
    const finalName = formatDownloadFilename(saveFileName, saveFileExt, defaultBase);

    if (saveFileExt === '.pdf') {
      downloadCodeAsPdf({
        code,
        title: saveFileName || defaultBase,
        language: selectedLanguage,
        filename: finalName,
      });
    } else {
      downloadCodeFile(code, finalName);
    }
    setIsSaveModalOpen(false);
    toast.success(`Saved "${finalName}" to your computer!`);

    // Also keep cloud draft backed up quietly without blocking local save
    codingApi
      .saveCode({
        studentId,
        problemId: mode === 'dsa' ? currentProblem?._id : undefined,
        language: selectedLanguage,
        code,
      })
      .catch(() => {});
  };

  // Focus and select filename input when Save modal opens
  useEffect(() => {
    if (isSaveModalOpen) {
      const id = window.setTimeout(() => {
        saveInputRef.current?.focus();
        saveInputRef.current?.select();
      }, 30);
      return () => window.clearTimeout(id);
    }
  }, [isSaveModalOpen]);

  // Capture Ctrl+S / Cmd+S and Escape across Coding Lab modals cleanly
  useEffect(() => {
    const onWindowKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (isSaveModalOpen) setIsSaveModalOpen(false);
        if (isShareModalOpen) setIsShareModalOpen(false);
        if (isReceivedModalOpen) setIsReceivedModalOpen(false);
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (!isSaveModalOpen) handleOpenSaveModal();
      }
    };
    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [handleOpenSaveModal, isSaveModalOpen, isShareModalOpen, isReceivedModalOpen]);

  const refreshReceivedCodes = useCallback(async () => {
    const list = await getAllReceivedSharedCodes();
    setReceivedCodes(list);
  }, []);

  useEffect(() => {
    refreshReceivedCodes();
  }, [refreshReceivedCodes]);

  const applySharedSnippetToEditor = useCallback((snippet, { triggerAutoDownload = false } = {}) => {
    const lang = snippet.language || 'c';
    const textFilename = formatDownloadFilename(
      snippet.title || `shared_${snippet.shareCode || 'code'}`,
      '.txt',
      'shared_code'
    );

    localStorage.setItem(`sankalp_draft_playground_${lang}`, snippet.code);
    localStorage.setItem('sankalp_coding_last_lang', lang);
    pendingSharedLoadRef.current = {
      language: lang,
      code: snippet.code,
      customInput: snippet.customInput || '',
    };

    setSelectedLanguage(lang);
    setMode('playground');
    setMobileWorkspaceTab('editor');
    setCode(snippet.code);
    if (snippet.customInput) setCustomInput(snippet.customInput);

    setReceivedBanner({
      shareCode: snippet.shareCode,
      title: snippet.title || `${lang.toUpperCase()} Shared Code`,
      language: lang,
      filename: textFilename,
      code: snippet.code,
    });

    if (triggerAutoDownload) {
      try {
        downloadCodeFile(snippet.code, textFilename);
      } catch {
        // Fallback 1-tap Download .txt button stays visible in receivedBanner
      }
    }
  }, []);

  // Load incoming shared code (?share=CODE) -> Save permanently in student's IndexedDB & trigger download
  useEffect(() => {
    const shareParam = searchParams.get('share');
    if (!shareParam || lastHandledShareParamRef.current === shareParam) return;
    lastHandledShareParamRef.current = shareParam;

    let active = true;
    async function receiveFromQr() {
      setLoadingSharedLink(true);
      try {
        const res = await codingApi.getSharedCode(shareParam);
        const shared = res.data?.data;
        if (!active || !shared?.code) {
          toast.error('Shared code link could not be loaded');
          return;
        }

        await saveReceivedSharedCode(shared);
        await refreshReceivedCodes();

        if (!active) return;
        applySharedSnippetToEditor(shared, { triggerAutoDownload: true });
        toast.success('Code received & saved to phone IndexedDB!');
      } catch (err) {
        if (!active) return;
        const msg =
          err.response?.data?.message ||
          'This shared QR code expired after 2 minutes. Ask the presenter to generate a new QR.';
        toast.error(msg, { duration: 4500 });
      } finally {
        if (active) {
          setLoadingSharedLink(false);
          const nextParams = new URLSearchParams(searchParams);
          nextParams.delete('share');
          setSearchParams(nextParams, { replace: true });
        }
      }
    }

    receiveFromQr();
    return () => {
      active = false;
    };
  }, [searchParams, setSearchParams, refreshReceivedCodes, applySharedSnippetToEditor]);

  // Countdown tick (2:00 -> 0:00) while Share QR Modal is open
  useEffect(() => {
    if (!isShareModalOpen || !activeShare?.expiresAt) return;
    const updateTick = () => {
      const secs = Math.max(
        0,
        Math.ceil((new Date(activeShare.expiresAt).getTime() - Date.now()) / 1000)
      );
      setShareSecondsLeft(secs);
    };
    updateTick();
    const timer = window.setInterval(updateTick, 500);
    return () => window.clearInterval(timer);
  }, [isShareModalOpen, activeShare?.expiresAt]);

  const handleOpenShareModal = async (reuseShareCode = null) => {
    if (!code || code.trim().length === 0) {
      toast.error('Editor is empty. Write some code before sharing!');
      return;
    }

    setIsShareModalOpen(true);
    setIsSharingLoading(true);
    setShareLinkCopied(false);

    try {
      const shareTitle =
        mode === 'learn' && activeLesson?.title
          ? activeLesson.title
          : mode === 'dsa' && currentProblem?.title
          ? currentProblem.title
          : `${selectedLanguage.toUpperCase()} Snippet`;

      const res = await codingApi.shareCode({
        language: selectedLanguage,
        code,
        customInput,
        mode,
        title: shareTitle,
        ...(typeof reuseShareCode === 'string' && reuseShareCode ? { shareCode: reuseShareCode } : {}),
      });

      const data = res.data?.data;
      if (!data?.shareCode) {
        throw new Error('Invalid share response from server');
      }

      let originForQr = window.location.origin;
      if (
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
        data.lanIp
      ) {
        const portPart = window.location.port ? `:${window.location.port}` : '';
        originForQr = `${window.location.protocol}//${data.lanIp}${portPart}`;
      }
      const fullUrl = `${originForQr}/share/${data.shareCode}`;
      const qrDataUrl = await QRCode.toDataURL(fullUrl, {
        width: 340,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#000000',
          light: '#ffffff',
        },
      });

      setActiveShare({
        shareCode: data.shareCode,
        fullUrl,
        qrDataUrl,
        expiresAt: data.expiresAt,
        language: data.language,
        title: data.title,
      });
      setShareSecondsLeft(data.ttlSeconds || 120);
      toast.success(
        reuseShareCode
          ? 'QR code updated & timer reset to 2 minutes!'
          : 'QR generated! Valid for 2 minutes'
      );
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to generate Share QR');
      if (!activeShare) setIsShareModalOpen(false);
    } finally {
      setIsSharingLoading(false);
    }
  };

  const handleCopyShareUrl = async () => {
    if (!activeShare?.fullUrl) return;
    try {
      await navigator.clipboard.writeText(activeShare.fullUrl);
      setShareLinkCopied(true);
      toast.success('Full share link copied!');
      window.setTimeout(() => setShareLinkCopied(false), 2000);
    } catch {
      toast.error('Failed to copy link');
    }
  };

  const formatCountdown = (totalSeconds) => {
    const mins = Math.floor(Math.max(0, totalSeconds) / 60);
    const secs = Math.max(0, totalSeconds) % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Toggle Fullscreen
  const handleToggleFullscreen = () => {
    if (!isFullscreen) {
      if (containerRef.current?.requestFullscreen) {
        containerRef.current.requestFullscreen();
      }
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsFullscreen(false);
    }
  };

  // Handle problem selection from modal
  const handleSelectProblem = (prob) => {
    setCurrentProblem(prob);
    navigate(`/coding-lab/${prob.slug}`, { replace: true });
    setMode('dsa');
  };

  // Ask AI Debugger directly from Compiler Errors tab
  const handleAskAiDebugger = () => {
    if (mode === 'dsa') {
      setDetailTab('ai');
      toast('AI Coding Mentor opened on the left panel', { icon: '🤖' });
    } else {
      setAiLessonContextTitle(mode === 'learn' && activeLesson ? `${currentLessonTrack?.label} - ${activeLesson.title}` : null);
      setIsAiModalOpen(true);
    }
  };

  // Learning Lessons Helpers
  const handleSelectLessonIndex = (newIdx) => {
    const clamped = Math.min(Math.max(0, newIdx), Math.max(0, (currentLessonTrack?.lessons?.length || 1) - 1));
    setLessonIndexByLang((prev) => {
      const next = { ...prev, [selectedLanguage]: clamped };
      localStorage.setItem('sankalp_lesson_idx_by_lang', JSON.stringify(next));
      return next;
    });
  };

  const handleToggleLessonComplete = (lessonId) => {
    setCompletedLessonIds((prev) => {
      const exists = prev.includes(lessonId);
      const next = exists ? prev.filter((id) => id !== lessonId) : [...prev, lessonId];
      localStorage.setItem('sankalp_completed_coding_lessons', JSON.stringify(next));
      toast.success(exists ? 'Removed from completed lessons' : 'Lesson marked completed!');
      return next;
    });
  };

  const handleLoadCodeInEditor = (newCode, message = 'Loaded code into editor') => {
    setCode(newCode);
    if (mode === 'learn' && activeLesson?.id) {
      localStorage.setItem(`sankalp_draft_lesson_${activeLesson.id}`, newCode);
    }
    setMobileWorkspaceTab('editor');
    toast.success(message);
  };

  const handleLoadAndRunCode = (newCode) => {
    setCode(newCode);
    if (mode === 'learn' && activeLesson?.id) {
      localStorage.setItem(`sankalp_draft_lesson_${activeLesson.id}`, newCode);
    }
    setMobileWorkspaceTab('editor');
    setIsTerminalVisible(true);
    pendingAutoRunRef.current = true;
  };

  const handleAskLessonAi = (prog) => {
    if (prog?.starterCode && (!code || !code.trim() || code.trim() === activeLesson?.exampleCode?.trim())) {
      setCode(prog.starterCode);
    }
    const topicSuffix = prog?.title
      ? ` — ${prog.title}`
      : ' — Explain Concept Simply (Zero-Code Beginner)';
    setAiLessonContextTitle(
      `${currentLessonTrack?.label || selectedLanguage} Lesson: ${activeLesson?.title || ''}${topicSuffix}`
    );
    setIsAiModalOpen(true);
  };

  const currentStreak = progress?.currentStreak ?? progress?.current_streak ?? 0;
  const solvedCount =
    progress?.totalSolved ??
    progress?.total_solved ??
    (progress?.problemsSolved?.length || progress?.solved_problem_ids?.length || 0);

  return (
    <div
      ref={containerRef}
      className={`w-full h-full flex flex-col overflow-hidden font-sans select-none bg-slate-50 dark:bg-black text-gray-900 dark:text-neutral-100 ${
        isFullscreen ? 'fixed inset-0 z-50 p-2 sm:p-3 bg-slate-50 dark:bg-black' : 'p-2 sm:p-3'
      }`}
    >
      {/* ============================================================ */}
      {/* TOP HEADER & ACTION CONTROLS                                 */}
      {/* ============================================================ */}
      <header className="bg-white dark:bg-[#0e0e0e] border border-gray-200 dark:border-neutral-800/80 rounded-2xl p-2.5 sm:px-4 sm:py-2.5 mb-2.5 flex flex-wrap items-center justify-between gap-2.5 shadow-xs dark:shadow-xl shrink-0">
        {/* Left: Mode toggle, Problem Selector, Language Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Mode Switcher: Free Playground | Learning Lessons | DSA Practice Lab */}
          <div className="flex items-center bg-gray-100 dark:bg-[#181818] p-1 rounded-xl border border-gray-200 dark:border-neutral-800 text-xs overflow-x-auto no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => setMode('playground')}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                mode === 'playground'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Terminal className="w-3.5 h-3.5" />
              <span className="sm:hidden">Playground</span>
              <span className="hidden sm:inline">Free Playground</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('learn');
                setMobileWorkspaceTab('panel');
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                mode === 'learn'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="sm:hidden">Lessons</span>
              <span className="hidden sm:inline">Learning Lessons</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('dsa');
                setMobileWorkspaceTab('panel');
              }}
              className={`px-2.5 sm:px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                mode === 'dsa'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white'
              }`}
            >
              <Award className="w-3.5 h-3.5" />
              <span className="sm:hidden">DSA Lab</span>
              <span className="hidden sm:inline">DSA Practice Lab</span>
            </button>
          </div>

          {/* Lesson Quick Selector (in Learn Mode) */}
          {mode === 'learn' && (
            <button
              type="button"
              onClick={() => setIsLessonListOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border border-gray-200 hover:border-gray-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-xs text-gray-800 dark:text-neutral-200 font-medium flex items-center gap-2 transition-all shadow-2xs cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-500" />
              <span className="max-w-[140px] sm:max-w-[200px] truncate">
                {activeLesson ? `${activeLesson.number}. ${activeLesson.title}` : 'Browse Lessons'}
              </span>
              <ChevronDown className="w-3 h-3 text-gray-400 dark:text-neutral-500" />
            </button>
          )}

          {/* Problem Selector (in DSA Mode) */}
          {mode === 'dsa' && (
            <button
              type="button"
              onClick={() => setIsProblemListOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border border-gray-200 hover:border-gray-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-xs text-gray-800 dark:text-neutral-200 font-medium flex items-center gap-2 transition-all shadow-2xs"
            >
              <BookOpen className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span className="max-w-[160px] sm:max-w-[220px] truncate">
                {currentProblem ? currentProblem.title : 'Select Problem'}
              </span>
              <ChevronDown className="w-3 h-3 text-gray-400 dark:text-neutral-500" />
            </button>
          )}

          {/* Language Selector Dropdown */}
          <div className="relative">
            <select
              value={selectedLanguage}
              onChange={(e) => {
                const newLang = e.target.value;
                setSelectedLanguage(newLang);
                localStorage.setItem('sankalp_coding_last_lang', newLang);
              }}
              className="appearance-none bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border border-gray-200 hover:border-gray-300 dark:border-neutral-800 dark:hover:border-neutral-700 rounded-xl pl-3 pr-8 py-1.5 text-xs text-gray-800 dark:text-neutral-200 font-medium focus:outline-none focus:border-indigo-500 cursor-pointer transition-all shadow-2xs"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id} className="bg-white text-gray-900 dark:bg-neutral-900 dark:text-white">
                  {lang.name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-gray-400 dark:text-neutral-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Playground & Learning AI Mentor Pill */}
          {(mode === 'playground' || mode === 'learn') && (
            <button
              type="button"
              onClick={() => {
                setAiLessonContextTitle(
                  mode === 'learn' && activeLesson ? `${currentLessonTrack?.label} - ${activeLesson.title}` : null
                );
                setIsAiModalOpen(true);
              }}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/40 border border-indigo-200 dark:border-indigo-700/50 text-xs text-indigo-700 dark:text-indigo-300 font-medium flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>AI Coding Mentor</span>
            </button>
          )}
        </div>

        {/* Right: Actions (Run, Submit, Reset, Save, Fullscreen, Stats) */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Coding Streak & Stats Pill */}
          <button
            type="button"
            onClick={() => setIsStatsOpen(true)}
            title="View Coding Performance & Streaks"
            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border border-gray-200 hover:border-gray-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-xs text-gray-700 dark:text-neutral-300 font-medium flex items-center gap-1.5 transition-all shadow-2xs"
          >
            <Flame className="w-4 h-4 text-orange-500 dark:text-orange-400 animate-pulse" />
            <span className="font-mono font-semibold text-gray-900 dark:text-white">{currentStreak}</span>
            <span className="text-gray-500 dark:text-neutral-500 hidden sm:inline">streak</span>
            <span className="text-gray-400 dark:text-neutral-600 hidden sm:inline">•</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-mono hidden sm:inline">{solvedCount} solved</span>
          </button>

          {/* Reset Code */}
          <button
            type="button"
            onClick={handleResetCode}
            title="Reset code to default template"
            className="p-2 rounded-xl bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border border-gray-200 hover:border-gray-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors shadow-2xs"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          {/* Save Code as TXT File to Computer */}
          <button
            type="button"
            onClick={handleOpenSaveModal}
            title="Save code as .txt file to your computer (Ctrl + S)"
            className="px-2.5 py-1.5 rounded-xl bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border border-gray-200 hover:border-indigo-300 dark:border-neutral-800 dark:hover:border-indigo-700 text-gray-700 hover:text-indigo-600 dark:text-neutral-300 dark:hover:text-indigo-400 text-xs font-medium flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Save</span>
          </button>

          {/* Share Code via 2-Minute QR (Panel -> Student Phone) */}
          <button
            type="button"
            onClick={() => handleOpenShareModal()}
            title="Generate 2-minute QR code to share directly to students' phones"
            className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 border border-indigo-200 dark:border-indigo-800/70 text-indigo-700 dark:text-indigo-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Share QR</span>
          </button>

          {/* Offline Received Codes in Phone IndexedDB (shown once user receives shared codes) */}
          {receivedCodes.length > 0 && (
            <button
              type="button"
              onClick={() => setIsReceivedModalOpen(true)}
              title="Open shared codes saved offline in browser IndexedDB"
              className="px-2.5 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-900/40 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <FolderDown className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Saved</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                {receivedCodes.length}
              </span>
            </button>
          )}

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={handleToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            className="p-2 rounded-xl bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border border-gray-200 hover:border-gray-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors hidden sm:flex shadow-2xs"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>

          {/* Toggle Terminal Visibility Button */}
          <button
            type="button"
            onClick={() => setIsTerminalVisible(!isTerminalVisible)}
            title={isTerminalVisible ? 'Hide Terminal (Maximize Editor Space)' : 'Show Terminal Output'}
            className={`px-2.5 sm:px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer ${
              isTerminalVisible
                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 font-bold'
                : 'bg-white hover:bg-gray-50 dark:bg-[#141414] dark:hover:bg-[#1a1a1a] border-gray-200 hover:border-gray-300 dark:border-neutral-800 dark:hover:border-neutral-700 text-gray-700 dark:text-neutral-300'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span className="hidden sm:inline">Terminal</span>
            {error ? (
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
            ) : output ? (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            ) : null}
          </button>

          {/* Run Code Button */}
          <button
            type="button"
            onClick={handleRunCode}
            disabled={isRunning || isSubmitting}
            title="Run Code (Ctrl + Enter)"
            className="px-3.5 py-1.5 rounded-xl bg-gray-900 hover:bg-gray-800 dark:bg-neutral-800 dark:hover:bg-neutral-700 disabled:opacity-50 text-white font-medium text-xs flex items-center gap-1.5 transition-all shadow-sm active:scale-98"
          >
            {isRunning ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-gray-300 dark:text-neutral-300" />
            ) : (
              <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
            )}
            <span>{isRunning ? 'Running...' : 'Run'}</span>
            <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-gray-800 dark:bg-neutral-900 border border-gray-700 dark:border-neutral-700 text-[10px] text-gray-300 dark:text-neutral-400 font-mono ml-1">
              Ctrl+↵
            </kbd>
          </button>

          {/* Submit Solution Button (Only in DSA mode) */}
          {mode === 'dsa' && (
            <button
              type="button"
              onClick={handleSubmitSolution}
              disabled={isRunning || isSubmitting}
              title="Submit Solution against Hidden Test Cases (Ctrl + Shift + Enter)"
              className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-medium text-xs flex items-center gap-1.5 transition-all shadow-md active:scale-98"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>{isSubmitting ? 'Evaluating...' : 'Submit'}</span>
              <kbd className="hidden md:inline px-1.5 py-0.5 rounded bg-emerald-700/60 border border-emerald-500/40 text-[10px] text-emerald-200 font-mono ml-1">
                ⇧+↵
              </kbd>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Workspace View Switcher (in Learn & DSA modes on < lg screens) */}
      {(mode === 'learn' || mode === 'dsa') && (
        <div className="lg:hidden grid grid-cols-2 gap-1 p-1 mb-2 rounded-xl bg-white dark:bg-[#0e0e0e] border border-gray-200 dark:border-neutral-800 text-xs font-bold shrink-0">
          <button
            type="button"
            onClick={() => setMobileWorkspaceTab('panel')}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mobileWorkspaceTab === 'panel'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-2xs'
                : 'text-gray-500 dark:text-neutral-400'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{mode === 'learn' ? 'Lesson & Programs' : 'Problem Details'}</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileWorkspaceTab('editor')}
            className={`py-1.5 px-2 rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              mobileWorkspaceTab === 'editor'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-2xs'
                : 'text-gray-500 dark:text-neutral-400'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Code &amp; Terminal</span>
          </button>
        </div>
      )}

      {/* ============================================================ */}
      {/* MAIN WORKSPACE: SPLIT SCREEN OR FULL IDE                     */}
      {/* ============================================================ */}
      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-2.5 min-h-0 overflow-hidden">
        {/* LEFT COLUMN: Learning Lessons Panel (in Learn mode) */}
        {mode === 'learn' && (
          <div
            className={`lg:col-span-5 h-full flex-col min-h-0 overflow-hidden ${
              mobileWorkspaceTab === 'panel' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <LearningLessonPanel
              languageLabel={currentLessonTrack?.label}
              trackTitle={currentLessonTrack?.trackTitle}
              lessons={currentLessonTrack?.lessons || []}
              activeLesson={activeLesson}
              activeLessonIndex={activeLessonIndex}
              completedLessonIds={completedLessonIds}
              onSelectLessonByIndex={handleSelectLessonIndex}
              onOpenLessonBrowser={() => setIsLessonListOpen(true)}
              onToggleLessonComplete={handleToggleLessonComplete}
              onLoadCodeInEditor={handleLoadCodeInEditor}
              onLoadAndRunCode={handleLoadAndRunCode}
              onAskAiTutor={handleAskLessonAi}
            />
          </div>
        )}

        {/* LEFT COLUMN: Problem Details & AI Tutor (only in DSA mode) */}
        {mode === 'dsa' && (
          <div
            className={`lg:col-span-5 h-full flex-col min-h-0 overflow-hidden ${
              mobileWorkspaceTab === 'panel' ? 'flex' : 'hidden lg:flex'
            }`}
          >
            <ProblemDetail
              problem={currentProblem}
              studentId={studentId}
              currentCode={code}
              language={selectedLanguage}
              activeTab={detailTab}
              onTabChange={setDetailTab}
              onOpenProblemList={() => setIsProblemListOpen(true)}
              errorOutput={error}
              stdout={output}
              stdin={customInput}
              onSelectSubmissionCode={(savedCode, lang) => {
                setCode(savedCode);
                if (lang && lang !== selectedLanguage) {
                  setSelectedLanguage(lang);
                }
                toast.success('Loaded code from previous submission');
              }}
            />
          </div>
        )}

        {/* RIGHT COLUMN: Code Editor + Resizable Console Panel */}
        <div
          className={`${
            mode === 'dsa' || mode === 'learn' ? 'lg:col-span-7' : 'lg:col-span-12'
          } ${
            (mode === 'dsa' || mode === 'learn') && mobileWorkspaceTab !== 'editor'
              ? 'hidden lg:flex'
              : 'flex'
          } h-full flex-col min-h-0 gap-2 overflow-hidden`}
        >
          {/* Loading banner while fetching scanned QR code */}
          {loadingSharedLink && (
            <div className="shrink-0 px-3 py-2 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 rounded-xl text-xs flex items-center gap-2 text-indigo-700 dark:text-indigo-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>Loading shared classroom code into your SANKALP AI app...</span>
            </div>
          )}

          {/* Instant QR Received Confirmation + 1-Tap Download .txt Banner */}
          {receivedBanner && (
            <div className="shrink-0 px-3 py-2 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 rounded-xl text-xs flex flex-wrap items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div className="min-w-0">
                  <p className="font-bold text-emerald-900 dark:text-emerald-200 truncate">
                    {receivedBanner.title} • Saved in Phone Offline Storage
                  </p>
                  <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/90 truncate">
                    File: <span className="font-mono font-semibold">{receivedBanner.filename}</span> (stays saved even after 2-min link expires)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    downloadCodeFile(receivedBanner.code, receivedBanner.filename);
                    toast.success(`Downloaded "${receivedBanner.filename}"`);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .txt
                </button>
                <button
                  type="button"
                  onClick={() => setReceivedBanner(null)}
                  className="p-1 rounded-lg text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 cursor-pointer"
                  aria-label="Dismiss banner"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Quick Informational Tip for Easy Understanding */}
          {mode === 'playground' && !receivedBanner && (
            <div className="shrink-0 px-3 py-1.5 bg-white dark:bg-[#0f1118] border border-gray-200 dark:border-neutral-800/80 rounded-xl text-xs flex items-center justify-between text-gray-600 dark:text-neutral-400 select-none shadow-2xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                <span className="text-gray-800 dark:text-neutral-300">
                  <strong>Online IDE Playground:</strong> Write code in {selectedLanguage.toUpperCase()} and click Run — terminal will automatically open.
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-3 text-[11px] text-gray-500 dark:text-neutral-500 font-mono">
                <span>Run: Ctrl+Enter</span>
                <span>•</span>
                <span>Reset: ↺</span>
              </div>
            </div>
          )}

          {/* Main Monaco Editor */}
          <div className="flex-1 min-h-[160px] overflow-hidden">
            <CodeEditor
              language={selectedLanguage}
              code={code}
              onChange={handleCodeChange}
              onRun={handleRunCode}
              onSubmit={mode === 'dsa' ? handleSubmitSolution : undefined}
              onSave={handleOpenSaveModal}
              errorText={error}
              fontSize={fontSize}
            />
          </div>

          {/* Bottom Console Panel (Hidden by default, automatically appears on Run) */}
          <div className={`shrink-0 transition-all duration-200 ${isTerminalVisible ? 'block animate-in slide-in-from-bottom-2 fade-in duration-200' : 'hidden'}`}>
            <ConsolePanel
              ref={consolePanelRef}
              mode={mode}
              activeTab={consoleTab}
              onTabChange={setConsoleTab}
              customInput={customInput}
              onCustomInputChange={setCustomInput}
              output={output}
              error={error}
              executionStats={executionStats}
              testResults={testResults}
              sampleTestCases={currentProblem?.sampleTestCases || currentProblem?.sample_test_cases || []}
              selectedTestCaseIndex={selectedTestCaseIndex}
              onSelectTestCaseIndex={setSelectedTestCaseIndex}
              onRunSampleCase={handleRunSampleTestCase}
              onAskAiDebugger={handleAskAiDebugger}
              isRunning={isRunning}
              isSubmitting={isSubmitting}
              isExpanded={isConsoleExpanded}
              onToggleExpand={() => setIsConsoleExpanded(!isConsoleExpanded)}
              onClose={() => setIsTerminalVisible(false)}
              code={code}
              language={selectedLanguage}
              studentId={studentId}
              problemId={currentProblem?._id}
              onExecutionStart={handleExecutionStart}
              onExecutionSuccess={handleExecutionSuccess}
              onExecutionError={handleExecutionError}
              onClearTerminal={() => {
                setOutput('');
                setError('');
                setExecutionStats(null);
                setCustomInput('');
              }}
            />
          </div>
        </div>
      </main>

      {/* ============================================================ */}
      {/* MODALS: PROBLEM BROWSER & PROGRESS DASHBOARD                 */}
      {/* ============================================================ */}
      <ProblemListModal
        isOpen={isProblemListOpen}
        onClose={() => setIsProblemListOpen(false)}
        problems={problems}
        solvedProblemIds={progress?.problemsSolved || progress?.solved_problem_ids || []}
        attemptedProblemIds={progress?.problemsAttempted || progress?.attempted_problem_ids || []}
        selectedProblemSlug={currentProblem?.slug}
        onSelectProblem={handleSelectProblem}
      />

      <LessonListModal
        isOpen={isLessonListOpen}
        onClose={() => setIsLessonListOpen(false)}
        languageLabel={currentLessonTrack?.label}
        trackTitle={currentLessonTrack?.trackTitle}
        lessons={currentLessonTrack?.lessons || []}
        completedLessonIds={completedLessonIds}
        activeLessonId={activeLesson?.id}
        onSelectLesson={(lesson) => {
          const idx = (currentLessonTrack?.lessons || []).findIndex((l) => l.id === lesson.id);
          if (idx >= 0) handleSelectLessonIndex(idx);
          setMobileWorkspaceTab('panel');
        }}
      />

      <CodingStatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
        studentId={studentId}
      />

      {/* Save Code to Computer Modal (.txt direct download) */}
      {isSaveModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setIsSaveModalOpen(false)}
        >
          <form
            onSubmit={handleConfirmSaveFile}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#111111] border border-gray-200 dark:border-neutral-800 rounded-2xl p-5 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-gray-900 dark:text-white">
                    Save Code to Computer
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-neutral-400">
                    Enter file name and download directly as a file
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="coding-lab-save-filename"
                  className="block text-xs font-semibold text-gray-700 dark:text-neutral-300 mb-1.5"
                >
                  File Name
                </label>
                <div className="flex items-center rounded-xl border border-gray-200 dark:border-neutral-700 bg-gray-50 dark:bg-[#181818] focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 overflow-hidden">
                  <input
                    id="coding-lab-save-filename"
                    ref={saveInputRef}
                    type="text"
                    value={saveFileName}
                    onChange={(e) => setSaveFileName(e.target.value)}
                    placeholder="Enter file name (e.g. prime_number)"
                    className="flex-1 bg-transparent px-3 py-2.5 text-sm font-medium text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none"
                  />
                  <span className="px-3 py-2.5 bg-gray-100 dark:bg-neutral-800 border-l border-gray-200 dark:border-neutral-700 text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {saveFileExt}
                  </span>
                </div>
              </div>

              {/* Quick Format Switcher (.txt default, or language source extension) */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-medium text-gray-500 dark:text-neutral-400">
                  Format:
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSaveFileExt('.txt')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      saveFileExt === '.txt'
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-gray-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    .txt (Text)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSaveFileExt('.pdf')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                      saveFileExt === '.pdf'
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-gray-200 dark:hover:bg-neutral-700'
                    }`}
                  >
                    .pdf (PDF)
                  </button>
                  {getLanguageExtension(selectedLanguage) !== '.txt' && (
                    <button
                      type="button"
                      onClick={() => setSaveFileExt(getLanguageExtension(selectedLanguage))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        saveFileExt === getLanguageExtension(selectedLanguage)
                          ? 'bg-indigo-600 text-white shadow-2xs'
                          : 'bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-gray-200 dark:hover:bg-neutral-700'
                      }`}
                    >
                      {getLanguageExtension(selectedLanguage)} ({selectedLanguage.toUpperCase()})
                    </button>
                  )}
                </div>
              </div>

              <div className="px-3 py-2 rounded-xl bg-gray-50 dark:bg-[#161616] border border-gray-200/80 dark:border-neutral-800 text-[11px] text-gray-600 dark:text-neutral-400 flex items-center justify-between gap-2">
                <span>Download file:</span>
                <span className="font-mono font-bold text-gray-900 dark:text-white truncate">
                  {formatDownloadFilename(
                    saveFileName,
                    saveFileExt,
                    buildDefaultCodeFilename({
                      mode,
                      activeLesson,
                      currentProblem,
                      language: selectedLanguage,
                    })
                  )}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSaveModalOpen(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-gray-600 dark:text-neutral-300 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Save File
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Classroom 2-Minute QR Code Share Modal (Smart Panel -> Student Phone) */}
      {isShareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setIsShareModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white dark:bg-[#111111] border border-gray-200 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <QrCode className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                    Scan QR on Phone
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-neutral-400">
                    Opens in browser as clean code with Download TXT &amp; PDF
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsShareModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isSharingLoading && !activeShare ? (
              <div className="py-14 flex flex-col items-center justify-center gap-2.5 text-gray-500 dark:text-neutral-400">
                <Loader2 className="w-7 h-7 animate-spin text-indigo-500" />
                <span className="text-xs font-medium">Generating 2-minute classroom QR...</span>
              </div>
            ) : activeShare ? (
              <div className="space-y-4">
                {/* Timer Pill */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-neutral-800 text-[11px] font-bold text-gray-700 dark:text-neutral-200 uppercase">
                    {activeShare.language}
                  </span>

                  <div
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold border ${
                      shareSecondsLeft === 0
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800'
                        : shareSecondsLeft <= 20
                        ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800 animate-pulse'
                        : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {shareSecondsLeft === 0
                        ? 'Expired (2:00)'
                        : `Valid for ${formatCountdown(shareSecondsLeft)}`}
                    </span>
                  </div>
                </div>

                {/* Large Scannable White-Box QR Image */}
                <div className="relative mx-auto w-60 h-60 sm:w-64 sm:h-64 rounded-2xl bg-white p-3 border-2 border-gray-200 shadow-sm flex items-center justify-center">
                  <img
                    src={activeShare.qrDataUrl}
                    alt={`QR code for ${activeShare.fullUrl}`}
                    className={`w-full h-full object-contain transition-opacity ${
                      shareSecondsLeft === 0 ? 'opacity-20 blur-[1px]' : 'opacity-100'
                    }`}
                  />

                  {shareSecondsLeft === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                      <p className="text-xs font-bold text-gray-900 mb-2">
                        2-Minute QR Link Expired
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOpenShareModal()}
                        disabled={isSharingLoading}
                        className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${isSharingLoading ? 'animate-spin' : ''}`} />
                        Regenerate QR (2:00)
                      </button>
                    </div>
                  )}
                </div>

                {/* Full URL Display & Copy */}
                <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-[#171717] border border-gray-200 dark:border-neutral-800 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-gray-700 dark:text-neutral-300 truncate select-all">
                    {activeShare.fullUrl}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyShareUrl}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 text-[11px] font-bold text-gray-700 dark:text-neutral-200 hover:border-indigo-400 transition-colors flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    {shareLinkCopied ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-500" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy URL</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleOpenShareModal(activeShare.shareCode)}
                    disabled={isSharingLoading}
                    className="flex-1 py-2 px-3 rounded-xl text-xs font-bold bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-gray-800 dark:text-neutral-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isSharingLoading ? 'animate-spin' : ''}`} />
                    {shareSecondsLeft === 0 ? 'New QR (2:00)' : 'Update Code & Reset 2:00'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsShareModalOpen(false)}
                    className="py-2 px-4 rounded-xl text-xs font-bold bg-gray-900 dark:bg-white text-white dark:text-gray-950 hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* Offline Received Codes Modal (Student Phone IndexedDB History) */}
      {isReceivedModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setIsReceivedModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white dark:bg-[#111111] border border-gray-200 dark:border-neutral-800 rounded-3xl p-5 sm:p-6 shadow-2xl flex flex-col max-h-[82vh] animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-neutral-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <FolderDown className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white">
                    Saved Shared Codes (Phone IndexedDB)
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-neutral-400">
                    Scanned codes stay stored offline here even after 2-min link expiry
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsReceivedModalOpen(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2.5">
              {receivedCodes.length === 0 ? (
                <p className="text-center py-8 text-xs text-gray-400">
                  No shared QR codes saved on this device yet.
                </p>
              ) : (
                receivedCodes.map((item) => {
                  const txtName = formatDownloadFilename(
                    item.title || `shared_${item.shareCode || 'code'}`,
                    '.txt',
                    'shared_code'
                  );
                  return (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-2xl bg-gray-50 dark:bg-neutral-900/70 border border-gray-200 dark:border-neutral-800 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex items-center gap-2">
                          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-mono font-bold bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 uppercase shrink-0">
                            {item.language}
                          </span>
                          <span className="text-xs font-bold text-gray-900 dark:text-white truncate">
                            {item.title || `Code ${item.shareCode}`}
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-400 shrink-0">
                          {item.receivedAt
                            ? new Date(item.receivedAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })
                            : ''}
                        </span>
                      </div>

                      <pre className="text-[11px] font-mono text-gray-600 dark:text-neutral-300 bg-white dark:bg-black/60 border border-gray-200/80 dark:border-neutral-800 rounded-xl p-2 max-h-20 overflow-hidden whitespace-pre-wrap break-words">
                        {item.code}
                      </pre>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              applySharedSnippetToEditor(item, { triggerAutoDownload: false });
                              setIsReceivedModalOpen(false);
                              toast.success('Loaded saved code into editor');
                            }}
                            className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Open in Editor
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              downloadCodeFile(item.code, txtName);
                              toast.success(`Downloaded "${txtName}"`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/50 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Download className="w-3 h-3" />
                            .txt
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const pdfName = downloadCodeAsPdf({
                                code: item.code,
                                title: item.title || `Code ${item.shareCode}`,
                                language: item.language,
                                filename: item.title || `shared_${item.shareCode || 'code'}`,
                              });
                              toast.success(`Downloaded "${pdfName}"`);
                            }}
                            className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/50 dark:hover:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <FileText className="w-3 h-3" />
                            .pdf
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            await deleteReceivedSharedCode(item.id);
                            await refreshReceivedCodes();
                            toast.success('Removed saved code');
                          }}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-white dark:hover:bg-neutral-800 cursor-pointer"
                          title="Delete saved code"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Playground & Learning AI Assistant Slide-over / Modal */}
      {isAiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 dark:bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl h-[80vh] bg-white dark:bg-[#0d0d0d] border border-gray-200 dark:border-neutral-800 rounded-2xl flex flex-col overflow-hidden shadow-2xl">
            <div className="p-3 bg-gray-50 dark:bg-[#121212] border-b border-gray-200 dark:border-neutral-800 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
                AI Coding Assistant
              </span>
              <button
                type="button"
                onClick={() => setIsAiModalOpen(false)}
                className="p-1 rounded text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden p-2">
              <AiAssistantPanel
                problemSlug={mode === 'dsa' ? currentProblem?.slug || null : null}
                problemTitle={mode === 'learn' ? aiLessonContextTitle : mode === 'dsa' ? currentProblem?.title || null : null}
                language={selectedLanguage}
                code={code}
                studentId={studentId}
                errorOutput={error}
                stdout={output}
                stdin={customInput}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
