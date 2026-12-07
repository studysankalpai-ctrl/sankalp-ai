import React, { useEffect, useState, useRef, useMemo, useCallback, useId } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Sparkles,
  RotateCcw,
  Copy,
  Bookmark,
  Trash2,
  Bot,
  User,
  BookOpen,
  HelpCircle,
  Star,
  Settings,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Layers,
  Check,
  AlertCircle,
  ExternalLink,
  Database,
  Download,
  History,
  X,
  Loader2,
  Zap,
  Printer,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Square,
  Lightbulb,
  Search,
  ArrowUpRight,
  Clock,
  Mic,
} from 'lucide-react';
import { aiApi, publicApi } from '../lib/api';
import useAppStore from '../store/appStore';
import { LANGUAGES, ANSWER_STYLES, MARKS_OPTIONS } from '../lib/constants';
import MarkdownRenderer from '../components/common/MarkdownRenderer';
import toast from 'react-hot-toast';
import ConfirmDialog from '../components/common/ConfirmDialog';
import {
  playSpeech,
  pauseSpeech,
  resumeSpeech,
  stopSpeech,
  setSpeechRate,
  registerSpeechListener,
  unregisterSpeechListener,
} from '../lib/speechVoice';
import {
  getSubjectChat,
  saveSubjectChat,
  clearSubjectChat,
  getAllSubjectChats,
  extractPromptSummaries,
  exportChatToPdf,
  buildResponseCacheKey,
  getCachedResponse,
  saveCachedResponse,
  clearResponseCache,
} from '../lib/mentorStorage';

function OwlSendIcon({ className = 'w-5 h-5' }) {
  const rawId = useId();
  const maskId = `owl-send-${rawId.replace(/:/g, '')}`;
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24">
          <rect x="0" y="0" width="24" height="24" fill="black" />
          <g transform="rotate(-30 12 12)">
            <path
              d="M 21.4 12 L 16.2 8.6 L 11.6 5.2 L 10.8 7.2 L 2.6 4.4 L 6.8 11.1 L 4.4 12 L 6.8 12.9 L 2.6 19.6 L 10.8 16.8 L 11.6 18.8 L 16.2 15.4 Z"
              fill="white"
            />
            <circle cx="14.4" cy="10.1" r="1.45" fill="black" />
            <circle cx="14.4" cy="13.9" r="1.45" fill="black" />
            <circle cx="14.65" cy="10.1" r="0.62" fill="white" />
            <circle cx="14.65" cy="13.9" r="0.62" fill="white" />
            <line
              x1="4.6"
              y1="12"
              x2="12.8"
              y2="12"
              stroke="black"
              strokeWidth="1.05"
              strokeLinecap="round"
            />
            <polygon points="19.1,12 17.3,11.25 17.3,12.75" fill="black" />
          </g>
        </mask>
      </defs>
      <rect x="0" y="0" width="24" height="24" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}

