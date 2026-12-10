import React, { useState, useEffect } from 'react';
import { X, Download, Copy, Check, FileText, Share2, Phone, ExternalLink } from 'lucide-react';
import useAppStore from '../../store/appStore';
import {
  buildWhatsAppDeepLink,
  canNativeSharePdfFile,
  triggerPdfBlobDownload,
} from '../../lib/pdfExport';
import WhatsAppIcon from './WhatsAppIcon';
import toast from 'react-hot-toast';

export default function WhatsAppPdfShareModal() {
  const { whatsappShareState, closeWhatsappShare } = useAppStore();
  const [caption, setCaption] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (whatsappShareState) {
      setCaption(whatsappShareState.summaryText || '');
      setCopied(false);
    }
  }, [whatsappShareState]);

  if (!whatsappShareState) return null;

  const { blob, file, filename, title } = whatsappShareState;
  const sizeKb = blob ? `${Math.max(1, Math.round(blob.size / 1024))} KB` : '';
  const nativeFileSupported = canNativeSharePdfFile(file);

  const handleDownloadAgain = () => {
    triggerPdfBlobDownload(blob, filename);
    toast.success(`Saved ${filename}`);
  };

  const handleNativeShare = async () => {
    if (!nativeFileSupported) return;
    try {
      await navigator.share({
        files: [file],
        title: title || 'SANKALP AI Report',
        text: caption,
      });
      closeWhatsappShare();
    } catch (err) {
      if (err?.name !== 'AbortError') {
        toast.error('Direct file sharing is not supported in this window. Use Open WhatsApp & attach the downloaded PDF.');
      }
    }
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopied(true);
      toast.success('Report summary copied!');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Failed to copy summary');
    }
  };

  const handleOpenWhatsApp = () => {
    const waUrl = buildWhatsAppDeepLink(caption, phoneNumber);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 print:hidden"
      onClick={closeWhatsappShare}
    >
      <div
        className="w-full max-w-lg rounded-3xl bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-4 sm:px-5 py-3.5 border-b border-gray-100 dark:border-neutral-800/90 flex items-center justify-between gap-3 bg-gray-50/75 dark:bg-[#0f1118]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#25D366]/15 border border-[#25D366]/30 text-[#16a34a] dark:text-[#25D366] flex items-center justify-center shrink-0">
              <WhatsAppIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate">
                Share PDF Report on WhatsApp
              </h3>
              <p className="text-[11px] text-gray-500 dark:text-neutral-400 truncate">
                {title || 'Official Academic PDF'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeWhatsappShare}
            className="p-2 rounded-xl text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white hover:bg-gray-200/60 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            aria-label="Close share dialog"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 space-y-4">
          {/* Downloaded PDF Badge Card */}
          <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/25 border border-emerald-200/80 dark:border-emerald-800/60 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <FileText className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-900 dark:text-white truncate">{filename}</p>
                <p className="text-[10.5px] font-medium text-emerald-700 dark:text-emerald-400">
                  PDF downloaded{sizeKb ? ` • ${sizeKb}` : ''} — ready to attach in chat
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownloadAgain}
              className="px-2.5 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 text-[11px] font-bold text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-800 flex items-center gap-1 shrink-0 cursor-pointer"
              title="Download PDF again"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save</span>
            </button>
          </div>

          {/* Optional Direct Phone Number */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-gray-700 dark:text-neutral-300 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-500" />
              <span>WhatsApp Number (Optional)</span>
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="e.g. 919876543210 — leave blank to pick any contact or group"
              className="w-full px-3.5 py-2.5 rounded-xl bg-gray-50 dark:bg-[#111318] border border-gray-200 dark:border-neutral-800 text-xs text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500"
            />
          </div>

          {/* Editable Report Summary Caption */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-bold text-gray-700 dark:text-neutral-300">
                Message Summary (Included with Share)
              </label>
              <button
                type="button"
                onClick={handleCopyCaption}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-500 hover:text-gray-900 dark:text-neutral-400 dark:hover:text-white cursor-pointer"
              >
                {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy Text'}</span>
              </button>
            </div>
            <textarea
              rows={5}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="w-full p-3 rounded-2xl bg-gray-50 dark:bg-[#111318] border border-gray-200 dark:border-neutral-800 text-xs text-gray-800 dark:text-gray-200 leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 resize-none font-sans"
            />
          </div>

          <p className="text-[11px] text-gray-500 dark:text-neutral-400 leading-relaxed">
            Desktop &amp; Web browsers download the `.pdf` first for security — click{' '}
            <strong className="text-gray-800 dark:text-neutral-200">Open WhatsApp</strong> and drop/attach{' '}
            <span className="font-mono text-[10.5px]">{filename}</span> straight into the chat.
          </p>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
            {nativeFileSupported && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 border border-gray-200 dark:border-neutral-800 text-xs font-bold text-gray-900 dark:text-white cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share PDF File</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenWhatsApp}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1fb858] text-white font-extrabold text-xs shadow-sm transition-all active:scale-[0.99] cursor-pointer"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>Open WhatsApp</span>
              <ExternalLink className="w-3.5 h-3.5 opacity-80" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
