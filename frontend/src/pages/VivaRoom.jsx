import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
} from 'lucide-react';
import useAppStore from '../store/appStore';
import api, { aiApi } from '../lib/api';
import { playSpeech, stopSpeech, cleanTextForSpeech, unlockMobileAudio } from '../lib/speechVoice';
import { exportVivaScorecardPdf } from '../lib/pdfExport';
import toast from 'react-hot-toast';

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

  // Viva Configuration States
  const [sessionState, setSessionState] = useState('setup'); // 'setup' | 'in_viva' | 'report_card'
  const [selectedUnitNumber, setSelectedUnitNumber] = useState('');
  const [difficulty, setDifficulty] = useState('strict'); // 'strict' | 'friendly'
  const [language, setLanguage] = useState('english'); // 'english' | 'hindi' | 'hinglish'
  const [totalQuestions, setTotalQuestions] = useState(5);
  const [loading, setLoading] = useState(false);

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
  const [showSyllabusModal, setShowSyllabusModal] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);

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

  // Speak Examiner's text using natural voice (Hindi or English)
  const speakExaminerText = (text, onComplete) => {
    stopListening();
    setExaminerSpeaking(true);
    const cleaned = cleanTextForSpeech(text);

    playSpeech({
      messageId: `viva_${Date.now()}`,
      content: cleaned,
      lang: language === 'hindi' ? 'hi-IN' : language === 'hinglish' ? 'hi-IN' : 'en-IN',
      rate: 0.98,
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

  // Test Mobile Speaker & Audio
  const handleTestMobileAudio = () => {
    unlockMobileAudio();
    const testText =
      language === 'hindi'
        ? 'ऑडियो परीक्षण सफल रहा। आपकी संकल्प एआई परीक्षक की आवाज़ ठीक से काम कर रही है।'
        : language === 'hinglish'
          ? 'Audio test successful! SANKALP AI Examiner ki aawaz bilkul clear aa rahi hai.'
          : 'Audio test successful. Your SANKALP AI Examiner voice is working properly.';
    speakExaminerText(testText);
    toast.success('Playing audio test! Ensure phone is not on silent mode and volume is up.');
  };

  // 1. Initialize and Start Viva Session
  const handleStartViva = async () => {
    // Crucial: Unlock iOS / Android audio context synchronously inside user tap gesture
    unlockMobileAudio();

    if (!isAiConnected || !groqApiKey) {
      toast.error('Connect your Groq API key in Settings to activate AI Viva');
      navigate('/settings');
      return;
    }

    if (!selectedSubject?._id) {
      toast.error('Please select an active academic subject first');
      return;
    }

    setLoading(true);
    try {
      const callStart = typeof aiApi?.startViva === 'function' ? aiApi.startViva : (p) => api.post('/ai/viva/start', p);
      const res = await callStart({
        apiKey: groqApiKey,
        subjectId: selectedSubject._id,
        unitNumber: selectedUnitNumber ? Number(selectedUnitNumber) : null,
        difficulty,
        language,
        totalQuestions: Number(totalQuestions),
        model: groqModel,
      });

      if (res.data?.success && res.data.data) {
        const data = res.data.data;
        setCurrentQuestion(data.question_text);
        setCurrentQuestionTopic(data.syllabus_topic_tested || '');
        setQuestionNumber(data.question_number || 1);
        setIsCrossQuestion(false);
        setTranscript('');
        setInterimTranscript('');
        setVivaHistory([]);
        setFinalReport(null);
        setExaminerFeedback('');
        setExaminerModelAnswer('');
        setSessionState('in_viva');

        const langBadge = language === 'hindi' ? 'हिंदी (Hindi)' : language === 'hinglish' ? 'Hinglish' : 'English';
        toast.success(`Oral Viva Started [${langBadge}]: ${selectedSubject.name}`);

        // Read out examiner's greeting and Question 1 in selected language
        const qLead =
          language === 'hindi'
            ? 'प्रश्न संख्या एक:'
            : language === 'hinglish'
              ? 'Question number 1:'
              : 'Question number one:';
        const initialSpeech = `${data.greeting} ${qLead} ${data.question_text}`;
        speakExaminerText(initialSpeech);
      } else {
        toast.error('Failed to start viva session. Please try again.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error starting viva');
    } finally {
      setLoading(false);
    }
  };

  // 2. Submit Candidate's Spoken Answer for Evaluation
  const handleSubmitSpokenAnswer = async () => {
    unlockMobileAudio();
    stopListening();
    const fullAnswer = (transcript + ' ' + interimTranscript).trim();

    if (!fullAnswer || fullAnswer.length < 5) {
      toast.error('Please speak your answer into the microphone before submitting.');
      return;
    }

    setLoading(true);
    try {
      const callRespond = typeof aiApi?.respondViva === 'function' ? aiApi.respondViva : (p) => api.post('/ai/viva/respond', p);
      const res = await callRespond({
        apiKey: groqApiKey,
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
      });

      if (res.data?.success && res.data.data) {
        const turnData = res.data.data;

        // Record turn in history
        const turnRecord = {
          questionNumber,
          isCrossQuestion,
          question: currentQuestion,
          topic: turnData.syllabus_topic_tested || currentQuestionTopic,
          answer: fullAnswer,
          marks: turnData.marks_awarded,
          feedback: turnData.verbal_feedback,
          modelAnswer: turnData.model_answer || '',
          missing: turnData.missing_concept,
        };
        const updatedHistory = [...vivaHistory, turnRecord];
        setVivaHistory(updatedHistory);
        setExaminerFeedback(turnData.verbal_feedback);
        setExaminerModelAnswer(turnData.model_answer || '');
        if (turnData.syllabus_topic_tested) {
          setCurrentQuestionTopic(turnData.syllabus_topic_tested);
        }

        // Spoken model answer phrase ("pehle feedback bataye fir Answer bataye")
        const modelAnswerLead =
          language === 'hindi'
            ? 'इस प्रश्न का सही मौखिक उत्तर है:'
            : language === 'hinglish'
              ? 'Is question ka correct viva answer hai:'
              : 'The ideal viva answer is:';
        const modelAnswerSpeech = turnData.model_answer
          ? ` ${modelAnswerLead} ${turnData.model_answer}.`
          : '';

        // CASE A: Examination is Completed -> Show Report Card
        if (turnData.is_final && turnData.report_card) {
          // Mathematically verify and bind score to exact sum of question marks
          const historySum = updatedHistory.reduce((acc, h) => acc + (Number(h.marks) || 0), 0);
          const computedTotal = Number(historySum.toFixed(1));
          const computedMax = Math.max(updatedHistory.length * 5, 5);

          const verifiedReportCard = {
            ...turnData.report_card,
            overall_score: computedTotal,
            max_possible_score: computedMax,
          };

          setFinalReport(verifiedReportCard);
          setSessionState('report_card');

          const finalLead =
            language === 'hindi'
              ? 'इस प्रकार आपकी मौखिक परीक्षा संपन्न होती है। आपका मूल्यांकन परिणाम स्क्रीन पर उपलब्ध है।'
              : language === 'hinglish'
                ? 'Viva exam complete ho gaya hai. Aapka overall scorecard screen par ready hai.'
                : 'That concludes your oral viva examination. Your overall result is ready on screen.';
          const finalSpeech = `${turnData.verbal_feedback}.${modelAnswerSpeech} ${finalLead}`;
          speakExaminerText(finalSpeech);
          return;
        }

        // CASE B: Moving to Cross-Question or Next Question
        setTranscript('');
        setInterimTranscript('');
        setCurrentQuestion(turnData.next_question_text);
        setQuestionNumber(turnData.next_question_number || questionNumber + 1);
        setIsCrossQuestion(Boolean(turnData.is_cross_question));

        // Speak: 1. Feedback -> 2. Ideal Viva Answer -> 3. Next Question
        const promptLead =
          language === 'hindi'
            ? turnData.is_cross_question
              ? 'अब इस प्रति-प्रश्न (Cross-Question) का उत्तर दें:'
              : 'अगला प्रश्न:'
            : language === 'hinglish'
              ? turnData.is_cross_question
                ? 'Ab is cross-question ka answer dein:'
                : 'Next question:'
              : turnData.is_cross_question
                ? 'Now answer this follow-up:'
                : 'Next question:';
        const nextSpeech = `${turnData.verbal_feedback}.${modelAnswerSpeech} ${promptLead} ${turnData.next_question_text}`;
        speakExaminerText(nextSpeech);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error evaluating response');
    } finally {
      setLoading(false);
    }
  };

  // Repeat the current examiner question
  const handleRepeatQuestion = () => {
    unlockMobileAudio();
    if (!currentQuestion) return;
    const repeatLead =
      language === 'hindi'
        ? 'परीक्षक प्रश्न दोहराते हैं:'
        : language === 'hinglish'
          ? 'Question repeat kar raha hoon:'
          : 'Let me repeat the question:';
    speakExaminerText(`${repeatLead} ${currentQuestion}`);
  };

  // End viva early
  const handleEndVivaEarly = () => {
    stopSpeech();
    stopListening();
    setSessionState('setup');
    toast.success('Viva session concluded.');
  };

  // Export 100% Native Vector PDF Scorecard
  const handleExportScorecardPdf = async () => {
    if (!finalReport) {
      toast.error('No viva report available to export.');
      return;
    }
    try {
      setIsExportingPdf(true);
      toast.loading('Generating Official Viva Scorecard PDF...', { id: 'viva-pdf' });
      await exportVivaScorecardPdf({
        finalReport,
        vivaHistory,
        selectedSubject,
        selectedCourse,
        language: language === 'hindi' ? 'Hindi' : language === 'hinglish' ? 'Hinglish' : 'English',
        persona: difficulty === 'strict' ? 'Strict External University Examiner' : 'Friendly Senior Professor',
      });
      toast.success('Official Viva Scorecard PDF downloaded!', { id: 'viva-pdf' });
    } catch (err) {
      console.error('PDF export failed:', err);
      toast.error(err?.message || 'Failed to export PDF scorecard. Please try again.', { id: 'viva-pdf' });
    } finally {
      setIsExportingPdf(false);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-[#F6F7FB] dark:bg-black text-gray-950 dark:text-white overflow-hidden font-sans select-none">
      {/* ============================================================ */}
      {/* 1. SETUP SCREEN: Configure & Launch Voice Viva Room */}
      {/* ============================================================ */}
      {sessionState === 'setup' && (
        <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 sm:py-6 flex justify-center items-start">
          <div className="w-full max-w-xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm dark:shadow-2xl space-y-4 my-auto">
            {/* Header Avatar & Title */}
            <div className="text-center space-y-2.5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-full overflow-hidden bg-[#0b0d12] border-2 border-sky-500/35 shadow-lg shadow-sky-500/15">
                <img
                  src="/mascot/owl-viva-examiner.png"
                  alt="SANKALP AI Examiner"
                  className="w-full h-full object-cover"
                />
              </div>
              <h1 className="md:font-display text-lg sm:text-2xl font-extrabold text-gray-950 dark:text-white tracking-tight">
                AI Viva-Voce Room
              </h1>
            </div>

            {/* Subject & Semester Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" /> Subject
                </label>
                <div className="relative">
                  <select
                    value={selectedSubject?._id || ''}
                    onChange={(e) => {
                      const found = subjects.find((s) => s._id === e.target.value);
                      if (found) setSelectedSubject(found);
                    }}
                    className="appearance-none w-full pl-3 pr-8 py-2 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/90 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 text-[11px] sm:text-xs text-gray-950 dark:text-white font-semibold focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    {subjects.map((s) => (
                      <option key={s._id} value={s._id} className="bg-white dark:bg-neutral-900 text-gray-950 dark:text-white">
                        {s.code} - {s.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-neutral-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              {/* Unit Focus */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" /> Syllabus Scope
                </label>
                <div className="relative">
                  <select
                    value={selectedUnitNumber}
                    onChange={(e) => setSelectedUnitNumber(e.target.value)}
                    className="appearance-none w-full pl-3 pr-8 py-2 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/90 dark:border-neutral-800 hover:border-gray-300 dark:hover:border-neutral-700 text-[11px] sm:text-xs text-gray-950 dark:text-white font-semibold focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <option value="" className="bg-white dark:bg-neutral-900 text-gray-950 dark:text-white">
                      Full Practical Syllabus
                    </option>
                    {(selectedSubject?.units || []).map((u) => (
                      <option key={u.number} value={u.number} className="bg-white dark:bg-neutral-900 text-gray-950 dark:text-white">
                        Unit {u.number}: {u.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-gray-400 dark:text-neutral-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Prescribed Syllabus Preview Provided to AI Examiner */}
            {selectedUnitNumber ? (() => {
              const activeUnit = (selectedSubject?.units || []).find(
                (u) => u.number === Number(selectedUnitNumber)
              );
              if (!activeUnit) return null;
              return (
                <div className="p-2.5 sm:p-3 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/90 dark:border-neutral-800 text-[11px] space-y-1.5">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="font-semibold text-gray-800 dark:text-neutral-200 flex items-center gap-1.5">
                      <BookOpen className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                      Unit {activeUnit.number} Examiner Scope
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[9px] font-bold">
                      Connected
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-white dark:bg-black/50 border border-gray-200/80 dark:border-neutral-800/80 text-[10px] sm:text-[11px] max-h-24 overflow-y-auto leading-relaxed">
                    <p className="font-bold text-gray-950 dark:text-white mb-0.5">
                      {activeUnit.name}
                    </p>
                    <p className="text-gray-600 dark:text-neutral-400 whitespace-pre-line">
                      {activeUnit.description || (activeUnit.topics || []).join(', ') || 'Core concepts and working mechanisms of ' + activeUnit.name}
                    </p>
                  </div>
                </div>
              );
            })() : (
              <div className="px-3 py-2 rounded-xl bg-gray-50/80 dark:bg-[#12141b] border border-gray-200/80 dark:border-neutral-800 text-[10px] sm:text-[11px] text-gray-600 dark:text-neutral-400 flex items-center justify-between">
                <span>Full Syllabus Mode: Questions drawn across all units.</span>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">All Units Ready</span>
              </div>
            )}

            {/* Viva Voce Language Selector (English, Hindi, Hinglish) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-semibold text-gray-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <Languages className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" /> Viva Voce Language
                </label>
                <span className="text-[10px] text-gray-400 dark:text-neutral-500">
                  Spoken examiner language
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'english', label: 'English', sub: 'Clear English' },
                  { id: 'hindi', label: 'हिंदी', sub: 'सरल हिंदी' },
                  { id: 'hinglish', label: 'Hinglish', sub: 'Mix Mode' },
                ].map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => setLanguage(l.id)}
                    className={`px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${language === l.id
                        ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white shadow-xs'
                        : 'bg-gray-50/90 dark:bg-[#12141b] border-gray-200/90 dark:border-neutral-800 text-gray-800 dark:text-neutral-200 hover:border-gray-300 dark:hover:border-neutral-700'
                      }`}
                  >
                    <span>{l.label}</span>
                    <span
                      className={`text-[9px] font-normal ${language === l.id
                          ? 'text-gray-300 dark:text-neutral-600'
                          : 'text-gray-500 dark:text-neutral-500'
                        }`}
                    >
                      {l.sub}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Examiner Persona & Viva Length */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {/* Persona */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-gray-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" /> Examiner Persona
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDifficulty('strict')}
                    className={`px-2 py-2 rounded-xl text-[11px] font-bold border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${difficulty === 'strict'
                        ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white shadow-xs'
                        : 'bg-gray-50/90 dark:bg-[#12141b] border-gray-200/90 dark:border-neutral-800 text-gray-800 dark:text-neutral-200 hover:border-gray-300 dark:hover:border-neutral-700'
                      }`}
                  >
                    <span>Strict External</span>
                    <span className={`text-[9px] font-normal ${difficulty === 'strict' ? 'text-gray-300 dark:text-neutral-600' : 'text-gray-500 dark:text-neutral-500'}`}>
                      Probing & direct
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDifficulty('friendly')}
                    className={`px-2 py-2 rounded-xl text-[11px] font-bold border transition-all flex flex-col items-center gap-0.5 cursor-pointer ${difficulty === 'friendly'
                        ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white shadow-xs'
                        : 'bg-gray-50/90 dark:bg-[#12141b] border-gray-200/90 dark:border-neutral-800 text-gray-800 dark:text-neutral-200 hover:border-gray-300 dark:hover:border-neutral-700'
                      }`}
                  >
                    <span>Friendly Prof</span>
                    <span className={`text-[9px] font-normal ${difficulty === 'friendly' ? 'text-gray-300 dark:text-neutral-600' : 'text-gray-500 dark:text-neutral-500'}`}>
                      Encouraging
                    </span>
                  </button>
                </div>
              </div>

              {/* Length */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-gray-700 dark:text-neutral-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" /> Viva Length
                </label>
                <div className="grid grid-cols-3 gap-1.5 h-[48px]">
                  {[3, 5, 8].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setTotalQuestions(n)}
                      className={`rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex flex-col items-center justify-center ${totalQuestions === n
                          ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white shadow-xs'
                          : 'bg-gray-50/90 dark:bg-[#12141b] border-gray-200/90 dark:border-neutral-800 text-gray-800 dark:text-neutral-200 hover:border-gray-300 dark:hover:border-neutral-700'
                        }`}
                    >
                      <span>{n} Qs</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Mobile Audio Test & Launch Row */}
            <div className="space-y-2.5 pt-0.5">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/80 dark:border-neutral-800 text-[11px]">
                <div className="flex items-center gap-2">
                  <Volume2 className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400 shrink-0" />
                  <span className="text-gray-600 dark:text-neutral-300 font-medium">
                    Speaker Check
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleTestMobileAudio}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-gray-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-gray-800 dark:text-neutral-100 border border-gray-200 dark:border-neutral-700 font-semibold text-[10px] transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Volume2 className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                  <span>Test Audio</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleStartViva}
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black font-bold text-xs sm:text-sm tracking-wide flex items-center justify-center gap-2 shadow-sm transition-all active:scale-[0.99] cursor-pointer disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing Examination Desk...</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>Start Oral Viva Examination</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

            {/* Minimal Feature Footer */}
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 pt-2.5 text-[10px] text-gray-500 dark:text-neutral-400 border-t border-gray-100 dark:border-neutral-800/80">
              <span className="flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Voice First
              </span>
              <span className="flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Cross-Questions
              </span>
              <span className="flex items-center gap-1 font-medium">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> PDF Scorecard
              </span>
            </div>
          </div>
        </div>
      )}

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
                <span className="font-mono">Q{questionNumber}/{totalQuestions}</span>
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
                          ? 'w-4 bg-indigo-500'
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

              <span className="hidden md:inline text-xs font-medium text-gray-500 dark:text-neutral-400 truncate max-w-[200px] whitespace-nowrap pl-1">
                {selectedSubject?.name}
              </span>
            </div>

            {/* Right Action Controls */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setShowSyllabusModal(true)}
                className="p-1.5 sm:px-2.5 sm:py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1a1d27] text-gray-800 dark:text-neutral-200 text-[11px] font-semibold flex items-center gap-1 border border-gray-200/90 dark:border-neutral-800 transition-colors cursor-pointer shrink-0"
                title="View Prescribed Syllabus Topics"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                <span className="hidden sm:inline">Syllabus</span>
              </button>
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
          <div className="flex-1 overflow-y-auto p-3 sm:p-5 flex flex-col items-center justify-between max-w-2xl mx-auto w-full gap-4">
            {/* Examiner Question Box */}
            <div className="w-full p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 shadow-xs dark:shadow-xl space-y-2.5 text-center animate-in fade-in duration-200">
              <div className="flex items-center justify-between gap-2 flex-wrap pb-2 border-b border-gray-100 dark:border-neutral-800/80">
                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-gray-600 dark:text-neutral-300 uppercase tracking-wider flex-wrap">
                  <Volume2 className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
                  <span>Examiner Question</span>
                  {currentQuestionTopic && (
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/50 text-[10px] font-semibold normal-case">
                      {currentQuestionTopic}
                    </span>
                  )}
                </div>

                {/* Direct Mobile Audio Hear / Replay Button */}
                <button
                  type="button"
                  onClick={() => {
                    unlockMobileAudio();
                    if (examinerSpeaking) {
                      stopSpeech();
                      setExaminerSpeaking(false);
                    } else {
                      speakExaminerText(currentQuestion);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1c1f2b] text-gray-800 dark:text-neutral-200 text-[10px] sm:text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer border border-gray-200/90 dark:border-neutral-800"
                  title="Play / Replay Examiner Voice"
                >
                  {examinerSpeaking ? (
                    <>
                      <VolumeX className="w-3 h-3 text-rose-500" />
                      <span>Mute</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
                      <span>Hear Voice</span>
                    </>
                  )}
                </button>
              </div>

              <h2 className="md:font-display text-sm sm:text-base font-bold text-gray-950 dark:text-white leading-relaxed px-1">
                "{currentQuestion}"
              </h2>

              {examinerFeedback && (
                <div className="pt-2 border-t border-gray-100 dark:border-neutral-800 space-y-2 text-left animate-in fade-in duration-150">
                  <div className="p-2.5 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-400 block mb-0.5">
                      Examiner Feedback
                    </span>
                    <p className="text-[11px] sm:text-xs text-amber-950 dark:text-amber-200 leading-relaxed font-medium">
                      {examinerFeedback}
                    </p>
                  </div>

                  {examinerModelAnswer && (
                    <div className="p-2.5 rounded-xl bg-emerald-50/80 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/50">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-400 flex items-center gap-1 mb-0.5">
                        <Sparkles className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                        Ideal Answer
                      </span>
                      <p className="text-[11px] sm:text-xs text-emerald-950 dark:text-emerald-200 leading-relaxed font-medium">
                        {examinerModelAnswer}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ChatGPT-Style AI Glowing Voice Orb */}
            <div className="flex flex-col items-center justify-center py-1 sm:py-3 space-y-3">
              <div className="relative flex items-center justify-center">
                {/* 1. Atmospheric Glowing Ambient Aura */}
                {examinerSpeaking ? (
                  <div className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-indigo-500/25 blur-2xl animate-ai-breathe pointer-events-none" />
                ) : isListening ? (
                  <div className="absolute w-44 h-44 sm:w-56 sm:h-56 rounded-full bg-emerald-500/25 blur-2xl animate-ai-breathe pointer-events-none" />
                ) : (
                  <div className="absolute w-36 h-36 sm:w-48 sm:h-48 rounded-full bg-gray-400/15 dark:bg-white/5 blur-xl animate-ai-breathe pointer-events-none" />
                )}

                {/* 2. Concentric Ethereal Ripple Wave Rings */}
                {isListening && (
                  <>
                    <span className="absolute w-36 h-36 sm:w-52 sm:h-52 rounded-full border border-emerald-400/40 animate-ai-ripple pointer-events-none" />
                    <span className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full border border-emerald-500/30 animate-ai-ripple-delayed pointer-events-none" />
                  </>
                )}
                {examinerSpeaking && (
                  <>
                    <span className="absolute w-36 h-36 sm:w-52 sm:h-52 rounded-full border border-indigo-400/40 animate-ai-ripple pointer-events-none" />
                    <span className="absolute w-28 h-28 sm:w-44 sm:h-44 rounded-full border border-indigo-500/30 animate-ai-ripple-delayed pointer-events-none" />
                  </>
                )}

                {/* 3. Live Reactive Examiner Call Circle */}
                <button
                  type="button"
                  onClick={() => (isListening ? stopListening() : startListening())}
                  disabled={loading}
                  className={`relative w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden flex flex-col items-center justify-center transition-all duration-300 shadow-xl cursor-pointer select-none active:scale-95 bg-[#0b0d12] ${
                    isListening
                      ? 'ring-4 ring-emerald-400/80 shadow-[0_0_38px_rgba(16,185,129,0.5)] scale-105'
                      : examinerSpeaking
                        ? 'ring-4 ring-indigo-400/80 shadow-[0_0_38px_rgba(99,102,241,0.5)] scale-105'
                        : loading
                          ? 'ring-4 ring-indigo-500/50'
                          : 'ring-4 ring-gray-300/80 dark:ring-neutral-800 hover:ring-indigo-400/60 shadow-md'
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
                  <div className="absolute inset-x-0 bottom-0 h-12 sm:h-14 bg-gradient-to-t from-black/95 via-black/70 to-transparent flex flex-col items-center justify-end pb-2 sm:pb-2.5">
                    {loading ? (
                      <div className="flex items-center gap-1 text-indigo-300">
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
                          <span className="w-1 bg-indigo-300 rounded-full animate-ai-bar-1" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-2" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-3" />
                          <span className="w-1 bg-white rounded-full animate-ai-bar-4" />
                          <span className="w-1 bg-indigo-300 rounded-full animate-ai-bar-5" />
                        </div>
                        <span className="text-[9px] font-extrabold tracking-wider uppercase text-indigo-300">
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
                        ? 'bg-indigo-500 animate-pulse'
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
              <div className="p-3 sm:p-3.5 rounded-2xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 shadow-2xs min-h-[72px] max-h-36 overflow-y-auto">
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
                    className="w-full h-16 p-2 rounded-xl bg-gray-50 dark:bg-[#12141b] border border-gray-200 dark:border-neutral-800 text-[11px] sm:text-xs text-gray-950 dark:text-white focus:outline-none focus:border-indigo-500 resize-none"
                  />
                ) : (
                  <p className="text-[11px] sm:text-xs text-gray-800 dark:text-neutral-200 leading-relaxed italic font-medium">
                    {transcript || interimTranscript
                      ? `${transcript} ${interimTranscript}`
                      : 'Your spoken words appear here in real-time...'}
                  </p>
                )}
              </div>

              {/* Submit Spoken Response Button */}
              <button
                type="button"
                onClick={handleSubmitSpokenAnswer}
                disabled={loading || (!transcript.trim() && !interimTranscript.trim())}
                className="w-full py-2.5 sm:py-3 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Evaluating Response...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Response</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 3. POST-VIVA REPORT CARD: Comprehensive University Evaluation */}
      {/* ============================================================ */}
      {sessionState === 'report_card' && finalReport && (
        <div className="flex-1 overflow-y-auto px-3 sm:px-4 py-4 sm:py-6 flex justify-center items-start">
          <div className="w-full max-w-2xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800/90 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm dark:shadow-2xl space-y-4 my-1 sm:my-2 animate-in zoom-in-95 duration-200">
            {/* Header / Grade Badge */}
            <div className="text-center space-y-2 pb-3.5 border-b border-gray-100 dark:border-neutral-800">
              {(() => {
                const pct = Math.round(
                  ((finalReport.overall_score || 0) / Math.max(1, finalReport.max_possible_score || 1)) * 100
                );
                return (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto select-none">
                    <img
                      src={pct >= 50 ? '/mascot/owl-celebrating.png' : '/mascot/owl-idea-portrait.png'}
                      alt="SANKALP AI"
                      className="w-full h-full object-contain drop-shadow-[0_14px_28px_rgba(16,185,129,0.22)]"
                    />
                  </div>
                );
              })()}
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-gray-100 dark:bg-[#14161e] border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                <Award className="w-3.5 h-3.5 text-emerald-500" />
                <span>Oral Viva Scorecard</span>
              </div>
              <h2 className="md:font-display text-lg sm:text-2xl font-extrabold text-gray-950 dark:text-white">
                Viva Assessment Complete
              </h2>
              <div className="flex items-center justify-center gap-2.5 pt-1">
                <span className="text-2xl sm:text-3xl font-black text-gray-950 dark:text-white font-mono">
                  {finalReport.overall_score} / {finalReport.max_possible_score}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg bg-gray-950 dark:bg-white text-white dark:text-black font-extrabold text-xs sm:text-sm">
                  {finalReport.grade}
                </span>
              </div>
              <div className="max-w-xs mx-auto pt-1">
                <div className="h-1.5 w-full rounded-full bg-gray-100 dark:bg-neutral-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round(
                          ((finalReport.overall_score || 0) /
                            Math.max(1, finalReport.max_possible_score || 1)) *
                            100
                        )
                      )}%`,
                    }}
                  />
                </div>
              </div>
              <p className="text-[11px] sm:text-xs text-gray-600 dark:text-neutral-400 max-w-md mx-auto italic pt-1">
                "{finalReport.verdict}"
              </p>
            </div>

            {/* Strengths & Weaknesses 2-Column Grid */}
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

              {/* Weaknesses / Revision Checklist */}
              <div className="p-3 rounded-xl bg-amber-50/70 dark:bg-amber-950/25 border border-amber-200/80 dark:border-amber-800/50 space-y-1.5">
                <h4 className="text-[11px] font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5 uppercase tracking-wider">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Revise Next
                </h4>
                <ul className="space-y-1 text-[11px] sm:text-xs text-amber-900 dark:text-amber-200">
                  {(finalReport.weaknesses || []).map((w, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-relaxed">
                      <span className="text-amber-600 dark:text-amber-400 font-bold">•</span>
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Top Tricky Trap Questions */}
            <div className="p-3 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-2">
              <h4 className="text-[11px] font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />
                <span>Examiner Trap Questions</span>
              </h4>
              <div className="space-y-1.5">
                {(finalReport.examiner_trap_questions || []).map((q, idx) => (
                  <div key={idx} className="flex items-start gap-2 text-[11px] sm:text-xs text-gray-900 dark:text-neutral-200 bg-white dark:bg-black/40 p-2 rounded-lg border border-gray-200/80 dark:border-neutral-800">
                    <span className="w-4 h-4 rounded-full bg-gray-100 dark:bg-neutral-800 text-gray-800 dark:text-neutral-200 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{q}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Question-by-Question Viva Review & Model Answers */}
            {vivaHistory.length > 0 && (
              <div className="p-3 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-2.5">
                <h4 className="text-[11px] font-bold text-gray-950 dark:text-white uppercase tracking-wider flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                    Question Review & Model Answers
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
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 border border-indigo-200/70 dark:border-indigo-900/40">
                              {item.topic}
                            </span>
                          )}
                        </div>
                        <span className="px-2 py-0.5 rounded-md bg-gray-100 dark:bg-neutral-800 text-[10px] font-bold text-gray-800 dark:text-neutral-200 shrink-0 font-mono">
                          {item.marks}/5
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
                          Examiner Feedback
                        </span>
                        <p className="mt-0.5">{item.feedback}</p>
                      </div>

                      {item.modelAnswer && (
                        <div className="text-[11px] text-emerald-900 dark:text-emerald-200 bg-emerald-50/70 dark:bg-emerald-950/25 p-2 rounded-lg border border-emerald-200/60 dark:border-emerald-800/40">
                          <span className="font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 text-[10px] uppercase tracking-wide">
                            <Sparkles className="w-3 h-3" />
                            Ideal Answer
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
            <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSessionState('setup')}
                className="w-full sm:flex-1 py-2.5 sm:py-3 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Practice Another Viva</span>
              </button>
              <button
                type="button"
                disabled={isExportingPdf}
                onClick={handleExportScorecardPdf}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-3 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-[#14161e] dark:hover:bg-[#1c1f2b] text-gray-900 dark:text-neutral-100 border border-gray-200 dark:border-neutral-800 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                title="Download Official Viva Voce Scorecard PDF"
              >
                {isExportingPdf ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-emerald-500" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Syllabus Quick View Modal */}
      {showSyllabusModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 rounded-2xl sm:rounded-3xl p-5 shadow-2xl space-y-3.5 animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-neutral-800 pb-3">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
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
