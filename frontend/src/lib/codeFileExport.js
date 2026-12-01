/**
 * Utilities for exporting Coding Lab editor source code directly to the user's computer as .txt or .pdf files.
 */

import { jsPDF } from 'jspdf';

const LANG_EXT_MAP = {
  c: '.c',
  cpp: '.cpp',
  python: '.py',
  java: '.java',
  javascript: '.js',
  typescript: '.ts',
};

export function getLanguageExtension(language) {
  return LANG_EXT_MAP[String(language || '').toLowerCase()] || '.txt';
}

export function sanitizeBaseFileName(rawName, fallback = 'my_code') {
  const cleaned = String(rawName || '')
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[._]+|[._]+$/g, '');

  return cleaned || fallback;
}

/**
 * Formats user-entered file name cleanly and guarantees the chosen extension (default '.txt')
 */
export function formatDownloadFilename(rawName, ext = '.txt', fallback = 'my_code') {
  const normalizedExt = ext.startsWith('.') ? ext.toLowerCase() : `.${ext.toLowerCase()}`;
  const trimmed = String(rawName || '').trim();
  const baseWithoutExt = trimmed.toLowerCase().endsWith(normalizedExt)
    ? trimmed.slice(0, -normalizedExt.length)
    : trimmed;

  const safeBase = sanitizeBaseFileName(baseWithoutExt, fallback);
  return `${safeBase}${normalizedExt}`;
}

/**
 * Builds an intuitive pre-filled file name depending on current Coding Lab mode
 */
export function buildDefaultCodeFilename({ mode, activeLesson, currentProblem, language }) {
  if (mode === 'dsa' && (currentProblem?.slug || currentProblem?.title)) {
    return sanitizeBaseFileName(currentProblem.slug || currentProblem.title, 'solution');
  }
  if (mode === 'learn' && activeLesson?.title) {
    const prefix = activeLesson.number ? `${String(activeLesson.number).padStart(2, '0')}_` : '';
    return sanitizeBaseFileName(`${prefix}${activeLesson.title}`, 'lesson_code');
  }
  const safeLang = sanitizeBaseFileName(language || 'code', 'code');
  return `${safeLang}_program`;
}

/**
 * Triggers direct browser file download of the editor code onto the user's computer
 */
export function downloadCodeFile(content, filename) {
  const safeContent = typeof content === 'string' ? content : String(content ?? '');
  const blob = new Blob([safeContent], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Delay revocation slightly so mobile browsers & Safari complete the blob read
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1500);
}

/**
 * Exports source code cleanly as a crisp vector A4 PDF with line numbers and page footers
 */
export function downloadCodeAsPdf({ code, title = 'Classroom Code', language = 'text', filename }) {
  const safeCode = typeof code === 'string' ? code : String(code ?? '');
  const pdfName = formatDownloadFilename(filename || title || 'shared_code', '.pdf', 'shared_code');
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 14;
  const usableWidth = pageWidth - marginX * 2;
  const topY = 24;
  const bottomLimit = pageHeight - 16;

  const drawHeader = () => {
    doc.setFillColor(17, 24, 39);
    doc.rect(0, 0, pageWidth, 16, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(String(title || 'Shared Classroom Code').slice(0, 75), marginX, 10.5);

    doc.setFontSize(8.5);
    doc.setTextColor(199, 210, 254);
    doc.text(String(language || 'code').toUpperCase(), pageWidth - marginX, 10.5, { align: 'right' });
  };

  drawHeader();

  doc.setFont('courier', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(24, 24, 27);

  const rawLines = safeCode.replace(/\r\n/g, '\n').replace(/\t/g, '  ').split('\n');
  const numDigits = String(rawLines.length).length;
  const lineHeight = 4.4;
  let y = topY;

  for (let i = 0; i < rawLines.length; i += 1) {
    const linePrefix = `${String(i + 1).padStart(numDigits, ' ')} | `;
    // Strip control/non-Latin chars that cause jsPDF Courier glyphs to break
    const printableLine = rawLines[i].replace(/[^\x20-\x7E]/g, ' ');
    const wrapped = doc.splitTextToSize(`${linePrefix}${printableLine}`, usableWidth);

    for (let j = 0; j < wrapped.length; j += 1) {
      if (y + lineHeight > bottomLimit) {
        doc.addPage();
        drawHeader();
        doc.setFont('courier', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(24, 24, 27);
        y = topY;
      }
      doc.text(wrapped[j], marginX, y);
      y += lineHeight;
    }
  }

  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p += 1) {
    doc.setPage(p);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(113, 113, 122);
    doc.text('SANKALP AI • Classroom Code Export', marginX, pageHeight - 7);
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - marginX, pageHeight - 7, { align: 'right' });
  }

  doc.save(pdfName);
  return pdfName;
}

/**
 * Copies text reliably across HTTPS, localhost, and non-HTTPS LAN HTTP URLs on mobile & desktop browsers.
 */
export async function copyTextToClipboard(text) {
  const value = typeof text === 'string' ? text : String(text ?? '');
  if (!value) return false;

  // 1. Modern Clipboard API in secure contexts (HTTPS / localhost)
  if (
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    typeof navigator !== 'undefined' &&
    navigator.clipboard?.writeText
  ) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;

  // 2. Synchronous in-viewport textarea fallback (required on http://192.168.x.x LAN URLs on Android/iOS)
  const activeEl = document.activeElement;
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setAttribute('readonly', '');
  textarea.setAttribute('inputmode', 'none');
  textarea.style.position = 'fixed';
  textarea.style.top = '0';
  textarea.style.left = '0';
  textarea.style.width = '2em';
  textarea.style.height = '2em';
  textarea.style.padding = '0';
  textarea.style.border = 'none';
  textarea.style.outline = 'none';
  textarea.style.boxShadow = 'none';
  textarea.style.background = 'transparent';
  textarea.style.opacity = '0.001';
  textarea.style.fontSize = '16px';

  document.body.appendChild(textarea);

  let copied = false;
  try {
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, value.length);
    copied = document.execCommand('copy');

    // iOS Safari fallback if readonly blocked programmatic range selection
    if (!copied) {
      textarea.readOnly = false;
      textarea.contentEditable = 'true';
      const range = document.createRange();
      range.selectNodeContents(textarea);
      const selection = window.getSelection?.();
      if (selection) {
        selection.removeAllRanges();
        selection.addRange(range);
      }
      textarea.setSelectionRange(0, value.length);
      copied = document.execCommand('copy');
    }
  } catch {
    copied = false;
  } finally {
    document.body.removeChild(textarea);
    if (activeEl && typeof activeEl.focus === 'function') {
      try {
        activeEl.focus({ preventScroll: true });
      } catch {
        // ignore focus restore failure
      }
    }
  }

  if (copied) return true;

  // 3. Final fallback if clipboard API exists even outside standard secure-context flag
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value);
      return true;
    } catch {
      return false;
    }
  }

  return false;
}
