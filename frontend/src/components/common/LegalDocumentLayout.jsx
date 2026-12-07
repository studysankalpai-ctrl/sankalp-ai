import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText, Mail } from 'lucide-react';
import useAppStore from '../../store/appStore';

/**
 * Shared layout shell for Privacy Policy and Terms & Conditions pages.
 * Works cleanly across Desktop Web (from Landing footer) and Mobile App (from Settings).
 */
export default function LegalDocumentLayout({
  activeTab,
  title,
  subtitle,
  lastUpdated,
  icon: Icon,
  sections,
}) {
  const navigate = useNavigate();
  const { initTheme } = useAppStore();

  useEffect(() => {
    initTheme();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeTab, initTheme]);

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate(window.innerWidth < 768 ? '/settings' : '/');
    }
  };

  return (
    <div className="min-h-dvh bg-[#F7F8FC] dark:bg-black text-gray-900 dark:text-gray-100 flex flex-col">
      {/* Sticky Top App/Web Header */}
      <header className="sticky top-0 z-30 h-[calc(3.5rem+var(--mobile-top-safe))] md:h-[calc(3.5rem+env(safe-area-inset-top,0px))] pt-[var(--mobile-top-safe)] md:pt-[env(safe-area-inset-top,0px)] bg-white dark:bg-black md:bg-white/90 md:dark:bg-black/90 md:backdrop-blur-md border-b border-gray-200 dark:border-neutral-800 px-3 sm:px-6 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-gray-100 dark:bg-neutral-900 hover:bg-gray-200 dark:hover:bg-neutral-800 text-xs font-bold text-gray-800 dark:text-gray-200 transition-colors shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back</span>
          </button>

          <Link to="/" className="flex items-center gap-2 min-w-0">
            <img
              src="/Logo.png"
              alt="SANKALP AI"
              className="w-7 h-7 rounded-lg object-contain bg-gray-50 dark:bg-neutral-900 border border-gray-200/70 dark:border-neutral-800 shrink-0"
            />
            <span className="font-extrabold text-xs sm:text-sm tracking-tight text-gray-950 dark:text-white truncate hidden xs:inline sm:inline">
              SANKALP AI
            </span>
          </Link>
        </div>

        {/* Legal Doc Segmented Switcher */}
        <div className="flex items-center p-0.5 rounded-xl bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[11px] font-bold shrink-0">
          <Link
            to="/privacy"
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
              activeTab === 'privacy'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-2xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-950 dark:hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 hidden sm:inline" />
            <span>Privacy Policy</span>
          </Link>
          <Link
            to="/terms"
            className={`px-2.5 sm:px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all ${
              activeTab === 'terms'
                ? 'bg-black text-white dark:bg-white dark:text-black shadow-2xs'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-950 dark:hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5 hidden sm:inline" />
            <span>Terms</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-5 sm:py-10 space-y-5 sm:space-y-6 pb-[calc(2rem+env(safe-area-inset-bottom,0px))]">
        {/* Hero Header Card */}
        <div className="p-5 sm:p-7 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 shadow-2xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              {Icon && <Icon className="w-3.5 h-3.5" />}
              <span>SANKALP AI Legal Documentation</span>
            </span>
            <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
              Last Updated: {lastUpdated}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-gray-950 dark:text-white">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {/* Legal Sections */}
        <div className="space-y-3.5 sm:space-y-4">
          {sections.map((sec, idx) => (
            <section
              key={idx}
              className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-neutral-800 shadow-2xs space-y-2.5"
            >
              <h2 className="text-sm sm:text-base font-extrabold text-gray-950 dark:text-white flex items-center gap-2">
                <span className="w-6 h-6 rounded-lg bg-gray-100 dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[11px] font-mono font-black flex items-center justify-center shrink-0 text-indigo-600 dark:text-indigo-400">
                  {idx + 1}
                </span>
                <span>{sec.heading}</span>
              </h2>

              {sec.paragraphs?.map((p, pIdx) => (
                <p
                  key={pIdx}
                  className="text-xs sm:text-[13px] text-gray-600 dark:text-gray-300 leading-relaxed"
                >
                  {p}
                </p>
              ))}

              {sec.bullets && sec.bullets.length > 0 && (
                <ul className="space-y-1.5 pt-1 text-xs sm:text-[13px] text-gray-600 dark:text-gray-300">
                  {sec.bullets.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2 leading-relaxed">
                      <span className="text-indigo-500 font-bold mt-0.5">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>

        {/* Contact Card */}
        <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-gray-950 dark:bg-[#0d0d0d] text-white border border-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-extrabold text-white">
              Questions or Policy Inquiries?
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Reach out to the SANKALP AI team for data, academic copyright, or legal support.
            </p>
          </div>
          <a
            href="mailto:study.sankalp.ai@gmail.com?subject=SANKALP%20AI%20Legal%20%26%20Privacy"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white text-black font-extrabold text-xs hover:bg-gray-100 transition-colors shrink-0"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>study.sankalp.ai@gmail.com</span>
          </a>
        </div>
      </main>
    </div>
  );
}
