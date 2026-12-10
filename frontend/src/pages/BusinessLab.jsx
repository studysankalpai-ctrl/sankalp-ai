import React, { useState, useEffect, useRef } from 'react';
import {
  Briefcase,
  Sparkles,
  AlertTriangle,
  ShieldAlert,
  Users,
  DollarSign,
  PieChart,
  HeartHandshake,
  Clock,
  ArrowRight,
  RotateCcw,
  Mic,
  MicOff,
  Building2,
  Layers,
  Zap,
  Target,
  Printer,
  ChevronDown,
  HelpCircle,
  Loader2,
  CheckCircle2,
  Download,
} from 'lucide-react';
import { caseStudyApi } from '../lib/api';
import useAppStore from '../store/appStore';
import { exportBusinessAuditPdf } from '../lib/pdfExport';
import { shareReportPdfOnWhatsApp } from '../lib/whatsappShare';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import toast from 'react-hot-toast';

const DOMAINS = [
  { id: 'all', label: 'All Crises', desc: 'Random executive crisis across tech, D2C, or manufacturing' },
  { id: 'startup', label: 'Runway & Cash Burn', desc: '45-day runway crunch, VC term sheet pause, store closure tradeoffs' },
  { id: 'competition', label: 'Price War & Defense', desc: 'Competitor 45% price undercut, margin & retailer channel defense' },
  { id: 'crisis', label: 'Recall & Public Safety', desc: 'Hardware failure, viral boycott, regulatory 48-hr show-cause notice' },
  { id: 'ethics', label: 'Ethics & Internal Revolt', desc: 'Whistleblower leaks, executive misconduct, employee walkout' },
  { id: 'growth', label: 'Hostile Scale & Pivot', desc: 'Hostile takeover bid, market disruption, sudden strategic pivot' },
];

const SPECIFIC_DOMAINS = ['startup', 'competition', 'crisis', 'ethics', 'growth'];

