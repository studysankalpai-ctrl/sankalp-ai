import React from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Sparkles,
  Target,
  ArrowUpRight,
  Info,
} from 'lucide-react';

const SEVERITY_STYLES = {
  critical: {
    badge: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30',
    border: 'border-rose-200/90 dark:border-rose-900/50',
    label: 'Critical',
  },
  warning: {
    badge: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30',
    border: 'border-amber-200/90 dark:border-amber-900/50',
    label: 'Warning',
  },
  tip: {
    badge: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30',
    border: 'border-sky-200/80 dark:border-sky-900/50',
    label: 'Quick Win',
  },
};

const SECTION_LABELS = {
  contact: 'Contact & Links',
  summary: 'Summary',
  skills: 'Skills',
  experience: 'Experience',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Certifications',
  target: 'Format / Target',
};

/**
 * Live ATS Telemetry + Deep AI Audit Inspector.
 * Tracks real-time rule mistakes as students type AND merges AI deep audit findings.
 */
export default function AtsTrackerPanel({
  clientAudit,
  aiAudit,
  isAuditing,
  targetJd,
  onChangeTargetJd,
  onRunDeepAudit,
  onJumpToSection,
  isAiConnected,
}) {
  const displayScore = aiAudit?.overallScore ?? clientAudit?.score ?? 0;
  const displayStatus = aiAudit?.readinessLabel || clientAudit?.readiness || 'Tracking';
  const sectionScores = aiAudit?.sectionScores || clientAudit?.sectionScores || {};
  const matchedKeywords = aiAudit?.matchedKeywords?.length
    ? aiAudit.matchedKeywords
    : clientAudit?.matchedKeywords || [];
  const missingKeywords = aiAudit?.missingKeywords?.length
    ? aiAudit.missingKeywords
    : clientAudit?.missingKeywords || [];

  const mergedMistakes = aiAudit?.mistakes?.length
    ? aiAudit.mistakes
    : clientAudit?.mistakes || [];

  const scoreTone =
    displayScore >= 85
      ? 'text-emerald-600 dark:text-emerald-400'
      : displayScore >= 68
        ? 'text-amber-600 dark:text-amber-400'
        : 'text-rose-600 dark:text-rose-400';

  const barTone =
    displayScore >= 85
      ? 'bg-emerald-500'
      : displayScore >= 68
        ? 'bg-amber-500'
        : 'bg-rose-500';

  return (
    <div className="space-y-4 font-studio-sans">
      {/* Live ATS Score Header */}
      <div className="p-3.5 sm:p-4 rounded-2xl bg-white dark:bg-[#080a0f] border border-gray-200/85 dark:border-neutral-800/90 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-gray-500 dark:text-neutral-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>{aiAudit ? 'AI + Live ATS Score' : 'Live ATS Tracker'}</span>
            </p>
            <div className="flex flex-wrap items-baseline gap-2 mt-0.5">
              <span className={`font-studio-display text-2xl sm:text-3xl font-bold ${scoreTone}`}>
                {displayScore}
              </span>
              <span className="text-xs text-gray-400 font-semibold">/ 100</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gray-100 dark:bg-neutral-900 text-gray-700 dark:text-neutral-300">
                {displayStatus}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onRunDeepAudit}
            disabled={isAuditing}
            className="w-full sm:w-auto px-3 py-2 rounded-xl bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all cursor-pointer disabled:opacity-50 shrink-0"
          >
            {isAuditing ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Auditing...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
                <span>{aiAudit ? 'Re-Run AI Audit' : 'Deep AI ATS Audit'}</span>
              </>
            )}
          </button>
        </div>

        {/* Score Meter */}
        <div className="w-full h-2 rounded-full bg-gray-100 dark:bg-neutral-900 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(4, Math.min(100, displayScore))}%` }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className={`h-full rounded-full ${barTone}`}
          />
        </div>

        {aiAudit?.hiringVerdict ? (
          <p className="text-xs text-gray-700 dark:text-neutral-300 leading-relaxed bg-gray-50 dark:bg-[#0e1118] p-2.5 rounded-xl border border-gray-200/70 dark:border-neutral-800">
            {aiAudit.hiringVerdict}
          </p>
        ) : !isAiConnected ? (
          <p className="text-[11px] text-gray-500 dark:text-neutral-400">
            Live ATS checks run automatically as you type. Connect Groq API in Settings for line-by-line AI recruiter auditing.
          </p>
        ) : null}

        {/* Section Health Bars */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 pt-1">
          {['contact', 'summary', 'skills', 'experience', 'projects', 'education'].map((sec) => {
            const val = sectionScores[sec] ?? 0;
            return (
              <button
                key={sec}
                type="button"
                onClick={() => onJumpToSection(sec)}
                className="p-2 rounded-xl bg-gray-50/90 dark:bg-[#0e1118] border border-gray-200/75 dark:border-neutral-800/80 hover:border-sky-400/60 text-left cursor-pointer transition-colors"
              >
                <span className="text-[9.5px] font-semibold text-gray-500 dark:text-neutral-400 capitalize block truncate">
                  {sec}
                </span>
                <span
                  className={`font-studio-display text-xs font-bold ${
                    val >= 80
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : val >= 60
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {val}%
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Optional Target Job Description Matcher */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#080a0f] border border-gray-200/85 dark:border-neutral-800/90 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-400 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-sky-500" />
            <span>Target Job Description (Optional ATS Keyword Match)</span>
          </label>
        </div>
        <textarea
          rows={2}
          value={targetJd}
          onChange={(e) => onChangeTargetJd(e.target.value)}
          placeholder="Paste a real job posting here to track matching vs missing ATS keywords..."
          className="w-full px-3 py-2 rounded-xl bg-gray-50/90 dark:bg-[#0e1118] border border-gray-200 dark:border-neutral-800 text-xs text-gray-900 dark:text-white focus:outline-none focus:border-sky-500 resize-y"
        />

        {(matchedKeywords.length > 0 || missingKeywords.length > 0) && (
          <div className="space-y-2 pt-1">
            {matchedKeywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 mr-1">
                  Matched:
                </span>
                {matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300 text-[10px] font-semibold"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            )}
            {missingKeywords.length > 0 && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 mr-1">
                  Missing Keywords:
                </span>
                {missingKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/50 text-amber-800 dark:text-amber-300 text-[10px] font-semibold"
                  >
                    + {kw}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Mistakes & Fix Actions List */}
      <div className="space-y-2">
        <div className="flex items-center justify-between px-0.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-600 dark:text-neutral-300 flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
            <span>
              ATS Mistakes &amp; Improvements ({mergedMistakes.length})
            </span>
          </h3>
          {clientAudit?.stats && (
            <span className="text-[10.5px] text-gray-500 dark:text-neutral-400">
              {clientAudit.stats.quantifiedBullets}/{clientAudit.stats.bulletCount} bullets quantified
            </span>
          )}
        </div>

        {mergedMistakes.length === 0 ? (
          <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/50 flex items-center gap-3 text-xs text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
            <div>
              <p className="font-bold">Zero structural ATS mistakes detected!</p>
              <p className="text-[11px] opacity-85">
                Run Deep AI ATS Audit above for role-specific keyword and impact coaching.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {mergedMistakes.map((m, idx) => {
              const sev = SEVERITY_STYLES[m.severity] || SEVERITY_STYLES.warning;
              const targetSec = SECTION_LABELS[m.section] ? m.section : 'summary';
              return (
                <div
                  key={idx}
                  className={`p-3 rounded-xl bg-white dark:bg-[#080a0f] border ${sev.border} space-y-1.5`}
                >
                  <div className="flex items-start justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0 flex-1">
                      <span className={`px-1.5 py-0.5 rounded border text-[9px] font-bold uppercase shrink-0 ${sev.badge}`}>
                        {sev.label}
                      </span>
                      <span className="text-xs font-bold text-gray-950 dark:text-white leading-snug">
                        {m.issue}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onJumpToSection(targetSec)}
                      className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 text-[10px] font-bold text-gray-700 dark:text-neutral-200 flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <span>{SECTION_LABELS[targetSec] || targetSec}</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                  {(m.whyAtsRejects || m.reason) && (
                    <p className="text-[11px] text-gray-600 dark:text-neutral-400">
                      {m.whyAtsRejects || m.reason}
                    </p>
                  )}
                  {m.howToFix && (
                    <p className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium flex items-start gap-1">
                      <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>Fix: {m.howToFix}</span>
                    </p>
                  )}
                  {m.improvedExample && (
                    <div className="p-2 rounded-lg bg-gray-50 dark:bg-[#0e1118] border border-gray-200/70 dark:border-neutral-800 text-[10.5px] text-gray-800 dark:text-neutral-200">
                      <span className="font-bold text-sky-600 dark:text-sky-400">Example: </span>
                      {m.improvedExample}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
