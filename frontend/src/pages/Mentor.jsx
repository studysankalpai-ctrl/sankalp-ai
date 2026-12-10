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
  MicOff,
  Paperclip,
  FileText,
  FileSpreadsheet,
  Presentation,
  Eye,
  ClipboardCheck,
  Globe,
} from 'lucide-react';
import { aiApi, publicApi } from '../lib/api';
import useAppStore from '../store/appStore';
import { LANGUAGES, ANSWER_STYLES, MENTOR_MARKS_OPTIONS } from '../lib/constants';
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
  getSubjectLocalDocs,
  saveSubjectLocalDocs,
  clearSubjectLocalDocs,
} from '../lib/mentorStorage';
import {
  processBrowserAttachment,
  formatFileSize,
} from '../lib/localAttachmentProcessor';
import { shareReportPdfOnWhatsApp } from '../lib/whatsappShare';
import WhatsAppIcon from '../components/common/WhatsAppIcon';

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

const DOC_TYPE_META = {
  pdf: {
    label: 'PDF',
    iconBg: 'bg-rose-500 text-white',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/70',
    Icon: FileText,
  },
  docx: {
    label: 'DOCX',
    iconBg: 'bg-sky-600 text-white',
    badgeBg: 'bg-sky-50 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 border-sky-200 dark:border-sky-800/70',
    Icon: FileText,
  },
  pptx: {
    label: 'PPTX',
    iconBg: 'bg-amber-500 text-white',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/70',
    Icon: Presentation,
  },
  xlsx: {
    label: 'XLSX',
    iconBg: 'bg-emerald-600 text-white',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/70',
    Icon: FileSpreadsheet,
  },
  text: {
    label: 'TEXT',
    iconBg: 'bg-slate-600 text-white',
    badgeBg: 'bg-slate-100 dark:bg-neutral-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-neutral-700',
    Icon: FileText,
  },
};

const UNIVERSAL_CHAT_ID = 'universal';
const UNIVERSAL_CHAT_META = {
  _id: UNIVERSAL_CHAT_ID,
  name: 'Universal Chat',
  code: 'ALL',
  units: [],
};

function getDocMeta(kind) {
  return DOC_TYPE_META[(kind || '').toLowerCase()] || DOC_TYPE_META.text;
}

