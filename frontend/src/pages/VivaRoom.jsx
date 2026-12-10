import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  RotateCcw,
  Square,
  Award,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  BookOpen,
  ArrowRight,
  Printer,
  ChevronDown,
  ChevronRight,
  Loader2,
  HelpCircle,
  Clock,
  Layers,
  ShieldCheck,
  Send,
  Zap,
  X,
  Edit3,
  Languages,
  Download,
  Briefcase,
  Building2,
  Upload,
  FileText,
  Trash2,
  Eye,
  UserCheck,
  Target,
  SlidersHorizontal,
} from 'lucide-react';
import useAppStore from '../store/appStore';
import api, { aiApi } from '../lib/api';
import {
  playSpeech,
  stopSpeech,
  cleanTextForSpeech,
  unlockMobileAudio,
  getStoredVoiceGender,
  setStoredVoiceGender,
} from '../lib/speechVoice';
import { exportVivaScorecardPdf, exportPlacementScorecardPdf } from '../lib/pdfExport';
import { shareReportPdfOnWhatsApp } from '../lib/whatsappShare';
import { PLACEMENT_DEPARTMENTS, INTERVIEW_ROUND_TYPES, EXPERIENCE_LEVELS } from '../lib/placementCatalog';
import { processBrowserAttachment, formatFileSize } from '../lib/localAttachmentProcessor';
import { RESUME_TO_VIVA_KEY } from '../lib/resumeCatalog';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import toast from 'react-hot-toast';

