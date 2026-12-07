import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Check,
  Clock,
  Copy,
  Download,
  FileCode2,
  FileText,
  Loader2,
  WrapText,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { codingApi } from '../lib/api';
import { API_BASE } from '../lib/constants';
import {
  copyTextToClipboard,
  downloadCodeAsPdf,
  downloadCodeFile,
  formatDownloadFilename,
  sanitizeBaseFileName,
} from '../lib/codeFileExport';

export default function SharedCodePage() {
  const { code: shareCodeParam } = useParams();

  const [loading, setLoading] = useState(true);
  const [snippet, setSnippet] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(true);
  const codeBlockRef = useRef(null);
  const fetchedAtRef = useRef(0);

  useEffect(() => {
    let active = true;

    async function loadSharedCode() {
      const targetCode = String(shareCodeParam || '').trim().toUpperCase();
      if (!targetCode) {
        setErrorMsg('Invalid share link.');
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMsg('');

      try {
        const res = await codingApi.getSharedCode(targetCode);
        const data = res.data?.data;
        if (!active) return;

        if (data?.code) {
          fetchedAtRef.current = Date.now();
          setSnippet(data);
          setLoading(false);
          return;
        }
        setErrorMsg('Shared code snippet could not be loaded.');
      } catch (err) {
        if (!active) return;
        const msg =
          err?.response?.data?.message ||
          'This shared QR link has expired (2-minute limit). Ask the presenter to generate a fresh QR.';
        setErrorMsg(msg);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSharedCode();
    return () => {
      active = false;
    };
  }, [shareCodeParam]);

  const codeLines = useMemo(() => {
    if (!snippet?.code) return [];
    return String(snippet.code).replace(/\r\n/g, '\n').split('\n');
  }, [snippet?.code]);

  const baseFileName = useMemo(() => {
    if (!snippet) return 'shared_code';
    return sanitizeBaseFileName(
      snippet.title || `shared_${snippet.shareCode || snippet.language || 'code'}`,
      'shared_code'
    );
  }, [snippet]);

  const txtFileName = useMemo(
    () => formatDownloadFilename(baseFileName, '.txt', 'shared_code'),
    [baseFileName]
  );
  const pdfFileName = useMemo(
    () => formatDownloadFilename(baseFileName, '.pdf', 'shared_code'),
    [baseFileName]
  );

  const canUseLiveServerDownload = () => {
    if (!snippet?.shareCode) return false;
    if (typeof snippet.remainingSeconds === 'number' && fetchedAtRef.current > 0) {
      return snippet.remainingSeconds * 1000 - (Date.now() - fetchedAtRef.current) > 2500;
    }
    if (!snippet.expiresAt) return true;
    return new Date(snippet.expiresAt).getTime() > Date.now() + 2500;
  };

  const txtServerUrl = snippet?.shareCode
    ? `${API_BASE}/coding/share/${encodeURIComponent(snippet.shareCode)}/download?format=txt`
    : '#';
  const pdfServerUrl = snippet?.shareCode
    ? `${API_BASE}/coding/share/${encodeURIComponent(snippet.shareCode)}/download?format=pdf`
    : '#';

  const handleDownloadTxt = (e) => {
    if (!snippet?.code) return;
    if (canUseLiveServerDownload()) {
      toast.success(`Downloading "${txtFileName}"`);
      return;
    }
    e.preventDefault();
    try {
      downloadCodeFile(snippet.code, txtFileName);
      toast.success(`Downloaded "${txtFileName}"`);
    } catch {
      toast.error('Unable to download TXT file');
    }
  };

  const handleDownloadPdf = (e) => {
    if (!snippet?.code) return;
    if (canUseLiveServerDownload()) {
      toast.success(`Downloading "${pdfFileName}"`);
      return;
    }
    e.preventDefault();
    try {
      const fileName = downloadCodeAsPdf({
        code: snippet.code,
        title: snippet.title || `${String(snippet.language || 'Code').toUpperCase()} Program`,
        language: snippet.language,
        filename: baseFileName,
      });
      toast.success(`Downloaded "${fileName}"`);
    } catch {
      toast.error('Unable to generate PDF');
    }
  };

  const handleCopy = async () => {
    if (!snippet?.code) return;
    let ok = await copyTextToClipboard(snippet.code);

    // Fallback for restricted in-app scanner WebViews: select visible code block
    if (!ok && codeBlockRef.current && typeof window !== 'undefined' && typeof document !== 'undefined') {
      try {
        const range = document.createRange();
        range.selectNodeContents(codeBlockRef.current);
        const sel = window.getSelection?.();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(range);
          ok = document.execCommand('copy');
        }
      } catch {
        ok = false;
      }
    }

    if (ok) {
      setCopied(true);
      toast.success('Code copied!');
      window.setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Tap Copy from menu or use Download TXT');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black text-gray-900 dark:text-neutral-100 flex flex-col items-center justify-center p-6">
        <Loader2 className="w-7 h-7 animate-spin text-indigo-500 mb-3" />
        <p className="text-sm font-semibold">Loading shared code...</p>
      </div>
    );
  }

  if (errorMsg || !snippet) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-black text-gray-900 dark:text-neutral-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-3xl bg-white dark:bg-[#111111] border border-gray-200 dark:border-neutral-800 p-6 text-center shadow-lg space-y-4">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-500 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-lg font-bold text-gray-900 dark:text-white">QR Link Expired</h1>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-neutral-400 leading-relaxed">
              {errorMsg}
            </p>
          </div>
          <Link
            to="/coding-lab"
            className="inline-flex items-center justify-center px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-colors"
          >
            Go to Coding Lab
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#050505] text-gray-900 dark:text-neutral-100 flex flex-col">
      {/* Minimal Top Bar */}
      <header className="sticky top-0 z-20 bg-white dark:bg-[#0d0d0d] md:bg-white/95 md:dark:bg-[#0d0d0d]/95 md:backdrop-blur-md border-b border-gray-200 dark:border-neutral-800 px-3 sm:px-6 pb-3 pt-[calc(0.75rem+var(--mobile-top-safe))] md:pt-3">
        <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <FileCode2 className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate">
                  {snippet.title || 'Shared Classroom Code'}
                </h1>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300">
                  {snippet.language}
                </span>
                <span className="text-[11px] text-gray-400 font-mono">
                  {codeLines.length} lines
                </span>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-neutral-400 font-medium">
                Shared classroom code • Copy or download as TXT / PDF below
              </p>
            </div>
          </div>

          {/* Primary Download & Copy Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <a
              href={txtServerUrl}
              download={txtFileName}
              onClick={handleDownloadTxt}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download TXT</span>
            </a>

            <a
              href={pdfServerUrl}
              download={pdfFileName}
              onClick={handleDownloadPdf}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </a>

            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 border border-gray-200 dark:border-neutral-700 text-gray-800 dark:text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Clean Readable Text View (Zero Editor Overhead) */}
      <main className="flex-1 w-full max-w-4xl mx-auto p-3 sm:p-6 space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#0e0e0e] border border-gray-200 dark:border-neutral-800 shadow-sm overflow-hidden">
          <div className="px-4 py-2.5 bg-gray-50 dark:bg-[#141414] border-b border-gray-200 dark:border-neutral-800 flex items-center justify-between gap-2 text-xs text-gray-500 dark:text-neutral-400">
            <span className="font-mono font-semibold">
              {formatDownloadFilename(baseFileName, '.txt', 'shared_code')}
            </span>
            <button
              type="button"
              onClick={() => setWrapLines((w) => !w)}
              className={`px-2 py-1 rounded-lg text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer ${
                wrapLines
                  ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300'
                  : 'hover:bg-gray-200 dark:hover:bg-neutral-800'
              }`}
              title="Toggle line wrapping on phone screen"
            >
              <WrapText className="w-3.5 h-3.5" />
              <span>{wrapLines ? 'Wrap On' : 'Wrap Off'}</span>
            </button>
          </div>

          <div className="p-3 sm:p-5 overflow-x-auto">
            <div
              ref={codeBlockRef}
              className="font-mono text-xs sm:text-[13px] leading-relaxed text-gray-900 dark:text-neutral-100 space-y-0.5 select-text"
            >
              {codeLines.map((line, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <span className="w-7 text-right text-gray-400 dark:text-neutral-600 select-none shrink-0 text-[11px] pt-0.5">
                    {idx + 1}
                  </span>
                  <pre
                    className={`flex-1 m-0 font-mono ${
                      wrapLines ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'
                    }`}
                  >
                    {line || ' '}
                  </pre>
                </div>
              ))}
            </div>
          </div>
        </div>

        {snippet.customInput && snippet.customInput.trim() && (
          <div className="rounded-2xl bg-white dark:bg-[#0e0e0e] border border-gray-200 dark:border-neutral-800 p-4 space-y-1.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
              Sample Input
            </p>
            <pre className="text-xs font-mono text-gray-800 dark:text-neutral-200 whitespace-pre-wrap break-words bg-gray-50 dark:bg-[#141414] rounded-xl p-3 border border-gray-200/70 dark:border-neutral-800">
              {snippet.customInput}
            </pre>
          </div>
        )}
      </main>
    </div>
  );
}