function formatDocMetaLine(doc) {
  if (!doc) return '';
  const meta = getDocMeta(doc.kind);
  const parts = [doc.isScannedPdf ? 'Scanned PDF' : meta.label];
  if (doc.pageCount) {
    const unit = doc.kind === 'pptx' ? (doc.pageCount === 1 ? 'slide' : 'slides') : doc.kind === 'xlsx' ? (doc.pageCount === 1 ? 'sheet' : 'sheets') : 'p';
    parts.push(`${doc.pageCount} ${unit}`);
  }
  if (doc.wordCount > 0) {
    parts.push(
      doc.wordCount >= 1000 ? `${(doc.wordCount / 1000).toFixed(1)}k words` : `${doc.wordCount} words`
    );
  } else if (doc.size) {
    parts.push(formatFileSize(doc.size));
  }
  return parts.join(' \u2022 ');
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

  const hasSubjectDeepLink = Boolean(
    (initialSubjectId && initialSubjectId !== 'universal' && initialSubjectId !== 'general') ||
      initialTopic ||
      initialBookId ||
      initialLearnByBook ||
      searchParams.get('mode') === 'subject'
  );
  const [chatWindow, setChatWindow] = useState(hasSubjectDeepLink ? 'subject' : 'universal');
  const [connectModalOpen, setConnectModalOpen] = useState(
    !isAiConnected && searchParams.get('preview') !== 'true'
  );
  const [subjects, setSubjects] = useState([]);
  const [books, setBooks] = useState([]);
  const [learnByBook, setLearnByBook] = useState(initialLearnByBook || false);
  const [selectedBookId, setSelectedBookId] = useState(initialBookId || '');
  const [language, setLanguage] = useState('english');
  const [answerStyle, setAnswerStyle] = useState('exam');
  const [marksFormat, setMarksFormat] = useState(hasSubjectDeepLink ? 5 : null);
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
  const [localDocs, setLocalDocs] = useState([]);
  const [pendingImages, setPendingImages] = useState([]);
  const [followUpImages, setFollowUpImages] = useState([]);
  const [processingUpload, setProcessingUpload] = useState(false);
  const [isDragActive, setIsDragActive] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const fileInputRef = useRef(null);
  const chatInputRef = useRef(null);

  const openDocPreview = useCallback(
    (docOrAtt) => {
      if (!docOrAtt) return;
      const fullDoc =
        localDocs.find((d) => d.id === docOrAtt.id || d.name === docOrAtt.name) || docOrAtt;
      setPreviewDoc(fullDoc);
    },
    [localDocs]
  );
  const [speechState, setSpeechState] = useState({
    isPlaying: false,
    isPaused: false,
    activeMessageId: null,
    rate: 1.0,
  });
  const messagesEndRef = useRef(null);
  const chatFeedRef = useRef(null);
  const controlsScrollRef = useRef(null);
  const messageRefs = useRef({});
  const pendingJumpRef = useRef(null);
  const pendingPromptMetaRef = useRef(null);
  const highlightTimerRef = useRef(null);
  const suppressAutoScrollRef = useRef(false);
  const prevMsgCountRef = useRef(0);
  const initialSubjectAppliedRef = useRef(false);

  // Voice Typing (Speech-to-Text Dictation) State & Refs
  const [isListening, setIsListening] = useState(false);
  const [interimVoiceText, setInterimVoiceText] = useState('');
  const voiceRecognitionRef = useRef(null);
  const voiceActiveRef = useRef(false);
  const voiceRestartTimerRef = useRef(null);

  // Smoothly auto-size chat composer height without ugly mobile scrollbars
  useEffect(() => {
    const el = chatInputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextHeight = Math.min(el.scrollHeight, 128);
    el.style.height = `${nextHeight}px`;
    el.style.overflowY = el.scrollHeight > 128 ? 'auto' : 'hidden';
  }, [inputValue]);

  const isUniversalMode = chatWindow === 'universal';
  const activeChatSubject = isUniversalMode
    ? UNIVERSAL_CHAT_META
    : selectedSubject || UNIVERSAL_CHAT_META;
  const activeChatId = isUniversalMode
    ? UNIVERSAL_CHAT_ID
    : selectedSubject?._id || UNIVERSAL_CHAT_ID;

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
  }, [chatWindow, selectedSubject, subjects.length, books.length, isAiConnected, messages.length, contextPanelOpen]);

  // Register Expressive Speech Listener & Voice Typing Cleanup
  useEffect(() => {
    registerSpeechListener((st) => setSpeechState(st));
    return () => {
      stopSpeech();
      unregisterSpeechListener();
      voiceActiveRef.current = false;
      if (voiceRestartTimerRef.current) clearTimeout(voiceRestartTimerRef.current);
      if (voiceRecognitionRef.current) {
        try {
          voiceRecognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  const stopVoiceTyping = useCallback((commitInterim = true) => {
    voiceActiveRef.current = false;
    if (voiceRestartTimerRef.current) clearTimeout(voiceRestartTimerRef.current);
    if (voiceRecognitionRef.current) {
      try {
        voiceRecognitionRef.current.stop();
      } catch {}
      voiceRecognitionRef.current = null;
    }
    if (commitInterim) {
      setInterimVoiceText((prevInterim) => {
        const cleaned = prevInterim.trim();
        if (cleaned) {
          setInputValue((prevInput) => (prevInput ? `${prevInput.trimEnd()} ${cleaned}` : cleaned));
        }
        return '';
      });
    } else {
      setInterimVoiceText('');
    }
    setIsListening(false);
  }, []);

  const startVoiceTyping = useCallback(() => {
    const SpeechRecognition =
      typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRecognition) {
      toast.error('Voice typing is not supported in this browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    stopSpeech();
    voiceActiveRef.current = true;
    if (voiceRestartTimerRef.current) clearTimeout(voiceRestartTimerRef.current);

    try {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;

      if (language === 'hindi' || language === 'hinglish') {
        rec.lang = 'hi-IN';
      } else {
        const deviceLang = (typeof navigator !== 'undefined' && navigator.language) || 'en-IN';
        rec.lang = deviceLang.startsWith('en') ? deviceLang : 'en-IN';
      }

      rec.onstart = () => {
        setIsListening(true);
      };

      rec.onresult = (event) => {
        let finalStr = '';
        let interimStr = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          if (item.isFinal) {
            finalStr += item[0].transcript + ' ';
          } else {
            interimStr += item[0].transcript;
          }
        }
        const cleanedFinal = finalStr.trim();
        if (cleanedFinal) {
          setInputValue((prev) => (prev ? `${prev.trimEnd()} ${cleanedFinal}` : cleanedFinal));
        }
        setInterimVoiceText(interimStr);
      };

      rec.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return;
        console.warn('[Mentor Voice Typing]:', e.error);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          voiceActiveRef.current = false;
          setIsListening(false);
          setInterimVoiceText('');
          toast.error('Microphone access denied. Enable mic permission in browser settings.');
        }
      };

      rec.onend = () => {
        if (!voiceActiveRef.current) {
          setIsListening(false);
          return;
        }
        // Gracefully keep listening across natural thinking pauses
        if (voiceRestartTimerRef.current) clearTimeout(voiceRestartTimerRef.current);
        voiceRestartTimerRef.current = setTimeout(() => {
          if (voiceActiveRef.current) {
            try {
              rec.start();
            } catch {
              voiceActiveRef.current = false;
              setIsListening(false);
            }
          }
        }, 250);
      };

      voiceRecognitionRef.current = rec;
      rec.start();
      toast.success('Listening... Speak your question clearly', { id: 'mentor-voice', duration: 1800 });
    } catch (err) {
      console.error('Voice typing start failed:', err);
      voiceActiveRef.current = false;
      setIsListening(false);
      toast.error('Could not start microphone. Please try again.');
    }
  }, [language]);

  const toggleVoiceTyping = useCallback(() => {
    if (isListening) {
      stopVoiceTyping(true);
    } else {
      startVoiceTyping();
    }
  }, [isListening, startVoiceTyping, stopVoiceTyping]);

  // Automatically show connect popup when visiting SANKALP AI while offline
  useEffect(() => {
    if (!isAiConnected && searchParams.get('preview') !== 'true') {
      setConnectModalOpen(true);
    }
  }, [isAiConnected, searchParams]);

  // Helper to build initial welcome message tailored to active chat window
  const getSubjectWelcome = (subj, universal = isUniversalMode) => {
    if (universal) {
      return {
        id: 'welcome',
        role: 'assistant',
        timestamp: new Date().toISOString(),
        content: `Hi! Welcome to **SANKALP Universal Chat** — ask doubts on any topic, attach any PDF or photo to solve or evaluate, or switch to **Subject Chat** above for syllabus-wise prep.`,
      };
    }

    return {
      id: 'welcome',
      role: 'assistant',
      timestamp: new Date().toISOString(),
      content: `Hi! Ready to help with **${subj ? subj.name : 'this subject'}** (${subj?.code || 'SANKALP'}) — ask any topic, pick **No Marks** or **2M–15M** above, or attach files/photos to solve or evaluate.`,
    };
  };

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
          if (initialSubjectId && initialSubjectId !== 'universal' && initialSubjectId !== 'general' && !initialSubjectAppliedRef.current) {
            const found = list.find((s) => s._id === initialSubjectId);
            if (found) {
              initialSubjectAppliedRef.current = true;
              setSelectedSubject(found);
              setChatWindow('subject');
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

  // Load books for active subject (cleared cleanly when in Universal Chat)
  useEffect(() => {
    setSelectedUnitNumber(null);
    if (isUniversalMode || !selectedSubject?._id) {
      setBooks([]);
      setLearnByBook(false);
      return;
    }
    async function loadBooks() {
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
  }, [selectedSubject?._id, isUniversalMode]);

  // Load chat history & browser-only local files for active chat window (Universal or Subject)
  useEffect(() => {
    let isCancelled = false;
    async function loadChat() {
      const targetId = activeChatId;
      prevMsgCountRef.current = 0;
      messageRefs.current = {};
      setHighlightedRange(null);
      setPendingImages([]);
      setFollowUpImages([]);
      stopVoiceTyping(false);
      setDbLoading(true);
      try {
        const [saved, savedDocs] = await Promise.all([
          getSubjectChat(targetId),
          getSubjectLocalDocs(targetId),
        ]);
        if (!isCancelled) {
          const freshWelcome = getSubjectWelcome(activeChatSubject, isUniversalMode);
          if (saved && saved.length > 0) {
            const hydrated =
              saved[0]?.id === 'welcome'
                ? [freshWelcome, ...saved.slice(1)]
                : saved;
            setMessages(hydrated);
          } else {
            setMessages([freshWelcome]);
          }
          setLocalDocs(Array.isArray(savedDocs) ? savedDocs : []);
        }
      } catch (err) {
        console.error('Failed to load chat from IndexedDB:', err);
        if (!isCancelled) {
          setMessages([getSubjectWelcome(activeChatSubject, isUniversalMode)]);
          setLocalDocs([]);
        }
      } finally {
        if (!isCancelled) setDbLoading(false);
      }
    }

    loadChat();
    return () => {
      isCancelled = true;
    };
  }, [activeChatId, isUniversalMode]);

  // Load subject context when in Subject Chat mode
  useEffect(() => {
    async function loadContext() {
      if (isUniversalMode || !selectedSubject) {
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

  // Scroll ONLY the internal chat feed container cleanly (never hijacking outer AppLayout / window scrollIntoView)
  const scrollChatToBottom = useCallback((smooth = true) => {
    const container = chatFeedRef.current;
    if (!container) return;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, []);

  // Trigger scroll-and-highlight to a specific message ID strictly inside chatFeedRef
  const performJumpToMessage = useCallback((msgId, replyId = null) => {
    if (!msgId) return false;
    const targetKey = String(msgId);
    const el = messageRefs.current[targetKey];
    const container = chatFeedRef.current;
    if (!el || !container) return false;

    const topOffset =
      el.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop - 12;
    container.scrollTo({ top: Math.max(0, topOffset), behavior: 'smooth' });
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
      scrollChatToBottom(true);
    }
    prevMsgCountRef.current = messages.length;
    suppressAutoScrollRef.current = false;
  }, [messages, dbLoading, performJumpToMessage, scrollChatToBottom]);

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

  // Handle local PDF/Image/Text selection in browser (zero server upload)
  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (files.length === 0) return;

    const currentSubjectId = activeChatId;
    setProcessingUpload(true);
    const toastId = toast.loading(
      files.length === 1 ? `Reading "${files[0].name}" locally...` : `Processing ${files.length} files locally...`
    );

    try {
      const processed = [];
      for (const file of files.slice(0, 5)) {
        const item = await processBrowserAttachment(file);
        processed.push(item);
      }

      const newImages = processed.filter((p) => p.kind === 'image');
      const newDocs = processed.filter((p) => p.kind !== 'image');

      if (newImages.length > 0) {
        setPendingImages((prev) => [...prev, ...newImages].slice(0, 5));
        setFollowUpImages([]);
      }

      if (newDocs.length > 0) {
        setLocalDocs((prev) => {
          const updated = [...prev, ...newDocs].slice(-4);
          saveSubjectLocalDocs(currentSubjectId, updated);
          return updated;
        });
      }

      const scannedWarnings = newDocs.filter((d) => d.isScannedPdf).length;
      if (scannedWarnings > 0) {
        toast.success('Scanned PDF prepared with page vision previews (saved in browser only)', { id: toastId });
      } else {
        toast.success(
          `Loaded ${processed.length} ${processed.length === 1 ? 'file' : 'files'} in your browser`,
          { id: toastId }
        );
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to read file in browser', { id: toastId });
    } finally {
      setProcessingUpload(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveLocalDoc = async (docId) => {
    const currentSubjectId = activeChatId;
    const updated = localDocs.filter((d) => d.id !== docId);
    setLocalDocs(updated);
    await saveSubjectLocalDocs(currentSubjectId, updated);
  };

  const handleRemovePendingImage = (imgId) => {
    setPendingImages((prev) => prev.filter((img) => img.id !== imgId));
  };

  const handleRemoveFollowUpImage = (imgId) => {
    setFollowUpImages((prev) => prev.filter((img) => img.id !== imgId));
  };

  const handlePasteAttachments = (e) => {
    const items = Array.from(e.clipboardData?.items || []);
    const files = items
      .filter((item) => item.kind === 'file')
      .map((item) => item.getAsFile())
      .filter(Boolean);
    if (files.length > 0) {
      e.preventDefault();
      handleFilesSelected(files);
    }
  };

  const handleDropAttachments = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    const files = Array.from(e.dataTransfer?.files || []);
    if (files.length > 0) {
      handleFilesSelected(files);
    }
  };

  // Send message and persist to IndexedDB (with Browser-Only Attachments + Optional Cache)
  const executePrompt = async (promptText, options = {}) => {
    const effectiveAnswerStyle = options.answerStyleOverride || answerStyle;
    const effectiveMarks = options.marksOverride !== undefined ? options.marksOverride : marksFormat;
    const hasPendingImages = pendingImages.length > 0;
    const hasLocalDocs = localDocs.length > 0;

    let cleanPrompt = (promptText || '').trim();
    if (!cleanPrompt && (hasPendingImages || hasLocalDocs)) {
      cleanPrompt =
        effectiveAnswerStyle === 'evaluate'
          ? 'Evaluate and grade my uploaded answer/solution carefully with mistakes, missing points, and improved answer.'
          : 'Read my uploaded file(s)/image(s) carefully and answer or solve them clearly.';
    }

    if (!cleanPrompt || loading || processingUpload) return;

    if (!isAiConnected) {
      setConnectModalOpen(true);
      toast.error('Connect your AI API key in Settings to activate SANKALP AI');
      return;
    }

    const forceFresh = options.forceFresh || false;
    const currentSubjectId = activeChatId;
    const targetSubjectObj = activeChatSubject;

    // Collect ephemeral images from pending queue, follow-up photo context, or scanned/diagram PDF pages
    const activeTurnImages = pendingImages.length > 0 ? pendingImages : followUpImages;
    const scannedPdfImages = localDocs.flatMap((d) =>
      Array.isArray(d.scannedPageImages) ? d.scannedPageImages : []
    );
    const attachedImagesForApi = [
      ...activeTurnImages.map((img) => ({ name: img.name, dataUrl: img.dataUrl })),
      ...scannedPdfImages,
    ].slice(0, 5);

    const uploadedDocsForApi = localDocs.map((d) => ({
      id: d.id,
      name: d.name,
      kind: d.kind,
      pageCount: d.pageCount,
      wordCount: d.wordCount || 0,
      extractedText: d.extractedText,
    }));

    // Compact metadata stored only inside browser IndexedDB chat history
    const messageAttachments = [
      ...pendingImages.map((img) => ({
        id: img.id,
        kind: 'image',
        name: img.name,
        size: img.size,
        previewUrl: img.previewUrl || img.dataUrl,
      })),
      ...(hasPendingImages || hasLocalDocs || options.includeDocChips
        ? localDocs.map((d) => ({
            id: d.id,
            kind: d.kind,
            name: d.name,
            pageCount: d.pageCount,
            wordCount: d.wordCount || 0,
            isScannedPdf: !!d.isScannedPdf,
            size: d.size,
            previewUrl: d.previewUrl || null,
          }))
        : []),
    ];

    const userMsg = {
      id: Date.now().toString(),
      role: 'user',
      content: cleanPrompt,
      timestamp: new Date().toISOString(),
      marksFormat: effectiveMarks,
      answerStyle: effectiveAnswerStyle,
      language,
      ...(messageAttachments.length > 0 ? { attachments: messageAttachments } : {}),
      ...(options.promptType ? { promptType: options.promptType } : {}),
      ...(options.unitNumber != null ? { unitNumber: options.unitNumber } : {}),
      ...(options.unitName ? { unitName: options.unitName } : {}),
      ...(options.topicName ? { topicName: options.topicName } : {}),
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInputValue('');
    if (pendingImages.length > 0) {
      setFollowUpImages(pendingImages.slice(0, 2));
      setPendingImages([]);
    }
    setLoading(true);

    // Save user message immediately to IndexedDB
    await persistSubjectMessages(currentSubjectId, targetSubjectObj, newMessages);

    const hasAttachmentsContext = uploadedDocsForApi.length > 0 || attachedImagesForApi.length > 0;
    const marksBadgeText = effectiveMarks ? `${effectiveMarks} Marks` : 'Open Answer';

    // Compute deterministic cache key for text-only academic queries
    const cacheKey = buildResponseCacheKey({
      subjectId: currentSubjectId,
      unitNumber: isUniversalMode ? null : selectedUnitNumber,
      marksFormat: effectiveMarks,
      answerStyle: effectiveAnswerStyle,
      language,
      learnByBook: isUniversalMode ? false : learnByBook,
      bookId: isUniversalMode ? '' : selectedBookId,
      prompt: cleanPrompt,
    });

    // 1. Check local IndexedDB response cache first when no uploaded files/images are active
    if (!forceFresh && !hasAttachmentsContext) {
      try {
        const cached = await getCachedResponse(cacheKey);
        if (cached && cached.content) {
          const activeBook = isUniversalMode ? null : books.find((b) => b._id === selectedBookId);
          const assistantMsg = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: cached.content,
            timestamp: cached.savedAt || new Date().toISOString(),
            marksFormat: effectiveMarks,
            answerStyle: effectiveAnswerStyle,
            learnByBook: Boolean(!isUniversalMode && learnByBook),
            bookTitle: activeBook?.title || null,
            isCached: true,
            cacheKey,
            cachedPrompt: cleanPrompt,
          };

          const finalMessages = [...newMessages, assistantMsg];
          setMessages(finalMessages);
          await persistSubjectMessages(currentSubjectId, targetSubjectObj, finalMessages);

          // Save to local study history
          const historyItem = {
            title: userMsg.content.substring(0, 45),
            subtitle: `${targetSubjectObj?.name || 'Universal Chat'} • ${marksBadgeText} (Cached)`,
            link: isUniversalMode ? '/mentor' : `/mentor?subjectId=${currentSubjectId}`,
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
        subjectId: isUniversalMode ? null : selectedSubject?._id,
        language,
        answerStyle: effectiveAnswerStyle,
        marksFormat: effectiveMarks,
        messages: apiMessages,
        learnByBook: isUniversalMode ? false : learnByBook,
        bookId: isUniversalMode ? '' : selectedBookId,
        uploadedDocs: uploadedDocsForApi,
        attachedImages: attachedImagesForApi,
      });

      if (res.data?.success) {
        const activeBook = isUniversalMode ? null : books.find((b) => b._id === selectedBookId);
        const content = res.data.data.message.content;
        const assistantMsg = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content,
          timestamp: new Date().toISOString(),
          marksFormat: effectiveMarks,
          answerStyle: effectiveAnswerStyle,
          learnByBook: Boolean(!isUniversalMode && learnByBook),
          bookTitle: activeBook?.title || null,
          isCached: false,
          ...(hasAttachmentsContext ? {} : { cacheKey, cachedPrompt: cleanPrompt }),
        };

        const finalMessages = [...newMessages, assistantMsg];
        setMessages(finalMessages);

        // Save updated conversation to IndexedDB
        await persistSubjectMessages(currentSubjectId, targetSubjectObj, finalMessages);

        // Persist text-only responses to IndexedDB cache for instant re-retrieval
        if (!hasAttachmentsContext) {
          await saveCachedResponse(cacheKey, {
            content,
            model: res.data.data.model,
            savedAt: new Date().toISOString(),
          }, currentSubjectId);
        }

        // Save to local study history
        const historyItem = {
          title: userMsg.content.substring(0, 45),
          subtitle: `${targetSubjectObj?.name || 'Universal Chat'} • ${
            effectiveAnswerStyle === 'evaluate' ? 'Evaluated' : marksBadgeText
          }`,
          link: isUniversalMode ? '/mentor' : `/mentor?subjectId=${currentSubjectId}`,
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
      await persistSubjectMessages(currentSubjectId, targetSubjectObj, finalMessages);
    } finally {
      setLoading(false);
    }
  };

  const handleSendMessage = () => {
    const trailingVoice = interimVoiceText.trim();
    const combinedPrompt = trailingVoice
      ? inputValue.trim()
        ? `${inputValue.trim()} ${trailingVoice}`
        : trailingVoice
      : inputValue;

    if (isListening) {
      stopVoiceTyping(false);
    }

    const trimmed = combinedPrompt.trim();
    if (!trimmed && pendingImages.length === 0 && localDocs.length === 0) return;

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

    if (localDocs.length > 0) {
      meta.includeDocChips = true;
    }
    executePrompt(combinedPrompt, meta);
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

  // Clear chat & browser-stored files for current active chat window only
  const handleClearChat = async () => {
    const currentSubjectId = activeChatId;
    await clearSubjectChat(currentSubjectId);
    await clearSubjectLocalDocs(currentSubjectId);
    setMessages([getSubjectWelcome(activeChatSubject, isUniversalMode)]);
    setLocalDocs([]);
    setPendingImages([]);
    setFollowUpImages([]);
    setHighlightedRange(null);
    refreshSavedSubjects();
    toast.success(`Chat & browser files cleared for ${activeChatSubject?.name || 'this chat'}`);
  };

  const [exportingPdf, setExportingPdf] = useState(false);
  const [sharingWhatsapp, setSharingWhatsapp] = useState(false);

  // Export current chat transcript to PDF
  const handleExportChat = async () => {
    if (userQCount === 0) return;
    setExportingPdf(true);
    const toastId = toast.loading('Generating Mentorship Transcript PDF...');
    try {
      await exportChatToPdf(
        activeChatSubject?.name || 'Universal Chat',
        activeChatSubject?.code || 'ALL',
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

  // Share current chat transcript PDF via WhatsApp
  const handleShareChatWhatsApp = async () => {
    if (userQCount === 0 || sharingWhatsapp) return;
    setSharingWhatsapp(true);
    try {
      await shareReportPdfOnWhatsApp(() =>
        exportChatToPdf(
          activeChatSubject?.name || 'Universal Chat',
          activeChatSubject?.code || 'ALL',
          messages,
          { returnArtifact: true }
        )
      );
    } finally {
      setSharingWhatsapp(false);
    }
  };

  // Open all chats / Q&A history modal
  const handleOpenHistoryModal = async (preferredTab = 'current') => {
    try {
      const chats = await getAllSubjectChats();
      setSavedSubjectsList(chats);
      const hasCurrentQs = messages.some((m) => m.role === 'user');
      const nextTab = preferredTab === 'subjects' || !hasCurrentQs ? 'subjects' : 'current';
      setHistoryModalTab(nextTab);
      setHistoryTypeFilter('all');
      setHistorySearch('');
      setExpandedHistorySubjectId(activeChatId);
      setHistoryModalOpen(true);
    } catch (err) {
      toast.error('Failed to retrieve saved subject chats');
    }
  };

  // Delete chat history & browser-stored files for a specific chat from modal
  const handleDeleteFromHistory = async (subId, subName, e) => {
    e.stopPropagation();
    await clearSubjectChat(subId);
    await clearSubjectLocalDocs(subId);
    setSavedSubjectsList((prev) => prev.filter((item) => item.subject_id !== subId));
    if (activeChatId === subId) {
      setMessages([getSubjectWelcome(activeChatSubject, isUniversalMode)]);
      setLocalDocs([]);
      setPendingImages([]);
      setFollowUpImages([]);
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

  // Switch to any saved chat window (Universal or Subject across semesters) & optionally jump to a specific Q&A
  const handleSelectSubjectFromHistory = async (subId, item = null, promptItem = null) => {
    const activeSubId = activeChatId;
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

    if (subId === UNIVERSAL_CHAT_ID || subId === 'general') {
      if (promptItem?.id) {
        pendingJumpRef.current = { msgId: promptItem.id, replyId: promptItem.replyId || null };
      }
      setLearnByBook(false);
      setChatWindow('universal');
      setHistoryModalOpen(false);
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setContextPanelOpen(false);
      }
      toast.success(
        promptItem
          ? `Jumped to Q${promptItem.qNumber} in Universal Chat`
          : 'Switched to Universal Chat'
      );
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
    setChatWindow('subject');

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
      subject: activeChatSubject?.name || 'Universal Chat',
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
      await persistSubjectMessages(activeChatId, activeChatSubject, updated);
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
      const topic = prevUserMsg ? prevUserMsg.content : activeChatSubject?.name || 'Academic Concept';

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
        await persistSubjectMessages(activeChatId, activeChatSubject, updated);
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

  // Count user questions & build prompt jump index for this active chat window
  const currentChatPrompts = useMemo(
    () => extractPromptSummaries(messages, isUniversalMode ? [] : selectedSubject?.units || []),
    [messages, isUniversalMode, selectedSubject?.units]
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
          const isCurrent = activeChatId === item.subject_id;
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
              value={isUniversalMode ? UNIVERSAL_CHAT_ID : selectedSubject?._id || UNIVERSAL_CHAT_ID}
              onChange={(e) => {
                const val = e.target.value;
                if (val === UNIVERSAL_CHAT_ID) {
                  setChatWindow('universal');
                  setLearnByBook(false);
                } else {
                  const s = subjects.find((x) => x._id === val);
                  if (s) setSelectedSubject(s);
                  setChatWindow('subject');
                }
              }}
              aria-label="Select Universal Chat or Subject Chat"
              className="min-w-0 flex-1 bg-transparent text-xs font-extrabold text-gray-950 dark:text-white focus:outline-none truncate pr-1"
            >
              <option value={UNIVERSAL_CHAT_ID} className="dark:bg-neutral-950 text-sky-600 dark:text-sky-400 font-bold">
                Universal Chat (All Topics &amp; Files)
              </option>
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
              <span>{marksFormat ? `${marksFormat}M` : 'No Marks'}</span>
              <ChevronDown className={`w-3 h-3 transition-transform ${mobileControlsOpen ? 'rotate-180' : ''}`} />
            </button>

            <button
              type="button"
              onClick={() => setAnswerStyle((prev) => (prev === 'evaluate' ? 'exam' : 'evaluate'))}
              className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                answerStyle === 'evaluate'
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-gray-50 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300'
              }`}
              title={answerStyle === 'evaluate' ? 'Evaluate Mode ON (click to switch back)' : 'Switch to Evaluate Answer Mode'}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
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
              {MENTOR_MARKS_OPTIONS.map((m) => (
                <button
                  key={m === null ? 'no-marks' : m}
                  type="button"
                  onClick={() => setMarksFormat(m)}
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold transition-all cursor-pointer ${
                    marksFormat === m
                      ? 'bg-sky-600 text-white shadow-2xs'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  {m === null ? 'No Marks' : `${m}M`}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setAnswerStyle((prev) => (prev === 'evaluate' ? 'exam' : 'evaluate'))}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold border shrink-0 cursor-pointer ${
                answerStyle === 'evaluate'
                  ? 'bg-emerald-600 border-emerald-500 text-white'
                  : 'bg-gray-50 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              <ClipboardCheck className="w-3 h-3" />
              <span>{answerStyle === 'evaluate' ? 'Evaluate ON' : 'Evaluate'}</span>
            </button>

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

            {/* Quick Window Switcher inside Mobile Strip */}
            <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-neutral-900 p-0.5 rounded-full border border-gray-200/80 dark:border-neutral-800 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setChatWindow('universal');
                  setLearnByBook(false);
                }}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold transition-all cursor-pointer ${
                  isUniversalMode ? 'bg-sky-600 text-white shadow-2xs' : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <Globe className="w-3 h-3" />
                <span>Universal</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!selectedSubject && subjects.length > 0) setSelectedSubject(subjects[0]);
                  setChatWindow('subject');
                }}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold transition-all cursor-pointer ${
                  !isUniversalMode
                    ? 'bg-gray-950 dark:bg-white text-white dark:text-black shadow-2xs'
                    : 'text-gray-600 dark:text-gray-400'
                }`}
              >
                <BookOpen className="w-3 h-3" />
                <span>Subject</span>
              </button>
            </div>

            {!isUniversalMode && selectedSubject?.units?.length > 0 && (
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
              onClick={handleShareChatWhatsApp}
              disabled={userQCount === 0 || sharingWhatsapp}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white text-[10.5px] font-bold disabled:opacity-40 shrink-0 cursor-pointer"
              title="Share AI Mentor Transcript PDF on WhatsApp"
            >
              {sharingWhatsapp ? <Loader2 className="w-3 h-3 animate-spin" /> : <WhatsAppIcon className="w-3 h-3" />}
              <span>Share</span>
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
          {/* Chat Window Switcher: Universal Chat (Default) vs Subject Chat */}
          <div className="flex items-center gap-0.5 p-0.5 rounded-xl md:rounded-full bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shrink-0">
            <button
              type="button"
              onClick={() => {
                setChatWindow('universal');
                setLearnByBook(false);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 md:px-3 py-1 rounded-lg md:rounded-full text-xs font-bold transition-all cursor-pointer ${
                isUniversalMode
                  ? 'bg-sky-600 text-white shadow-2xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
              title="Universal Chat Window — Default open workspace for any topic, PDF, or question"
            >
              <Globe className="w-3.5 h-3.5 shrink-0" />
              <span>Universal Chat</span>
            </button>
            <button
              type="button"
              onClick={() => {
                if (!selectedSubject && subjects.length > 0) {
                  setSelectedSubject(subjects[0]);
                }
                setChatWindow('subject');
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 md:px-3 py-1 rounded-lg md:rounded-full text-xs font-bold transition-all cursor-pointer ${
                !isUniversalMode
                  ? 'bg-gray-950 dark:bg-white text-white dark:text-black shadow-2xs'
                  : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
              }`}
              title="Subject Chat Window — Pick any subject below for syllabus & textbook prep"
            >
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>Subject Chat</span>
            </button>
          </div>

          {/* Subject Selector (Switches smoothly into Subject Chat when a subject is selected) */}
          <div className="flex items-center gap-1.5 px-2.5 md:px-3 py-1.5 rounded-xl md:rounded-full bg-gray-50 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shrink-0">
            <BookOpen className={`w-3.5 h-3.5 ${isUniversalMode ? 'text-gray-400' : 'text-sky-600 dark:text-sky-400'}`} />
            <select
              value={isUniversalMode ? UNIVERSAL_CHAT_ID : selectedSubject?._id || UNIVERSAL_CHAT_ID}
              onChange={(e) => {
                const val = e.target.value;
                if (val === UNIVERSAL_CHAT_ID) {
                  setChatWindow('universal');
                  setLearnByBook(false);
                } else {
                  const s = subjects.find((x) => x._id === val);
                  if (s) setSelectedSubject(s);
                  setChatWindow('subject');
                }
              }}
              aria-label="Select chat window or subject"
              className="bg-transparent font-semibold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer max-w-[155px] sm:max-w-[220px] truncate"
            >
              <option value={UNIVERSAL_CHAT_ID} className="dark:bg-neutral-950 text-sky-600 dark:text-sky-400 font-bold">
                Select Subject (Universal Active)
              </option>
              {subjects.map((s) => (
                <option key={s._id} value={s._id} className="dark:bg-neutral-950 text-gray-900 dark:text-gray-100">
                  {s.code} - {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Unit Focus Selector (Subject Chat Mode only) */}
          {!isUniversalMode && selectedSubject?.units?.length > 0 && (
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

          {/* Marks Format (Includes No Marks / Auto Option) */}
          <div className="flex items-center gap-0.5 bg-gray-100/80 dark:bg-neutral-900 p-1 rounded-xl md:rounded-full border border-gray-200 dark:border-neutral-800">
            {MENTOR_MARKS_OPTIONS.map((m) => (
              <button
                key={m === null ? 'no-marks' : m}
                onClick={() => setMarksFormat(m)}
                title={m === null ? 'Answer naturally without fixed mark length' : `${m}-Mark answer structure`}
                className={`px-2 md:px-2.5 py-0.5 rounded-lg md:rounded-full text-xs font-bold transition-all cursor-pointer ${marksFormat === m
                    ? 'bg-sky-600 text-white shadow-2xs'
                    : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
              >
                {m === null ? 'No Marks' : `${m}M`}
              </button>
            ))}
          </div>

          {/* 1-Click Evaluate / Grade Answer Toggle */}
          <button
            type="button"
            onClick={() => setAnswerStyle((prev) => (prev === 'evaluate' ? 'exam' : 'evaluate'))}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl md:rounded-full text-xs font-bold border transition-all cursor-pointer ${answerStyle === 'evaluate'
                ? 'bg-emerald-600 border-emerald-500 text-white shadow-xs'
                : 'bg-gray-50 dark:bg-neutral-900 border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800'
              }`}
            title="Evaluate & grade your handwritten/uploaded answer with examiner score and missing points"
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{answerStyle === 'evaluate' ? 'Evaluate ON' : 'Evaluate'}</span>
          </button>

          {/* Learn by Book Mode Pill (Subject Chat Mode only) */}
          {!isUniversalMode && books.length > 0 && (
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

          {/* Share Transcript PDF on WhatsApp */}
          <button
            type="button"
            onClick={handleShareChatWhatsApp}
            disabled={userQCount === 0 || sharingWhatsapp}
            className="p-1.5 sm:px-2.5 md:px-3 sm:py-1.5 rounded-xl md:rounded-full bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-bold disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Share this subject's chat transcript PDF on WhatsApp"
          >
            {sharingWhatsapp ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <WhatsAppIcon className="w-3.5 h-3.5" />
            )}
            <span className="hidden xl:inline">Share PDF</span>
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
            <span className="hidden sm:inline">{isUniversalMode ? 'Subjects Hub' : 'Syllabus'}</span>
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
        {/* Chat Stream (Supports Drag & Drop of PDFs / Images) */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!isDragActive) setIsDragActive(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              setIsDragActive(false);
            }
          }}
          onDrop={handleDropAttachments}
          className="flex-1 min-w-0 flex flex-col h-full bg-[#F7F8FC] dark:bg-black relative overflow-hidden"
        >
          {isDragActive && (
            <div className="absolute inset-3 z-30 rounded-3xl border-2 border-dashed border-sky-500 bg-sky-50/90 dark:bg-sky-950/85 backdrop-blur-xs flex flex-col items-center justify-center gap-2 text-center p-6 pointer-events-none">
              <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center shadow-lg">
                <Paperclip className="w-6 h-6" />
              </div>
              <p className="text-sm font-extrabold text-gray-950 dark:text-white">
                Drop PDF or Image Here
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-300">
                Processed locally and stored only inside your browser
              </p>
            </div>
          )}
          {dbLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex flex-col items-center gap-2 text-gray-400 text-xs">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                <span>Loading subject chat from IndexedDB...</span>
              </div>
            </div>
          ) : (
            <div ref={chatFeedRef} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain p-2 md:p-6 w-full">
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
                      className={`scroll-mt-3 flex gap-2.5 sm:gap-3.5 w-full transition-colors duration-300 ${isUser ? 'justify-end' : 'justify-start'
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
                              {msg.answerStyle === 'evaluate'
                                ? 'Evaluated'
                                : msg.marksFormat
                                  ? `${msg.marksFormat}M`
                                  : 'No Marks'}
                            </span>
                          </div>
                        )}
                        {/* Meta header for user message */}
                        {isUser && (
                          <div className="flex items-center gap-2 mb-1 text-[10px] sm:text-[11px] text-neutral-300 dark:text-neutral-600">
                            <span className="font-bold">
                              {msg.answerStyle === 'evaluate'
                                ? 'Evaluate Mode'
                                : msg.marksFormat
                                  ? `${msg.marksFormat} Marks Target`
                                  : 'Open Answer'}
                            </span>
                            <span>&bull;</span>
                            <span className="capitalize">{msg.language || 'English'}</span>
                          </div>
                        )}

                        {isUser ? (
                          <div className="space-y-2">
                            {Array.isArray(msg.attachments) && msg.attachments.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {msg.attachments.map((att) => {
                                  if (att.kind === 'image' && att.previewUrl) {
                                    return (
                                      <button
                                        key={att.id}
                                        type="button"
                                        onClick={() => setLightboxImage({ src: att.previewUrl, name: att.name })}
                                        className="group relative rounded-2xl overflow-hidden border border-white/20 dark:border-black/15 bg-black/20 dark:bg-black/5 cursor-zoom-in shadow-xs"
                                        title={`Inspect ${att.name}`}
                                      >
                                        <img
                                          src={att.previewUrl}
                                          alt={att.name}
                                          className="w-20 h-20 sm:w-24 sm:h-24 object-cover transition-transform duration-200 group-hover:scale-105"
                                        />
                                        <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                                          <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                                        </span>
                                      </button>
                                    );
                                  }

                                  const meta = getDocMeta(att.kind);
                                  const DocIcon = meta.Icon;
                                  return (
                                    <button
                                      key={att.id}
                                      type="button"
                                      onClick={() => openDocPreview(att)}
                                      className="group inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-2xl bg-white/15 hover:bg-white/25 dark:bg-black/10 dark:hover:bg-black/20 border border-white/20 dark:border-black/10 text-left transition-colors cursor-pointer"
                                      title={`Open ${att.name}`}
                                    >
                                      <span className={`w-7 h-7 rounded-xl ${meta.iconBg} flex items-center justify-center shrink-0 shadow-2xs`}>
                                        <DocIcon className="w-3.5 h-3.5" />
                                      </span>
                                      <span className="min-w-0">
                                        <span className="block text-[11px] font-bold max-w-[150px] truncate">{att.name}</span>
                                        <span className="block text-[9.5px] opacity-80 truncate">
                                          {formatDocMetaLine(att)}
                                        </span>
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            <p className="text-[13px] sm:text-sm font-medium whitespace-pre-wrap leading-relaxed">{msg.content}</p>
                          </div>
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
                    <div className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-2xl md:rounded-full bg-white dark:bg-[#09090b] border border-gray-200 dark:border-neutral-800 text-sky-600 dark:text-sky-400 text-xs font-semibold shadow-2xs">
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      <span>
                        {answerStyle === 'evaluate'
                          ? 'Evaluating your answer & checking every step...'
                          : localDocs.length > 0 && followUpImages.length > 0
                          ? 'Reading your document & images carefully...'
                          : localDocs.length > 0
                          ? 'Reading your uploaded file & crafting clear explanation...'
                          : followUpImages.length > 0
                          ? 'Inspecting your image & solving step-by-step...'
                          : 'Formulating structured exam answer...'}
                      </span>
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
            {messages.length <= 1 && !loading && localDocs.length === 0 && pendingImages.length === 0 && followUpImages.length === 0 && (
              <div className="md:hidden flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-1 touch-pan-x">
                {isUniversalMode ? (
                  <>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#0e1118] border border-gray-200/90 dark:border-neutral-800 text-[11px] font-bold text-gray-800 dark:text-gray-200 shadow-2xs shrink-0 active:scale-95 transition-transform cursor-pointer"
                    >
                      <Paperclip className="w-3.5 h-3.5 shrink-0 text-sky-600 dark:text-sky-400" />
                      <span>Upload PDF / Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAnswerStyle((prev) => (prev === 'evaluate' ? 'exam' : 'evaluate'))}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold shadow-2xs shrink-0 active:scale-95 transition-transform cursor-pointer ${
                        answerStyle === 'evaluate'
                          ? 'bg-emerald-600 border-emerald-500 text-white'
                          : 'bg-white dark:bg-[#0e1118] border-gray-200/90 dark:border-neutral-800 text-gray-800 dark:text-gray-200'
                      }`}
                    >
                      <ClipboardCheck className={`w-3.5 h-3.5 shrink-0 ${answerStyle === 'evaluate' ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}`} />
                      <span>Evaluate Answer</span>
                    </button>
                    {subjects.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!selectedSubject && subjects.length > 0) setSelectedSubject(subjects[0]);
                          setChatWindow('subject');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-[#0e1118] border border-gray-200/90 dark:border-neutral-800 text-[11px] font-bold text-gray-800 dark:text-gray-200 shadow-2xs shrink-0 active:scale-95 transition-transform cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0 text-amber-500 dark:text-amber-400" />
                        <span>Switch Subject Chat</span>
                      </button>
                    )}
                  </>
                ) : (
                  [
                    {
                      label: marksFormat ? `${marksFormat}M Model Answer` : 'Model Answer',
                      icon: Sparkles,
                      iconClass: 'text-sky-600 dark:text-sky-400',
                      prompt: marksFormat
                        ? `Give a structured ${marksFormat}-mark university answer for the most important topic in ${selectedSubject?.name || 'this subject'} with clear headings and examples.`
                        : `Explain the most important topic in ${selectedSubject?.name || 'this subject'} clearly with headings and practical examples.`,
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
                  })
                )}
              </div>
            )}

            {/* Compact Attachment Strip (Browser-Only Files & Images) */}
            {(processingUpload || localDocs.length > 0 || pendingImages.length > 0 || followUpImages.length > 0) && (
              <div
                className="max-w-4xl mx-auto mb-2.5 flex items-center gap-2.5 overflow-x-auto no-scrollbar pt-1.5 pb-0.5 px-0.5 touch-pan-x"
                title="Stored locally in your browser only"
              >
                {processingUpload && (
                  <div className="shrink-0 h-14 px-3.5 rounded-2xl bg-gray-50 dark:bg-[#111318] border border-gray-200 dark:border-neutral-800 flex items-center gap-2.5 shadow-2xs">
                    <div className="w-8 h-8 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <Loader2 className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="text-left">
                      <p className="text-[11px] font-bold text-gray-900 dark:text-white">Reading file...</p>
                      <p className="text-[9.5px] text-gray-500 dark:text-neutral-400">Extracting pages locally</p>
                    </div>
                  </div>
                )}
                {pendingImages.map((img) => (
                  <div key={img.id} className="relative group shrink-0">
                    <button
                      type="button"
                      onClick={() => setLightboxImage({ src: img.previewUrl, name: img.name })}
                      className="w-14 h-14 rounded-2xl overflow-hidden block border border-gray-200/90 dark:border-neutral-700/80 bg-gray-100 dark:bg-neutral-900 shadow-xs cursor-zoom-in relative"
                      title={`${img.name} \u2022 ${formatFileSize(img.size)}`}
                    >
                      <img
                        src={img.previewUrl}
                        alt={img.name}
                        className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                        <Eye className="w-4 h-4 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemovePendingImage(img.id)}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gray-900 hover:bg-red-600 text-white dark:bg-neutral-100 dark:text-gray-900 dark:hover:bg-red-500 dark:hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                      title="Remove image"
                      aria-label={`Remove ${img.name}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}

                {pendingImages.length === 0 &&
                  followUpImages.map((img) => (
                    <div
                      key={`ctx-${img.id}`}
                      className="relative group shrink-0 flex items-center gap-2 pr-7 pl-1.5 py-1.5 rounded-2xl bg-sky-50/60 dark:bg-sky-950/20 border border-dashed border-sky-300 dark:border-sky-800/80 shadow-2xs"
                    >
                      <button
                        type="button"
                        onClick={() => setLightboxImage({ src: img.previewUrl, name: img.name })}
                        className="w-9 h-9 rounded-xl overflow-hidden shrink-0 cursor-zoom-in border border-sky-200 dark:border-sky-800 relative"
                        title={`Inspect ${img.name}`}
                      >
                        <img src={img.previewUrl} alt={img.name} className="w-full h-full object-cover" />
                      </button>
                      <div className="min-w-0 max-w-[130px]">
                        <p className="text-[11px] font-bold text-sky-950 dark:text-sky-100 truncate">{img.name}</p>
                        <p className="text-[9.5px] font-medium text-sky-700 dark:text-sky-400 truncate">
                          Active photo context
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFollowUpImage(img.id)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gray-900 hover:bg-red-600 text-white dark:bg-neutral-200 dark:text-gray-900 dark:hover:bg-red-500 dark:hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                        title="Clear photo context"
                        aria-label={`Clear ${img.name} context`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}

                {localDocs.map((doc) => {
                  const meta = getDocMeta(doc.kind);
                  const DocIcon = meta.Icon;
                  return (
                    <div
                      key={doc.id}
                      className="relative group shrink-0 flex items-center rounded-2xl bg-white dark:bg-[#111318] border border-gray-200/90 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 shadow-xs transition-all"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="flex items-center gap-2.5 pl-2 pr-7 py-2 text-left cursor-pointer"
                        title="Click to inspect extracted pages & text"
                      >
                        {doc.previewUrl ? (
                          <div className="relative w-9 h-10 rounded-xl overflow-hidden border border-gray-200 dark:border-neutral-700 shrink-0">
                            <img
                              src={doc.previewUrl}
                              alt={doc.name}
                              className="w-full h-full object-cover"
                            />
                            <span className={`absolute bottom-0 right-0 px-1 py-px text-[7px] font-extrabold tracking-tight rounded-tl-md ${meta.iconBg}`}>
                              {meta.label}
                            </span>
                          </div>
                        ) : (
                          <div className={`w-9 h-10 rounded-xl ${meta.iconBg} flex flex-col items-center justify-center shrink-0 shadow-2xs`}>
                            <DocIcon className="w-4 h-4" />
                          </div>
                        )}
                        <div className="min-w-0 max-w-[165px]">
                          <p className="text-[11.5px] font-bold text-gray-900 dark:text-white truncate leading-tight">
                            {doc.name}
                          </p>
                          <p className="text-[10px] font-medium text-gray-500 dark:text-neutral-400 truncate mt-0.5">
                            {formatDocMetaLine(doc)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveLocalDoc(doc.id)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-gray-900 hover:bg-red-600 text-white dark:bg-neutral-200 dark:text-gray-900 dark:hover:bg-red-500 dark:hover:text-white flex items-center justify-center shadow-md transition-colors cursor-pointer"
                        title="Remove document"
                        aria-label={`Remove ${doc.name}`}
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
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

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.pptx,.xlsx,.csv,.tsv,.txt,.md,.json,.py,.js,.jsx,.ts,.tsx,.c,.cpp,.h,.java,.sql,.html,.xml,.yaml,.yml,.tex,.log,image/*,text/*"
              multiple
              onChange={(e) => handleFilesSelected(e.target.files)}
              className="hidden"
            />

            {/* Live Voice Typing Status Strip */}
            {isListening && (
              <div className="max-w-4xl mx-auto mb-2 px-3 py-1.5 rounded-2xl md:rounded-full bg-rose-50/90 dark:bg-rose-950/35 border border-rose-200 dark:border-rose-800/70 flex items-center justify-between gap-2 text-xs shadow-2xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-500 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-600" />
                  </span>
                  <span className="font-bold text-rose-700 dark:text-rose-300 shrink-0 text-[11px]">
                    Listening ({language === 'english' ? 'EN' : 'HI'})
                  </span>
                  <span className="text-[11px] text-rose-900/80 dark:text-rose-200/85 truncate italic">
                    {interimVoiceText ? interimVoiceText : 'Speak naturally — pauses wait cleanly...'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => stopVoiceTyping(true)}
                  className="px-2.5 py-0.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-[10.5px] font-bold shrink-0 cursor-pointer"
                >
                  Done
                </button>
              </div>
            )}

            <div className="max-w-4xl mx-auto flex items-end gap-1.5 sm:gap-2 bg-gray-50 dark:bg-[#0e1017] rounded-[24px] md:rounded-3xl p-1.5 sm:p-2 md:px-3 md:py-2 border border-gray-200 dark:border-neutral-800 focus-within:border-sky-500/80 focus-within:ring-2 focus-within:ring-sky-500/15 shadow-xs transition-all">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={processingUpload || loading}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white dark:bg-neutral-900 hover:bg-gray-100 dark:hover:bg-neutral-800 border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-40"
                title="Attach PDF, image, or notes (stored in browser only)"
                aria-label="Upload PDF or image"
              >
                {processingUpload ? (
                  <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
                ) : (
                  <Paperclip className="w-4 h-4" />
                )}
              </button>

              <textarea
                ref={chatInputRef}
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onPaste={handlePasteAttachments}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={
                  !isAiConnected
                    ? 'Connect API key in Settings...'
                    : answerStyle === 'evaluate'
                      ? 'Paste answer or upload sheet...'
                      : localDocs.length > 0 || pendingImages.length > 0 || followUpImages.length > 0
                        ? 'Ask about your file/photo...'
                        : isUniversalMode
                          ? 'Ask anything or attach file...'
                          : `Ask ${selectedSubject?.code || 'Subject'} or attach file...`
                }
                rows={1}
                className="min-w-0 flex-1 bg-transparent border-none text-xs sm:text-sm leading-5 text-gray-900 dark:text-gray-100 placeholder-gray-400 placeholder:whitespace-nowrap placeholder:overflow-hidden placeholder:text-ellipsis focus:outline-none resize-none py-[8px] sm:py-[10px] px-1.5 sm:px-2 min-h-[36px] sm:min-h-[40px] max-h-32 overflow-y-hidden no-scrollbar"
              />

              {/* Voice Typing Mic Button */}
              <button
                type="button"
                onClick={toggleVoiceTyping}
                disabled={loading || processingUpload}
                aria-label={isListening ? 'Stop voice typing' : 'Start voice typing'}
                title={isListening ? 'Stop Voice Typing' : 'Speak Your Question (Voice Typing)'}
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer disabled:opacity-40 ${
                  isListening
                    ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-sm shadow-rose-500/30 animate-pulse'
                    : 'bg-white dark:bg-neutral-900 hover:bg-gray-100 dark:hover:bg-neutral-800 border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-gray-300'
                }`}
              >
                {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleSendMessage}
                disabled={(!inputValue.trim() && !interimVoiceText.trim() && pendingImages.length === 0 && localDocs.length === 0) || loading || processingUpload}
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
                    <span>{isUniversalMode ? 'Subjects' : 'Syllabus'}</span>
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
                  {isUniversalMode ? (
                    <div className="space-y-4">
                      <div className="p-3.5 rounded-2xl bg-sky-50/70 dark:bg-sky-950/25 border border-sky-200/80 dark:border-sky-800/50 space-y-1.5">
                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-sky-900 dark:text-sky-200">
                          <Globe className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                          <span>Universal Chat Window</span>
                        </div>
                        <p className="text-[11px] text-sky-900/80 dark:text-sky-300/90 leading-relaxed">
                          Ask about any topic, coding bug, numerical, or uploaded PDF/image without syllabus restrictions. Switch into any Subject Chat below whenever you want unit-wise exam prep.
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-sky-500" /> Switch to Subject Chat
                          </h3>
                          <span className="text-[10px] font-bold text-gray-500 dark:text-neutral-400">
                            {subjects.length} Subjects
                          </span>
                        </div>
                        <div className="space-y-2">
                          {subjects.map((s) => (
                            <button
                              key={s._id}
                              type="button"
                              onClick={() => {
                                setSelectedSubject(s);
                                setChatWindow('subject');
                                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                                  setContextPanelOpen(false);
                                }
                                toast.success(`Switched to ${s.code} - ${s.name}`);
                              }}
                              className="w-full p-3 rounded-2xl bg-gray-50/85 dark:bg-[#0d0d11] border border-gray-200/80 dark:border-neutral-800/90 hover:border-sky-400 dark:hover:border-sky-600 text-left transition-all cursor-pointer group flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <span className="text-[10px] font-mono font-bold text-sky-600 dark:text-sky-400 block">
                                  {s.code}
                                </span>
                                <p className="text-xs font-bold text-gray-900 dark:text-gray-100 truncate">
                                  {s.name}
                                </p>
                              </div>
                              <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-sky-500 shrink-0" />
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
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
                                marksFormat
                                  ? `Explain "${t.topic_name}" for university exams (${marksFormat} marks). First define the core concept clearly with bold keywords, then thoroughly break down all its constituent parts, working mechanism, and derivations.`
                                  : `Explain "${t.topic_name}" clearly and thoroughly with core definition, key parts, working mechanism, and examples.`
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
                    </>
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
        title={`Clear Chat for ${activeChatSubject?.name || 'Universal Chat'}`}
        message={`Are you sure you want to clear your conversation for ${activeChatSubject?.name || 'this chat'}? This will remove its messages and browser-stored attachments from IndexedDB. Other chats will remain untouched.`}
        confirmText="Yes, Clear Chat"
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
      {/* Image Lightbox Modal for Browser-Uploaded Sheets/Notes */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-3xl max-h-[88dvh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between gap-4 text-white">
              <span className="text-xs font-semibold truncate">{lightboxImage.name}</span>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={lightboxImage.src}
              alt={lightboxImage.name}
              className="max-h-[80dvh] max-w-full rounded-2xl border border-white/15 object-contain shadow-2xl"
            />
          </div>
        </div>
      )}

      {/* Extracted Document Inspector Modal */}
      {previewDoc && (() => {
        const meta = getDocMeta(previewDoc.kind);
        const DocIcon = meta.Icon;
        const pageImages = Array.isArray(previewDoc.scannedPageImages) ? previewDoc.scannedPageImages : [];
        const hasExtractedText = typeof previewDoc.extractedText === 'string' && previewDoc.extractedText.trim().length > 0;
        return (
          <div
            className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5"
            onClick={() => setPreviewDoc(null)}
          >
            <div
              className="w-full max-w-2xl max-h-[86dvh] rounded-3xl bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 dark:border-neutral-800/90 flex items-center justify-between gap-3 bg-gray-50/70 dark:bg-[#0f1118] shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-10 h-10 rounded-2xl ${meta.iconBg} flex items-center justify-center shrink-0 shadow-xs`}>
                    <DocIcon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">{previewDoc.name}</h3>
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-[11px] text-gray-500 dark:text-neutral-400">
                      <span>{formatDocMetaLine(previewDoc)}</span>
                      <span>&bull;</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Saved on device only</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {hasExtractedText && (
                    <button
                      type="button"
                      onClick={() => handleCopy(previewDoc.extractedText, 'preview-doc-text')}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      {copiedIndex === 'preview-doc-text' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Copy Text</span>
                        </>
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setPreviewDoc(null)}
                    className="p-2 rounded-xl text-gray-500 hover:text-gray-800 dark:text-neutral-400 dark:hover:text-white hover:bg-gray-200/60 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    aria-label="Close document preview"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                {pageImages.length > 0 && (
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-neutral-400 mb-2">
                      Rendered Page / Diagram Previews ({pageImages.length})
                    </p>
                    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
                      {pageImages.map((pg, idx) => (
                        <button
                          key={`${pg.name || idx}-${idx}`}
                          type="button"
                          onClick={() => setLightboxImage({ src: pg.dataUrl, name: pg.name || `Page ${idx + 1}` })}
                          className="group relative shrink-0 w-24 h-32 rounded-2xl overflow-hidden border border-gray-200 dark:border-neutral-800 bg-gray-100 dark:bg-neutral-900 cursor-zoom-in shadow-xs"
                          title={`Zoom ${pg.name || `Page ${idx + 1}`}`}
                        >
                          <img src={pg.dataUrl} alt={pg.name || `Page ${idx + 1}`} className="w-full h-full object-cover" />
                          <span className="absolute inset-x-0 bottom-0 px-1.5 py-0.5 bg-black/65 text-[9.5px] font-semibold text-white truncate">
                            {pg.name || `Page ${idx + 1}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {hasExtractedText ? (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-neutral-400">
                        Extracted Content Ready for AI Mentor
                      </p>
                      {previewDoc.pagesExtracted && previewDoc.pageCount && previewDoc.pagesExtracted < previewDoc.pageCount && (
                        <span className="text-[10.5px] font-medium text-amber-600 dark:text-amber-400">
                          Read {previewDoc.pagesExtracted} of {previewDoc.pageCount} pages
                        </span>
                      )}
                    </div>
                    <pre className="whitespace-pre-wrap break-words font-sans text-xs sm:text-[13px] leading-relaxed text-gray-800 dark:text-gray-200 bg-gray-50 dark:bg-[#0f1118] border border-gray-200/80 dark:border-neutral-800 rounded-2xl p-3.5 sm:p-4 max-h-[52dvh] overflow-y-auto">
                      {previewDoc.extractedText}
                    </pre>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-gray-200 dark:border-neutral-800 p-5 text-center space-y-2">
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      {pageImages.length > 0
                        ? 'This PDF contains scanned pages/diagrams that SANKALP AI reads directly via Vision.'
                        : 'Full extracted text is no longer in active browser memory for this session.'}
                    </p>
                    <p className="text-[11px] text-gray-500 dark:text-neutral-400">
                      {pageImages.length > 0
                        ? 'Ask any question about the pages above — formulas, handwriting, and diagrams are analyzed directly.'
                        : 'Attach the file again using the paperclip button if you want to re-inspect or query its full text.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