// Lightweight browser-side name extractor for uploaded resumes
function extractCandidateNameFromResumeText(resumeText = '') {
  if (!resumeText || typeof resumeText !== 'string') return '';
  const skipRegex =
    /(@|http|www\.|linkedin|github|portfolio|resume|curriculum\s*vitae|^cv$|bio\s*data|summary|objective|profile|education|experience|skills|projects|contact|address|declaration|phone|mobile|email|dob|b\.?tech|m\.?tech|mca|bca|mba|b\.?com|software|developer|engineer|analyst)/i;

  const lines = resumeText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 14);

  for (const rawLine of lines) {
    if (rawLine.length < 3 || rawLine.length > 48) continue;
    if (/\d{4,}/.test(rawLine)) continue;
    if (skipRegex.test(rawLine)) continue;
    const clean = rawLine
      .replace(/^(candidate\s*name|full\s*name|name)\s*[:\-]\s*/i, '')
      .replace(/[^A-Za-z.\s'-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const words = clean.split(' ').filter((w) => w.length >= 2);
    if (words.length >= 1 && words.length <= 4 && /^[A-Za-z]/.test(clean)) {
      return words
        .map((w) => (w === w.toUpperCase() && w.length > 1 ? w[0] + w.slice(1).toLowerCase() : w))
        .join(' ');
    }
  }
  return '';
}

export default function VivaRoom() {
  const navigate = useNavigate();
  const {
    groqApiKey,
    groqModel,
    isAiConnected,
    selectedCourse,
    selectedSemester,
    selectedSubject,
    subjects,
    setSelectedSubject,
  } = useAppStore();

  // Mode & Setup States ('viva' | 'placement')
  const [vivaMode, setVivaMode] = useState('viva');
  const [sessionState, setSessionState] = useState('setup'); // 'setup' | 'in_viva' | 'report_card'
  const [selectedUnitNumber, setSelectedUnitNumber] = useState('');
  const [difficulty, setDifficulty] = useState('strict'); // 'strict' | 'friendly'
  const [language, setLanguage] = useState('english'); // 'english' | 'hindi' | 'hinglish'
  const [voiceGender, setVoiceGender] = useState(() => getStoredVoiceGender()); // 'female' | 'male'
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [loading, setLoading] = useState(false);

  // Placement & HR Mock Interview States (Resume kept strictly in browser memory)
  const [selectedDeptId, setSelectedDeptId] = useState('cs_it');
  const [customDepartment, setCustomDepartment] = useState('');
  const [selectedRole, setSelectedRole] = useState('Software Development Engineer (SDE)');
  const [customRole, setCustomRole] = useState('');
  const [roundType, setRoundType] = useState('mixed');
  const [experienceLevel, setExperienceLevel] = useState('fresher');
  const [placementResume, setPlacementResume] = useState(null);
  const [candidateName, setCandidateName] = useState('');
  const [nameAutoDetected, setNameAutoDetected] = useState(false);
  const [realInterviewMode, setRealInterviewMode] = useState(true);
  const [showMidCallHints, setShowMidCallHints] = useState(false);
  const [callSeconds, setCallSeconds] = useState(0);
  const [isParsingResume, setIsParsingResume] = useState(false);
  const [showResumeModal, setShowResumeModal] = useState(false);
  const resumeInputRef = useRef(null);

  const interviewerName = voiceGender === 'male' ? 'Vikram' : 'Ananya';

  const activeDeptObj = PLACEMENT_DEPARTMENTS.find((d) => d.id === selectedDeptId) || PLACEMENT_DEPARTMENTS[0];
  const isCustomDeptMode = Boolean(activeDeptObj?.isCustom);
  const activeDepartmentName = isCustomDeptMode
    ? (customDepartment.trim() || 'Custom Discipline')
    : activeDeptObj.label;
  const activeTargetRole = isCustomDeptMode
    ? (customRole.trim() || 'Target Job Role')
    : (customRole.trim() || selectedRole || activeDeptObj.roles[0] || 'Software Developer');

  // Active Viva States
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentQuestionTopic, setCurrentQuestionTopic] = useState('');
  const [questionNumber, setQuestionNumber] = useState(1);
  const [isCrossQuestion, setIsCrossQuestion] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [examinerSpeaking, setExaminerSpeaking] = useState(false);
  const [vivaHistory, setVivaHistory] = useState([]);
  const [finalReport, setFinalReport] = useState(null);
  const [examinerFeedback, setExaminerFeedback] = useState('');
  const [examinerModelAnswer, setExaminerModelAnswer] = useState('');
  const [panelGreeting, setPanelGreeting] = useState('');
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isSharingWhatsapp, setIsSharingWhatsapp] = useState(false);
  const [reportMeta, setReportMeta] = useState(null);
  const [recentVivas, setRecentVivas] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('sankalp_viva_results') || '[]');
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  // Speech Recognition Reference
  const recognitionRef = useRef(null);
  const silenceTimerRef = useRef(null);
  const restartTimerRef = useRef(null);
  const isUserActivelyRecordingRef = useRef(false);
  const transcriptRef = useRef('');

  // Check if speech recognition is supported in this browser
  const isSpeechRecognitionSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  // Live Call Timer when active session runs
  useEffect(() => {
    if (sessionState !== 'in_viva') {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [sessionState]);

  const formatCallDuration = (secs = 0) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  // Stop all speech on unmount
  useEffect(() => {
    return () => {
      isUserActivelyRecordingRef.current = false;
      stopSpeech();
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch { }
      }
    };
  }, []);

  // Auto-load resume drafted inside AI Resume Studio when clicking "Practice Interview"
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(RESUME_TO_VIVA_KEY);
      if (!raw) return;
      const handoff = JSON.parse(raw);
      sessionStorage.removeItem(RESUME_TO_VIVA_KEY);
      if (!handoff || !handoff.resumeText) return;

      setVivaMode('placement');
      if (handoff.candidateName) {
        setCandidateName(handoff.candidateName);
        setNameAutoDetected(true);
      }
      if (handoff.experienceLevel) setExperienceLevel(handoff.experienceLevel);

      const matchedDept = PLACEMENT_DEPARTMENTS.find(
        (d) =>
          !d.isCustom &&
          (d.label.toLowerCase() === (handoff.profession || '').toLowerCase() ||
            d.shortLabel.toLowerCase() === (handoff.profession || '').toLowerCase())
      );
      if (matchedDept) {
        setSelectedDeptId(matchedDept.id);
        if (handoff.targetRole) {
          if (matchedDept.roles.includes(handoff.targetRole)) {
            setSelectedRole(handoff.targetRole);
            setCustomRole('');
          } else {
            setCustomRole(handoff.targetRole);
          }
        }
      } else if (handoff.profession || handoff.targetRole) {
        setSelectedDeptId('custom');
        setCustomDepartment(handoff.profession || '');
        setCustomRole(handoff.targetRole || '');
      }

      const words = handoff.resumeText.trim().split(/\s+/).filter(Boolean).length;
      setPlacementResume({
        name: handoff.fileName || 'Resume_Studio_Draft.pdf',
        size: handoff.resumeText.length,
        wordCount: words,
        extractedText: handoff.resumeText,
      });
      toast.success('Resume loaded into Mock Interview panel!');
    } catch (_) {}
  }, []);

  // Update transcript ref
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  // Typing fallback state for iOS / noisy environments
  const [typingMode, setTypingMode] = useState(false);

  // Start Candidate Speech Recognition (with 3-4s Natural Breathing & Thinking Silence Buffer)
  const startListening = useCallback(() => {
    // Prime and unlock mobile audio
    unlockMobileAudio();

    if (!isSpeechRecognitionSupported) {
      toast.error('Voice recognition is not supported in this browser. Please use Chrome or Safari.');
      setTypingMode(true);
      return;
    }

    // Stop examiner audio if playing
    stopSpeech();
    setExaminerSpeaking(false);
    isUserActivelyRecordingRef.current = true;
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

    try {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const rec = new SpeechRecognition();

      // Continuous mode enabled across mobile and desktop for natural oral exams
      rec.continuous = true;
      rec.interimResults = true;

      // Voice Recognition Language configuration
      if (language === 'hindi') {
        rec.lang = 'hi-IN';
      } else if (language === 'hinglish') {
        rec.lang = 'hi-IN'; // Devanagari/Hindi acoustic model recognizes mixed Indian words and pronunciations accurately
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

        if (finalStr) {
          setTranscript((prev) => (prev + ' ' + finalStr).trim());
        }
        setInterimTranscript(interimStr);

        // Reset silence buffer on new speech (tolerates 3.5s pause to think or breathe)
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        silenceTimerRef.current = setTimeout(() => {
          // Graceful 3.5s silence passed; user can keep speaking or click Submit
        }, 3500);
      };

      rec.onerror = (e) => {
        // Non-fatal errors like 'no-speech' should not kill recording while student is thinking
        if (e.error === 'no-speech') {
          return;
        }
        console.warn('[Speech Recognition Warning]:', e.error);
        if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
          isUserActivelyRecordingRef.current = false;
          setIsListening(false);
          toast.error('Microphone access denied. You can use Type Mode to answer.');
          setTypingMode(true);
        }
      };

      rec.onend = () => {
        // If user manually clicked stop or submitted answer, stop cleanly
        if (!isUserActivelyRecordingRef.current) {
          setIsListening(false);
          return;
        }

        // If user is still answering and paused to breathe/think (within natural pauses):
        // Automatically and seamlessly re-engage speech recognition without cutting the student off!
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
        restartTimerRef.current = setTimeout(() => {
          if (isUserActivelyRecordingRef.current) {
            try {
              rec.start();
            } catch (err) {
              console.debug('[Speech Keepalive Resumed]:', err?.message);
            }
          }
        }, 150);
      };

      recognitionRef.current = rec;
      rec.start();
    } catch (err) {
      console.error('[Speech Recognition Error]:', err);
      setIsListening(false);
      isUserActivelyRecordingRef.current = false;
    }
  }, [isSpeechRecognitionSupported, language]);

  // Stop Candidate Speech Recognition
  const stopListening = useCallback(() => {
    isUserActivelyRecordingRef.current = false;
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch { }
    }
    setIsListening(false);
  }, []);

  // Speak Examiner's text using Microsoft Edge Neural voice (with automatic device fallback)
  const speakExaminerText = (text, onComplete) => {
    stopListening();
    setExaminerSpeaking(true);
    const cleaned = cleanTextForSpeech(text);

    playSpeech({
      messageId: `viva_${Date.now()}`,
      content: cleaned,
      lang: language === 'hindi' ? 'hi-IN' : language === 'hinglish' ? 'hi-IN' : 'en-IN',
      rate: 1.0,
      gender: voiceGender,
      useNeural: true,
      onFinish: () => {
        setExaminerSpeaking(false);
        if (typeof onComplete === 'function') onComplete();
        // On desktop, auto-listen. On iOS/mobile, wait for candidate's tap to avoid permission block
        const isMobile = typeof navigator !== 'undefined' && /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
        if (!isMobile) {
          setTimeout(() => {
            startListening();
          }, 450);
        }
      },
    });
  };

  // Test Mobile Speaker & Microsoft Neural Voice
  const handleTestMobileAudio = () => {
    unlockMobileAudio();
    const testText =
      language === 'hindi'
        ? 'ऑडियो परीक्षण सफल रहा। आपकी संकल्प एआई की प्राकृतिक आवाज़ अब पूरी तरह तैयार है।'
        : language === 'hinglish'
          ? 'Audio test successful! SANKALP AI ki natural voice ab bilkul clear aur ready hai.'
          : 'Audio test successful. Your SANKALP AI natural interviewer voice is ready.';

    setExaminerSpeaking(true);
    playSpeech({
      messageId: `test_voice_${Date.now()}`,
      content: testText,
      lang: language === 'hindi' ? 'hi-IN' : language === 'hinglish' ? 'hi-IN' : 'en-IN',
      rate: 1.0,
      gender: voiceGender,
      useNeural: true,
      onFinish: () => setExaminerSpeaking(false),
    });
    toast.success('Playing natural voice preview!');
  };

  // Browser-Only Resume Parser (strictly stored in browser state; never uploaded to server disk/DB)
  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;

    setIsParsingResume(true);
    try {
      const processed = await processBrowserAttachment(file);
      const cleanText = String(processed.extractedText || '').trim();
      if (!cleanText || cleanText.length < 25) {
        toast.error('Could not extract readable text from this resume. Try a text-based PDF, DOCX, or TXT resume.');
        return;
      }
      setPlacementResume({
        name: processed.name,
        size: processed.size,
        kind: processed.kind,
        pageCount: processed.pageCount || 1,
        wordCount: processed.wordCount || cleanText.split(/\s+/).length,
        extractedText: cleanText,
      });
      const detected = extractCandidateNameFromResumeText(cleanText);
      if (detected) {
        setCandidateName(detected);
        setNameAutoDetected(true);
        toast.success(`Resume loaded! Detected candidate name: ${detected}`);
      } else {
        setNameAutoDetected(false);
        toast.success(`Resume "${processed.name}" loaded in browser memory`);
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to read resume file locally');
    } finally {
      setIsParsingResume(false);
    }
  };

  // 1. Initialize and Start Oral Viva or Placement & HR Interview Session
  const handleStartViva = async () => {
    // Crucial: Unlock iOS / Android audio context synchronously inside user tap gesture
    unlockMobileAudio();

    if (!isAiConnected || !groqApiKey) {
      toast.error('Connect your Groq API key in Settings to activate AI Voice Room');
      navigate('/settings');
      return;
    }

    if (vivaMode === 'viva' && !selectedSubject?._id) {
      toast.error('Please select an active academic subject first');
      return;
    }

    if (vivaMode === 'placement') {
      if (isCustomDeptMode && (!customDepartment.trim() || !customRole.trim())) {
        toast.error('Please enter both your custom Department/Field and Target Job Role');
        return;
      }
      if (!activeTargetRole) {
        toast.error('Please choose or enter a target job role');
        return;
      }
    }

    setLoading(true);
    try {
      const callStart = typeof aiApi?.startViva === 'function' ? aiApi.startViva : (p) => api.post('/ai/viva/start', p);
      const startPayload =
        vivaMode === 'placement'
          ? {
              apiKey: groqApiKey,
              mode: 'placement',
              department: activeDepartmentName,
              targetRole: activeTargetRole,
              roundType,
              experienceLevel,
              resumeText: placementResume?.extractedText || '',
              resumeFileName: placementResume?.name || '',
              candidateName: candidateName.trim(),
              interviewerName,
              difficulty,
              language,
              totalQuestions: Number(totalQuestions),
              model: groqModel,
            }
          : {
              apiKey: groqApiKey,
              mode: 'viva',
              subjectId: selectedSubject._id,
              unitNumber: selectedUnitNumber ? Number(selectedUnitNumber) : null,
              difficulty,
              language,
              totalQuestions: Number(totalQuestions),
              model: groqModel,
            };

      const res = await callStart(startPayload);

      if (res.data?.success && res.data.data) {
        const data = res.data.data;
        setCurrentQuestion(data.question_text);
        setCurrentQuestionTopic(data.syllabus_topic_tested || data.topic_tested || '');
        setQuestionNumber(data.question_number || 1);
        setIsCrossQuestion(false);
        setTranscript('');
        setInterimTranscript('');
        setVivaHistory([]);
        setFinalReport(null);
        setExaminerFeedback('');
        setExaminerModelAnswer('');
        const greetingLine = (data.greeting || data.greeting_text || '').trim();
        setPanelGreeting(greetingLine);
        setShowMidCallHints(false);
        if (data.candidateName && !candidateName.trim()) {
          setCandidateName(data.candidateName);
        }
        setSessionState('in_viva');

        const langBadge = language === 'hindi' ? 'हिंदी (Hindi)' : language === 'hinglish' ? 'Hinglish' : 'English';
        toast.success(
          vivaMode === 'placement'
            ? `Placement Interview Started [${langBadge}]: ${activeTargetRole}`
            : `Oral Viva Started [${langBadge}]: ${selectedSubject.name}`
        );

        let initialSpeech = '';
        if (vivaMode === 'placement') {
          // Professional corporate opening: warm interviewer introduction flowing directly into opening prompt
          initialSpeech = [greetingLine, data.question_text].filter(Boolean).join(' ');
        } else {
          const qLead =
            language === 'hindi'
              ? 'प्रश्न संख्या एक:'
              : language === 'hinglish'
                ? 'Question number 1:'
                : 'Question number one:';
          initialSpeech = `${greetingLine} ${qLead} ${data.question_text}`.trim();
        }
        speakExaminerText(initialSpeech);
      } else {
        toast.error('Failed to start session. Please try again.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error starting voice session');
    } finally {
      setLoading(false);
    }
  };

  // 2. Submit Candidate's Spoken Answer (or graceful pass) for Evaluation
  const handleSubmitSpokenAnswer = async (overrideAnswer = null) => {
    unlockMobileAudio();
    stopListening();
    const candidateOverride = typeof overrideAnswer === 'string' ? overrideAnswer : '';
    const fullAnswer = (candidateOverride.trim() || `${transcript} ${interimTranscript}`).trim();

    if (!fullAnswer || fullAnswer.length < 3) {
      toast.error('Please speak or type your answer first, or tap Not Sure / Pass.');
      return;
    }

    setLoading(true);
    try {
      const callRespond = typeof aiApi?.respondViva === 'function' ? aiApi.respondViva : (p) => api.post('/ai/viva/respond', p);
      const respondPayload =
        vivaMode === 'placement'
          ? {
              apiKey: groqApiKey,
              mode: 'placement',
              department: activeDepartmentName,
              targetRole: activeTargetRole,
              roundType,
              experienceLevel,
              resumeText: placementResume?.extractedText || '',
              resumeFileName: placementResume?.name || '',
              candidateName: candidateName.trim(),
              interviewerName,
              difficulty,
              language,
              questionNumber,
              totalQuestions: Number(totalQuestions),
              currentQuestionText: currentQuestion,
              currentQuestionTopic,
              candidateSpokenAnswer: fullAnswer,
              previousHistory: vivaHistory,
              isCrossQuestion,
              model: groqModel,
            }
          : {
              apiKey: groqApiKey,
              mode: 'viva',
              subjectId: selectedSubject?._id,
              unitNumber: selectedUnitNumber ? Number(selectedUnitNumber) : null,
              difficulty,
              language,
              questionNumber,
              totalQuestions: Number(totalQuestions),
              currentQuestionText: currentQuestion,
              currentQuestionTopic,
              candidateSpokenAnswer: fullAnswer,
              previousHistory: vivaHistory,
              isCrossQuestion,
              model: groqModel,
            };

      const res = await callRespond(respondPayload);

      if (res.data?.success && res.data.data) {
        const turnData = res.data.data;
        const turnScore =
          vivaMode === 'placement'
            ? Number(turnData.score_this_answer ?? turnData.marks_awarded ?? 0)
            : Number(turnData.marks_awarded ?? 0);
        const turnFeedback = turnData.verbal_feedback || turnData.examiner_reaction || '';
        const turnTopic = turnData.syllabus_topic_tested || turnData.next_topic_tested || currentQuestionTopic;
        const crossNext = Boolean(turnData.is_cross_question ?? turnData.needs_cross_question);

        // Record turn in history (store both score and marks for unified scorecard math)
        const turnRecord = {
          questionNumber,
          isCrossQuestion,
          question: currentQuestion,
          topic: turnTopic,
          answer: fullAnswer,
          score: turnScore,
          marks: turnScore,
          feedback: turnFeedback,
          modelAnswer: turnData.model_answer || '',
          missing: turnData.missing_concept || '',
        };
        const updatedHistory = [...vivaHistory, turnRecord];
        setVivaHistory(updatedHistory);
        setExaminerFeedback(turnFeedback);
        setExaminerModelAnswer(turnData.model_answer || '');
        if (turnTopic) {
          setCurrentQuestionTopic(turnTopic);
        }

        // Spoken model answer phrase
        const modelAnswerLead =
          language === 'hindi'
            ? vivaMode === 'placement'
              ? 'बेहतर इंटरव्यू उत्तर यह हो सकता है:'
              : 'इस प्रश्न का सही मौखिक उत्तर है:'
            : language === 'hinglish'
              ? vivaMode === 'placement'
                ? 'Ek strong benchmark answer hoga:'
                : 'Is question ka correct viva answer hai:'
              : vivaMode === 'placement'
                ? 'A benchmark interview response is:'
                : 'The ideal viva answer is:';
        const modelAnswerSpeech = turnData.model_answer ? ` ${modelAnswerLead} ${turnData.model_answer}.` : '';

        // CASE A: Session Completed -> Show Scorecard
        if (turnData.is_final && turnData.report_card) {
          const perTurnMax = vivaMode === 'placement' ? 10 : 5;
          const historySum = updatedHistory.reduce((acc, h) => acc + (Number(h.score ?? h.marks) || 0), 0);
          const computedTotal = Number(historySum.toFixed(1));
          const computedMax = Math.max(updatedHistory.length * perTurnMax, perTurnMax);

          const verifiedReportCard = {
            ...turnData.report_card,
            mode: vivaMode,
            overall_score: computedTotal,
            max_possible_score: computedMax,
          };

          setFinalReport(verifiedReportCard);
          setReportMeta(
            vivaMode === 'placement'
              ? {
                  mode: 'placement',
                  candidateName: turnData.candidateName || candidateName.trim(),
                  interviewerName: turnData.interviewerName || interviewerName,
                  department: activeDepartmentName,
                  targetRole: activeTargetRole,
                  roundType,
                  experienceLevel,
                  resumeFileName: placementResume?.name || '',
                  language: language === 'hindi' ? 'Hindi' : language === 'hinglish' ? 'Hinglish' : 'English',
                  persona: difficulty === 'strict' ? 'Bar-Raiser Panelist' : 'Friendly Placement Mentor',
                }
              : { mode: 'viva' }
          );
          setSessionState('report_card');

          // Save recent Scorecard locally (never storing raw uploaded resume file)
          try {
            const langLabel = language === 'hindi' ? 'Hindi' : language === 'hinglish' ? 'Hinglish' : 'English';
            const personaLabel =
              vivaMode === 'placement'
                ? difficulty === 'strict'
                  ? 'Bar-Raiser Panelist'
                  : 'Friendly Placement Mentor'
                : difficulty === 'strict'
                  ? 'Strict External University Examiner'
                  : 'Friendly Senior Professor';

            const savedRecord =
              vivaMode === 'placement'
                ? {
                    id: `placement_${Date.now()}`,
                    mode: 'placement',
                    date: new Date().toLocaleDateString(),
                    candidateName: turnData.candidateName || candidateName.trim(),
                    interviewerName: turnData.interviewerName || interviewerName,
                    department: activeDepartmentName,
                    targetRole: activeTargetRole,
                    roundType,
                    experienceLevel,
                    resumeFileName: placementResume?.name || '',
                    subjectName: activeTargetRole,
                    subjectCode: activeDepartmentName,
                    language: langLabel,
                    persona: personaLabel,
                    finalReport: verifiedReportCard,
                    vivaHistory: updatedHistory,
                  }
                : {
                    id: `viva_${Date.now()}`,
                    mode: 'viva',
                    date: new Date().toLocaleDateString(),
                    subjectName: selectedSubject?.name || 'General Subject',
                    subjectCode: selectedSubject?.code || 'N/A',
                    courseName: selectedCourse?.name || 'University Examination',
                    language: langLabel,
                    persona: personaLabel,
                    finalReport: verifiedReportCard,
                    vivaHistory: updatedHistory,
                  };

            setRecentVivas((prev) => {
              const next = [savedRecord, ...prev].slice(0, 6);
              localStorage.setItem('sankalp_viva_results', JSON.stringify(next));
              return next;
            });
          } catch {}

          const finalLead =
            language === 'hindi'
              ? vivaMode === 'placement'
                ? 'बहुत अच्छा, आज का हमारा मॉक प्लेसमेंट इंटरव्यू यहीं समाप्त होता है। आपका विस्तृत कॉम्पिटेंसी स्कोरकार्ड और फीडबैक स्क्रीन पर तैयार है।'
                : 'इस प्रकार आपकी मौखिक परीक्षा संपन्न होती है। आपका मूल्यांकन परिणाम स्क्रीन पर उपलब्ध है।'
              : language === 'hinglish'
                ? vivaMode === 'placement'
                  ? 'Thank you! Aaj ka placement mock interview yahin wrap-up hota hai. Aapka detailed competency scorecard aur feedback screen par ready hai.'
                  : 'Viva exam complete ho gaya hai. Aapka overall scorecard screen par ready hai.'
                : vivaMode === 'placement'
                  ? 'Thank you for walking through all the rounds today. That wraps up our placement interview panel — your detailed competency scorecard is ready on screen.'
                  : 'That concludes your oral viva examination. Your overall result is ready on screen.';

          // Placement interview speaks naturally like a human panelist (written benchmark stays visible on screen/PDF)
          const finalSpeech =
            vivaMode === 'placement'
              ? [turnFeedback, finalLead].filter(Boolean).join(' ')
              : `${turnFeedback}.${modelAnswerSpeech} ${finalLead}`;
          speakExaminerText(finalSpeech);
          return;
        }

        // CASE B: Moving to Follow-Up or Next Question
        setPanelGreeting('');
        setTranscript('');
        setInterimTranscript('');
        setCurrentQuestion(turnData.next_question_text);
        setQuestionNumber(turnData.next_question_number || questionNumber + 1);
        setIsCrossQuestion(crossNext);

        if (vivaMode === 'placement') {
          // Natural human interviewer bridge + follow-up / next question (without robotic "Next question:" or reading textbook aloud)
          const nextSpeech = [turnFeedback, turnData.next_question_text].filter(Boolean).join(' ');
          speakExaminerText(nextSpeech);
        } else {
          const promptLead =
            language === 'hindi'
              ? crossNext
                ? 'अब इस प्रति-प्रश्न (Cross-Question) का उत्तर दें:'
                : 'अगला प्रश्न:'
              : language === 'hinglish'
                ? crossNext
                  ? 'Ab is cross-question ka answer dein:'
                  : 'Next question:'
                : crossNext
                  ? 'Now answer this follow-up:'
                  : 'Next question:';
          const nextSpeech = `${turnFeedback}.${modelAnswerSpeech} ${promptLead} ${turnData.next_question_text}`;
          speakExaminerText(nextSpeech);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error evaluating response');
    } finally {
      setLoading(false);
    }
  };

  // Repeat the current examiner/interviewer question
  const handleRepeatQuestion = () => {
    unlockMobileAudio();
    if (!currentQuestion) return;
    const repeatLead =
      vivaMode === 'placement'
        ? language === 'hindi'
          ? 'ज़रूर, मैं यह प्रश्न दोहराता हूँ:'
          : language === 'hinglish'
            ? 'Sure, main repeat karta hoon:'
            : 'Sure —'
        : language === 'hindi'
          ? 'प्रश्न दोहराते हैं:'
          : language === 'hinglish'
            ? 'Question repeat kar raha hoon:'
            : 'Let me repeat the question:';
    speakExaminerText(`${repeatLead} ${currentQuestion}`);
  };

  // End session early
  const handleEndVivaEarly = () => {
    stopSpeech();
    stopListening();
    setSessionState('setup');
    toast.success(vivaMode === 'placement' ? 'Interview session concluded.' : 'Viva session concluded.');
  };

  // Unified PDF builder helper for both Oral Viva and Placement Mock Interview Scorecards
  const buildScorecardPdfArtifact = (returnArtifact = false) => {
    const meta = reportMeta || {};
    const activeMode = meta.mode || finalReport?.mode || vivaMode;
    const langText = meta.language || (language === 'hindi' ? 'Hindi' : language === 'hinglish' ? 'Hinglish' : 'English');

    if (activeMode === 'placement') {
      return exportPlacementScorecardPdf({
        finalReport,
        vivaHistory,
        candidateName: meta.candidateName || finalReport?.candidateName || candidateName.trim(),
        interviewerName: meta.interviewerName || finalReport?.interviewerName || interviewerName,
        department: meta.department || finalReport?.department || activeDepartmentName,
        targetRole: meta.targetRole || finalReport?.targetRole || activeTargetRole,
        roundType: meta.roundType || finalReport?.roundType || roundType,
        experienceLevel: meta.experienceLevel || finalReport?.experienceLevel || experienceLevel,
        resumeFileName: meta.resumeFileName ?? finalReport?.resumeFileName ?? placementResume?.name ?? '',
        language: langText,
        persona: meta.persona || (difficulty === 'strict' ? 'strict' : 'friendly'),
        returnArtifact,
      });
    }

    return exportVivaScorecardPdf({
      finalReport,
      vivaHistory,
      selectedSubject: meta.selectedSubject || selectedSubject,
      selectedCourse: meta.selectedCourse || selectedCourse,
      language: langText,
      persona: meta.persona || (difficulty === 'strict' ? 'Strict External University Examiner' : 'Friendly Senior Professor'),
      returnArtifact,
    });
  };

  // Export 100% Native Vector PDF Scorecard
  const handleExportScorecardPdf = async () => {
    if (!finalReport) {
      toast.error('No report available to export.');
      return;
    }
    try {
      setIsExportingPdf(true);
      toast.loading('Generating Official Scorecard PDF...', { id: 'viva-pdf' });
      await buildScorecardPdfArtifact(false);
      toast.success('Official Scorecard PDF downloaded!', { id: 'viva-pdf' });
    } catch (err) {
      console.error('PDF export failed:', err);
      toast.error(err?.message || 'Failed to export PDF scorecard. Please try again.', { id: 'viva-pdf' });
    } finally {
      setIsExportingPdf(false);
    }
  };

  // Share Official Scorecard PDF via WhatsApp
  const handleShareScorecardWhatsApp = async () => {
    if (!finalReport || isSharingWhatsapp) {
      if (!finalReport) toast.error('No report available to share.');
      return;
    }
    try {
      setIsSharingWhatsapp(true);
      await shareReportPdfOnWhatsApp(() => buildScorecardPdfArtifact(true));
    } finally {
      setIsSharingWhatsapp(false);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F6F7FB] dark:bg-black text-gray-950 dark:text-white overflow-hidden font-sans select-none">
      {/* ============================================================ */}
      {/* 1. SETUP SCREEN: Clean Animated Studio Console               */}
      {/* ============================================================ */}
      {sessionState === 'setup' && (() => {
        const subjectUnits = selectedSubject?.units || [];
        const activeUnitObj = selectedUnitNumber
          ? subjectUnits.find((u) => u.number === Number(selectedUnitNumber))
          : null;
        const isPlacement = vivaMode === 'placement';

        return (
          <div className="relative flex-1 overflow-y-auto px-2.5 sm:px-6 lg:px-8 py-2.5 sm:py-6 pb-5 sm:pb-6 flex justify-center items-start font-studio-sans">
            {/* Subtle Ambient Studio Glow */}
            <div className="pointer-events-none fixed inset-0 overflow-hidden flex justify-center">
              <motion.div
                animate={{
                  background: isPlacement
                    ? 'radial-gradient(circle at 50% 15%, rgba(16, 185, 129, 0.10), transparent 60%)'
                    : 'radial-gradient(circle at 50% 15%, rgba(14, 165, 233, 0.10), transparent 60%)',
                }}
                transition={{ duration: 0.45 }}
                className="w-full max-w-5xl h-[420px]"
              />
            </div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              className="relative z-10 w-full max-w-5xl bg-white/95 dark:bg-[#090b10]/95 backdrop-blur-xl border border-gray-200/80 dark:border-neutral-800/90 rounded-2xl sm:rounded-3xl p-3 sm:p-6 lg:p-7 shadow-lg shadow-black/[0.03] dark:shadow-2xl space-y-3.5 sm:space-y-5 sm:my-auto"
            >
              {/* Header Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4 pb-3 sm:pb-4 border-b border-gray-100 dark:border-neutral-800/80">
                <div className="flex flex-row items-center gap-3 text-left min-w-0">
                  <motion.div
                    whileHover={{ scale: 1.05, rotate: -2 }}
                    transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                    className={`relative w-11 h-11 sm:w-14 sm:h-14 rounded-xl sm:rounded-2xl overflow-hidden bg-[#0b0d12] border shrink-0 shadow-md ${
                      isPlacement
                        ? 'border-emerald-500/45 shadow-emerald-500/15'
                        : 'border-sky-500/45 shadow-sky-500/15'
                    }`}
                  >
                    <img
                      src="/mascot/owl-viva-examiner.png"
                      alt="SANKALP AI Examiner"
                      className="w-full h-full object-cover"
                    />
                  </motion.div>

                  <div className="space-y-0.5 min-w-0 flex-1">
                    <AnimatePresence mode="wait">
                      <motion.h1
                        key={isPlacement ? 'title-placement' : 'title-viva'}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.16 }}
                        className="font-studio-display text-lg sm:text-2xl font-bold text-gray-950 dark:text-white tracking-tight truncate"
                      >
                        {isPlacement ? 'Mock Interview' : 'AI Viva-Voce'}
                      </motion.h1>
                    </AnimatePresence>
                    <p className="text-[11px] sm:text-xs text-gray-500 dark:text-neutral-400 truncate">
                      {isPlacement
                        ? `${interviewerName} Panel • ${activeTargetRole}`
                        : selectedSubject
                          ? `${selectedSubject.code} — ${selectedSubject.name}`
                          : 'Choose a subject to begin'}
                    </p>
                  </div>
                </div>

                {/* Animated Mode Switcher + Direct AI Resume Tab (Zero Horizontal Overflow on Mobile) */}
                <div className="w-full lg:w-auto">
                  <div className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto p-1 rounded-xl sm:rounded-2xl bg-gray-100/90 dark:bg-[#12151e] border border-gray-200/75 dark:border-neutral-800/90 relative gap-0.5">
                    {[
                      { id: 'viva', label: 'Subject Viva', mobileLabel: 'Oral Viva', icon: BookOpen },
                      { id: 'placement', label: 'Mock Interview', mobileLabel: 'Interview', icon: Briefcase },
                    ].map((tab) => {
                      const IconComp = tab.icon;
                      const active = vivaMode === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => {
                            setVivaMode(tab.id);
                            setReportMeta(null);
                          }}
                          className={`relative z-10 px-2 sm:px-4 py-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'text-white dark:text-black'
                              : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="vivaModePill"
                              transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                              className="absolute inset-0 -z-10 rounded-lg sm:rounded-xl bg-gray-950 dark:bg-white shadow-sm"
                            />
                          )}
                          <IconComp className="w-3.5 h-3.5 shrink-0" />
                          <span className="sm:hidden">{tab.mobileLabel}</span>
                          <span className="hidden sm:inline">{tab.label}</span>
                        </button>
                      );
                    })}
                    <Link
                      to="/resume"
                      className="relative z-10 px-2 sm:px-3.5 py-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1.5 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10 transition-colors whitespace-nowrap"
                    >
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>AI Resume</span>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Clean Horizontal Two-Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 lg:gap-7 items-stretch">
                {/* LEFT COLUMN: Track & Topic Selection */}
                <div className="lg:col-span-7 flex flex-col min-w-0">
                  <AnimatePresence mode="wait">
                    {!isPlacement ? (
                      <motion.div
                        key="setup-viva-panel"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="h-full flex flex-col justify-between gap-3 sm:gap-4 p-3 sm:p-5 rounded-2xl bg-gray-50/70 dark:bg-[#0e1118] border border-gray-200/75 dark:border-neutral-800/80"
                      >
                        <div className="space-y-4">
                          {/* Subject Selector */}
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400">
                              Subject
                            </label>
                            <div className="relative">
                              <select
                                value={selectedSubject?._id || ''}
                                onChange={(e) => {
                                  const found = subjects.find((s) => s._id === e.target.value);
                                  if (found) setSelectedSubject(found);
                                }}
                                className="appearance-none w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/90 dark:border-neutral-800 hover:border-sky-400/70 dark:hover:border-sky-700 text-xs sm:text-sm text-gray-950 dark:text-white font-semibold focus:outline-none focus:border-sky-500 transition-colors cursor-pointer"
                              >
                                {subjects.map((s) => (
                                  <option
                                    key={s._id}
                                    value={s._id}
                                    className="bg-white dark:bg-neutral-900 text-gray-950 dark:text-white"
                                  >
                                    {s.code} — {s.name}
                                  </option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-gray-400 dark:text-neutral-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                            </div>
                          </div>

                          {/* Clean Unit Pills (Replaces Duplicate Select) */}
                          {subjectUnits.length > 0 && (
                            <div className="space-y-2">
                              <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 block">
                                Syllabus Focus
                              </label>
                              <div className="flex items-center flex-nowrap overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => setSelectedUnitNumber('')}
                                  className={`relative z-10 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                                    !selectedUnitNumber
                                      ? 'text-white dark:text-black'
                                      : 'bg-white dark:bg-[#080a0f] text-gray-700 dark:text-neutral-300 border border-gray-200/80 dark:border-neutral-800 hover:border-sky-400/70'
                                  }`}
                                >
                                  {!selectedUnitNumber && (
                                    <motion.span
                                      layoutId="vivaUnitPill"
                                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                      className="absolute inset-0 -z-10 rounded-xl bg-gray-950 dark:bg-white"
                                    />
                                  )}
                                  Full Syllabus
                                </button>
                                {subjectUnits.map((u) => {
                                  const active = String(selectedUnitNumber) === String(u.number);
                                  return (
                                    <button
                                      key={u.number}
                                      type="button"
                                      onClick={() => setSelectedUnitNumber(String(u.number))}
                                      title={`Unit ${u.number}: ${u.name}`}
                                      className={`relative z-10 px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer max-w-[200px] sm:max-w-[210px] truncate shrink-0 ${
                                        active
                                          ? 'text-white'
                                          : 'bg-white dark:bg-[#080a0f] text-gray-700 dark:text-neutral-300 border border-gray-200/80 dark:border-neutral-800 hover:border-sky-400/70'
                                      }`}
                                    >
                                      {active && (
                                        <motion.span
                                          layoutId="vivaUnitPill"
                                          transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                          className="absolute inset-0 -z-10 rounded-xl bg-sky-600"
                                        />
                                      )}
                                      Unit {u.number}: {u.name}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Single Clean Animated Syllabus Preview */}
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activeUnitObj ? `unit-${activeUnitObj.number}` : 'full-syllabus'}
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            transition={{ duration: 0.16 }}
                            className="p-3.5 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800/90 space-y-1"
                          >
                            <p className="font-studio-display text-xs sm:text-sm font-bold text-gray-950 dark:text-white">
                              {activeUnitObj
                                ? `Unit ${activeUnitObj.number}: ${activeUnitObj.name}`
                                : 'All Units Practical Coverage'}
                            </p>
                            <p className="text-xs text-gray-600 dark:text-neutral-400 leading-relaxed whitespace-pre-line max-h-28 overflow-y-auto pr-1">
                              {activeUnitObj
                                ? activeUnitObj.description ||
                                  (activeUnitObj.topics || []).join(', ') ||
                                  'Core concepts and working mechanisms.'
                                : `Adaptive oral questions drawn across all units of ${
                                    selectedSubject?.name || 'this subject'
                                  } with follow-up cross-questions.`}
                            </p>
                          </motion.div>
                        </AnimatePresence>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="setup-placement-panel"
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className="h-full flex flex-col justify-between gap-3 p-3 sm:p-5 rounded-2xl bg-gray-50/70 dark:bg-[#0e1118] border border-gray-200/75 dark:border-neutral-800/80"
                      >
                        {/* 1. Resume + Candidate Name Row */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
                          <div className="sm:col-span-7">
                            <input
                              ref={resumeInputRef}
                              type="file"
                              accept=".pdf,.docx,.doc,.txt,.md"
                              onChange={handleResumeUpload}
                              className="hidden"
                            />
                            {placementResume ? (
                              <motion.div
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="h-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white dark:bg-[#080a0f] border border-emerald-300/80 dark:border-emerald-800/60"
                              >
                                <div className="flex items-center gap-2 min-w-0">
                                  <FileText className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                      {placementResume.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500 dark:text-neutral-400">
                                      {formatFileSize(placementResume.size)}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setShowResumeModal(true)}
                                    className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-neutral-800 text-gray-600 dark:text-neutral-300 cursor-pointer"
                                    title="Preview Resume Text"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => resumeInputRef.current?.click()}
                                    className="px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-gray-800 dark:text-neutral-200 text-[10px] font-semibold cursor-pointer"
                                  >
                                    Replace
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setPlacementResume(null)}
                                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                                    title="Remove Resume"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </motion.div>
                            ) : (
                              <button
                                type="button"
                                disabled={isParsingResume}
                                onClick={() => resumeInputRef.current?.click()}
                                className="w-full h-full min-h-[44px] px-3.5 py-2 rounded-xl border border-dashed border-gray-300 dark:border-neutral-700 hover:border-emerald-500/70 bg-white/80 dark:bg-[#080a0f] flex items-center justify-center gap-2 text-xs font-semibold text-gray-700 dark:text-neutral-200 transition-all cursor-pointer group"
                              >
                                {isParsingResume ? (
                                  <>
                                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                                    <span>Reading resume...</span>
                                  </>
                                ) : (
                                  <>
                                    <Upload className="w-3.5 h-3.5 text-emerald-500 group-hover:-translate-y-0.5 transition-transform shrink-0" />
                                    <span className="truncate">Upload Resume (PDF / DOCX)</span>
                                  </>
                                )}
                              </button>
                            )}
                          </div>

                          <div className="sm:col-span-5 relative">
                            <input
                              type="text"
                              value={candidateName}
                              onChange={(e) => {
                                setCandidateName(e.target.value);
                                setNameAutoDetected(false);
                              }}
                              placeholder="Your Name (optional)"
                              className="w-full h-full min-h-[44px] pl-3.5 pr-16 py-2 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/90 dark:border-neutral-800 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors"
                            />
                            {nameAutoDetected && candidateName.trim() && (
                              <span className="absolute right-2.5 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold">
                                Resume
                              </span>
                            )}
                          </div>
                        </div>

                        {/* 2. Field / Department Pills (1-Row Scroll on Mobile) */}
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 block">
                            Field / Department
                          </label>
                          <div className="flex items-center flex-nowrap overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap gap-1.5">
                            {PLACEMENT_DEPARTMENTS.map((dept) => {
                              const isActive = selectedDeptId === dept.id;
                              return (
                                <button
                                  key={dept.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedDeptId(dept.id);
                                    if (!dept.isCustom) {
                                      setSelectedRole(dept.roles[0] || '');
                                      setCustomRole('');
                                    }
                                  }}
                                  className={`relative z-10 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer flex items-center gap-1 shrink-0 whitespace-nowrap ${
                                    isActive
                                      ? dept.isCustom
                                        ? 'text-white border-emerald-600'
                                        : 'text-white dark:text-black border-transparent'
                                      : dept.isCustom
                                        ? 'bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 hover:border-emerald-400'
                                        : 'bg-white dark:bg-[#080a0f] border-gray-200/80 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 hover:border-gray-300 dark:hover:border-neutral-700'
                                  }`}
                                >
                                  {isActive && (
                                    <motion.span
                                      layoutId="deptActivePill"
                                      transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                      className={`absolute inset-0 -z-10 rounded-xl ${
                                        dept.isCustom ? 'bg-emerald-600' : 'bg-gray-950 dark:bg-white'
                                      }`}
                                    />
                                  )}
                                  {dept.isCustom && <Edit3 className="w-3 h-3 shrink-0" />}
                                  <span>{dept.shortLabel}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Target Role or Custom Self-Type */}
                        <AnimatePresence mode="wait">
                          {isCustomDeptMode ? (
                            <motion.div
                              key="custom-dept-fields"
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.16 }}
                              className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/15 border border-emerald-200/80 dark:border-emerald-800/40 space-y-2"
                            >
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <input
                                  type="text"
                                  value={customDepartment}
                                  onChange={(e) => setCustomDepartment(e.target.value)}
                                  placeholder="Department (e.g., Biotechnology, Aviation)"
                                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#080a0f] border border-gray-200 dark:border-neutral-800 text-xs text-gray-950 dark:text-white focus:outline-none focus:border-emerald-500"
                                />
                                <input
                                  type="text"
                                  value={customRole}
                                  onChange={(e) => setCustomRole(e.target.value)}
                                  placeholder="Target Job Role (e.g., Embedded Engineer)"
                                  className="w-full px-3 py-2 rounded-lg bg-white dark:bg-[#080a0f] border border-gray-200 dark:border-neutral-800 text-xs text-gray-950 dark:text-white focus:outline-none focus:border-emerald-500"
                                />
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {[
                                  { dept: 'Supply Chain & Logistics', role: 'Operations Trainee' },
                                  { dept: 'Healthcare Mgmt', role: 'Hospital Admin' },
                                  { dept: 'Cyber Forensics', role: 'SOC Analyst L1' },
                                ].map((ex) => (
                                  <button
                                    key={ex.role}
                                    type="button"
                                    onClick={() => {
                                      setCustomDepartment(ex.dept);
                                      setCustomRole(ex.role);
                                    }}
                                    className="px-2 py-0.5 rounded-md bg-white dark:bg-black/50 border border-gray-200 dark:border-neutral-800 text-[10px] font-medium text-gray-600 dark:text-neutral-300 hover:border-emerald-500 cursor-pointer"
                                  >
                                    {ex.role}
                                  </button>
                                ))}
                              </div>
                            </motion.div>
                          ) : (
                            <motion.div
                              key={`dept-roles-${activeDeptObj.id}`}
                              initial={{ opacity: 0, y: 6 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -6 }}
                              transition={{ duration: 0.16 }}
                              className="space-y-2"
                            >
                              <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto sm:max-h-none pr-0.5">
                                {activeDeptObj.roles.map((r) => {
                                  const active = !customRole.trim() && selectedRole === r;
                                  return (
                                    <button
                                      key={r}
                                      type="button"
                                      onClick={() => {
                                        setSelectedRole(r);
                                        setCustomRole('');
                                      }}
                                      className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all cursor-pointer ${
                                        active
                                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                                          : 'bg-white dark:bg-[#080a0f] border-gray-200/80 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 hover:border-emerald-400/70'
                                      }`}
                                    >
                                      {r}
                                    </button>
                                  );
                                })}
                              </div>
                              <input
                                type="text"
                                value={customRole}
                                onChange={(e) => setCustomRole(e.target.value)}
                                placeholder={`Or type any custom role in ${activeDeptObj.shortLabel}...`}
                                className="w-full px-3 py-1.5 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-emerald-500 transition-colors"
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* 4. Round Focus & Experience Level */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                          <div className="sm:col-span-7 space-y-1.5">
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 block">
                              Round
                            </label>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800">
                              {INTERVIEW_ROUND_TYPES.map((rt) => {
                                const active = roundType === rt.id;
                                return (
                                  <button
                                    key={rt.id}
                                    type="button"
                                    onClick={() => setRoundType(rt.id)}
                                    title={rt.description}
                                    className={`relative z-10 py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                                      active
                                        ? 'text-white dark:text-black'
                                        : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                                    }`}
                                  >
                                    {active && (
                                      <motion.span
                                        layoutId="placementRoundPill"
                                        transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                        className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white"
                                      />
                                    )}
                                    {rt.shortLabel}
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="sm:col-span-5 space-y-1.5">
                            <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 block">
                              Level
                            </label>
                            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800">
                              {EXPERIENCE_LEVELS.map((lvl) => {
                                const active = experienceLevel === lvl.id;
                                return (
                                  <button
                                    key={lvl.id}
                                    type="button"
                                    onClick={() => setExperienceLevel(lvl.id)}
                                    className={`relative z-10 py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                                      active
                                        ? 'text-white dark:text-black'
                                        : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                                    }`}
                                  >
                                    {active && (
                                      <motion.span
                                        layoutId="placementExpPill"
                                        transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                        className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white"
                                      />
                                    )}
                                    {lvl.id === 'fresher' ? 'Fresher' : lvl.id === 'internship' ? 'Intern' : '1–3 Yrs'}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* RIGHT COLUMN: Delivery Controls & Animated Launch CTA */}
                <div className="lg:col-span-5 flex flex-col justify-between gap-3.5 sm:gap-4 p-3 sm:p-5 rounded-2xl bg-gray-50/70 dark:bg-[#0e1118] border border-gray-200/75 dark:border-neutral-800/80 min-w-0">
                  <div className="space-y-4">
                    {/* Spoken Language */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 block">
                        Spoken Language
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800">
                        {[
                          { id: 'english', label: 'English' },
                          { id: 'hindi', label: 'हिंदी' },
                          { id: 'hinglish', label: 'Hinglish' },
                        ].map((l) => {
                          const active = language === l.id;
                          return (
                            <button
                              key={l.id}
                              type="button"
                              onClick={() => setLanguage(l.id)}
                              className={`relative z-10 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'text-white dark:text-black'
                                  : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="vivaLangPill"
                                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                  className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white shadow-2xs"
                                />
                              )}
                              {l.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Tone / Panel Style */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 block">
                        {isPlacement ? 'Interviewer Tone' : 'Examiner Tone'}
                      </label>
                      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800">
                        {[
                          { id: 'strict', label: isPlacement ? 'Bar-Raiser' : 'Strict External' },
                          { id: 'friendly', label: isPlacement ? 'Mentor Coach' : 'Friendly Prof' },
                        ].map((p) => {
                          const active = difficulty === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setDifficulty(p.id)}
                              className={`relative z-10 py-2 px-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'text-white dark:text-black'
                                  : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="vivaPersonaPill"
                                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                  className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white shadow-2xs"
                                />
                              )}
                              {p.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Questions Count */}
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 block">
                        Questions
                      </label>
                      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800">
                        {[3, 5, 8].map((n) => {
                          const active = totalQuestions === n;
                          return (
                            <button
                              key={n}
                              type="button"
                              onClick={() => setTotalQuestions(n)}
                              className={`relative z-10 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                active
                                  ? 'text-white dark:text-black'
                                  : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                              }`}
                            >
                              {active && (
                                <motion.span
                                  layoutId="vivaLenPill"
                                  transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                  className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white shadow-2xs"
                                />
                              )}
                              <span className="font-studio-display">{n}</span> Qs
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* AI Voice + Test Button */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400">
                          Voice
                        </label>
                        {isPlacement && (
                          <button
                            type="button"
                            onClick={() => setRealInterviewMode(!realInterviewMode)}
                            title="Hides hints & scores until the interview finishes"
                            className="text-[11px] font-semibold text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white flex items-center gap-1.5 cursor-pointer"
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                realInterviewMode ? 'bg-emerald-500' : 'bg-sky-500'
                              }`}
                            />
                            <span>{realInterviewMode ? 'Real Call Mode' : 'Coach Tips On'}</span>
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#080a0f] border border-gray-200/80 dark:border-neutral-800">
                          {[
                            { id: 'female', label: language === 'hindi' ? 'Swara (F)' : 'Neerja (F)' },
                            { id: 'male', label: language === 'hindi' ? 'Madhur (M)' : 'Prabhat (M)' },
                          ].map((v) => {
                            const active = voiceGender === v.id;
                            return (
                              <button
                                key={v.id}
                                type="button"
                                onClick={() => {
                                  setVoiceGender(v.id);
                                  setStoredVoiceGender(v.id);
                                }}
                                className={`relative z-10 py-1.5 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                  active
                                    ? 'text-white dark:text-black'
                                    : 'text-gray-600 dark:text-neutral-400 hover:text-gray-950 dark:hover:text-white'
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="vivaVoicePill"
                                    transition={{ type: 'spring', stiffness: 440, damping: 32 }}
                                    className="absolute inset-0 -z-10 rounded-lg bg-gray-950 dark:bg-white shadow-2xs"
                                  />
                                )}
                                {v.label}
                              </button>
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          onClick={handleTestMobileAudio}
                          className="px-3 py-2 rounded-xl bg-white hover:bg-gray-100 dark:bg-[#080a0f] dark:hover:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-xs font-semibold text-gray-800 dark:text-neutral-200 flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                          title="Play sample voice"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-sky-500" />
                          <span>Test</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Animated Launch Button */}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    onClick={handleStartViva}
                    disabled={loading}
                    className={`group w-full py-3.5 rounded-xl font-studio-display font-bold text-sm tracking-tight flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer disabled:opacity-50 ${
                      isPlacement
                        ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                        : 'bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black'
                    }`}
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>{isPlacement ? 'Starting Interview...' : 'Preparing Viva...'}</span>
                      </>
                    ) : (
                      <>
                        {isPlacement ? <Briefcase className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                        <span>{isPlacement ? 'Start Interview' : 'Start Viva'}</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </motion.button>
                </div>
              </div>

              {/* Clean Horizontal Recent Scorecards Row (Only if Saved Sessions Exist) */}
              {recentVivas.length > 0 && (
                <div className="pt-3 border-t border-gray-100 dark:border-neutral-800/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-neutral-400 flex items-center gap-1.5">
                      <Award className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Recent Sessions</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {recentVivas.slice(0, 4).map((item) => {
                      const isPl = item.mode === 'placement' || item.finalReport?.mode === 'placement';
                      const sc = item.finalReport?.overall_score ?? 0;
                      const mx = Math.max(1, item.finalReport?.max_possible_score ?? (isPl ? 50 : 25));
                      const pct = Math.round((sc / mx) * 100);
                      return (
                        <motion.button
                          key={item.id}
                          type="button"
                          whileHover={{ y: -2 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 28 }}
                          onClick={() => {
                            setFinalReport(item.finalReport);
                            setVivaHistory(item.vivaHistory || []);
                            setReportMeta(
                              isPl
                                ? {
                                    mode: 'placement',
                                    candidateName: item.candidateName || item.finalReport?.candidateName || '',
                                    interviewerName: item.interviewerName || item.finalReport?.interviewerName || 'Ananya',
                                    department: item.department || item.subjectCode,
                                    targetRole: item.targetRole || item.subjectName,
                                    roundType: item.roundType || 'mixed',
                                    experienceLevel: item.experienceLevel || 'fresher',
                                    resumeFileName: item.resumeFileName || '',
                                    language: item.language,
                                    persona: item.persona,
                                  }
                                : {
                                    mode: 'viva',
                                    selectedSubject: { name: item.subjectName, code: item.subjectCode },
                                    selectedCourse: { name: item.courseName },
                                    language: item.language,
                                    persona: item.persona,
                                  }
                            );
                            setSessionState('report_card');
                          }}
                          className="p-2.5 rounded-xl bg-gray-50/80 dark:bg-[#0e1118] border border-gray-200/80 dark:border-neutral-800/80 hover:border-gray-300 dark:hover:border-neutral-700 flex items-center justify-between gap-2 text-left cursor-pointer group"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate group-hover:underline">
                              {isPl ? (item.targetRole || item.subjectName) : item.subjectName}
                            </p>
                            <p className="text-[10px] text-gray-500 dark:text-neutral-400 truncate mt-0.5">
                              {isPl ? 'Interview' : 'Viva'} &bull; {pct}%
                            </p>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-lg font-studio-display font-bold text-[10px] shrink-0 ${
                              isPl
                                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                : 'bg-sky-500/15 text-sky-700 dark:text-sky-300'
                            }`}
                          >
                            {item.finalReport?.hiring_recommendation || item.finalReport?.grade || 'A'}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        );
      })()}

      {/* ============================================================ */}
      {/* 2. ACTIVE VIVA SCREEN: Voice-First Oral Exam Call Desk */}
      {/* ============================================================ */}
      {sessionState === 'in_viva' && (
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-[#F6F7FB] dark:bg-black">
          {/* Top Status Bar */}
          <div className="px-2.5 sm:px-5 py-2 border-b border-gray-200/85 dark:border-neutral-800/90 bg-white dark:bg-[#0b0d12] md:bg-white/95 md:dark:bg-[#0b0d12]/95 md:backdrop-blur-md flex items-center justify-between gap-2 shrink-0 overflow-x-auto no-scrollbar">
            {/* Left Status Badges */}
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0 shrink-0">
              <span className="px-2 sm:px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-[10px] sm:text-[11px] font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                <span className="font-mono">
                  {vivaMode === 'placement' ? `LIVE ${formatCallDuration(callSeconds)} • ` : ''}Q{questionNumber}/{totalQuestions}
                </span>
              </span>

              {/* Minimal Segmented Progress Dots (Desktop) */}
              <div className="hidden sm:flex items-center gap-1 px-1">
                {Array.from({ length: totalQuestions }).map((_, idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      idx + 1 < questionNumber
                        ? 'w-3 bg-emerald-500'
                        : idx + 1 === questionNumber
                          ? 'w-4 bg-sky-500'
                          : 'w-1.5 bg-gray-200 dark:bg-neutral-800'
                    }`}
                  />
                ))}
              </div>

              <span className="px-2 py-0.5 rounded-full bg-gray-100 dark:bg-[#14161e] border border-gray-200/85 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 text-[10px] font-semibold uppercase whitespace-nowrap shrink-0">
                {language === 'hindi' ? 'हिंदी' : language === 'hinglish' ? 'Hinglish' : 'English'}
              </span>

              {isCrossQuestion && (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-[10px] font-bold whitespace-nowrap shrink-0 flex items-center gap-1">
                  <Zap className="w-2.5 h-2.5" />
                  <span>Follow-Up</span>
                </span>
              )}

              <span className="hidden md:inline text-xs font-medium text-gray-500 dark:text-neutral-400 truncate max-w-[280px] whitespace-nowrap pl-1">
                {vivaMode === 'placement'
                  ? `${interviewerName}${candidateName.trim() ? ` • ${candidateName.trim().split(' ')[0]}` : ''} • ${activeTargetRole}`
                  : selectedSubject?.name}
              </span>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              {vivaMode === 'placement' ? (
                placementResume && (
                  <button
                    type="button"
                    onClick={() => setShowResumeModal(true)}
                    className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1a1d27] text-gray-800 dark:text-neutral-200 text-[11px] font-semibold flex items-center gap-1 border border-gray-200/90 dark:border-neutral-800 transition-colors cursor-pointer shrink-0"
                    title="View Resume Context"
                  >
                    <FileText className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="hidden sm:inline">Resume</span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => setShowSyllabusModal(true)}
                  className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1a1d27] text-gray-800 dark:text-neutral-200 text-[11px] font-semibold flex items-center gap-1 border border-gray-200/90 dark:border-neutral-800 transition-colors cursor-pointer shrink-0"
                  title="View Prescribed Syllabus Topics"
                >
                  <BookOpen className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
                  <span className="hidden sm:inline">Syllabus</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRepeatQuestion}
                className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1a1d27] text-gray-800 dark:text-neutral-200 text-[11px] font-semibold flex items-center gap-1 border border-gray-200/90 dark:border-neutral-800 transition-colors cursor-pointer shrink-0"
                title="Repeat Examiner Question"
              >
                <RotateCcw className="w-3.5 h-3.5 text-gray-600 dark:text-neutral-400" />
                <span className="hidden sm:inline">Repeat</span>
              </button>
              <button
                type="button"
                onClick={handleEndVivaEarly}
                className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/35 dark:hover:bg-rose-950/55 border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
                title="Conclude Examination"
              >
                <Square className="w-3 h-3 fill-current" />
                <span className="hidden sm:inline">End</span>
              </button>
            </div>
          </div>

          {/* Center Stage: The Live Voice Examination Orb & Audio Wave */}
          <div className="flex-1 overflow-y-auto p-2.5 sm:p-5 flex flex-col items-center justify-start sm:justify-between max-w-2xl mx-auto w-full gap-2.5 sm:gap-4">
            {/* Examiner / Interviewer Question Box with Animated Transition */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`q-${questionNumber}-${isCrossQuestion}-${currentQuestion?.slice(0, 20)}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="w-full p-3 sm:p-4 rounded-2xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 shadow-xs dark:shadow-xl space-y-2 text-center"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap pb-2 border-b border-gray-100 dark:border-neutral-800/80">
                  <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-gray-600 dark:text-neutral-300 uppercase tracking-wider flex-wrap">
                    <Volume2 className="w-3.5 h-3.5 text-sky-500 dark:text-sky-400" />
                    <span>{vivaMode === 'placement' ? `${interviewerName} (Live Interviewer)` : 'Examiner Question'}</span>
                    {currentQuestionTopic && (
                      <span className="px-2 py-0.5 rounded-full bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border border-sky-200/70 dark:border-sky-800/50 text-[10px] font-semibold normal-case">
                        {currentQuestionTopic}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {vivaMode === 'placement' && examinerFeedback && realInterviewMode && (
                      <button
                        type="button"
                        onClick={() => setShowMidCallHints((prev) => !prev)}
                        className="px-2 py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1c1f2b] text-gray-600 dark:text-neutral-300 text-[10px] font-semibold flex items-center gap-1 border border-gray-200/90 dark:border-neutral-800 cursor-pointer"
                        title="Peek at written benchmark tip mid-call"
                      >
                        <Eye className="w-3 h-3" />
                        <span className="hidden sm:inline">{showMidCallHints ? 'Hide Tip' : 'Coach Tip'}</span>
                      </button>
                    )}

                    {/* Direct Mobile Audio Hear / Replay Button */}
                    <button
                      type="button"
                      onClick={() => {
                        unlockMobileAudio();
                        if (examinerSpeaking) {
                          stopSpeech();
                          setExaminerSpeaking(false);
                        } else {
                          const toReplay =
                            vivaMode === 'placement' && questionNumber === 1 && panelGreeting
                              ? `${panelGreeting} ${currentQuestion}`
                              : currentQuestion;
                          speakExaminerText(toReplay);
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1c1f2b] text-gray-800 dark:text-neutral-200 text-[10px] sm:text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer border border-gray-200/90 dark:border-neutral-800"
                      title="Play / Replay Voice"
                    >
                      {examinerSpeaking ? (
                        <>
                          <VolumeX className="w-3 h-3 text-rose-500" />
                          <span>Mute</span>
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-3 h-3 text-sky-500 dark:text-sky-400" />
                          <span>Hear Voice</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

              {vivaMode === 'placement' && questionNumber === 1 && panelGreeting && !examinerFeedback && (
                <div className="p-2.5 rounded-xl bg-sky-50/70 dark:bg-sky-950/20 border border-sky-200/75 dark:border-sky-800/40 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 block mb-0.5">
                    {interviewerName} &bull; Panel Opening
                  </span>
                  <p className="text-[11px] sm:text-xs text-gray-800 dark:text-neutral-200 leading-relaxed font-medium">
                    {panelGreeting}
                  </p>
                </div>
              )}

              {vivaMode === 'placement' && examinerFeedback && realInterviewMode && !showMidCallHints && (
                <div className="px-3 py-2 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/80 dark:border-neutral-800 text-left">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 block mb-0.5">
                    {interviewerName} responded:
                  </span>
                  <p className="text-[11px] sm:text-xs text-gray-700 dark:text-neutral-300 leading-relaxed">
                    "{examinerFeedback}"
                  </p>
                </div>
              )}

              <h2 className="md:font-display text-sm sm:text-base font-bold text-gray-950 dark:text-white leading-relaxed px-1">
                "{currentQuestion}"
              </h2>

              {examinerFeedback && (vivaMode !== 'placement' || !realInterviewMode || showMidCallHints) && (
                <div className="pt-2 border-t border-gray-100 dark:border-neutral-800 space-y-2 text-left animate-in fade-in duration-150">
                  <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-0.5">
                      {vivaMode === 'placement' ? 'Panel Response' : 'Examiner Feedback'}
                    </span>
                    <p className="text-[11px] sm:text-xs text-amber-950 dark:text-amber-200 leading-relaxed font-medium">
                      {examinerFeedback}
                    </p>
                  </div>

                  {examinerModelAnswer && (
                    <div className="p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/50">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1 mb-0.5">
                        <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        {vivaMode === 'placement' ? 'Written Benchmark Reference' : 'Ideal Answer'}
                      </span>
                      <p className="text-[11px] sm:text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed font-medium">
                        {examinerModelAnswer}
                      </p>
                    </div>
                  )}
                </div>
              )}
              </motion.div>
            </AnimatePresence>

            {/* ChatGPT-Style AI Glowing Voice Orb */}
            <div className="flex flex-col items-center justify-center py-0.5 sm:py-3 space-y-2 sm:space-y-3">
              <div className="relative flex items-center justify-center">
                {/* 1. Atmospheric Glowing Ambient Aura */}
                {examinerSpeaking ? (
                  <div className="absolute w-36 h-36 sm:w-56 sm:h-56 rounded-full bg-sky-500/25 blur-2xl animate-ai-breathe pointer-events-none" />
                ) : isListening ? (
                  <div className="absolute w-36 h-36 sm:w-56 sm:h-56 rounded-full bg-emerald-500/25 blur-2xl animate-ai-breathe pointer-events-none" />
                ) : (
                  <div className="absolute w-32 h-32 sm:w-48 sm:h-48 rounded-full bg-gray-400/15 dark:bg-white/5 blur-xl animate-ai-breathe pointer-events-none" />
                )}

                {/* 2. Concentric Ethereal Ripple Wave Rings */}
                {isListening && (
                  <>
                    <span className="absolute w-32 h-32 sm:w-52 sm:h-52 rounded-full border border-emerald-400/40 animate-ai-ripple pointer-events-none" />
                    <span className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full border border-emerald-500/30 animate-ai-ripple-delayed pointer-events-none" />
                  </>
                )}
                {examinerSpeaking && (
                  <>
                    <span className="absolute w-32 h-32 sm:w-52 sm:h-52 rounded-full border border-sky-400/40 animate-ai-ripple pointer-events-none" />
                    <span className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full border border-sky-500/30 animate-ai-ripple-delayed pointer-events-none" />
                  </>
                )}

                {/* 3. Live Reactive Examiner Call Circle */}
                <button
                  type="button"
                  onClick={() => (isListening ? stopListening() : startListening())}
                  disabled={loading}
                  className={`relative w-24 h-24 sm:w-36 sm:h-36 rounded-full overflow-hidden flex flex-col items-center justify-center transition-all duration-300 shadow-xl cursor-pointer select-none active:scale-95 bg-[#0b0d12] ${
                    isListening
                      ? 'ring-4 ring-emerald-400/80 shadow-[0_0_38px_rgba(16,185,129,0.5)] scale-105'
                      : examinerSpeaking
                        ? 'ring-4 ring-sky-400/80 shadow-[0_0_38px_rgba(14,165,233,0.45)] scale-105'
                        : loading
                          ? 'ring-4 ring-sky-500/50'
                          : 'ring-4 ring-gray-300/80 dark:ring-neutral-800 hover:ring-sky-400/60 shadow-md'
                  }`}
                >
                  <img
                    src={
                      loading
                        ? '/mascot/owl-thinking.png'
                        : isListening
                          ? '/mascot/owl-idea-portrait.png'
                          : '/mascot/owl-viva-examiner.png'
                    }
                    alt="SANKALP AI Examiner"
                    className={`w-full h-full object-cover transition-all duration-300 ${
                      loading ? 'opacity-75 scale-95 animate-pulse' : 'opacity-100 scale-100'
                    }`}
                  />

                  {/* Bottom Voice-State Overlay Scrim */}
                  <div className="absolute inset-x-0 bottom-0 h-11 sm:h-14 bg-gradient-to-t from-black/95 via-black/70 to-transparent flex flex-col items-center justify-end pb-1.5 sm:pb-2.5">
                    {loading ? (
                      <div className="flex items-center gap-1 text-sky-300">
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span className="text-[9px] font-bold tracking-wider uppercase">Thinking</span>
                      </div>
                    ) : isListening ? (
                      <div className="flex flex-col items-center gap-0.5">
                        <div className="flex items-center justify-center gap-1 h-3.5">
                          <span className="w-1 bg-emerald-300 rounded-full animate-ai-bar-2" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-4" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-3" />
                          <span className="w-1 bg-emerald-300 rounded-full animate-ai-bar-1" />
                        </div>
                        <span className="text-[9px] font-extrabold tracking-wider uppercase text-emerald-300">
                          Listening
                        </span>
                      </div>
                    ) : examinerSpeaking ? (
                      <div className="flex flex-col items-center gap-0.5">
                        <div className="flex items-center justify-center gap-1 h-3.5">
                          <span className="w-1 bg-sky-300 rounded-full animate-ai-bar-1" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-2" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-3" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-4" />
                          <span className="w-1 bg-sky-300 rounded-full animate-ai-bar-5" />
                        </div>
                        <span className="text-[9px] font-extrabold tracking-wider uppercase text-sky-300">
                          Speaking
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-white">
                        <Mic className="w-3 h-3 text-emerald-400" />
                        <span className="text-[9px] font-extrabold tracking-wider uppercase">
                          Tap Mic
                        </span>
                      </div>
                    )}
                  </div>
                </button>
              </div>

              {/* Status Hint Pill */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-[#0e1017] border border-gray-200/90 dark:border-neutral-800 shadow-2xs">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${isListening
                      ? 'bg-emerald-500 animate-ping'
                      : examinerSpeaking
                        ? 'bg-sky-500 animate-pulse'
                        : 'bg-gray-400 dark:bg-neutral-500'
                    }`}
                />
                <span className="text-[10px] sm:text-xs font-semibold text-gray-800 dark:text-neutral-200">
                  {isListening
                    ? 'Listening... Speak naturally'
                    : examinerSpeaking
                      ? 'Examiner speaking...'
                      : 'Voice Ready • Tap orb to answer'}
                </span>
              </div>
            </div>

            {/* Candidate Live Spoken Transcript Display */}
            <div className="w-full space-y-2">
              <div className="p-2.5 sm:p-3.5 rounded-2xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 shadow-2xs min-h-[56px] max-h-28 sm:max-h-36 overflow-y-auto">
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] text-gray-500 dark:text-neutral-400 mb-1.5 font-semibold flex-wrap gap-1">
                  <span className="flex items-center gap-1.5 font-semibold text-gray-800 dark:text-neutral-200">
                    <Mic className="w-3.5 h-3.5 text-emerald-500" />
                    {typingMode ? 'Typed Answer' : 'Live Spoken Transcript'}
                  </span>
                  <div className="flex items-center gap-2">
                    {isListening && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-bold animate-pulse text-[10px]">
                        ● Recording
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        if (isListening) stopListening();
                        setTypingMode(!typingMode);
                      }}
                      className="px-2 py-0.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-[#14161e] dark:hover:bg-[#1d202c] border border-gray-200/80 dark:border-neutral-800 text-gray-700 dark:text-neutral-200 text-[10px] font-semibold transition-colors cursor-pointer flex items-center gap-1"
                    >
                      {typingMode ? <Mic className="w-3 h-3" /> : <Edit3 className="w-3 h-3" />}
                      <span>{typingMode ? 'Voice Mode' : 'Type Mode'}</span>
                    </button>
                  </div>
                </div>

                {typingMode ? (
                  <textarea
                    value={transcript}
                    onChange={(e) => setTranscript(e.target.value)}
                    placeholder="Type your answer here if in a noisy room..."
                    className="w-full h-16 p-2 rounded-xl bg-gray-50 dark:bg-[#12141b] border border-gray-200 dark:border-neutral-800 text-[11px] sm:text-xs text-gray-950 dark:text-white focus:outline-none focus:border-sky-500 resize-none"
                  />
                ) : (
                  <p className="text-[11px] sm:text-xs text-gray-800 dark:text-neutral-200 leading-relaxed italic font-medium">
                    {transcript || interimTranscript
                      ? `${transcript} ${interimTranscript}`
                      : 'Your spoken words appear here in real-time...'}
                  </p>
                )}
              </div>

              {/* Submit & Graceful Pass Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSubmitSpokenAnswer()}
                  disabled={loading || (!transcript.trim() && !interimTranscript.trim())}
                  className="flex-1 py-2.5 sm:py-3 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{vivaMode === 'placement' ? `${interviewerName} is responding...` : 'Evaluating Response...'}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>Submit Response</span>
                    </>
                  )}
                </button>
                {vivaMode === 'placement' && (
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                      handleSubmitSpokenAnswer('I am not fully sure about this one, could we please move to the next topic?')
                    }
                    className="px-3 py-2.5 sm:py-3 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#14161e] dark:hover:bg-[#1d202c] border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                    title="Politely skip and move on like a real interview"
                  >
                    Pass
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. POST-SESSION REPORT CARD (Oral Viva or Placement & HR)     */}
      {/* ============================================================ */}
      {sessionState === 'report_card' && finalReport && (() => {
        const isPlacementReport = (reportMeta?.mode || finalReport?.mode) === 'placement';
        const perQMax = isPlacementReport ? 10 : 5;
        const pct = Math.min(
          100,
          Math.round(((finalReport.overall_score || 0) / Math.max(1, finalReport.max_possible_score || 1)) * 100)
        );
        const weaknessList = finalReport.improvements || finalReport.weaknesses || [];
        const remarksQuote = finalReport.examiner_final_remarks || finalReport.verdict || '';
        const comp = finalReport.competencies || null;
        const competencyBars = comp
          ? [
              { label: 'Technical & Domain Depth', value: Number(comp.technical_depth ?? 0), color: 'bg-sky-500' },
              { label: 'Communication & Clarity', value: Number(comp.communication_clarity ?? 0), color: 'bg-emerald-500' },
              { label: 'Problem Solving & Logic', value: Number(comp.problem_solving ?? 0), color: 'bg-amber-500' },
              { label: 'Role & Resume Alignment', value: Number(comp.role_resume_fit ?? 0), color: 'bg-blue-500' },
            ]
          : [];

        return (
          <div className="flex-1 overflow-y-auto px-2.5 sm:px-4 py-3 sm:py-6 flex justify-center items-start">
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="w-full max-w-2xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 shadow-sm dark:shadow-2xl space-y-4 my-1 sm:my-2"
            >
              {/* Header / Grade & Hiring Verdict Badge */}
              <div className="text-center space-y-2 pb-3.5 border-b border-gray-100 dark:border-neutral-800">
                <div className="w-20 h-20 sm:w-28 sm:h-28 mx-auto select-none">
                  <img
                    src={pct >= 50 ? '/mascot/owl-celebrating.png' : '/mascot/owl-idea-portrait.png'}
                    alt="SANKALP AI"
                    className="w-full h-full object-contain drop-shadow-[0_14px_28px_rgba(16,185,129,0.22)]"
                  />
                </div>
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-gray-100 dark:bg-[#14161e] border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                    <Award className="w-3.5 h-3.5 text-emerald-500" />
                    <span>{isPlacementReport ? 'Placement & HR Scorecard' : 'Oral Viva Scorecard'}</span>
                  </span>
                  {isPlacementReport && finalReport.hiring_recommendation && (
                    <span className="inline-flex items-center gap-1 px-3 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-[11px] font-bold">
                      <UserCheck className="w-3 h-3" />
                      <span>{finalReport.hiring_recommendation}</span>
                    </span>
                  )}
                </div>

                <h2 className="md:font-display text-lg sm:text-2xl font-extrabold text-gray-950 dark:text-white">
                  {isPlacementReport
                    ? `${reportMeta?.targetRole || finalReport.targetRole || activeTargetRole}`
                    : 'Viva Assessment Complete'}
                </h2>
                {isPlacementReport && (
                  <p className="text-xs font-semibold text-gray-500 dark:text-neutral-400">
                    {(reportMeta?.candidateName || finalReport.candidateName) ? `${reportMeta?.candidateName || finalReport.candidateName} • ` : ''}
                    {reportMeta?.department || finalReport.department || activeDepartmentName}
                    {(reportMeta?.resumeFileName || finalReport.resumeFileName) ? ` • Resume Analyzed` : ''}
                  </p>
                )}

                <div className="flex items-center justify-center gap-2.5 pt-1 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white font-mono">
                    {finalReport.overall_score} / {finalReport.max_possible_score}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-gray-950 dark:bg-white text-white dark:text-black font-extrabold text-xs sm:text-sm">
                    {finalReport.grade}
                  </span>
                </div>
                <div className="max-w-xs mx-auto pt-1">
                  <div className="h-2 w-full rounded-full bg-gray-100 dark:bg-neutral-800 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.65, ease: 'easeOut' }}
                      className="h-full rounded-full bg-emerald-500"
                    />
                  </div>
                </div>
                {remarksQuote && (
                  <p className="text-[11px] sm:text-xs text-gray-600 dark:text-neutral-400 max-w-md mx-auto italic pt-1">
                    "{remarksQuote}"
                  </p>
                )}
              </div>

              {/* Placement 4-Axis Animated Competency Breakdown */}
              {isPlacementReport && competencyBars.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-[11px] font-bold text-gray-950 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-sky-500" />
                    <span>4-Axis Placement Competency Breakdown</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {competencyBars.map((bar, idx) => {
                      const barPct = Math.min(100, Math.max(0, Math.round((bar.value / 10) * 100)));
                      return (
                        <div key={bar.label} className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className="text-gray-700 dark:text-neutral-300">{bar.label}</span>
                            <span className="font-mono font-bold text-gray-950 dark:text-white">{bar.value.toFixed(1)}/10</span>
                          </div>
                          <div className="h-2 rounded-full bg-gray-200/80 dark:bg-neutral-800 overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${barPct}%` }}
                              transition={{ duration: 0.6, delay: 0.08 * idx, ease: 'easeOut' }}
                              className={`h-full rounded-full ${bar.color}`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Strengths & Weaknesses/Improvements 2-Column Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {/* Strengths */}
                <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/50 space-y-1.5">
                  <h4 className="text-[11px] font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5 uppercase tracking-wider">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" /> Strengths
                  </h4>
                  <ul className="space-y-1 text-[11px] sm:text-xs text-emerald-900 dark:text-emerald-200">
                    {(finalReport.strengths || []).map((s, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">•</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weaknesses / Prep Priorities */}
                <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 space-y-1.5">
                  <h4 className="text-[11px] font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> {isPlacementReport ? 'Focus Before Real Interviews' : 'Revise Next'}
                  </h4>
                  <ul className="space-y-1 text-[11px] sm:text-xs text-amber-900 dark:text-amber-200">
                    {weaknessList.map((w, idx) => (
                      <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                        <span className="text-amber-600 dark:text-amber-400 font-bold">•</span>
                        <span>{w}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Top Tricky Trap Questions (Viva Mode) */}
              {Array.isArray(finalReport.examiner_trap_questions) && finalReport.examiner_trap_questions.length > 0 && (
                <div className="p-3 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-2">
                  <h4 className="text-[11px] font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                    <span>Examiner Trap Questions</span>
                  </h4>
                  <div className="space-y-1.5">
                    {finalReport.examiner_trap_questions.map((q, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-[11px] sm:text-xs text-gray-900 dark:text-neutral-200 bg-white dark:bg-black/40 p-2 rounded-lg border border-gray-200/80 dark:border-neutral-800">
                        <span className="w-4 h-4 rounded-full bg-gray-100 dark:bg-neutral-800 text-gray-800 dark:text-neutral-200 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span>{q}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Question-by-Question Review & Benchmark Answers */}
              {vivaHistory.length > 0 && (
                <div className="p-3 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-2.5">
                  <h4 className="text-[11px] font-bold text-gray-950 dark:text-white uppercase tracking-wider flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      {isPlacementReport ? 'Interview Transcript & Benchmark Answers' : 'Question Review & Model Answers'}
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      {vivaHistory.length} Qs
                    </span>
                  </h4>

                  <div className="space-y-2.5">
                    {vivaHistory.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white dark:bg-black/60 border border-gray-200/85 dark:border-neutral-800 space-y-2 text-xs"
                      >
                        <div className="flex items-center justify-between gap-2 border-b border-gray-100 dark:border-neutral-800/80 pb-1.5">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-gray-900 dark:text-neutral-100">
                              Q{idx + 1}: {item.question}
                            </span>
                            {item.topic && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-400 border border-sky-200/70 dark:border-sky-900/40">
                                {item.topic}
                              </span>
                            )}
                          </div>
                          <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-neutral-800 text-[10px] font-bold text-gray-800 dark:text-neutral-200 shrink-0 font-mono">
                            {item.score ?? item.marks ?? 0}/{perQMax}
                          </span>
                        </div>

                        <div className="text-[11px] text-gray-700 dark:text-neutral-300">
                          <span className="font-semibold text-gray-900 dark:text-neutral-100 block text-[10px] uppercase tracking-wide">
                            Your Spoken Answer
                          </span>
                          <p className="italic bg-gray-50 dark:bg-[#12141b] p-2 rounded-lg border border-gray-200/80 dark:border-neutral-800 mt-0.5">
                            "{item.answer || 'Unattempted'}"
                          </p>
                        </div>

                        <div className="text-[11px] text-amber-900 dark:text-amber-200 bg-amber-50/60 dark:bg-amber-950/20 p-2 rounded-lg border border-amber-200/60 dark:border-amber-800/40">
                          <span className="font-bold text-amber-800 dark:text-amber-400 block text-[10px] uppercase tracking-wide">
                            {isPlacementReport ? 'Panel Feedback' : 'Examiner Feedback'}
                          </span>
                          <p className="mt-0.5">{item.feedback}</p>
                        </div>

                        {item.modelAnswer && (
                          <div className="text-[11px] text-emerald-900 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/25 p-2 rounded-lg border border-emerald-200/60 dark:border-emerald-800/40">
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 text-[10px] uppercase tracking-wide">
                              <Sparkles className="w-3 h-3" />
                              {isPlacementReport ? 'Benchmark Interview Answer' : 'Ideal Answer'}
                            </span>
                            <p className="mt-0.5 font-medium">{item.modelAnswer}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="grid grid-cols-2 sm:flex sm:flex-row items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setReportMeta(null);
                    setSessionState('setup');
                  }}
                  className="col-span-2 sm:flex-1 py-2.5 sm:py-3 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isPlacementReport ? 'Practice Another Interview' : 'Practice Another Viva'}</span>
                </button>
                <button
                  type="button"
                  disabled={isExportingPdf}
                  onClick={handleExportScorecardPdf}
                  className="col-span-1 sm:w-auto px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#14161e] dark:hover:bg-[#1c1f2b] text-gray-900 dark:text-neutral-100 border border-gray-200 dark:border-neutral-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer disabled:opacity-50"
                  title="Download Official Scorecard PDF"
                >
                  {isExportingPdf ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>PDF...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>Download PDF</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  disabled={isSharingWhatsapp}
                  onClick={handleShareScorecardWhatsApp}
                  className="col-span-1 sm:w-auto px-3 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 sm:gap-2 transition-colors cursor-pointer shadow-xs disabled:opacity-50"
                  title="Share Official Scorecard PDF via WhatsApp"
                >
                  {isSharingWhatsapp ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <WhatsAppIcon className="w-4 h-4" />
                  )}
                  <span>Share PDF</span>
                </button>
              </div>
            </motion.div>
          </div>
        );
      })()}

      {/* Browser-Only Resume Preview Modal */}
      <AnimatePresence>
        {showResumeModal && placementResume && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 rounded-2xl sm:rounded-3xl p-5 shadow-2xl space-y-3"
            >
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-emerald-500 shrink-0" />
                  <h3 className="font-bold text-sm text-gray-950 dark:text-white truncate">
                    {placementResume.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowResumeModal(false)}
                  className="p-1.5 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
                Extracted locally in your browser ({placementResume.wordCount} words). Never stored on SANKALP servers.
              </p>
              <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 max-h-72 overflow-y-auto text-[11px] text-gray-700 dark:text-neutral-300 whitespace-pre-wrap leading-relaxed font-mono">
                {placementResume.extractedText}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowResumeModal(false)}
                  className="px-4 py-2 rounded-xl bg-gray-950 dark:bg-white text-white dark:text-black font-bold text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Syllabus Quick View Modal */}
      {showSyllabusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 rounded-2xl sm:rounded-3xl p-5 shadow-2xl space-y-3.5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-neutral-800 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-sky-500 dark:text-sky-400" />
                <h3 className="font-bold text-sm text-gray-950 dark:text-white">
                  Prescribed Syllabus Topics
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSyllabusModal(false)}
                className="p-1.5 rounded-xl text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto text-xs pr-1">
              {selectedUnitNumber ? (() => {
                const u = (selectedSubject?.units || []).find((x) => x.number === Number(selectedUnitNumber));
                if (!u) return <p className="text-gray-500">No unit details found.</p>;
                return (
                  <div className="p-3 rounded-xl bg-gray-50 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-1.5">
                    <p className="font-bold text-gray-950 dark:text-white text-sm">
                      Unit {u.number}: {u.name}
                    </p>
                    <p className="text-gray-700 dark:text-neutral-300 whitespace-pre-line leading-relaxed">
                      {u.description || (u.topics || []).join(', ') || u.name}
                    </p>
                  </div>
                );
              })() : (
                (selectedSubject?.units || []).map((u) => (
                  <div key={u.number} className="p-3 rounded-xl bg-gray-50 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-1">
                    <p className="font-bold text-gray-950 dark:text-white">
                      Unit {u.number}: {u.name}
                    </p>
                    <p className="text-[11px] text-gray-700 dark:text-neutral-300 whitespace-pre-line leading-relaxed">
                      {u.description || (u.topics || []).join(', ') || u.name}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={() => setShowSyllabusModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black font-bold text-xs cursor-pointer transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