export default function BusinessLab() {
  const { groqApiKey, groqModel } = useAppStore();

  // State: Case data
  const [currentCase, setCurrentCase] = useState(null);
  const [presets, setPresets] = useState([]);
  const [selectedDomain, setSelectedDomain] = useState('startup');
  const [customTopic, setCustomTopic] = useState('');
  const [showPresets, setShowPresets] = useState(false);
  const [isLoadingCase, setIsLoadingCase] = useState(false);
  const [isGeneratingAiCase, setIsGeneratingAiCase] = useState(false);

  // Simulation Game State
  const [turn, setTurn] = useState(1); // 1, 2, or 3 (complete)
  const [vitals, setVitals] = useState(null);
  const [vitalsHistory, setVitalsHistory] = useState([]);
  const [decisionHistory, setDecisionHistory] = useState([]);
  const [consequenceHistory, setConsequenceHistory] = useState([]);
  const [currentDecision, setCurrentDecision] = useState('');
  const [isSimulating, setIsSimulating] = useState(false);

  // Audit / Evaluation State
  const [evaluation, setEvaluation] = useState(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isSharingWhatsapp, setIsSharingWhatsapp] = useState(false);

  // Mobile Tab Toggle ('dossier' vs 'warroom')
  const [mobileTab, setMobileTab] = useState('warroom');

  // Voice Dictation State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const warRoomEndRef = useRef(null);
  const headerScrollRef = useRef(null);

  // Load Presets on Mount (as archive options only, do NOT auto-init)
  useEffect(() => {
    loadPresets();
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
      }
    };
  }, []);

  // Horizontal wheel scroll on War Room top bar
  useEffect(() => {
    const el = headerScrollRef.current;
    if (!el) return undefined;
    const handleWheel = (e) => {
      if (e.ctrlKey || e.metaKey) return;
      if (el.scrollWidth <= el.clientWidth + 2) return;
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX) && Math.abs(e.deltaY) > 0) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };
    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [currentCase]);

  // Smoothly scroll war room feed when new market turn or audit arrives
  useEffect(() => {
    if (consequenceHistory.length > 0 || evaluation || isEvaluating) {
      warRoomEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [consequenceHistory.length, evaluation, isEvaluating]);

  const loadPresets = async () => {
    try {
      const res = await caseStudyApi.getPresets();
      if (res.data?.success && res.data.data?.length > 0) {
        setPresets(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load preset cases:', err);
    }
  };

  const initCase = (caseObj) => {
    setCurrentCase(caseObj);
    setTurn(1);
    const initialVitals = { ...(caseObj?.financial_vitals || {}) };
    setVitals(initialVitals);
    setVitalsHistory([initialVitals]);
    setDecisionHistory([]);
    setConsequenceHistory([]);
    setCurrentDecision('');
    setEvaluation(null);
    setIsEvaluating(false);
    setMobileTab('warroom');
  };

  const handleGenerateAiCase = async (domainToUse = selectedDomain, topicToUse = customTopic) => {
    setIsGeneratingAiCase(true);
    const effectiveDomain =
      domainToUse === 'all'
        ? SPECIFIC_DOMAINS[Math.floor(Math.random() * SPECIFIC_DOMAINS.length)]
        : domainToUse;
    try {
      const res = await caseStudyApi.generateCase({
        domain: effectiveDomain,
        customTopic: topicToUse.trim(),
        apiKey: groqApiKey,
        model: groqModel,
      });
      if (res.data?.success && res.data.data) {
        initCase(res.data.data);
        toast.success(`Generated: ${res.data.data.company_name} Crisis`);
      } else {
        toast.error(res.data?.message || 'Failed to generate AI case');
      }
    } catch (err) {
      console.error('AI Case generation error:', err);
      toast.error(err.response?.data?.message || 'Failed to generate AI case, please retry');
    } finally {
      setIsGeneratingAiCase(false);
    }
  };

  // Voice Speech Recognition Setup (only appends finalized speech segments)
  const toggleSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      toast.error('Speech recognition not supported in this browser. Please type your strategy.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.lang = 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        toast.success('Listening... Speak your strategic plan.');
      };

      recognition.onresult = (event) => {
        let finalized = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalized += event.results[i][0].transcript;
          }
        }
        const cleaned = finalized.trim();
        if (cleaned) {
          setCurrentDecision((prev) => (prev ? `${prev.trimEnd()} ${cleaned}` : cleaned));
        }
      };

      recognition.onerror = (e) => {
        console.warn('Speech recognition error:', e.error);
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Speech init error:', err);
      setIsListening(false);
    }
  };

  // Execute Strategic Decision Turn
  const handleExecuteDecision = async () => {
    if (isSimulating || isEvaluating) return;
    if (!currentDecision.trim()) {
      toast.error('Please formulate your strategic decision before executing.');
      return;
    }
    if (isListening && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      setIsListening(false);
    }

    setIsSimulating(true);
    const submittedDecision = currentDecision.trim();

    try {
      const res = await caseStudyApi.simulateTurn({
        scenario: currentCase,
        current_vitals: vitals,
        turn_number: turn,
        student_decision: submittedDecision,
        decision_history: decisionHistory,
        apiKey: groqApiKey,
        model: groqModel,
      });

      if (res.data?.success && res.data.data) {
        const sim = res.data.data;
        const newVitals = sim.new_vitals || vitals;

        // Record history
        const updatedDecisions = [...decisionHistory, submittedDecision];
        const updatedConsequences = [...consequenceHistory, sim];
        const updatedVitalsHistory = [...vitalsHistory, newVitals];

        setDecisionHistory(updatedDecisions);
        setConsequenceHistory(updatedConsequences);
        setVitals(newVitals);
        setVitalsHistory(updatedVitalsHistory);
        setCurrentDecision('');

        if (turn >= 2 || sim.is_final) {
          setTurn(3); // Completed! Trigger evaluation
          handleTriggerEvaluation(updatedDecisions, updatedConsequences, newVitals);
        } else {
          setTurn(2);
          toast.success('Day 30 Simulation Complete: Review market reaction & phase 2 crisis.');
        }
      } else {
        toast.error(res.data?.message || 'Simulation failed, please retry.');
      }
    } catch (err) {
      console.error('Simulation error:', err);
      toast.error(err.response?.data?.message || 'Error running simulation turn. Please retry.');
    } finally {
      setIsSimulating(false);
    }
  };

  // Trigger Final Thinking Audit Evaluation
  const handleTriggerEvaluation = async (
    allDecisions = decisionHistory,
    allHistory = consequenceHistory,
    finalVitals = vitals
  ) => {
    setIsEvaluating(true);
    try {
      const res = await caseStudyApi.evaluateSimulation({
        scenario: currentCase,
        decisions: allDecisions,
        history: allHistory,
        final_vitals: finalVitals,
        apiKey: groqApiKey,
        model: groqModel,
      });
      if (res.data?.success && res.data.data) {
        setEvaluation(res.data.data);
        toast.success('Corporate Board Audit Complete!');
      } else {
        toast.error(res.data?.message || 'Failed to generate final evaluation');
      }
    } catch (err) {
      console.error('Evaluation error:', err);
      toast.error(err.response?.data?.message || 'Failed to generate final evaluation');
    } finally {
      setIsEvaluating(false);
    }
  };

  // Format INR Currency
  const formatInr = (num) => {
    if (typeof num !== 'number') return '₹0';
    if (num >= 10000000) {
      return `₹${(num / 10000000).toFixed(2)} Cr`;
    }
    if (num >= 100000) {
      return `₹${(num / 100000).toFixed(1)} L`;
    }
    return `₹${num.toLocaleString('en-IN')}`;
  };

  // Calculate Delta Indicators
  const getLatestDelta = (key) => {
    if (vitalsHistory.length < 2) return null;
    const current = vitalsHistory[vitalsHistory.length - 1][key];
    const prev = vitalsHistory[vitalsHistory.length - 2][key];
    if (current === undefined || prev === undefined) return null;
    return current - prev;
  };

  const handleExportAuditPdf = async () => {
    if (!currentCase || !evaluation || isExportingPdf) return;
    setIsExportingPdf(true);
    const toastId = toast.loading('Generating Boardroom Audit PDF...');
    try {
      await exportBusinessAuditPdf({
        currentCase,
        evaluation,
        vitals,
        decisionHistory,
        consequenceHistory,
      });
      toast.success('Audit Report PDF downloaded!', { id: toastId });
    } catch (err) {
      console.error('Audit PDF export error:', err);
      toast.error('Failed to generate Audit PDF: ' + (err?.message || 'Error'), { id: toastId });
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleShareAuditWhatsApp = async () => {
    if (!currentCase || !evaluation || isSharingWhatsapp) return;
    setIsSharingWhatsapp(true);
    try {
      await shareReportPdfOnWhatsApp(() =>
        exportBusinessAuditPdf({
          currentCase,
          evaluation,
          vitals,
          decisionHistory,
          consequenceHistory,
          returnArtifact: true,
        })
      );
    } finally {
      setIsSharingWhatsapp(false);
    }
  };

  // =========================================================================
  // CASE 1: NO ACTIVE CASE -> SHOW DEDICATED CRISIS GENERATOR STUDIO
  // =========================================================================
  if (!currentCase) {
    return (
      <div className="w-full h-full flex flex-col bg-[#F6F7FB] dark:bg-black text-gray-900 dark:text-zinc-100 select-none overflow-y-auto font-sans">
        {/* Top Minimal Bar */}
        <header className="w-full bg-white/95 dark:bg-[#0b0d12]/95 md:backdrop-blur-md border-b border-gray-200/85 dark:border-neutral-800/90 shrink-0 px-3.5 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-500 shrink-0">
              <Briefcase className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="md:font-display font-bold text-xs sm:text-sm text-gray-900 dark:text-white">
                  Business Case War Room
                </span>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase tracking-wider font-bold bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400">
                  Executive Sim
                </span>
              </div>
              <p className="text-[10px] sm:text-[11px] text-gray-500 dark:text-neutral-400 hidden sm:block">
                Multi-turn corporate crisis simulator with board scrutiny &amp; live financial vitals
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 text-[10px] sm:text-[11px] font-semibold shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Studio Ready
          </span>
        </header>

        {/* Generator Main Content */}
        <div className="flex-1 max-w-4xl w-full mx-auto p-3.5 sm:p-6 space-y-5 animate-in fade-in duration-200">
          {/* Compact Hero Header */}
          <div className="text-center space-y-1.5 max-w-xl mx-auto pt-1">
            <h1 className="md:font-display text-xl sm:text-2xl font-extrabold text-gray-950 dark:text-white tracking-tight">
              Launch a Corporate Crisis Simulation
            </h1>
            <p className="text-[11px] sm:text-xs text-gray-600 dark:text-neutral-400 leading-relaxed">
              Pick a dilemma domain or custom focus — navigate conflicting CXO agendas across 2 strategic phases under live runway constraints.
            </p>
          </div>

          {/* Step 1: Select Crisis Domain */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-700 dark:text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-amber-500" />
              <span>1. Crisis Domain</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
              {DOMAINS.map((domain) => {
                const isSelected = selectedDomain === domain.id;
                return (
                  <button
                    key={domain.id}
                    type="button"
                    onClick={() => setSelectedDomain(domain.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 ring-1 ring-indigo-500/25 shadow-2xs'
                        : 'border-gray-200/90 dark:border-neutral-800 bg-white dark:bg-[#0b0d12] hover:border-gray-300 dark:hover:border-neutral-700'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-gray-950 dark:text-white">
                        {domain.label}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                      )}
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-neutral-400 leading-snug">
                      {domain.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Custom Company / Scenario Prompt */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-700 dark:text-neutral-300 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-500" />
              <span>2. Industry or Dilemma Focus (Optional)</span>
            </label>
            <div className="space-y-2">
              <input
                type="text"
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !isGeneratingAiCase) {
                    handleGenerateAiCase();
                  }
                }}
                placeholder="E.g. EV startup with battery recall, or Tier-2 Quick Commerce CAC burn crisis..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800 text-xs sm:text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-neutral-500 focus:outline-none focus:border-indigo-500 shadow-2xs"
              />

              {/* Quick Suggestion Chips */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider mr-0.5">
                  Presets:
                </span>
                {[
                  'EV Battery Thermal Recall',
                  'Fintech UPI Payment Freeze',
                  '10-Min Delivery CAC Crisis',
                  'Factory Compliance Notice',
                  'AI EdTech Disruption',
                ].map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setCustomTopic(chip)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors border cursor-pointer ${
                      customTopic === chip
                        ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                        : 'bg-white hover:bg-gray-100 dark:bg-[#0e1017] dark:hover:bg-[#161924] text-gray-700 dark:text-neutral-300 border-gray-200/80 dark:border-neutral-800'
                    }`}
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Step 3: Compact Generate CTA */}
          <div>
            <button
              type="button"
              onClick={() => handleGenerateAiCase()}
              disabled={isGeneratingAiCase}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20 transition-all active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {isGeneratingAiCase ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Calibrating Corporate Dilemma &amp; Financials...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Crisis Simulation</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>

          {/* Optional Archive Benchmark Cases Drawer */}
          {presets.length > 0 && (
            <div className="pt-3 border-t border-gray-200/80 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setShowPresets(!showPresets)}
                className="flex items-center justify-between w-full text-left py-1.5 text-xs font-semibold text-gray-600 dark:text-neutral-400 hover:text-gray-900 dark:hover:text-white cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Layers className="w-3.5 h-3.5 text-amber-500" />
                  <span>Browse Benchmark Cases ({presets.length} Curated Scenarios)</span>
                </span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showPresets ? 'rotate-180' : ''}`} />
              </button>

              {showPresets && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2.5">
                  {presets.map((preset) => (
                    <div
                      key={preset.id}
                      className="p-3 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/90 dark:border-neutral-800 flex flex-col justify-between hover:border-gray-300 dark:hover:border-neutral-700 transition-colors"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-bold text-xs text-gray-900 dark:text-white">
                            {preset.company_name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-neutral-800 text-gray-600 dark:text-neutral-400">
                            {preset.domain?.split('&')[0]}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 dark:text-neutral-400 line-clamp-2">
                          {preset.headline}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => initCase(preset)}
                        className="mt-2.5 px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-[#14161e] dark:hover:bg-[#1d202b] text-gray-900 dark:text-white text-[11px] font-semibold self-start flex items-center gap-1 cursor-pointer"
                      >
                        <span>Launch Case</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // CASE 2: ACTIVE SIMULATION -> RENDER FULL EXECUTIVE WAR ROOM & HUD
  // =========================================================================
  return (
    <div className="w-full h-full flex flex-col bg-[#F6F7FB] dark:bg-[#050507] text-gray-900 dark:text-zinc-100 select-none overflow-hidden font-sans p-1.5 sm:p-2 gap-1.5 sm:gap-2">
      {/* 1. TOP EXECUTIVE HUD & CONTROLS */}
      <header
        ref={headerScrollRef}
        className="w-full bg-white/95 dark:bg-[#0b0d12]/95 border border-gray-200/85 dark:border-neutral-800/90 rounded-xl shrink-0 shadow-2xs overflow-x-auto no-scrollbar touch-pan-x"
      >
        <div className="min-w-full w-max px-2.5 sm:px-3.5 py-1.5 flex items-center justify-between gap-3">
          {/* Left: Back, Brand & Company Identity */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCurrentCase(null)}
              className="px-2 py-1 rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1c1f2b] border border-gray-200/85 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer shrink-0"
              title="Return to Crisis Generator"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Studio</span>
            </button>

            <div className="w-7 h-7 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-500 shrink-0">
              <Briefcase className="w-3.5 h-3.5" />
            </div>
            <div className="shrink-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-xs sm:text-sm font-bold tracking-tight text-gray-900 dark:text-white whitespace-nowrap">
                  {currentCase?.company_name || 'War Room'}
                </h1>
                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-mono uppercase tracking-wider font-bold bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400 whitespace-nowrap">
                  {currentCase?.industry || 'Executive Sim'}
                </span>
              </div>
              <p className="text-[10px] text-gray-500 dark:text-neutral-400 max-w-xs sm:max-w-md truncate whitespace-nowrap hidden sm:block">
                {currentCase?.headline || 'High-Stakes Decision Laboratory'}
              </p>
            </div>
          </div>

          {/* Right Controls: Turn Progression & Actions */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-gray-50 dark:bg-[#14161e] border border-gray-200/85 dark:border-neutral-800 text-[11px] font-mono whitespace-nowrap">
              <Clock className="w-3 h-3 text-indigo-500 shrink-0" />
              <span className="font-bold text-gray-900 dark:text-white">
                {turn === 1 ? 'Phase 1/2' : turn === 2 ? 'Phase 2/2' : 'Audit Ready'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => handleGenerateAiCase()}
              disabled={isGeneratingAiCase || isSimulating || isEvaluating}
              className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold flex items-center gap-1 transition-all disabled:opacity-50 cursor-pointer shrink-0 whitespace-nowrap"
            >
              {isGeneratingAiCase ? (
                <Loader2 className="w-3 h-3 animate-spin shrink-0" />
              ) : (
                <Sparkles className="w-3 h-3 shrink-0" />
              )}
              <span>{isGeneratingAiCase ? 'Generating...' : 'New Dilemma'}</span>
            </button>

            <button
              type="button"
              onClick={() => currentCase && initCase(currentCase)}
              title="Restart Current Scenario"
              className="h-[26px] w-[26px] flex items-center justify-center rounded-lg bg-gray-50 hover:bg-gray-100 dark:bg-[#14161e] dark:hover:bg-[#1c1f2b] border border-gray-200/85 dark:border-neutral-800 text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white transition-colors cursor-pointer shrink-0"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. THE 4 VITAL GAUGES RIBBON */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-1.5 sm:gap-2 shrink-0">
        {/* Gauge 1: Cash & Runway */}
        <div className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/85 dark:border-neutral-800/90 flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] text-gray-500 dark:text-neutral-400 font-medium flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-emerald-500" />
              Cash &amp; Runway
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white font-mono">
                {formatInr(vitals?.cash)}
              </span>
              <span className="text-[10px] text-gray-500 font-mono">
                ({vitals?.runway_days ?? 0}d)
              </span>
            </div>
          </div>
          {getLatestDelta('cash') !== null && (
            <span
              className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                getLatestDelta('cash') >= 0
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-rose-500/10 text-rose-500'
              }`}
            >
              {getLatestDelta('cash') >= 0 ? '+' : ''}
              {formatInr(getLatestDelta('cash'))}
            </span>
          )}
        </div>

        {/* Gauge 2: Team Morale */}
        <div className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/85 dark:border-neutral-800/90 flex items-center justify-between shadow-2xs">
          <div className="w-full mr-2">
            <div className="flex items-center justify-between text-[10px] text-gray-500 dark:text-neutral-400 font-medium">
              <span className="flex items-center gap-1">
                <Users className="w-3 h-3 text-blue-500" />
                Morale
              </span>
              <span className="font-bold text-gray-900 dark:text-white font-mono">
                {vitals?.team_morale ?? 0}%
              </span>
            </div>
            <div className="w-full h-1.5 bg-gray-200 dark:bg-neutral-800 rounded-full mt-1.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 rounded-full ${
                  (vitals?.team_morale ?? 0) > 60
                    ? 'bg-blue-500'
                    : (vitals?.team_morale ?? 0) > 35
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${Math.min(100, Math.max(0, vitals?.team_morale ?? 0))}%` }}
              />
            </div>
          </div>
          {getLatestDelta('team_morale') !== null && (
            <span
              className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                getLatestDelta('team_morale') >= 0
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-rose-500/10 text-rose-500'
              }`}
            >
              {getLatestDelta('team_morale') >= 0 ? '+' : ''}
              {getLatestDelta('team_morale')}%
            </span>
          )}
        </div>

        {/* Gauge 3: Market Share */}
        <div className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/85 dark:border-neutral-800/90 flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] text-gray-500 dark:text-neutral-400 font-medium flex items-center gap-1">
              <PieChart className="w-3 h-3 text-indigo-500" />
              Market Share
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white font-mono">
                {vitals?.market_share ?? 0}%
              </span>
              <span className="text-[10px] text-gray-400 font-sans">Share</span>
            </div>
          </div>
          {getLatestDelta('market_share') !== null && (
            <span
              className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                getLatestDelta('market_share') >= 0
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-rose-500/10 text-rose-500'
              }`}
            >
              {getLatestDelta('market_share') >= 0 ? '+' : ''}
              {getLatestDelta('market_share')}%
            </span>
          )}
        </div>

        {/* Gauge 4: Brand Trust & Volatility */}
        <div className="px-2.5 py-2 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/85 dark:border-neutral-800/90 flex items-center justify-between shadow-2xs">
          <div>
            <span className="text-[10px] text-gray-500 dark:text-neutral-400 font-medium flex items-center gap-1">
              <HeartHandshake className="w-3 h-3 text-purple-500" />
              Brand Trust
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white font-mono">
                {vitals?.brand_trust ?? 0}%
              </span>
              <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20">
                {vitals?.risk_level || 'Moderate'}
              </span>
            </div>
          </div>
          {getLatestDelta('brand_trust') !== null && (
            <span
              className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${
                getLatestDelta('brand_trust') >= 0
                  ? 'bg-emerald-500/10 text-emerald-500'
                  : 'bg-rose-500/10 text-rose-500'
              }`}
            >
              {getLatestDelta('brand_trust') >= 0 ? '+' : ''}
              {getLatestDelta('brand_trust')}%
            </span>
          )}
        </div>
      </div>

      {/* MOBILE TAB SWITCHER (For phone screens) */}
      <div className="lg:hidden grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/85 dark:border-neutral-800 text-xs font-semibold shrink-0">
        <button
          type="button"
          onClick={() => setMobileTab('dossier')}
          className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
            mobileTab === 'dossier'
              ? 'bg-gray-950 text-white dark:bg-white dark:text-black shadow-2xs'
              : 'text-gray-500 dark:text-neutral-400'
          }`}
        >
          Dossier &amp; Brief
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('warroom')}
          className={`py-1.5 rounded-lg text-center transition-all cursor-pointer ${
            mobileTab === 'warroom'
              ? 'bg-gray-950 text-white dark:bg-white dark:text-black shadow-2xs'
              : 'text-gray-500 dark:text-neutral-400'
          }`}
        >
          War Room &amp; Actions
        </button>
      </div>

      {/* 3. MAIN WORKSPACE: 2-COLUMN SPLIT */}
      <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-1.5 sm:gap-2 overflow-hidden">
        {/* LEFT COLUMN: THE EXECUTIVE CASE DOSSIER */}
        <div
          className={`lg:col-span-5 h-full flex flex-col min-h-0 rounded-xl border border-gray-200/85 dark:border-neutral-800/85 bg-white dark:bg-[#0b0d12] overflow-y-auto p-3 sm:p-4 space-y-3 shadow-2xs ${
            mobileTab === 'dossier' ? 'block' : 'hidden lg:block'
          }`}
        >
          {/* Headline & Domain */}
          <div className="space-y-1">
            <span className="text-[10px] font-mono uppercase tracking-wider text-amber-600 dark:text-amber-400 font-bold flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{currentCase?.domain || 'Executive Dilemma'}</span>
            </span>
            <h2 className="md:font-display text-sm sm:text-base font-extrabold text-gray-900 dark:text-white leading-snug">
              {currentCase?.headline}
            </h2>
          </div>

          {/* Background Story */}
          <div className="p-3 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/80 dark:border-neutral-800 text-xs text-gray-700 dark:text-neutral-300 leading-relaxed space-y-1.5">
            <p className="font-semibold text-gray-900 dark:text-white flex items-center gap-1.5 text-[11px]">
              <Building2 className="w-3.5 h-3.5 text-indigo-500" />
              <span>Company Background</span>
            </p>
            <p>{currentCase?.background}</p>
          </div>

          {/* The Ticking Clock Crisis */}
          <div className="p-3 rounded-xl bg-rose-50/60 dark:bg-rose-950/20 border border-rose-200/80 dark:border-rose-900/40 text-xs text-gray-800 dark:text-neutral-200 leading-relaxed space-y-1.5">
            <p className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>The Burning Platform Dilemma</span>
            </p>
            <p>{currentCase?.crisis_context}</p>
          </div>

          {/* Key Strategic Constraints */}
          <div className="p-3 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/80 dark:border-neutral-800 space-y-2">
            <h4 className="text-[11px] font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-amber-500" />
              <span>Operating Limits</span>
            </h4>
            <div className="space-y-1 text-[11px] text-gray-600 dark:text-neutral-400">
              <div className="flex items-center justify-between py-1 border-b border-gray-200/60 dark:border-neutral-800/60">
                <span>Monthly Burn Rate</span>
                <span className="font-mono font-bold text-rose-600 dark:text-rose-400">
                  {formatInr(vitals?.burn_rate)} / mo
                </span>
              </div>
              <div className="flex items-center justify-between py-1 border-b border-gray-200/60 dark:border-neutral-800/60">
                <span>Total Cash Remaining</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatInr(vitals?.cash)}
                </span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span>Runway Left</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {vitals?.runway_days ?? 0} Days
                </span>
              </div>
            </div>
          </div>

          {/* Tactical Options Inspiration (Switches back to War Room on mobile) */}
          {currentCase?.quick_options && currentCase.quick_options.length > 0 && (
            <div className="space-y-1.5 pt-0.5">
              <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 dark:text-neutral-400 font-bold block">
                Executive Playbook Options (Tap to Load)
              </span>
              <div className="space-y-1.5">
                {currentCase.quick_options.map((opt, idx) => {
                  const isPicked = currentDecision.trim() === opt.trim();
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={turn >= 3 || isEvaluating}
                      onClick={() => {
                        setCurrentDecision(opt);
                        setMobileTab('warroom');
                      }}
                      className={`w-full text-left p-2.5 rounded-xl border text-xs transition-all flex items-start gap-2 cursor-pointer disabled:opacity-50 ${
                        isPicked
                          ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/35 text-gray-900 dark:text-white'
                          : 'border-gray-200/85 dark:border-neutral-800 hover:border-indigo-400 dark:hover:border-indigo-500/60 bg-gray-50/70 dark:bg-[#12141b] text-gray-700 dark:text-neutral-300'
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="leading-snug text-[11px]">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: THE WAR ROOM & DECISION TIMELINE */}
        <div
          className={`lg:col-span-7 h-full flex flex-col min-h-0 rounded-xl border border-gray-200/85 dark:border-neutral-800/85 bg-white dark:bg-[#0b0d12] overflow-hidden shadow-2xs ${
            mobileTab === 'warroom' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Scrollable Dialogue & Consequence History Area */}
          <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4">
            {/* 1. STAKEHOLDERS PERSPECTIVE CARDS */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-gray-500 dark:text-neutral-400 font-bold flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Boardroom Demands</span>
                </span>
                <span className="text-[10px] text-gray-400 font-mono">Conflicting CXO Views</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                {currentCase?.stakeholders?.map((sh, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 flex flex-col justify-between space-y-1.5 hover:border-gray-300 dark:hover:border-neutral-700 transition-colors"
                  >
                    <div>
                      <div className="flex items-center gap-1.5 mb-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                        <h5 className="text-[11px] font-bold text-gray-900 dark:text-white truncate">
                          {sh.role}
                        </h5>
                      </div>
                      <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-gray-600 dark:text-neutral-400 uppercase tracking-wider inline-block mb-1.5">
                        {sh.stance}
                      </span>
                      <p className="text-[11px] text-gray-600 dark:text-neutral-300 italic leading-snug">
                        "{sh.statement}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. CONSEQUENCE HISTORY (Turn 1 -> Turn 2) */}
            {consequenceHistory.map((consequence, idx) => (
              <div
                key={idx}
                className="space-y-2.5 p-3.5 rounded-xl bg-indigo-50/50 dark:bg-[#101320] border border-indigo-200/85 dark:border-indigo-900/50 shadow-2xs animate-in fade-in duration-200"
              >
                <div className="flex items-center justify-between pb-1.5 border-b border-indigo-200/60 dark:border-indigo-900/50">
                  <span className="text-[10px] font-mono font-bold text-indigo-700 dark:text-indigo-400 flex items-center gap-1.5 uppercase">
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
                    <span>{consequence.time_jump_label}</span>
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300">
                    Turn {idx + 1}
                  </span>
                </div>

                {decisionHistory[idx] && (
                  <p className="text-[11px] text-gray-500 dark:text-neutral-400 bg-white/80 dark:bg-black/30 px-2.5 py-1.5 rounded-lg border border-gray-200/70 dark:border-neutral-800/80">
                    <span className="font-semibold text-gray-800 dark:text-neutral-200">Your Decision: </span>
                    {decisionHistory[idx]}
                  </p>
                )}

                <h4 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white leading-snug">
                  {consequence.news_headline}
                </h4>

                <p className="text-xs text-gray-700 dark:text-neutral-300 leading-relaxed">
                  {consequence.market_reaction}
                </p>

                {consequence.unintended_consequence && (
                  <div className="p-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/40 text-xs text-amber-900 dark:text-amber-200 space-y-0.5">
                    <span className="font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 text-amber-800 dark:text-amber-400">
                      <Zap className="w-3 h-3" />
                      <span>Ripple Effect</span>
                    </span>
                    <p className="text-[11px] leading-relaxed">
                      {consequence.unintended_consequence}
                    </p>
                  </div>
                )}

                {consequence.next_dilemma && (
                  <div className="p-2.5 rounded-xl bg-white dark:bg-[#0b0d12] border border-indigo-200/80 dark:border-neutral-800 space-y-1">
                    <span className="text-[10px] font-mono font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider block">
                      Phase 2 Escalation
                    </span>
                    <p className="text-xs font-medium text-gray-900 dark:text-white">
                      {consequence.next_dilemma}
                    </p>
                  </div>
                )}
              </div>
            ))}

            {/* 3A. BOARDROOM AUDIT LOADING / RETRY STATE (Between Turn 2 and Evaluation) */}
            {isEvaluating && !evaluation && (
              <div className="p-5 rounded-xl bg-gray-50 dark:bg-[#12141b] border border-gray-200 dark:border-neutral-800 flex flex-col items-center justify-center text-center gap-2 animate-in fade-in duration-200">
                <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
                <p className="text-xs font-bold text-gray-900 dark:text-white">
                  Corporate Board Audit in Progress...
                </p>
                <p className="text-[11px] text-gray-500 dark:text-neutral-400">
                  Scoring your financial discipline, strategic clarity, and second-order thinking.
                </p>
              </div>
            )}

            {turn >= 3 && !isEvaluating && !evaluation && (
              <div className="p-4 rounded-xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 flex flex-col sm:flex-row items-center justify-between gap-3">
                <p className="text-xs font-medium text-amber-900 dark:text-amber-200">
                  Board evaluation could not be loaded automatically.
                </p>
                <button
                  type="button"
                  onClick={() => handleTriggerEvaluation(decisionHistory, consequenceHistory, vitals)}
                  className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold cursor-pointer shrink-0"
                >
                  Retry Audit Report
                </button>
              </div>
            )}

            {/* 3B. FINAL EVALUATION REPORT (When Simulation Finishes) */}
            {evaluation && (
              <div className="space-y-3.5 p-4 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/90 dark:border-neutral-800 shadow-sm animate-in zoom-in-95 duration-200">
                {/* Header Verdict */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-2.5 border-b border-gray-200 dark:border-neutral-800">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-500 font-bold block">
                      Corporate Boardroom Audit
                    </span>
                    <h3 className="md:font-display text-sm sm:text-base font-extrabold text-gray-900 dark:text-white">
                      {evaluation.survival_verdict}
                    </h3>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${
                      evaluation.verdict_badge === 'SUCCESS'
                        ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                        : 'bg-amber-500/10 text-amber-500 border-amber-500/30'
                    }`}
                  >
                    {evaluation.verdict_badge}
                  </span>
                </div>

                {/* Executive Summary */}
                <p className="text-xs text-gray-700 dark:text-neutral-300 leading-relaxed">
                  {evaluation.executive_summary}
                </p>

                {/* 4 Critical Thinking Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {evaluation.critical_thinking_metrics &&
                    Object.entries(evaluation.critical_thinking_metrics).map(([key, item]) => (
                      <div
                        key={key}
                        className="p-2.5 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/85 dark:border-neutral-800 text-center space-y-1"
                      >
                        <span className="text-[9px] font-mono text-gray-500 dark:text-neutral-400 uppercase tracking-wider block truncate">
                          {key.replace(/_/g, ' ')}
                        </span>
                        <div className="text-sm font-extrabold text-gray-900 dark:text-white font-mono">
                          {item.score}/100
                        </div>
                        <div className="w-full h-1 bg-gray-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-indigo-500 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(0, item.score || 0))}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-mono font-bold block">
                          Grade {item.grade}
                        </span>
                      </div>
                    ))}
                </div>

                {/* Cognitive Biases Detected */}
                {evaluation.biases_detected && evaluation.biases_detected.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" />
                      <span>Cognitive Biases Detected</span>
                    </span>
                    <div className="space-y-1.5">
                      {evaluation.biases_detected.map((b, bIdx) => (
                        <div
                          key={bIdx}
                          className="p-2.5 rounded-xl bg-white dark:bg-[#0b0d12] border border-gray-200/85 dark:border-neutral-800 text-[11px] text-gray-700 dark:text-neutral-300"
                        >
                          <span className="font-bold text-gray-900 dark:text-white font-mono mr-1.5">
                            [{b.bias_name}]:
                          </span>
                          <span>{b.description}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Devil's Advocate / Alternate Timeline */}
                {evaluation.devils_advocate && (
                  <div className="p-3 rounded-xl bg-purple-50/70 dark:bg-purple-950/20 border border-purple-200/80 dark:border-purple-900/40 text-xs text-purple-900 dark:text-purple-200 space-y-1">
                    <span className="font-bold text-[10px] uppercase tracking-wider flex items-center gap-1 text-purple-700 dark:text-purple-400">
                      <HelpCircle className="w-3.5 h-3.5" />
                      <span>Devil's Advocate (Alternate Path)</span>
                    </span>
                    <p className="text-[11px] leading-relaxed">
                      {evaluation.devils_advocate}
                    </p>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 dark:border-neutral-800">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleExportAuditPdf}
                      disabled={isExportingPdf}
                      className="px-3 py-1.5 rounded-lg bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-200 text-white dark:text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      title="Download Boardroom Audit Report PDF"
                    >
                      {isExportingPdf ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                      <span>Export PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleShareAuditWhatsApp}
                      disabled={isSharingWhatsapp}
                      className="px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb858] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      title="Share Audit Report PDF via WhatsApp"
                    >
                      {isSharingWhatsapp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <WhatsAppIcon className="w-3.5 h-3.5" />}
                      <span>Share PDF</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 hover:border-gray-300 text-gray-700 dark:text-neutral-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print Report</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleGenerateAiCase()}
                    disabled={isGeneratingAiCase}
                    className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer disabled:opacity-60"
                  >
                    {isGeneratingAiCase ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>{isGeneratingAiCase ? 'Generating...' : 'Next Business Dilemma'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div ref={warRoomEndRef} />
          </div>

          {/* Bottom Strategy Decision Input Bar (Only visible during Turn 1 & Turn 2) */}
          {turn < 3 && !evaluation && !isEvaluating && (
            <div className="p-2.5 sm:p-3 bg-gray-50/90 dark:bg-[#0f1118] border-t border-gray-200/85 dark:border-neutral-800 space-y-1.5 shrink-0">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-gray-900 dark:text-white flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-indigo-500" />
                  <span>
                    {turn === 1
                      ? 'Phase 1 Strategic Decision'
                      : 'Phase 2 Escalation Response'}
                  </span>
                </span>
                <span className="text-[10px] text-gray-400 font-mono">
                  {currentDecision.length}/1000
                </span>
              </div>

              <div className="relative">
                <textarea
                  value={currentDecision}
                  onChange={(e) => setCurrentDecision(e.target.value.slice(0, 1000))}
                  placeholder="State your executive decision, trade-offs, capital allocation, and stakeholder stance..."
                  rows={2}
                  className="w-full bg-white dark:bg-[#08090d] border border-gray-200 dark:border-neutral-800 focus:border-indigo-500 rounded-xl p-2.5 pr-9 text-xs text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-neutral-500 focus:outline-none resize-none"
                />

                {/* Mic Speech-to-Text Button */}
                <button
                  type="button"
                  onClick={toggleSpeechRecognition}
                  title={isListening ? 'Stop Listening' : 'Dictate with Voice'}
                  className={`absolute right-2 bottom-2 p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isListening
                      ? 'bg-rose-500 text-white animate-pulse'
                      : 'text-gray-400 hover:text-gray-700 dark:hover:text-white bg-gray-100 dark:bg-neutral-800'
                  }`}
                >
                  {isListening ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Action Submit Buttons */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] text-gray-400 font-mono hidden sm:inline">
                  Autonomous Economic Crisis Engine
                </span>
                <button
                  type="button"
                  onClick={handleExecuteDecision}
                  disabled={isSimulating || !currentDecision.trim()}
                  className="w-full sm:w-auto px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs cursor-pointer"
                >
                  {isSimulating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Simulating 30 Days...</span>
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5" />
                      <span>
                        {turn === 1 ? 'Execute Strategy (+30 Days)' : 'Resolve & View Audit'}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