export default function Mentor() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialSubjectId = searchParams.get('subjectId');
  const initialTopic = searchParams.get('topic');
  const initialBookId = searchParams.get('bookId');
  const initialLearnByBook = searchParams.get('learnByBook') === 'true';

  const {
    groqApiKey,
    groqModel,
    isAiConnected,
    courses,
    semestersMap,
    subjectsMap,
    selectedCourse,
    selectedSemester,
    selectedSubject,
    setSelectedCourse,
    setSelectedSemester,
    setSelectedSubject,
    fetchAcademicTree,
  } = useAppStore();

  const [connectModalOpen, setConnectModalOpen] = useState(
    !isAiConnected && searchParams.get('preview') !== 'true'
  );
  const [subjects, setSubjects] = useState([]);
  const [books, setBooks] = useState([]);
  const [learnByBook, setLearnByBook] = useState(initialLearnByBook || false);
  const [selectedBookId, setSelectedBookId] = useState(initialBookId || '');
  const [language, setLanguage] = useState('english');
  const [answerStyle, setAnswerStyle] = useState('exam');
  const [marksFormat, setMarksFormat] = useState(5);
  const [selectedUnitNumber, setSelectedUnitNumber] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState(
    initialTopic ? `Explain ${initialTopic} with an exam-ready definition and clear example.` : ''
  );
  const [loading, setLoading] = useState(false);
  const [dbLoading, setDbLoading] = useState(true);
  const [contextPanelOpen, setContextPanelOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );
  const [rightPanelTab, setRightPanelTab] = useState('syllabus'); // 'syllabus' | 'history'
  const [historyScopeTab, setHistoryScopeTab] = useState('current'); // 'current' | 'subjects'
  const [historyModalTab, setHistoryModalTab] = useState('current'); // 'current' | 'subjects'
  const [historyTypeFilter, setHistoryTypeFilter] = useState('all'); // 'all' | 'unit' | 'question'
  const [historySearch, setHistorySearch] = useState('');
  const [expandedPromptIds, setExpandedPromptIds] = useState({});
  const [expandedHistorySubjectId, setExpandedHistorySubjectId] = useState(null);
  const [highlightedRange, setHighlightedRange] = useState(null); // { userId, replyId }
  const [subjectContext, setSubjectContext] = useState(null);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);
  const [savedSubjectsList, setSavedSubjectsList] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);
  const [analogyLoadingId, setAnalogyLoadingId] = useState(null);
  const [controlsScrollState, setControlsScrollState] = useState({ left: false, right: false });
  const [speechState, setSpeechState] = useState({
    isPlaying: false,
    isPaused: false,
    activeMessageId: null,
    rate: 1.0,
  });
  const messagesEndRef = useRef(null);
  const controlsScrollRef = useRef(null);
  const messageRefs = useRef({});
  const pendingJumpRef = useRef(null);
  const pendingPromptMetaRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const suppressAutoScrollRef = useRef(false);
  const prevMsgCountRef = useRef(0);
  const initialSubjectAppliedRef = useRef(false);

  // Horizontal wheel scroll & overflow arrows for the Mentor top controls bar
  useEffect(() => {
    const el = controlsScrollRef.current;
    if (!el) return undefined;

    const updateScrollEdges = () => {
      const hasLeft = el.scrollLeft > 4;
      const hasRight = el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
      setControlsScrollState((prev) =>
        prev.left === hasLeft && prev.right === hasRight
          ? prev
          : { left: hasLeft, right: hasRight }
      );
    };

    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      if (el.scrollWidth <= el.clientWidth + 2) return;
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && Math.abs(e.deltaY) > 0) {
        e.preventDefault();
        let delta = e.deltaY;
        if (e.deltaMode === 1) delta *= 16;
        else if (e.deltaMode === 2) delta *= el.clientWidth;
        el.scrollLeft += delta;
      }
    };

    updateScrollEdges();
    el.addEventListener('scroll', updateScrollEdges, { passive: true });
    el.addEventListener('wheel', handleWheel, { passive: false });

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(updateScrollEdges)
        : null;
    if (ro) {
      ro.observe(el);
      if (el.firstElementChild) ro.observe(el.firstElementChild);
    }
    window.addEventListener('resize', updateScrollEdges);

    return () => {
      el.removeEventListener('scroll', updateScrollEdges);
      el.removeEventListener('wheel', handleWheel);
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateScrollEdges);
    };
  }, [selectedSubject, subjects.length, books.length, isAiConnected, messages.length, contextPanelOpen]);

  // Register Expressive Speech Listener (cleans up automatically on unmount)
  useEffect(() => {
    registerSpeechListener((st) => setSpeechState(st));
    return () => {
      stopSpeech();
      unregisterSpeechListener();
    };
  }, []);

  // Automatically show connect popup when visiting SANKALP AI while offline
  useEffect(() => {
    if (!isAiConnected && searchParams.get('preview') !== 'true') {
      setConnectModalOpen(true);
    }
  }, [isAiConnected, searchParams]);

  // Helper to build initial welcome message tailored to subject
  const getSubjectWelcome = (subj) => ({
    id: 'welcome',
    role: 'assistant',
    timestamp: new Date().toISOString(),
    content: `Hello! I am **SANKALP AI**, your personal University Examination Mentor for **${subj ? subj.name : 'your course'}** (${subj?.code || 'SANKALP'}).

Select your preferred language, answer style, and marks format (2, 5, 10, or 15 marks) above.

You can ask me to:
- Explain complex theoretical topics with structured headings, diagrams & university exam style.
- Formulate high-scoring model answers for 2, 5, 10, or 15 marks.
- Solve previous-year examination questions with complete marking schemes.
- Clarify difficult concepts, definitions, and doubts.

*All your conversations for ${subj ? `**${subj.name}**` : 'this subject'} are automatically saved separately in IndexedDB on this browser.*`,
  });

  // Load subjects for current semester
  useEffect(() => {
    async function loadSubjects() {
      if (!selectedSemester?._id) return;
      try {
        const res = await publicApi.getSubjects(selectedSemester._id);
        if (res.data?.success && res.data.data.length > 0) {
          const list = res.data.data;
          setSubjects(list);
          const currentSub = useAppStore.getState().selectedSubject;
          if (initialSubjectId && !initialSubjectAppliedRef.current) {
            const found = list.find((s) => s._id === initialSubjectId);
            if (found) {
              initialSubjectAppliedRef.current = true;
              setSelectedSubject(found);
            }
          } else if (!currentSub || !list.some((s) => s._id === currentSub._id)) {
            setSelectedSubject(list[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load subjects:', err);
      }
    }
    loadSubjects();
  }, [selectedSemester?._id, initialSubjectId, setSelectedSubject]);

  // Load books for active subject
  useEffect(() => {
    setSelectedUnitNumber(null);
    async function loadBooks() {
      if (!selectedSubject?._id) return;
      try {
        const res = await publicApi.getSubjectBooks(selectedSubject._id);
        if (res.data?.success && res.data.data.length > 0) {
          const fetchedBooks = res.data.data;
          setBooks(fetchedBooks);
          if (!selectedBookId || !fetchedBooks.some((b) => b._id === selectedBookId)) {
            setSelectedBookId(fetchedBooks[0]._id);
          }
        } else {
          setBooks([]);
          setSelectedBookId('');
        }
      } catch (err) {
        console.error('Failed to load books for subject:', err);
      }
    }
    loadBooks();
  }, [selectedSubject?._id]);

  // Load chat history for active subject from IndexedDB
  useEffect(() => {
    let isCancelled = false;
    async function loadChat() {
      const subjectId = selectedSubject?._id || 'general';
      prevMsgCountRef.current = 0;
      messageRefs.current = {};
      setHighlightedRange(null);
      setDbLoading(true);
      try {
        const saved = await getSubjectChat(subjectId);
        if (!isCancelled) {
          if (saved && saved.length > 0) {
            setMessages(saved);
          } else {
            setMessages([getSubjectWelcome(selectedSubject)]);
          }
        }
      } catch (err) {
        console.error('Failed to load subject chat from IndexedDB:', err);
        if (!isCancelled) {
          setMessages([getSubjectWelcome(selectedSubject)]);
        }
      } finally {
        if (!isCancelled) setDbLoading(false);
      }
    }

    loadChat();
    return () => {
      isCancelled = true;
    };
  }, [selectedSubject?._id]);

  // Load subject context when selectedSubject changes
  useEffect(() => {
    async function loadContext() {
      if (!selectedSubject) {
        setSubjectContext(null);
        return;
      }
      try {
        const [topicsRes, questionsRes] = await Promise.all([
          publicApi.getTopics(selectedSubject._id),
          publicApi.getQuestions({ subject_id: selectedSubject._id, limit: 10 }),
        ]);
        setSubjectContext({
          subject: selectedSubject,
          topics: topicsRes.data?.data || [],
          questions: questionsRes.data?.data || [],
        });
      } catch (err) {
        console.error('Failed to load subject context:', err);
      }
    }
    loadContext();
  }, [selectedSubject]);

  // Refresh saved subject list whenever History UI opens or mounts
  const refreshSavedSubjects = useCallback(async () => {
    try {
      const chats = await getAllSubjectChats();
      setSavedSubjectsList(chats);
      return chats;
    } catch {
      return [];
    }
  }, []);

  useEffect(() => {
    refreshSavedSubjects();
    return () => {
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, [refreshSavedSubjects]);

  // Trigger scroll-and-highlight to a specific message ID once mounted
  const performJumpToMessage = useCallback((msgId, replyId = null) => {
    if (!msgId) return false;
    const targetKey = String(msgId);
    const el = messageRefs.current[targetKey];
    if (!el) return false;

    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    setHighlightedRange({ userId: targetKey, replyId: replyId ? String(replyId) : null });
    highlightTimerRef.current = setTimeout(() => {
      setHighlightedRange(null);
    }, 2400);
    return true;
  }, []);

  useEffect(() => {
    if (dbLoading) return;

    if (pendingJumpRef.current) {
      const target = pendingJumpRef.current;
      const frame = window.requestAnimationFrame(() => {
        if (performJumpToMessage(target.msgId, target.replyId)) {
          pendingJumpRef.current = null;
        }
      });
      prevMsgCountRef.current = messages.length;
      suppressAutoScrollRef.current = false;
      return () => window.cancelAnimationFrame(frame);
    }

    if (!suppressAutoScrollRef.current && messages.length > prevMsgCountRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
    prevMsgCountRef.current = messages.length;
    suppressAutoScrollRef.current = false;
  }, [messages, dbLoading, performJumpToMessage]);

  const persistSubjectMessages = async (subjectId, subjObj, nextMessages) => {
    const enrichedSubject = subjObj
      ? { ...subjObj, course_id: subjObj.course_id || selectedCourse?._id || null }
      : { name: 'General Subject', code: 'N/A', course_id: selectedCourse?._id || null };
    await saveSubjectChat(subjectId, enrichedSubject, nextMessages);
    refreshSavedSubjects();
  };

  // Build rich, textbook-level prompt including all detailed topics
  const buildUnitPrompt = (u) => {
    const topicsList = (u.topics && u.topics.length > 0)
      ? u.topics.map((t, idx) => `${idx + 1}. ${t}`).join('\n')
      : (u.description ? `• ${u.description}` : '• Core syllabus topics and principles');

    return `Teach and thoroughly explain all academic topics of "${u.name}" in complete, textbook-grade detail.

SYLLABUS TOPICS TO COVER (MANDATORY COMPLETE COVERAGE):
${topicsList}

STRICT PEDAGOGICAL STRUCTURE (ENFORCED FOR EVERY TOPIC):
For each and every topic listed above, do NOT skip or gloss over any topic. For each topic, strictly follow this 2-step sequence:
1. FIRST (Concept & Definition): Provide the formal textbook definition (with bold keywords) and intuitive explanation of what this concept actually is, why it exists, and what problem it solves. Do NOT skip definitions!
2. THEN (Parts & Derivations Breakdown): Break down and number all of its constituent parts, internal components, working mechanism, types, or step-by-step mathematical/code flow, followed by a clear practical example.

Ensure no topic is left undefined or superficially summarized. Start directly with the first topic.`;
  };

  // Send message and persist to IndexedDB (with Local Response Caching in IndexedDB)
  const executePrompt = async (promptText, options = {}) => {
    if (!promptText || !promptText.trim() || loading) return;

    if (!isAiConnected) {
      setConnectModalOpen(true);
      toast.error('Connect your AI API key in Settings to activate SANKALP AI');
      return;
    }

    const forceFresh = options.forceFresh || false;
    const currentSubjectId = selectedSubject?._id || 'general';
    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: promptText.trim(),
      timestamp: new Date().toISOString(),
      marksFormat,
      answerStyle,
      language,
      ...(options.promptType ? { promptType: options.promptType } : {}),
      ...(options.unitNumber != null ? { unitNumber: options.unitNumber } : {}),
      ...(options.unitName ? { unitName: options.unitName } : {}),
      ...(options.topicName ? { topicName: options.topicName } : {}),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue('');
    setLoading(true);

    // Save user message immediately to IndexedDB
    await persistSubjectMessages(currentSubjectId, selectedSubject, newMessages);

    // Compute deterministic cache key for this prompt and academic settings
    const cacheKey = buildResponseCacheKey({
      subjectId: selectedSubject?._id,
      unitNumber: selectedUnitNumber,
      marksFormat,
      answerStyle,
      language,
      learnByBook,
      bookId: selectedBookId,
      prompt: promptText,
    });

    // 1. Check local IndexedDB response cache first (0ms, 0 Groq tokens used)
    if (!forceFresh) {
      try {
        const cached = await getCachedResponse(cacheKey);
        if (cached && cached.content) {
          const activeBook = books.find((b) => b._id === selectedBookId);
          const assistantMsg = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: cached.content,
            timestamp: cached.savedAt || new Date().toISOString(),
            marksFormat,
            learnByBook: Boolean(learnByBook),
            bookTitle: activeBook?.title || null,
            isCached: true,
            cacheKey,
            cachedPrompt: promptText.trim(),
          };

          const finalMessages = [...newMessages, assistantMsg];
          setMessages(finalMessages);
          await persistSubjectMessages(currentSubjectId, selectedSubject, finalMessages);

          // Save to local study history
          const historyItem = {
            title: userMsg.content.substring(0, 45),
            subtitle: `${selectedSubject?.name || 'Subject'} • ${marksFormat} Marks (Cached)`,
            link: `/mentor?subjectId=${currentSubjectId}`,
            timestamp: new Date().toISOString(),
          };
          const existing = JSON.parse(localStorage.getItem('sankalp_study_history') || '[]');
          localStorage.setItem('sankalp_study_history', JSON.stringify([historyItem, ...existing.slice(0, 9)]));

          setLoading(false);
          toast.success('Instant answer from local cache (0 tokens used)');
          return;
        }
      } catch (cacheErr) {
        console.warn('Cache lookup failed, proceeding with fresh AI:', cacheErr);
      }
    }

    // 2. Fetch fresh completion from Groq AI
    try {
      const apiMessages = newMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-4)
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const res = await aiApi.chat({
        apiKey: groqApiKey,
        model: groqModel,
        subjectId: selectedSubject?._id,
        language,
        answerStyle,
        marksFormat,
        messages: apiMessages,
        learnByBook,
        bookId: selectedBookId,
      });

      if (res.data?.success) {
        const activeBook = books.find((b) => b._id === selectedBookId);
        const content = res.data.data.message.content;
        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content,
          timestamp: new Date().toISOString(),
          marksFormat,
          learnByBook: Boolean(learnByBook),
          bookTitle: activeBook?.title || null,
          isCached: false,
          cacheKey,
          cachedPrompt: promptText.trim(),
        };

        const finalMessages = [...newMessages, assistantMsg];
        setMessages(finalMessages);

        // Save updated conversation to IndexedDB
        await persistSubjectMessages(currentSubjectId, selectedSubject, finalMessages);

        // Persist response to IndexedDB cache for instant re-retrieval
        await saveCachedResponse(cacheKey, {
          content,
          model: res.data.data.model,
          savedAt: new Date().toISOString(),
        }, currentSubjectId);

        // Save to local study history
        const historyItem = {
          title: userMsg.content.substring(0, 45),
          subtitle: `${selectedSubject?.name || 'Subject'} • ${marksFormat} Marks`,
          link: `/mentor?subjectId=${currentSubjectId}`,
          timestamp: new Date().toISOString(),
        };
        const existing = JSON.parse(localStorage.getItem('sankalp_study_history') || '[]');
        localStorage.setItem('sankalp_study_history', JSON.stringify([historyItem, ...existing.slice(0, 9)]));
      }
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.message || 'AI request failed';
      toast.error(errorMsg);
      const errMsg = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `**Unable to complete response:** ${errorMsg}\n\nPlease check your API key in Settings or ensure network connectivity.`,
        timestamp: new Date().toISOString(),
      };
      const finalMessages = [...newMessages, errMsg];
      setMessages(finalMessages);
      await persistSubjectMessages(currentSubjectId, selectedSubject, finalMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    let meta = {};
    const pendingMeta = pendingPromptMetaRef.current;
    if (pendingMeta) {
      if (
        pendingMeta.promptType === 'unit' &&
        (trimmed.includes(pendingMeta.unitName || '') || /SYLLABUS TOPICS TO COVER/i.test(trimmed))
      ) {
        meta = pendingMeta;
      } else if (
        pendingMeta.promptType === 'topic' &&
        trimmed.includes(pendingMeta.topicName || '')
      ) {
        meta = pendingMeta;
      }
      pendingPromptMetaRef.current = null;
    }

    executePrompt(inputValue, meta);
  };

  const handleExplainFullUnit = (u) => {
    setSelectedUnitNumber(u.number);
    pendingPromptMetaRef.current = null;
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setContextPanelOpen(false);
    }
    const prompt = buildUnitPrompt(u);
    executePrompt(prompt, {
      promptType: 'unit',
      unitNumber: u.number,
      unitName: u.name,
    });
  };

  const handleInsertUnitPrompt = (u) => {
    setSelectedUnitNumber(u.number);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setContextPanelOpen(false);
    }
    const prompt = buildUnitPrompt(u);
    pendingPromptMetaRef.current = {
      promptType: 'unit',
      unitNumber: u.number,
      unitName: u.name,
    };
    setInputValue(prompt);
    toast.success(`Unit ${u.number} syllabus loaded into prompt box`);
  };

  const activeUnit = selectedUnitNumber && selectedSubject?.units
    ? selectedSubject.units.find((u) => u.number === selectedUnitNumber)
    : null;

  // Clear chat for current subject only
  const handleClearChat = async () => {
    const currentSubjectId = selectedSubject?._id || 'general';
    await clearSubjectChat(currentSubjectId);
    setMessages([getSubjectWelcome(selectedSubject)]);
    setHighlightedRange(null);
    refreshSavedSubjects();
    toast.success(`Chat history cleared for ${selectedSubject?.name || 'this subject'}`);
  };

  const [exportingPdf, setExportingPdf] = useState(false);

  // Export current subject chat to PDF
  const handleExportChat = async () => {
    if (userQCount === 0) return;
    setExportingPdf(true);
    const toastId = toast.loading('Generating Mentorship Transcript PDF...');
    try {
      await exportChatToPdf(
        selectedSubject?.name || 'General Subject',
        selectedSubject?.code || 'N/A',
        messages
      );
      toast.success('Mentorship transcript exported as PDF!', { id: toastId });
    } catch (err) {
      console.error('PDF export error:', err);
      toast.error('Failed to export PDF, opening print dialog...', { id: toastId });
      window.print();
    } finally {
      setExportingPdf(false);
    }
  };

  // Open all subjects / Q&A history modal
  const handleOpenHistoryModal = async (preferredTab = 'current') => {
    try {
      const chats = await getAllSubjectChats();
      setSavedSubjectsList(chats);
      const hasCurrentQs = messages.some((m) => m.role === 'user');
      const nextTab = preferredTab === 'subjects' || !hasCurrentQs ? 'subjects' : 'current';
      setHistoryModalTab(nextTab);
      setHistoryTypeFilter('all');
      setHistorySearch('');
      setExpandedHistorySubjectId(selectedSubject?._id || 'general');
      setHistoryModalOpen(true);
    } catch (err) {
      toast.error('Failed to retrieve saved subject chats');
    }
  };

  // Delete chat history for a specific subject from modal
  const handleDeleteFromHistory = async (subId, subName, e) => {
    e.stopPropagation();
    await clearSubjectChat(subId);
    setSavedSubjectsList((prev) => prev.filter((item) => item.subject_id !== subId));
    if (selectedSubject?._id === subId) {
      setMessages([getSubjectWelcome(selectedSubject)]);
      setHighlightedRange(null);
    }
    toast.success(`Chat history removed for ${subName}`);
  };

  // Resolve a subject across all courses & semesters so History can jump cleanly
  const resolveSubjectById = async (subId, fallbackItem = null) => {
    if (!subId) return null;
    const localHit = subjects.find((s) => s._id === subId);
    if (localHit) {
      return {
        subject: localHit,
        semesterId: localHit.semester_id?._id || localHit.semester_id || selectedSemester?._id,
      };
    }

    const searchInMaps = (mapsObj) => {
      for (const [semId, semList] of Object.entries(mapsObj || {})) {
        const hit = (semList || []).find((s) => s._id === subId);
        if (hit) return { subject: hit, semesterId: semId };
      }
      return null;
    };

    let mapHit = searchInMaps(subjectsMap);
    if (!mapHit) {
      await fetchAcademicTree?.();
      mapHit = searchInMaps(useAppStore.getState().subjectsMap);
    }
    if (mapHit) return mapHit;

    try {
      const res = await publicApi.getSubjectDetail(subId);
      const subData = res.data?.data?.subject || res.data?.data;
      if (subData?._id) {
        return {
          subject: subData,
          semesterId: subData.semester_id?._id || subData.semester_id || fallbackItem?.semester_id || null,
        };
      }
    } catch {
      // ignore fallback fetch error
    }
    return null;
  };

  // Direct jump to a specific question/answer inside the currently open subject chat
  const handleJumpToCurrentMessage = (promptItem) => {
    if (!promptItem?.id) return;
    setHistoryModalOpen(false);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setContextPanelOpen(false);
    }
    window.requestAnimationFrame(() => {
      if (!performJumpToMessage(promptItem.id, promptItem.replyId)) {
        pendingJumpRef.current = { msgId: promptItem.id, replyId: promptItem.replyId };
      }
    });
  };

  // Switch to any saved subject (even across semesters/courses) & optionally jump to a specific Q&A
  const handleSelectSubjectFromHistory = async (subId, item = null, promptItem = null) => {
    const activeSubId = selectedSubject?._id || 'general';
    if (subId === activeSubId) {
      if (promptItem) {
        handleJumpToCurrentMessage(promptItem);
        toast.success(`Jumped to Q${promptItem.qNumber}`);
      } else {
        setHistoryModalOpen(false);
        if (typeof window !== 'undefined' && window.innerWidth < 1024) {
          setContextPanelOpen(false);
        }
      }
      return;
    }

    const resolved = await resolveSubjectById(subId, item);
    if (!resolved?.subject) {
      toast.error('Subject could not be found in academic catalog');
      return;
    }

    const { subject: targetSub, semesterId: targetSemId } = resolved;
    initialSubjectAppliedRef.current = true;
    if (promptItem?.id) {
      pendingJumpRef.current = { msgId: promptItem.id, replyId: promptItem.replyId || null };
    }

    const storeState = useAppStore.getState();
    const allSemesters = Object.values(storeState.semestersMap || {}).flat();
    const targetSem = allSemesters.find((s) => s._id === (targetSemId || item?.semester_id));
    const targetCourseId = targetSem?.course_id?._id || targetSem?.course_id || item?.course_id;
    const targetCourse = (storeState.courses || []).find((c) => c._id === targetCourseId);

    if (targetCourse && targetCourse._id !== storeState.selectedCourse?._id) {
      setSelectedCourse(targetCourse);
    }
    if (targetSem && targetSem._id !== useAppStore.getState().selectedSemester?._id) {
      setSelectedSemester(targetSem);
    }
    setSelectedSubject(targetSub);

    setHistoryModalOpen(false);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setContextPanelOpen(false);
    }
    toast.success(
      promptItem
        ? `Jumped to Q${promptItem.qNumber} in ${targetSub.name}`
        : `Switched to ${targetSub.name}`
    );
  };

  const handleCopy = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
    toast.success('Answer copied to clipboard!');
  };

  const handleSaveToBookmarks = (text) => {
    const bookmarks = JSON.parse(localStorage.getItem('sankalp_bookmarked_answers') || '[]');
    bookmarks.unshift({
      id: Date.now(),
      subject: selectedSubject?.name || 'General',
      answer: text,
      date: new Date().toISOString(),
    });
    localStorage.setItem('sankalp_bookmarked_answers', JSON.stringify(bookmarks));
    toast.success('Answer saved to your Bookmarks!');
  };

  // Toggle Human-Voice Audio Read Aloud
  const handleToggleSpeech = (msg) => {
    if (speechState.activeMessageId === msg.id && speechState.isPlaying) {
      pauseSpeech();
    } else if (speechState.activeMessageId === msg.id && speechState.isPaused) {
      resumeSpeech();
    } else {
      playSpeech({
        messageId: msg.id,
        content: msg.content,
        rate: speechState.rate,
        onFinish: () => toast.success('Audio finished listening'),
      });
      toast.success('Audio playback started (Human Voice)');
    }
  };

  // Change Speech Playback Speed (1x -> 1.25x -> 1.5x)
  const handleCycleSpeed = () => {
    const rates = [1.0, 1.25, 1.5];
    const nextRate = rates[(rates.indexOf(speechState.rate) + 1) % rates.length];
    setSpeechRate(nextRate);
    toast.success(`Speech speed: ${nextRate}x`);
  };

  // Toggle or Generate Desi Real-Life Analogy
  const handleToggleAnalogy = async (msg, index) => {
    if (msg.analogy) {
      // Toggle card visibility without jumping scroll away from current answer
      suppressAutoScrollRef.current = true;
      const updated = [...messages];
      updated[index] = {
        ...msg,
        showAnalogy: !msg.showAnalogy,
      };
      setMessages(updated);
      await persistSubjectMessages(selectedSubject?._id || 'general', selectedSubject, updated);
      return;
    }

    if (!isAiConnected) {
      setConnectModalOpen(true);
      toast.error('Connect your API key in Settings to activate AI');
      return;
    }

    setAnalogyLoadingId(msg.id);
    try {
      const prevUserMsg = messages
        .slice(0, index)
        .reverse()
        .find((m) => m.role === 'user');
      const topic = prevUserMsg ? prevUserMsg.content : selectedSubject?.name || 'Academic Concept';

      const res = await aiApi.generateAnalogy({
        apiKey: groqApiKey,
        topic: topic.substring(0, 120),
        contextText: msg.content.substring(0, 1200),
        model: groqModel,
      });

      if (res.data?.success && res.data.data?.analogy) {
        suppressAutoScrollRef.current = true;
        const updated = [...messages];
        updated[index] = {
          ...msg,
          analogy: res.data.data.analogy,
          showAnalogy: true,
        };
        setMessages(updated);
        await persistSubjectMessages(selectedSubject?._id || 'general', selectedSubject, updated);
        toast.success('Desi real-life analogy generated!');
      } else {
        toast.error('Could not generate analogy');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Analogy generation failed');
    } finally {
      setAnalogyLoadingId(null);
    }
  };

  // Count user questions & build prompt jump index for this subject
  const currentChatPrompts = useMemo(
    () => extractPromptSummaries(messages, selectedSubject?.units || []),
    [messages, selectedSubject?.units]
  );
  const userQCount = currentChatPrompts.length;
  const unitQCount = useMemo(
    () => currentChatPrompts.filter((p) => p.kind === 'unit').length,
    [currentChatPrompts]
  );
  const customQCount = userQCount - unitQCount;

  // Map subjectId -> units[] across all semesters so older saved chats also resolve Unit numbers
  const allSubjectUnitsMap = useMemo(() => {
    const map = {};
    for (const semList of Object.values(subjectsMap || {})) {
      for (const s of semList || []) {
        if (s?._id && Array.isArray(s.units)) {
          map[s._id] = s.units;
        }
      }
    }
    if (selectedSubject?._id && Array.isArray(selectedSubject.units)) {
      map[selectedSubject._id] = selectedSubject.units;
    }
    return map;
  }, [subjectsMap, selectedSubject]);

  const enrichPromptsWithUnits = useCallback(
    (prompts = [], subjectId) => {
      const fallbackUnits = allSubjectUnitsMap[subjectId] || [];
      if (!fallbackUnits.length) return prompts;
      return prompts.map((p) => {
        if (p.kind !== 'unit' || p.unitNumber != null) return p;
        const hit = fallbackUnits.find(
          (u) => u?.name && p.unitName && u.name.trim().toLowerCase() === p.unitName.toLowerCase()
        );
        return hit ? { ...p, unitNumber: hit.number } : p;
      });
    },
    [allSubjectUnitsMap]
  );

  const filteredCurrentPrompts = useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    let list = [...currentChatPrompts].reverse();
    if (historyTypeFilter === 'unit') {
      list = list.filter((p) => p.kind === 'unit');
    } else if (historyTypeFilter === 'question') {
      list = list.filter((p) => p.kind !== 'unit');
    }
    if (!query) return list;
    return list.filter((p) =>
      (p.searchText || p.displayTitle || p.question || '').toLowerCase().includes(query)
    );
  }, [currentChatPrompts, historySearch, historyTypeFilter]);

  const filteredSavedSubjects = useMemo(() => {
    const query = historySearch.trim().toLowerCase();
    return savedSubjectsList
      .map((item) => ({
        ...item,
        prompts: enrichPromptsWithUnits(item.prompts || [], item.subject_id),
      }))
      .filter((item) => {
        if (!query) return true;
        const matchSubject =
          (item.subject_name || '').toLowerCase().includes(query) ||
          (item.subject_code || '').toLowerCase().includes(query);
        const matchPrompts = (item.prompts || []).some((p) =>
          (p.searchText || p.displayTitle || p.question || '').toLowerCase().includes(query)
        );
        return matchSubject || matchPrompts;
      });
  }, [savedSubjectsList, historySearch, enrichPromptsWithUnits]);

  const renderHistoryFilterChips = () => {
    if (userQCount === 0) return null;
    return (
      <div className="flex items-center gap-1 flex-wrap">
        {[
          { key: 'all', label: `All (${userQCount})` },
          { key: 'unit', label: `Units (${unitQCount})` },
          { key: 'question', label: `Questions (${customQCount})` },
        ].map((chip) => (
          <button
            key={chip.key}
            type="button"
            onClick={() => setHistoryTypeFilter(chip.key)}
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-colors cursor-pointer ${historyTypeFilter === chip.key
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-gray-100 dark:bg-neutral-900 text-gray-600 dark:text-gray-300 border border-transparent dark:border-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-800'
              }`}
          >
            {chip.label}
          </button>
        ))}
      </div>
    );
  };

  const renderPromptJumpCard = (promptItem, onJump, extraTag = null) => {
    const isUnit = promptItem.kind === 'unit';
    const fullText = promptItem.displayTitle || promptItem.question || '';
    const isLongDesc = !isUnit && fullText.length > 260;
    const isTextExpanded = Boolean(expandedPromptIds[promptItem.id]);
    const shownText =
      isLongDesc && !isTextExpanded ? `${fullText.slice(0, 260).trimEnd()}...` : fullText;

    return (
      <div
        key={`${promptItem.id}-${promptItem.qNumber}`}
        role="button"
        tabIndex={0}
        onClick={() => onJump(promptItem)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onJump(promptItem);
          }
        }}
        className="w-full text-left p-2.5 sm:p-3 rounded-2xl bg-gray-50/90 dark:bg-[#0e0e11] border border-gray-200/80 dark:border-neutral-800 hover:border-indigo-400 dark:hover:border-indigo-500/50 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/25 transition-all group cursor-pointer"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 flex-wrap mb-1.5">
              {isUnit ? (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-300 border border-purple-200/70 dark:border-purple-800/70">
                  {promptItem.unitNumber != null ? `Unit ${promptItem.unitNumber}` : 'Unit Wise'}
                </span>
              ) : (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-black bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                  Q{promptItem.qNumber}
                </span>
              )}
              {promptItem.kind === 'topic' && (
                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300">
                  Topic
                </span>
              )}
              {promptItem.marksFormat && (
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-gray-200/80 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                  {promptItem.marksFormat}M
                </span>
              )}
              {promptItem.learnByBook && (
                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300">
                  Book
                </span>
              )}
              {promptItem.isCached && (
                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
                  Cached
                </span>
              )}
              {extraTag}
              {promptItem.timestamp && (
                <span className="text-[10px] text-gray-400 flex items-center gap-0.5 ml-auto">
                  <Clock className="w-2.5 h-2.5" />
                  {new Date(promptItem.timestamp).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              )}
            </div>

            {isUnit ? (
              <div>
                <p className="text-xs font-bold text-gray-900 dark:text-gray-100 leading-snug break-words">
                  {promptItem.displayTitle}
                </p>
                {promptItem.subtitle && (
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1 leading-snug break-words">
                    {promptItem.subtitle}
                  </p>
                )}
              </div>
            ) : (
              <div>
                <p className="text-xs font-medium text-gray-800 dark:text-gray-200 whitespace-pre-wrap break-words leading-relaxed">
                  {shownText}
                </p>
                {isLongDesc && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setExpandedPromptIds((prev) => ({
                        ...prev,
                        [promptItem.id]: !prev[promptItem.id],
                      }));
                    }}
                    className="mt-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    {isTextExpanded ? 'Show less' : 'Show full question'}
                  </button>
                )}
              </div>
            )}
          </div>
          <span className="inline-flex items-center gap-0.5 px-1.5 py-1 rounded-lg text-[10px] font-bold text-indigo-600 dark:text-indigo-400 bg-white dark:bg-gray-900 border border-indigo-200/70 dark:border-indigo-800/70 group-hover:bg-indigo-600 group-hover:text-white transition-colors shrink-0 mt-0.5">
            <span>Jump</span>
            <ArrowUpRight className="w-3 h-3" />
          </span>
        </div>
      </div>
    );
  };

  const renderCurrentHistoryList = () => {
    if (filteredCurrentPrompts.length === 0) {
      return (
        <div className="text-center py-8 text-gray-400 text-xs">
          <Clock className="w-7 h-7 mx-auto mb-2 opacity-40" />
          <p className="font-semibold text-gray-500 dark:text-gray-400">
            {historySearch.trim() || historyTypeFilter !== 'all'
              ? 'No matching entries in this filter'
              : 'No questions asked in this subject yet'}
          </p>
          <p className="mt-1 text-[11px] text-gray-400">
            Ask a question or click Explain Unit  it will appear cleanly here for 1-click jump.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2">
        {filteredCurrentPrompts.map((promptItem) =>
          renderPromptJumpCard(promptItem, handleJumpToCurrentMessage)
        )}
      </div>
    );
  };

  const renderSavedSubjectsJumpList = () => {
    const query = historySearch.trim().toLowerCase();

    if (filteredSavedSubjects.length === 0) {
      return (
        <div className="text-center py-8 text-gray-400 text-xs">
          <Database className="w-8 h-8 mx-auto mb-2 opacity-40" />
          <p className="font-semibold">
            {query ? 'No matching saved subjects or questions' : 'No chats stored yet'}
          </p>
          <p className="mt-1 text-gray-500">
            Ask questions to the AI mentor and conversations will be saved per subject here.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-2.5">
        {filteredSavedSubjects.map((item) => {
          const isCurrent = (selectedSubject?._id || 'general') === item.subject_id;
          const allPrompts = item.prompts || [];
          const matchingPrompts = query
            ? [...allPrompts]
              .reverse()
              .filter((p) =>
                (p.searchText || p.displayTitle || p.question || '').toLowerCase().includes(query)
              )
            : [...allPrompts].reverse();
          const isExpanded =
            expandedHistorySubjectId === item.subject_id || (Boolean(query) && matchingPrompts.length > 0);

          return (
            <div
              key={item.subject_id}
              className={`rounded-2xl border transition-all overflow-hidden ${isCurrent
                  ? 'bg-indigo-50/70 dark:bg-indigo-950/35 border-indigo-200 dark:border-indigo-500/40'
                  : 'bg-gray-50/70 dark:bg-[#0e0e11] border-gray-200 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700'
                }`}
            >
              <div
                onClick={() => handleSelectSubjectFromHistory(item.subject_id, item)}
                className="p-3 sm:p-3.5 cursor-pointer flex items-center justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="font-bold text-xs text-gray-900 dark:text-gray-100 truncate">
                      {item.subject_name}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-gray-200 dark:bg-neutral-800 text-gray-700 dark:text-gray-300 shrink-0">
                      {item.subject_code}
                    </span>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-600 text-white shrink-0">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-gray-400">
                    <span>{allPrompts.length} Q&amp;A</span>
                    <span>&bull;</span>
                    <span>
                      Updated {item.updated_at ? new Date(item.updated_at).toLocaleDateString() : 'recently'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  {allPrompts.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setExpandedHistorySubjectId((prev) =>
                          prev === item.subject_id ? null : item.subject_id
                        );
                      }}
                      className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-200 hover:border-indigo-400 transition-colors flex items-center gap-0.5 cursor-pointer"
                      title="Show questions in this chat to jump directly"
                    >
                      <span>{allPrompts.length} Qs</span>
                      <ChevronDown
                        className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                      />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectSubjectFromHistory(item.subject_id, item);
                    }}
                    className="p-1.5 rounded-full text-indigo-600 dark:text-indigo-400 hover:bg-white dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    title="Jump to this subject chat"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteFromHistory(item.subject_id, item.subject_name, e)}
                    className="p-1.5 rounded-full text-gray-400 hover:text-red-500 hover:bg-white dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    title="Delete this subject's chat"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {isExpanded && matchingPrompts.length > 0 && (
                <div className="px-3 pb-3 pt-2 border-t border-gray-200/70 dark:border-neutral-800 space-y-2 bg-white/60 dark:bg-black/30">
                  {matchingPrompts.map((p) =>
                    renderPromptJumpCard(p, (chosen) =>
                      handleSelectSubjectFromHistory(item.subject_id, item, chosen)
                    )
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full w-full max-w-full bg-[#F7F8FC] dark:bg-black overflow-hidden">
      {/* Ultra-Minimal Single-Row Mobile App Bar (md:hidden) */}
      <div className="md:hidden bg-white dark:bg-black pt-[var(--mobile-top-safe)] border-b border-gray-200/90 dark:border-neutral-800/90 shrink-0 w-full">
        <div className="flex items-center justify-between gap-1.5 px-2 py-1.5">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <Link
              to="/dashboard"
              className="w-7 h-7 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-900 flex items-center justify-center shrink-0"
              title="Back to Home"
              aria-label="Back to Home"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>
            <div className="w-7 h-7 rounded-full overflow-hidden bg-[#0b0d12] border border-indigo-500/35 shrink-0">
              <img src="/mascot/owl-avatar.jpg" alt="SANKALP AI" className="w-full h-full object-cover" />
            </div>
            <select
              value={selectedSubject?._id || ''}
              onChange={(e) => {
                const s = subjects.find((x) => x._id === e.target.value);
                if (s) setSelectedSubject(s);
              }}
              className="min-w-0 flex-1 bg-transparent text-xs font-extrabold text-gray-950 dark:text-white focus:outline-none truncate pr-1"
            >
              {subjects.map((s) => (
                <option key={s._id} value={s._id} className="dark:bg-neutral-950 text-gray-900 dark:text-gray-100">
                  {s.code} - {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {!isAiConnected && (
              <Link
                to="/settings"
                className="w-7 h-7 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800/70 text-amber-600 dark:text-amber-400 flex items-center justify-center animate-pulse"
                title="Connect AI Key"
              >
                <AlertCircle className="w-3.5 h-3.5" />
              </Link>
            )}

            {/* Toggle Expandable Marks & Study Options Strip */}
            <button
              type="button"
              onClick={() => setMobileControlsOpen((v) => !v)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold border transition-colors cursor-pointer ${
                mobileControlsOpen
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-gray-100 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-200'
              }`}
              title="Toggle marks, language & book options"
            >
              <span>{marksFormat}M</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${mobileControlsOpen ? 'rotate-180' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => {
                if (contextPanelOpen && rightPanelTab === 'syllabus') {
                  setContextPanelOpen(false);
                } else {
                  setRightPanelTab('syllabus');
                  setContextPanelOpen(true);
                }
              }}
              className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                contextPanelOpen && rightPanelTab === 'syllabus'
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-gray-50 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300'
              }`}
              title="Syllabus"
            >
              <Layers className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                if (contextPanelOpen && rightPanelTab === 'history') {
                  setContextPanelOpen(false);
                } else {
                  setRightPanelTab('history');
                  setContextPanelOpen(true);
                  refreshSavedSubjects();
                }
              }}
              className={`relative w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                contextPanelOpen && rightPanelTab === 'history'
                  ? 'bg-indigo-600 border-indigo-500 text-white'
                  : 'bg-gray-50 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300'
              }`}
              title="History"
            >
              <Clock className="w-3.5 h-3.5" />
              {userQCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[14px] h-[14px] px-0.5 rounded-full bg-emerald-500 text-white text-[8px] font-black flex items-center justify-center">
                  {userQCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Collapsible Minimal Controls Strip (Closed by default for maximum chat height) */}
        {mobileControlsOpen && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-2.5 pb-2 pt-1 border-t border-gray-100 dark:border-neutral-800/80 touch-pan-x">
            <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-neutral-900 p-0.5 rounded-full border border-gray-200/80 dark:border-neutral-800 shrink-0">
              {MARKS_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMarksFormat(m)}
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold transition-all cursor-pointer ${
                    marksFormat === m
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {m}M
                </button>
              ))}
            </div>

            {books.length > 0 && (
              <button
                type="button"
                onClick={() => setLearnByBook(!learnByBook)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold border shrink-0 cursor-pointer ${
                  learnByBook
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>Book {learnByBook ? 'ON' : 'OFF'}</span>
              </button>
            )}

            {selectedSubject?.units?.length > 0 && (
              <select
                value={selectedUnitNumber || ''}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : null;
                  setSelectedUnitNumber(val);
                }}
                className="px-2 py-1 rounded-full bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/70 text-[10.5px] font-bold text-indigo-700 dark:text-indigo-300 focus:outline-none max-w-[105px] truncate shrink-0"
              >
                <option value="" className="dark:bg-neutral-950">All Units</option>
                {selectedSubject.units.map((u) => (
                  <option key={u.number} value={u.number} className="dark:bg-neutral-950">
                    U{u.number}: {u.name}
                  </option>
                ))}
              </select>
            )}

            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="px-2 py-1 rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[10.5px] font-semibold text-gray-700 dark:text-gray-300 focus:outline-none shrink-0"
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value} className="dark:bg-neutral-950">
                  {l.label}
                </option>
              ))}
            </select>

            <select
              value={answerStyle}
              onChange={(e) => setAnswerStyle(e.target.value)}
              className="px-2 py-1 rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[10.5px] font-semibold text-gray-700 dark:text-gray-300 focus:outline-none shrink-0"
            >
              {ANSWER_STYLES.map((s) => (
                <option key={s.value} value={s.value} className="dark:bg-neutral-950">
                  {s.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleExportChat}
              disabled={userQCount === 0 || exportingPdf}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[10.5px] font-semibold text-gray-700 dark:text-gray-300 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Download className="w-3 h-3 text-indigo-500" />
              <span>PDF</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearOpen(true)}
              disabled={userQCount === 0}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[10.5px] font-semibold text-red-500 disabled:opacity-40 shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Clear</span>
            </button>
          </div>
        )}
      </div>

      {/* Desktop Learning Controls Bar (Hidden on Mobile, Untouched on Desktop) */}
      <div className="hidden md:block relative bg-white/95 dark:bg-[#070709]/95 md:backdrop-blur-md border-b border-gray-200/80 dark:border-neutral-800/90 shadow-2xs shrink-0 w-full max-w-full">
        {controlsScrollState.left && (
          <button
            type="button"
            onClick={() => controlsScrollRef.current?.scrollBy({ left: -240, behavior: 'smooth' })}
            className="hidden sm:flex absolute left-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full items-center justify-center bg-white/95 dark:bg-neutral-900/95 border border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-gray-200 shadow-md hover:scale-105 transition-all cursor-pointer"
            aria-label="Scroll controls left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}

        <div
          ref={controlsScrollRef}
          className="overflow-x-auto no-scrollbar w-full touch-pan-x"
        >
          <div
            className={`min-w-full w-max flex items-center justify-between gap-2 py-2 sm:py-2.5 ${
              controlsScrollState.left || controlsScrollState.right
                ? 'px-2.5 sm:px-10'
                : 'px-2.5 sm:px-4'
            }`}
          >
            <div className="flex items-center gap-1.5 sm:gap-2 text-xs shrink-0">
          {/* Subject Selector */}
          <div className="flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shrink-0">
            <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
            <select
              value={selectedSubject?._id || ''}
              onChange={(e) => {
                const s = subjects.find((x) => x._id === e.target.value);
                if (s) setSelectedSubject(s);
              }}
              className="bg-transparent font-semibold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer max-w-[150px] sm:max-w-[220px] truncate"
            >
              {subjects.map((s) => (
                <option key={s._id} value={s._id} className="dark:bg-neutral-950 text-gray-900 dark:text-gray-100">
                  {s.code} - {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Unit Focus Selector */}
          {selectedSubject?.units?.length > 0 && (
            <select
              value={selectedUnitNumber || ''}
              onChange={(e) => {
                const val = e.target.value ? Number(e.target.value) : null;
                setSelectedUnitNumber(val);
                if (val) {
                  const u = selectedSubject.units.find((x) => x.number === val);
                  if (u) toast.success(`Focused on Unit ${u.number}: ${u.name}`);
                }
              }}
              className="px-2.5 md:px-3 py-1.5 rounded-xl md:rounded-full bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/80 font-bold text-indigo-700 dark:text-indigo-300 focus:outline-none cursor-pointer max-w-[170px] truncate"
              title="Unit Specific Mode: Focus AI mentor on a specific unit syllabus"
            >
              <option value="" className="dark:bg-neutral-950 text-gray-700 dark:text-gray-300">
                All Units
              </option>
              {selectedSubject.units.map((u) => (
                <option key={u.number} value={u.number} className="dark:bg-neutral-950 text-gray-900 dark:text-gray-100 font-semibold">
                  Unit {u.number}: {u.name}
                </option>
              ))}
            </select>
          )}

          {/* Language Selector */}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="px-2.5 md:px-3 py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 font-medium text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
          >
            {LANGUAGES.map((l) => (
              <option key={l.value} value={l.value} className="dark:bg-neutral-950">
                {l.label}
              </option>
            ))}
          </select>

          {/* Answer Style */}
          <select
            value={answerStyle}
            onChange={(e) => setAnswerStyle(e.target.value)}
            className="px-2.5 md:px-3 py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 font-medium text-gray-700 dark:text-gray-300 focus:outline-none cursor-pointer"
          >
            {ANSWER_STYLES.map((s) => (
              <option key={s.value} value={s.value} className="dark:bg-neutral-950">
                {s.label}
              </option>
            ))}
          </select>

          {/* Marks Format */}
          <div className="flex items-center gap-0.5 bg-gray-100/80 dark:bg-neutral-900 p-1 rounded-xl md:rounded-full border border-gray-200 dark:border-neutral-800">
            {MARKS_OPTIONS.map((m) => (
              <button
                key={m}
                onClick={() => setMarksFormat(m)}
                className={`px-2 md:px-2.5 py-0.5 rounded-lg md:rounded-full text-xs font-bold transition-all cursor-pointer ${marksFormat === m
                    ? 'bg-indigo-600 text-white shadow-2xs'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
              >
                {m}M
              </button>
            ))}
          </div>

          {/* Learn by Book Mode Pill */}
          {books.length > 0 ? (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setLearnByBook(!learnByBook)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl md:rounded-full text-xs font-bold transition-all cursor-pointer ${learnByBook
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-950/60'
                  }`}
                title="Learn by Book: Answers precisely and directly from prescribed university textbooks with clear analogies"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Learn by Book</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${learnByBook ? 'bg-white/20' : 'bg-emerald-100 dark:bg-emerald-900/60'}`}>
                  {learnByBook ? 'ON' : 'OFF'}
                </span>
              </button>

              {learnByBook && books.length > 1 && (
                <select
                  value={selectedBookId}
                  onChange={(e) => setSelectedBookId(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl md:rounded-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none max-w-[140px] truncate"
                >
                  {books.map((b) => (
                    <option key={b._id} value={b._id} className="dark:bg-neutral-950">
                      {b.title}
                    </option>
                  ))}
                </select>
              )}
            </div>
          ) : (
            <Link
              to="/library"
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-neutral-900 border border-transparent dark:border-neutral-800 text-[11px] font-medium text-gray-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              title="Upload textbooks in Admin to enable Learn by Book"
            >
              <BookOpen className="w-3 h-3" />
              <span>No Books</span>
            </Link>
          )}
        </div>

        {/* Right Actions: IndexedDB Indicator, History, Export, Clear & Syllabus Panel */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* IndexedDB Status Pill */}
          <button
            onClick={() => handleOpenHistoryModal('current')}
            className="flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-xl md:rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/40 transition-colors cursor-pointer"
            title="Chats are saved separately in browser IndexedDB per subject. Click to jump to any saved Q&A."
          >
            <Database className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="hidden md:inline">Saved</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              {userQCount}
            </span>
          </button>

          {/* Subject History List Modal Button */}
          <button
            onClick={() => handleOpenHistoryModal('subjects')}
            className="p-1.5 sm:px-2.5 md:px-3 sm:py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="View saved chats across all subjects and jump to any session"
          >
            <History className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden xl:inline">All Subjects</span>
          </button>

          {/* Export Transcript as PDF */}
          <button
            onClick={handleExportChat}
            disabled={userQCount === 0 || exportingPdf}
            className="p-1.5 sm:px-2.5 md:px-3 sm:py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Download this subject's chat transcript as an official PDF document"
          >
            {exportingPdf ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
            ) : (
              <Download className="w-3.5 h-3.5 text-indigo-500" />
            )}
            <span className="hidden xl:inline">{exportingPdf ? 'Exporting...' : 'Export PDF'}</span>
          </button>

          {/* Clear Subject Chat */}
          <button
            onClick={() => setConfirmClearOpen(true)}
            disabled={userQCount === 0}
            className="p-1.5 sm:px-2.5 md:px-3 sm:py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-medium text-gray-500 hover:text-red-600 hover:border-red-300 dark:hover:border-red-900 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Clear chat history for this subject"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden xl:inline">Clear</span>
          </button>

          {/* Connect API Key Alert */}
          {!isAiConnected && (
            <Link
              to="/settings"
              className="inline-flex items-center gap-1 px-2.5 md:px-3 py-1 rounded-xl md:rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900 animate-pulse"
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Connect Key</span>
            </Link>
          )}

          {/* Right Panel History Tab Shortcut */}
          <button
            onClick={() => {
              if (contextPanelOpen && rightPanelTab === 'history') {
                setContextPanelOpen(false);
              } else {
                setRightPanelTab('history');
                setContextPanelOpen(true);
                refreshSavedSubjects();
              }
            }}
            className={`flex items-center gap-1 text-xs font-semibold p-1.5 sm:px-2.5 md:px-3 sm:py-1.5 rounded-xl md:rounded-full transition-colors cursor-pointer ${contextPanelOpen && rightPanelTab === 'history'
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800'
              }`}
            title="Open Chat History tab to jump directly to any asked question"
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">History</span>
            {userQCount > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${contextPanelOpen && rightPanelTab === 'history'
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300'
                  }`}
              >
                {userQCount}
              </span>
            )}
          </button>

          {/* Syllabus Context Toggle */}
          <button
            onClick={() => {
              if (contextPanelOpen && rightPanelTab === 'syllabus') {
                setContextPanelOpen(false);
              } else {
                setRightPanelTab('syllabus');
                setContextPanelOpen(true);
              }
            }}
            className={`flex items-center gap-1 text-xs font-semibold p-1.5 sm:px-2.5 md:px-3 sm:py-1.5 rounded-xl md:rounded-full transition-colors cursor-pointer ${contextPanelOpen && rightPanelTab === 'syllabus'
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800'
                : 'bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800'
              }`}
            title="Toggle Subject Units & High-Yield Topics"
          >
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            <span className="hidden sm:inline">Syllabus</span>
          </button>
        </div>
          </div>
        </div>

        {controlsScrollState.right && (
          <button
            type="button"
            onClick={() => controlsScrollRef.current?.scrollBy({ left: 240, behavior: 'smooth' })}
            className="hidden sm:flex absolute right-1.5 top-1/2 -translate-y-1/2 z-20 w-7 h-7 rounded-full items-center justify-center bg-white/95 dark:bg-neutral-900/95 border border-gray-200 dark:border-neutral-700 text-gray-700 dark:text-gray-200 shadow-md hover:scale-105 transition-all cursor-pointer"
            aria-label="Scroll controls right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Main Chat & Context Panel Area */}
      <div className="flex-1 min-w-0 flex overflow-hidden">
        {/* Chat Stream */}
        <div className="flex-1 min-w-0 flex flex-col h-full bg-[#F7F8FC] dark:bg-black relative overflow-hidden">
          {dbLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-gray-400 text-xs">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                <span>Loading subject chat from IndexedDB...</span>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 md:p-6 w-full">
              <div className="max-w-4xl mx-auto w-full space-y-2.5 md:space-y-6">
                {/* Unit-Specific Masterclass Focus Banner */}
                {activeUnit && (
                  <div className="p-3.5 sm:p-5 rounded-2xl md:rounded-3xl bg-gradient-to-r from-indigo-50/90 via-blue-50/70 to-purple-50/60 dark:from-indigo-950/40 dark:via-[#0d0f17] dark:to-purple-950/30 border border-indigo-200 dark:border-indigo-500/25 shadow-2xs mb-3 sm:mb-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl md:rounded-2xl bg-indigo-600 text-white flex items-center justify-center font-black text-xs sm:text-sm shrink-0 shadow-xs mt-0.5">
                          U{activeUnit.number}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                            <h4 className="md:font-display font-bold text-gray-900 dark:text-gray-100 text-xs sm:text-sm">
                              Unit {activeUnit.number}: {activeUnit.name}
                            </h4>
                            <span className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-900/60 text-indigo-700 dark:text-indigo-300 font-bold border border-indigo-200 dark:border-indigo-700/70">
                              {(activeUnit.topics || []).length || 1} Topics
                            </span>
                          </div>
                          <p className="text-[11px] sm:text-xs text-gray-600 dark:text-gray-300 line-clamp-2 mt-1 leading-relaxed">
                            {(activeUnit.topics || []).join(' • ') || activeUnit.description || 'Core university syllabus'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 flex-wrap">
                        <button
                          onClick={() => handleExplainFullUnit(activeUnit)}
                          disabled={loading}
                          className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl md:rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50 cursor-pointer"
                          title="Prompt AI to explain the complete unit from start to finish with all syllabus topics"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Explain Complete Unit</span>
                        </button>
                        <button
                          onClick={() => handleInsertUnitPrompt(activeUnit)}
                          className="px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-xl md:rounded-full bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-200 font-semibold text-xs hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          title="Load complete syllabus prompt into message box"
                        >
                          Load Prompt
                        </button>
                        <button
                          onClick={() => setSelectedUnitNumber(null)}
                          className="p-1.5 sm:p-2 rounded-xl md:rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-white dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                          title="Close unit focus"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {messages.map((msg, index) => {
                  const isUser = msg.role === 'user';
                  const anchorId = msg.id ? String(msg.id) : `idx-${index}`;
                  const isJumped =
                    highlightedRange?.userId === anchorId ||
                    highlightedRange?.replyId === anchorId;
                  return (
                    <motion.div
                      key={anchorId}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      ref={(el) => {
                        if (el) messageRefs.current[anchorId] = el;
                      }}
                      data-msg-id={anchorId}
                      className={`scroll-mt-3 flex gap-2.5 sm:gap-3.5 w-full transition-all duration-300 ${isUser ? 'justify-end' : 'justify-start'
                        }`}
                    >
                      {!isUser && (
                        <div className="hidden md:flex w-9 h-9 rounded-full overflow-hidden items-center justify-center shrink-0 mt-0.5 bg-[#0b0d12] border border-indigo-500/30 shadow-2xs">
                          <img src="/mascot/owl-avatar.jpg" alt="SANKALP AI" className="w-full h-full object-cover" />
                        </div>
                      )}

                      <div
                        className={`min-w-0 rounded-2xl md:rounded-3xl p-3 sm:p-5 md:px-6 md:py-5 transition-all overflow-hidden break-words ${isUser
                            ? 'bg-gray-950 dark:bg-neutral-100 text-white dark:text-neutral-950 rounded-br-sm md:rounded-br-md max-w-[88%] sm:max-w-[75%] shadow-sm'
                            : 'flex-1 bg-white dark:bg-[#090b10] border border-gray-200/90 dark:border-neutral-800/90 text-gray-900 dark:text-gray-100 rounded-bl-sm md:rounded-bl-md shadow-2xs dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                          } ${isJumped
                            ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-[#F7F8FC] dark:ring-offset-black shadow-lg'
                            : ''
                          }`}
                      >
                        {/* Mobile App Assistant Card Header (Full-Width Markdown without side gutter) */}
                        {!isUser && (
                          <div className="flex md:hidden items-center justify-between gap-2 pb-2 mb-2.5 border-b border-gray-100 dark:border-neutral-800/80">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full overflow-hidden bg-[#0b0d12] border border-indigo-500/30 shrink-0">
                                <img src="/mascot/owl-avatar.jpg" alt="SANKALP AI" className="w-full h-full object-cover" />
                              </div>
                              <span className="text-[11px] font-extrabold text-gray-950 dark:text-white tracking-tight">
                                SANKALP AI
                              </span>
                            </div>
                            <span className="text-[10px] font-mono text-gray-400 dark:text-neutral-500">
                              {msg.marksFormat ? `${msg.marksFormat}M` : 'Exam Guide'}
                            </span>
                          </div>
                        )}
                        {/* Meta header for user message */}
                        {isUser && msg.marksFormat && (
                          <div className="flex items-center gap-2 mb-1 text-[10px] sm:text-[11px] text-neutral-300 dark:text-neutral-600">
                            <span className="font-bold">{msg.marksFormat} Marks Target</span>
                            <span>&bull;</span>
                            <span className="capitalize">{msg.language || 'English'}</span>
                          </div>
                        )}

                        {isUser ? (
                          <p className="text-[13px] sm:text-sm font-medium whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                        ) : (
                          <div className="min-w-0 max-w-full overflow-hidden">
                            {msg.learnByBook && (
                              <div className="flex items-center gap-1.5 mb-2">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 truncate max-w-full">
                                  <BookOpen className="w-3 h-3 shrink-0" /> Prescribed Book: {msg.bookTitle || 'Official University Textbook'}
                                </span>
                              </div>
                            )}
                            <MarkdownRenderer content={msg.content} className="text-[13px] sm:text-sm leading-relaxed" />

                            {/* Active Speech Mini-Player Bar */}
                            {speechState.activeMessageId === msg.id && (
                              <div className="mt-3.5 p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 flex items-center justify-between gap-2 animate-in fade-in slide-in-from-top-1 duration-150">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                                    <span className={`animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75 ${speechState.isPaused ? 'hidden' : ''}`} />
                                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-indigo-600 dark:bg-indigo-400" />
                                  </span>
                                  <span className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-indigo-900 dark:text-indigo-200 truncate">
                                    {speechState.isPaused ? (
                                      <span>Audio Paused</span>
                                    ) : (
                                      <>
                                        <Volume2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                                        <span className="truncate">Speaking: Human Lecture Pace...</span>
                                      </>
                                    )}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => (speechState.isPaused ? resumeSpeech() : pauseSpeech())}
                                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold flex items-center gap-1 transition-colors shadow-2xs cursor-pointer"
                                  >
                                    {speechState.isPaused ? <Play className="w-3 h-3 fill-white" /> : <Pause className="w-3 h-3 fill-white" />}
                                    <span>{speechState.isPaused ? 'Resume' : 'Pause'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleCycleSpeed}
                                    className="px-2 py-1 rounded-lg bg-white dark:bg-gray-800 border border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 text-[10px] font-mono font-bold hover:bg-indigo-50 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                                    title="Change Speed (1x, 1.25x, 1.5x)"
                                  >
                                    {speechState.rate}x
                                  </button>
                                  <button
                                    type="button"
                                    onClick={stopSpeech}
                                    className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors cursor-pointer"
                                    title="Stop Audio"
                                  >
                                    <Square className="w-3.5 h-3.5 fill-current" />
                                  </button>
                                </div>
                              </div>
                            )}

                            {/* Desi Real-Life Analogy Card */}
                            {msg.analogy && msg.showAnalogy && (
                              <div className="mt-4 p-3.5 sm:p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-300 dark:border-amber-700/60 shadow-xs animate-in fade-in slide-in-from-top-2 duration-200">
                                <div className="flex items-center justify-between pb-2.5 mb-2.5 border-b border-amber-200 dark:border-amber-800/60">
                                  <div className="flex items-center gap-2">
                                    <div className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold shadow-2xs">
                                      <Lightbulb className="w-4 h-4 fill-white" />
                                    </div>
                                    <div>
                                      <h4 className="text-xs sm:text-sm font-bold text-amber-900 dark:text-amber-200">
                                        Desi Real-Life Analogy (Daily-Life Example)
                                      </h4>
                                      <p className="text-[10px] text-amber-700/80 dark:text-amber-400">
                                        Complex concept connected with everyday relatable situations
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(msg.analogy, `analogy-${index}`)}
                                      className="px-2 py-1 rounded-lg text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                                      title="Copy Analogy"
                                    >
                                      {copiedIndex === `analogy-${index}` ? (
                                        <Check className="w-3 h-3 text-emerald-600" />
                                      ) : (
                                        <Copy className="w-3 h-3" />
                                      )}
                                      <span>{copiedIndex === `analogy-${index}` ? 'Copied' : 'Copy'}</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleToggleAnalogy(msg, index)}
                                      className="p-1 rounded-lg text-amber-600 dark:text-amber-400 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors cursor-pointer"
                                      title="Hide Analogy"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </div>
                                </div>
                                <MarkdownRenderer content={msg.analogy} className="text-[12.5px] sm:text-xs leading-relaxed text-amber-950 dark:text-amber-100" />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Actions for Assistant Messages */}
                        {!isUser && index !== 0 && (
                          <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-neutral-800/80 text-xs text-gray-400">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-gray-400">
                                {msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                              </span>
                              {msg.isCached && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-800/70">
                                  <Zap className="w-2.5 h-2.5 text-amber-500 fill-amber-500" />
                                  <span>Cached (0 Tokens)</span>
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                              {/* 1. Desi Analogy Button */}
                              <button
                                type="button"
                                onClick={() => handleToggleAnalogy(msg, index)}
                                disabled={analogyLoadingId === msg.id}
                                className={`px-2.5 md:px-3 py-1 rounded-xl md:rounded-full font-bold flex items-center gap-1.5 text-[11px] transition-all cursor-pointer ${msg.showAnalogy
                                    ? 'bg-amber-500 text-white shadow-amber-500/20'
                                    : 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/80 hover:bg-amber-100 dark:hover:bg-amber-900/50'
                                  }`}
                                title="Explain this topic with a relatable daily-life analogy"
                              >
                                {analogyLoadingId === msg.id ? (
                                  <>
                                    <Loader2 className="w-3 h-3 animate-spin text-amber-600" />
                                    <span>Thinking...</span>
                                  </>
                                ) : (
                                  <>
                                    <Lightbulb className={`w-3.5 h-3.5 ${msg.showAnalogy ? 'fill-white' : 'text-amber-500 fill-amber-500'}`} />
                                    <span>{msg.showAnalogy ? 'Hide Analogy' : 'Real-Life Example'}</span>
                                  </>
                                )}
                              </button>

                              {/* 2. Audio Read Aloud Button */}
                              <button
                                type="button"
                                onClick={() => handleToggleSpeech(msg)}
                                className={`px-2.5 md:px-3 py-1 rounded-xl md:rounded-full font-bold flex items-center gap-1.5 text-[11px] transition-all cursor-pointer ${speechState.activeMessageId === msg.id
                                    ? 'bg-indigo-600 text-white shadow-indigo-500/20'
                                    : 'bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-800'
                                  }`}
                                title="Listen to this explanation"
                              >
                                {speechState.activeMessageId === msg.id && speechState.isPlaying ? (
                                  <>
                                    <Volume2 className="w-3.5 h-3.5 text-white animate-pulse" />
                                    <span>Playing</span>
                                  </>
                                ) : speechState.activeMessageId === msg.id && speechState.isPaused ? (
                                  <>
                                    <VolumeX className="w-3.5 h-3.5 text-white" />
                                    <span>Paused</span>
                                  </>
                                ) : (
                                  <>
                                    <Volume2 className="w-3.5 h-3.5 text-indigo-500" />
                                    <span>Listen</span>
                                  </>
                                )}
                              </button>

                              {msg.cachedPrompt && (
                                <button
                                  type="button"
                                  onClick={() => executePrompt(msg.cachedPrompt, { forceFresh: true })}
                                  className="px-2.5 py-1 rounded-full text-gray-500 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40 transition-colors flex items-center gap-1 text-[11px] cursor-pointer"
                                  title="Bypass local cache and regenerate a fresh answer"
                                >
                                  <RotateCcw className="w-3 h-3 text-amber-500" />
                                  <span>Fresh</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleCopy(msg.content, index)}
                                className="px-2 py-1 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
                                title="Copy Answer"
                              >
                                {copiedIndex === index ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                                <span className="text-[11px]">{copiedIndex === index ? 'Copied' : 'Copy'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleSaveToBookmarks(msg.content)}
                                className="px-2 py-1 hover:text-indigo-600 dark:hover:text-indigo-400 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
                                title="Save to Bookmarks"
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                                <span className="text-[11px]">Save</span>
                              </button>
                            </div>
                          </div>
                        )}
                      </div>

                      {isUser && (
                        <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl md:rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-800/50 flex items-center justify-center shrink-0 mt-1">
                          <User className="w-4 h-4" />
                        </div>
                      )}
                    </motion.div>
                  );
                })}

                {loading && (
                  <div className="flex gap-3 w-full justify-start items-center py-2">
                    <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl md:rounded-full overflow-hidden flex items-center justify-center shrink-0 bg-[#0b0d12] border border-indigo-500/35 shadow-2xs animate-pulse">
                      <img src="/mascot/owl-thinking.jpg" alt="SANKALP AI thinking" className="w-full h-full object-cover" />
                    </div>
                    <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl md:rounded-full bg-white dark:bg-[#09090b] border border-gray-200 dark:border-neutral-800 text-indigo-600 dark:text-indigo-400 text-xs font-semibold shadow-2xs">
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      <span>Formulating structured exam answer...</span>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>
          )}

          {/* Message Input Box (Native Floating App Pill on Mobile & Desktop) */}
          <div className="p-2.5 sm:p-4 bg-white/90 dark:bg-[#07070a]/95 md:backdrop-blur-md border-t border-gray-200/80 dark:border-neutral-800/90 shrink-0">
            {/* Quick-Tap Mobile Starter Pills on fresh chat */}
            {messages.length <= 1 && !loading && (
              <div className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-1 touch-pan-x">
                {[
                  {
                    label: `${marksFormat}M Model Answer`,
                    icon: Sparkles,
                    iconClass: 'text-sky-600 dark:text-sky-400',
                    prompt: `Give a structured ${marksFormat}-mark university answer for the most important topic in ${selectedSubject?.name || 'this subject'} with clear headings and examples.`,
                  },
                  {
                    label: 'Top Viva Qs',
                    icon: Mic,
                    iconClass: 'text-emerald-600 dark:text-emerald-400',
                    prompt: `Ask and answer the top 5 expected oral viva questions for ${selectedSubject?.name || 'this subject'}.`,
                  },
                  {
                    label: 'Quick Revision Sheet',
                    icon: Zap,
                    iconClass: 'text-amber-500 dark:text-amber-400',
                    prompt: `Summarize the key definitions and exam formulas of ${selectedSubject?.name || 'this subject'} for fast last-minute revision.`,
                  },
                ].map((chip) => {
                  const ChipIcon = chip.icon;
                  return (
                    <button
                      key={chip.label}
                      type="button"
                      onClick={() => executePrompt(chip.prompt)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#0e1118] border border-gray-200/90 dark:border-neutral-800 text-[11px] font-bold text-gray-800 dark:text-gray-200 shadow-2xs shrink-0 active:scale-95 transition-transform cursor-pointer"
                    >
                      <ChipIcon className={`w-3.5 h-3.5 shrink-0 ${chip.iconClass}`} />
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Active Book Ribbon if Learn by Book Mode is On */}
            {learnByBook && (
              <div className="max-w-4xl mx-auto px-3 py-1.5 sm:px-4 sm:py-2 mb-2 rounded-xl md:rounded-full bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between text-xs text-emerald-950 dark:text-emerald-200 shadow-2xs">
                <div className="flex items-center gap-2 truncate">
                  <BookOpen className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span className="truncate text-[11px] sm:text-xs">
                    <strong>Learn by Book:</strong>{' '}
                    {books.find((b) => b._id === selectedBookId)?.title || 'Prescribed University Textbook'}
                  </span>
                </div>
                <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/50 px-2.5 py-0.5 rounded-full shrink-0">
                  Direct &amp; Clear
                </span>
              </div>
            )}

            <div className="max-w-4xl mx-auto flex items-end gap-2 bg-gray-50 dark:bg-[#0e1017] rounded-[24px] md:rounded-3xl p-1.5 sm:p-2 md:px-3 md:py-2 border border-gray-200 dark:border-neutral-800 focus-within:border-sky-500/80 focus-within:ring-2 focus-within:ring-sky-500/15 shadow-xs transition-all">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  isAiConnected
                    ? `Ask anything for ${selectedSubject?.code || 'Subject'}...`
                    : 'Connect API key in Settings to chat...'
                }
                rows={inputValue.includes('\n') ? 3 : 1}
                className="flex-1 bg-transparent border-none text-xs sm:text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none resize-none py-2 px-2.5 max-h-32"
              />

              <button
                type="button"
                onClick={handleSendMessage}
                disabled={!inputValue.trim() || loading}
                aria-label="Send message"
                title="Send message"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gray-950 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-black disabled:opacity-40 disabled:cursor-not-allowed shrink-0 flex items-center justify-center transition-all hover:scale-105 active:scale-95 shadow-sm cursor-pointer"
              >
                <OwlSendIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Academic Context Panel (Mobile Slide-Over Drawer on < lg, Side Panel on lg+) */}
        {contextPanelOpen && (
          <>
            <div
              className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs lg:hidden"
              onClick={() => setContextPanelOpen(false)}
              aria-hidden="true"
            />
            <aside className="fixed top-[var(--mobile-top-safe)] md:top-[calc(4rem+env(safe-area-inset-top,0px))] bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] right-0 z-50 w-[85vw] max-w-80 lg:static lg:z-auto lg:w-80 flex flex-col shrink-0 bg-white dark:bg-[#070709] border-l border-gray-200/80 dark:border-neutral-800/90 overflow-hidden shadow-2xl lg:shadow-none">
              {/* Pinned Right Panel Tab Switcher */}
              <div className="px-3.5 py-2.5 border-b border-gray-100 dark:border-neutral-800/80 flex items-center justify-between gap-2 shrink-0 bg-gray-50/70 dark:bg-[#0a0a0d]">
                <div className="flex-1 grid grid-cols-2 p-1 rounded-xl md:rounded-full bg-gray-200/70 dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setRightPanelTab('syllabus')}
                    className={`py-1.5 px-2 rounded-lg md:rounded-full flex items-center justify-center gap-1 transition-all cursor-pointer ${rightPanelTab === 'syllabus'
                        ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-white shadow-2xs'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                      }`}
                  >
                    <Layers className="w-3.5 h-3.5 shrink-0" />
                    <span>Syllabus</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRightPanelTab('history');
                      refreshSavedSubjects();
                    }}
                    className={`py-1.5 px-2 rounded-lg md:rounded-full flex items-center justify-center gap-1 transition-all cursor-pointer ${rightPanelTab === 'history'
                        ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-white shadow-2xs'
                        : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                      }`}
                  >
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>History</span>
                    {userQCount > 0 && (
                      <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300">
                        {userQCount}
                      </span>
                    )}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setContextPanelOpen(false)}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 lg:hidden shrink-0"
                  aria-label="Close panel"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {rightPanelTab === 'syllabus' ? (
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2.5">
                      <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-500" /> Subject Units
                      </h3>
                      <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded-full">
                        {selectedSubject?.units?.length || 0} Units
                      </span>
                    </div>

                    {selectedSubject?.units?.length > 0 ? (
                      <div className="space-y-2.5">
                        {selectedSubject.units.map((u) => {
                          const topicsList = (u.topics && u.topics.length > 0)
                            ? u.topics
                            : (u.description ? [u.description] : []);
                          const topicsSummary = topicsList.join(', ');
                          const isFocused = selectedUnitNumber === u.number;

                          return (
                            <div
                              key={u._id || u.number}
                              className={`p-3.5 rounded-2xl border transition-all duration-200 ${isFocused
                                  ? 'bg-indigo-50/80 dark:bg-indigo-950/35 border-indigo-500 dark:border-indigo-500/60 shadow-xs'
                                  : 'bg-gray-50/80 dark:bg-[#0d0d11] border-gray-200/70 dark:border-neutral-800/90 hover:border-indigo-300 dark:hover:border-neutral-700 md:hover:-translate-y-0.5'
                                }`}
                            >
                              <div
                                onClick={() => handleInsertUnitPrompt(u)}
                                className="cursor-pointer"
                              >
                                <div className="flex items-center justify-between gap-1.5">
                                  <p className="font-bold text-gray-900 dark:text-gray-100 text-xs">
                                    Unit {u.number}: {u.name}
                                  </p>
                                  <span className="text-[10px] px-2 py-0.2 rounded-full bg-gray-200/80 dark:bg-neutral-800 text-gray-600 dark:text-gray-300 font-semibold shrink-0">
                                    {topicsList.length}
                                  </span>
                                </div>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 mt-1 leading-relaxed">
                                  {topicsSummary || 'Core syllabus concepts and examination topics'}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-gray-200/60 dark:border-neutral-800">
                                <button
                                  onClick={() => handleExplainFullUnit(u)}
                                  disabled={loading}
                                  className="flex-1 py-1.5 px-2.5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] flex items-center justify-center gap-1 transition-colors shadow-2xs disabled:opacity-50 cursor-pointer"
                                  title="Prompt SANKALP AI to explain this complete unit from start to finish"
                                >
                                  <Sparkles className="w-3 h-3" />
                                  Explain Unit
                                </button>
                                <button
                                  onClick={() => handleInsertUnitPrompt(u)}
                                  className="py-1.5 px-2.5 rounded-full bg-gray-200/80 dark:bg-neutral-800 hover:bg-gray-300 dark:hover:bg-neutral-700 text-gray-700 dark:text-gray-200 font-semibold text-[10px] transition-colors cursor-pointer"
                                  title="Load full unit syllabus into chat box"
                                >
                                  Load Prompt
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-gray-400">No units defined for this subject.</p>
                    )}
                  </div>

                  {/* High Priority Topics */}
                  {subjectContext?.topics?.length > 0 && (
                    <div>
                      <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-gray-400 mb-2 flex items-center gap-1.5">
                        <Star className="w-3.5 h-3.5 text-amber-500" /> High-Yield Topics
                      </h3>
                      <div className="space-y-1.5">
                        {subjectContext.topics.slice(0, 5).map((t) => (
                          <div
                            key={t._id}
                            onClick={() => {
                              pendingPromptMetaRef.current = {
                                promptType: 'topic',
                                topicName: t.topic_name,
                              };
                              setInputValue(
                                `Explain "${t.topic_name}" for university exams (${marksFormat} marks). First define the core concept clearly with bold keywords, then thoroughly break down all its constituent parts, working mechanism, and derivations.`
                              );
                              if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                setContextPanelOpen(false);
                              }
                            }}
                            className="p-2.5 rounded-xl text-xs hover:bg-gray-100 dark:hover:bg-neutral-900 cursor-pointer flex items-center justify-between transition-colors border border-transparent dark:hover:border-neutral-800"
                          >
                            <span className="font-medium text-gray-700 dark:text-gray-300 truncate max-w-[180px]">
                              {t.topic_name}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold shrink-0">
                              {t.historical_appearances}x
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
                  {/* History Tab Controls: Search + Scope Switcher */}
                  <div className="p-3 border-b border-gray-100 dark:border-neutral-800/80 space-y-2.5 shrink-0">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        value={historySearch}
                        onChange={(e) => setHistorySearch(e.target.value)}
                        placeholder={
                          historyScopeTab === 'current'
                            ? 'Filter questions in this chat...'
                            : 'Search subjects or past questions...'
                        }
                        className="w-full pl-8.5 pr-7 py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500"
                      />
                      {historySearch && (
                        <button
                          type="button"
                          onClick={() => setHistorySearch('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                          aria-label="Clear search"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-1 p-1 rounded-xl md:rounded-full bg-gray-100 dark:bg-neutral-900 border border-transparent dark:border-neutral-800 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setHistoryScopeTab('current')}
                        className={`py-1 px-2 rounded-lg md:rounded-full transition-all cursor-pointer ${historyScopeTab === 'current'
                            ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-white shadow-2xs'
                            : 'text-gray-500 dark:text-gray-400'
                          }`}
                      >
                        This Chat ({userQCount})
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setHistoryScopeTab('subjects');
                          refreshSavedSubjects();
                        }}
                        className={`py-1 px-2 rounded-lg md:rounded-full transition-all cursor-pointer ${historyScopeTab === 'subjects'
                            ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-white shadow-2xs'
                            : 'text-gray-500 dark:text-gray-400'
                          }`}
                      >
                        All Subjects ({savedSubjectsList.length})
                      </button>
                    </div>
                    {historyScopeTab === 'current' && renderHistoryFilterChips()}
                  </div>

                  {/* Direct-Jump List */}
                  <div className="flex-1 overflow-y-auto p-3">
                    {historyScopeTab === 'current'
                      ? renderCurrentHistoryList()
                      : renderSavedSubjectsJumpList()}
                  </div>
                </div>
              )}
            </aside>
          </>
        )}
      </div>

      {/* Confirmation Dialog for Clearing Subject Chat */}
      <ConfirmDialog
        isOpen={confirmClearOpen}
        onClose={() => setConfirmClearOpen(false)}
        onConfirm={handleClearChat}
        title={`Clear Chat for ${selectedSubject?.name || 'Subject'}`}
        message={`Are you sure you want to clear your conversation for ${selectedSubject?.name || 'this subject'}? This will remove its messages from your browser's IndexedDB. Other subjects' chat histories will remain untouched.`}
        confirmText="Yes, Clear Subject Chat"
        isDestructive={true}
      />

      {/* Modal: Mentor Chat History & Direct Jump */}
      {historyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white dark:bg-[#09090b] rounded-3xl p-5 sm:p-6 shadow-2xl border border-gray-200 dark:border-neutral-800 animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between pb-3.5 border-b border-gray-100 dark:border-neutral-800 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl md:rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                  <History className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="md:font-display text-base font-bold text-gray-900 dark:text-gray-100">
                    Mentor History &amp; Direct Jump
                  </h3>
                  <p className="text-xs text-gray-500">
                    Click any question or saved subject to jump straight to that answer
                  </p>
                </div>
              </div>
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-900 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Tab Controls */}
            <div className="pt-3 pb-2 space-y-2.5 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  placeholder={
                    historyModalTab === 'current'
                      ? 'Search questions asked in this subject...'
                      : 'Search across saved subjects and questions...'
                  }
                  className="w-full pl-8.5 pr-8 py-2 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:border-indigo-500"
                />
                {historySearch && (
                  <button
                    type="button"
                    onClick={() => setHistorySearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl md:rounded-full bg-gray-100 dark:bg-neutral-900 border border-transparent dark:border-neutral-800 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setHistoryModalTab('current')}
                  className={`py-1.5 px-2.5 rounded-lg md:rounded-full transition-all cursor-pointer ${historyModalTab === 'current'
                      ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-white shadow-2xs'
                      : 'text-gray-500 dark:text-gray-400'
                    }`}
                >
                  This Chat Q&amp;A ({userQCount})
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryModalTab('subjects')}
                  className={`py-1.5 px-2.5 rounded-lg md:rounded-full transition-all cursor-pointer ${historyModalTab === 'subjects'
                      ? 'bg-white dark:bg-neutral-800 text-indigo-600 dark:text-white shadow-2xs'
                      : 'text-gray-500 dark:text-gray-400'
                    }`}
                >
                  All Subjects ({savedSubjectsList.length})
                </button>
              </div>
              {historyModalTab === 'current' && renderHistoryFilterChips()}
            </div>

            <div className="flex-1 overflow-y-auto py-2">
              {historyModalTab === 'current'
                ? renderCurrentHistoryList()
                : renderSavedSubjectsJumpList()}
            </div>

            <div className="pt-3 border-t border-gray-100 dark:border-neutral-800 flex justify-end shrink-0">
              <button
                onClick={() => setHistoryModalOpen(false)}
                className="px-5 py-2 text-xs font-bold rounded-full bg-gray-900 dark:bg-white text-white dark:text-gray-950 hover:bg-black transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offline AI Connect Modal */}
      {connectModalOpen && !isAiConnected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-[#09090b] rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-gray-100 dark:border-neutral-800 relative space-y-5 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setConnectModalOpen(false)}
              className="absolute top-4 right-4 p-2 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-900 transition-colors cursor-pointer"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl overflow-hidden bg-[#0b0d12] border border-indigo-500/35 flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
                <img src="/mascot/owl-avatar.jpg" alt="SANKALP AI" className="w-full h-full object-cover" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/50">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                    AI Offline
                  </span>
                </div>
                <h3 className="md:font-display text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100 mt-0.5 leading-snug">
                  Connect your AI With API
                </h3>
              </div>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              <p>
                To unlock <strong>SANKALP AI Exam Mentor</strong>, solve PYQs, and get high-scoring 2M, 5M, and 10M university answers, connect your free API key.
              </p>
              <div className="bg-gray-50 dark:bg-[#0f0f12] p-3.5 rounded-2xl border border-gray-100 dark:border-neutral-800 space-y-1.5 text-xs text-gray-600 dark:text-gray-300">
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Free Groq API Key (ultra-fast 500+ tokens/sec)</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>100% Free &mdash; no credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Stored securely in your private browser session</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2.5 pt-1">
              <button
                onClick={() => {
                  setConnectModalOpen(false);
                  navigate('/settings');
                }}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl md:rounded-full text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-600/20 transition-all cursor-pointer text-center"
              >
                <Settings className="w-4 h-4" />
                <span>Go to Settings</span>
                <ChevronRight className="w-4 h-4 ml-auto sm:ml-0" />
              </button>
              <button
                onClick={() => setConnectModalOpen(false)}
                className="w-full sm:w-auto px-5 py-3 rounded-2xl md:rounded-full text-xs font-semibold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200 transition-colors cursor-pointer text-center"
              >
                Maybe Later
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
