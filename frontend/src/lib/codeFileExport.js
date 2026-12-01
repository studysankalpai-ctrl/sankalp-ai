/**
 * Utilities for exporting Coding Lab editor source code directly to the user's computer as .txt (or source) files.
 */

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
