import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_PDF_BYTES = 25 * 1024 * 1024; // 25 MB browser local limit
const MAX_OFFICE_BYTES = 25 * 1024 * 1024; // 25 MB DOCX / PPTX / XLSX limit
const MAX_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB raw image limit
const MAX_TEXT_BYTES = 8 * 1024 * 1024; // 8 MB text/code limit
const MAX_PDF_PAGES_TEXT = 60;
const MAX_SCANNED_PDF_PAGES = 5;

function countWords(text = '') {
  const cleaned = String(text || '').trim();
  return cleaned ? cleaned.split(/\s+/).length : 0;
}

const TEXT_EXTENSIONS = new Set([
  'txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'jsonl', 'xml', 'html', 'htm',
  'yaml', 'yml', 'toml', 'ini', 'env', 'log', 'tex', 'rtf', 'svg',
  'py', 'js', 'jsx', 'ts', 'tsx', 'mjs', 'cjs', 'c', 'h', 'cpp', 'hpp',
  'cc', 'java', 'cs', 'go', 'rs', 'php', 'rb', 'kt', 'swift', 'sql', 'sh',
  'bash', 'ps1', 'bat', 'r', 'm', 'css', 'scss', 'less',
]);

const IMAGE_EXTENSIONS = new Set([
  'png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'avif', 'ico',
]);

export function formatFileSize(bytes = 0) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(name = '') {
  const parts = String(name).toLowerCase().split('.');
  return parts.length > 1 ? parts.pop() : '';
}

export function isPdfFile(file) {
  return file?.type === 'application/pdf' || getFileExtension(file?.name) === 'pdf';
}

export function isDocxFile(file) {
  const ext = getFileExtension(file?.name);
  return (
    ext === 'docx' ||
    file?.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  );
}

export function isPptxFile(file) {
  const ext = getFileExtension(file?.name);
  return (
    ext === 'pptx' ||
    file?.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
  );
}

export function isXlsxFile(file) {
  const ext = getFileExtension(file?.name);
  return (
    ext === 'xlsx' ||
    file?.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
}

export function isImageFile(file) {
  const ext = getFileExtension(file?.name);
  if (ext === 'svg') return false; // SVG is cleaner as source XML/text
  return (
    (file?.type && file.type.startsWith('image/')) ||
    IMAGE_EXTENSIONS.has(ext)
  );
}

export function isTextFile(file) {
  const ext = getFileExtension(file?.name);
  return (
    (file?.type && (file.type.startsWith('text/') || file.type === 'application/json' || file.type === 'application/xml')) ||
    TEXT_EXTENSIONS.has(ext)
  );
}

function makeAttachmentId(prefix = 'att') {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function canvasToBoundedJpeg(canvas, initialQuality = 0.82, maxDataUrlChars = 650000) {
  let quality = initialQuality;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);

  while (dataUrl.length > maxDataUrlChars && quality > 0.45) {
    quality -= 0.12;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  return dataUrl;
}

/**
 * Lightweight zero-dependency ZIP reader for browser-side DOCX / PPTX / XLSX extraction.
 * Parses End of Central Directory & Central Directory entries, inflating DEFLATE via Web DecompressionStream.
 */
async function extractZipEntries(arrayBuffer, filterFn) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);

  // Locate End of Central Directory (PK\x05\x06) scanning backwards
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65558);
  for (let i = bytes.length - 22; i >= minOffset; i -= 1) {
    if (
      bytes[i] === 0x50 &&
      bytes[i + 1] === 0x4b &&
      bytes[i + 2] === 0x05 &&
      bytes[i + 3] === 0x06
    ) {
      eocdOffset = i;
      break;
    }
  }

  if (eocdOffset === -1) {
    throw new Error('Invalid Office archive (ZIP header not found)');
  }

  const centralDirOffset = view.getUint32(eocdOffset + 16, true);
  const totalEntries = view.getUint16(eocdOffset + 10, true);
  const decoder = new TextDecoder('utf-8');
  const results = {};

  let ptr = centralDirOffset;
  for (let idx = 0; idx < totalEntries && ptr + 46 <= bytes.length; idx += 1) {
    const sig = view.getUint32(ptr, true);
    if (sig !== 0x02014b50) break;

    const method = view.getUint16(ptr + 10, true);
    const compressedSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);

    const entryName = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    ptr += 46 + nameLen + extraLen + commentLen;

    if (filterFn && !filterFn(entryName)) continue;
    if (localHeaderOffset + 30 > bytes.length) continue;

    const lfhNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lfhExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lfhNameLen + lfhExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compressedSize);

    let outputBytes = null;
    if (method === 0) {
      outputBytes = rawSlice;
    } else if (method === 8) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('This browser does not support native ZIP decompression for Office files.');
      }
      const stream = new Blob([rawSlice])
        .stream()
        .pipeThrough(new DecompressionStream('deflate-raw'));
      const buf = await new Response(stream).arrayBuffer();
      outputBytes = new Uint8Array(buf);
    }

    if (outputBytes) {
      results[entryName] = decoder.decode(outputBytes);
    }
  }

  return results;
}

function parseXmlDoc(xmlString) {
  const parser = new DOMParser();
  return parser.parseFromString(xmlString, 'application/xml');
}

async function processDocxAttachment(file) {
  if (file.size > MAX_OFFICE_BYTES) {
    throw new Error(`"${file.name}" exceeds 25 MB browser limit.`);
  }
  const buffer = await file.arrayBuffer();
  const entries = await extractZipEntries(buffer, (name) =>
    name === 'word/document.xml' || /^word\/(header|footer)\d*\.xml$/i.test(name)
  );

  const docXml = entries['word/document.xml'];
  if (!docXml) {
    throw new Error(`Could not find readable text inside "${file.name}".`);
  }

  const doc = parseXmlDoc(docXml);
  const paragraphs = Array.from(doc.getElementsByTagName('*')).filter(
    (el) => el.localName === 'p'
  );

  const lines = [];
  for (const p of paragraphs) {
    const texts = Array.from(p.getElementsByTagName('*'))
      .filter((n) => n.localName === 't' || n.localName === 'tab' || n.localName === 'br')
      .map((n) => {
        if (n.localName === 'tab') return ' ';
        if (n.localName === 'br') return '\n';
        return n.textContent || '';
      });
    const line = texts.join('').replace(/\s+/g, ' ').trim();
    if (line) lines.push(line);
  }

  const extractedText = lines.join('\n').trim().slice(0, 80000);
  return {
    id: makeAttachmentId('docx'),
    kind: 'docx',
    name: file.name,
    mimeType: file.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    size: file.size,
    pageCount: Math.max(1, Math.ceil(lines.length / 28)),
    wordCount: countWords(extractedText),
    extractedText,
    previewUrl: null,
    createdAt: new Date().toISOString(),
  };
}

async function processPptxAttachment(file) {
  if (file.size > MAX_OFFICE_BYTES) {
    throw new Error(`"${file.name}" exceeds 25 MB browser limit.`);
  }
  const buffer = await file.arrayBuffer();
  const entries = await extractZipEntries(buffer, (name) =>
    /^ppt\/slides\/slide\d+\.xml$/i.test(name) ||
    /^ppt\/notesSlides\/notesSlide\d+\.xml$/i.test(name)
  );

  const slideKeys = Object.keys(entries)
    .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
    .sort((a, b) => {
      const na = parseInt(a.match(/\d+/)?.[0] || '0', 10);
      const nb = parseInt(b.match(/\d+/)?.[0] || '0', 10);
      return na - nb;
    });

  if (slideKeys.length === 0) {
    throw new Error(`Could not find readable slides inside "${file.name}".`);
  }

  const sections = [];
  for (const key of slideKeys.slice(0, 60)) {
    const slideNum = key.match(/\d+/)?.[0] || '?';
    const doc = parseXmlDoc(entries[key]);
    const parts = Array.from(doc.getElementsByTagName('*'))
      .filter((n) => n.localName === 't')
      .map((n) => (n.textContent || '').trim())
      .filter(Boolean);

    const noteKey = `ppt/notesSlides/notesSlide${slideNum}.xml`;
    let noteText = '';
    if (entries[noteKey]) {
      const noteDoc = parseXmlDoc(entries[noteKey]);
      const noteParts = Array.from(noteDoc.getElementsByTagName('*'))
        .filter((n) => n.localName === 't')
        .map((n) => (n.textContent || '').trim())
        .filter(Boolean);
      if (noteParts.length > 0) {
        noteText = `\n[Speaker Notes]: ${noteParts.join(' ')}`;
      }
    }

    if (parts.length > 0 || noteText) {
      sections.push(`[Slide ${slideNum}]\n${parts.join('\n')}${noteText}`.trim());
    }
  }

  const extractedText = sections.join('\n\n').trim().slice(0, 80000);
  return {
    id: makeAttachmentId('pptx'),
    kind: 'pptx',
    name: file.name,
    mimeType: file.type || 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    size: file.size,
    pageCount: slideKeys.length,
    wordCount: countWords(extractedText),
    extractedText,
    previewUrl: null,
    createdAt: new Date().toISOString(),
  };
}

async function processXlsxAttachment(file) {
  if (file.size > MAX_OFFICE_BYTES) {
    throw new Error(`"${file.name}" exceeds 25 MB browser limit.`);
  }
  const buffer = await file.arrayBuffer();
  const entries = await extractZipEntries(buffer, (name) =>
    name === 'xl/sharedStrings.xml' || /^xl\/worksheets\/sheet\d+\.xml$/i.test(name)
  );

  const sharedStrings = [];
  if (entries['xl/sharedStrings.xml']) {
    const ssDoc = parseXmlDoc(entries['xl/sharedStrings.xml']);
    const siNodes = Array.from(ssDoc.getElementsByTagName('*')).filter((n) => n.localName === 'si');
    for (const si of siNodes) {
      const txt = Array.from(si.getElementsByTagName('*'))
        .filter((n) => n.localName === 't')
        .map((n) => n.textContent || '')
        .join('');
      sharedStrings.push(txt);
    }
  }

  const sheetKeys = Object.keys(entries)
    .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
    .sort((a, b) => {
      const na = parseInt(a.match(/\d+/)?.[0] || '0', 10);
      const nb = parseInt(b.match(/\d+/)?.[0] || '0', 10);
      return na - nb;
    });

  if (sheetKeys.length === 0) {
    throw new Error(`Could not find worksheet data inside "${file.name}".`);
  }

  const sheetsOutput = [];
  for (const key of sheetKeys.slice(0, 8)) {
    const sheetNum = key.match(/\d+/)?.[0] || '1';
    const doc = parseXmlDoc(entries[key]);
    const rowNodes = Array.from(doc.getElementsByTagName('*')).filter((n) => n.localName === 'row');
    const rowLines = [];

    for (const row of rowNodes.slice(0, 250)) {
      const cellNodes = Array.from(row.children || []).filter((c) => c.localName === 'c');
      const vals = cellNodes.map((c) => {
        const typeAttr = c.getAttribute('t');
        const vNode = Array.from(c.children || []).find((ch) => ch.localName === 'v');
        const isNode = Array.from(c.children || []).find((ch) => ch.localName === 'is');
        if (typeAttr === 's' && vNode) {
          return sharedStrings[Number(vNode.textContent)] || '';
        }
        if (typeAttr === 'inlineStr' && isNode) {
          return Array.from(isNode.getElementsByTagName('*'))
            .filter((n) => n.localName === 't')
            .map((n) => n.textContent || '')
            .join('');
        }
        return vNode ? vNode.textContent || '' : '';
      });
      if (vals.some((v) => String(v).trim() !== '')) {
        rowLines.push(vals.join(' | '));
      }
    }

    if (rowLines.length > 0) {
      sheetsOutput.push(`[Sheet ${sheetNum}]\n${rowLines.join('\n')}`);
    }
  }

  return {
    id: makeAttachmentId('xlsx'),
    kind: 'xlsx',
    name: file.name,
    mimeType: file.type || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    size: file.size,
    pageCount: sheetKeys.length,
    wordCount: countWords(sheetsOutput.join('\n\n').trim().slice(0, 80000)),
    extractedText: sheetsOutput.join('\n\n').trim().slice(0, 80000),
    previewUrl: null,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Compress a user-selected image entirely in-browser for fast IndexedDB storage & Groq Vision payload bounds
 */
async function processImageAttachment(file) {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error(`"${file.name}" exceeds 15 MB limit.`);
  }

  const rawDataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Failed to read image "${file.name}"`));
    reader.readAsDataURL(file);
  });

  const img = await new Promise((resolve, reject) => {
    const el = new Image();
    el.onload = () => resolve(el);
    el.onerror = () => reject(new Error(`Unsupported or corrupted image "${file.name}"`));
    el.src = rawDataUrl;
  });

  const maxDim = 1350;
  const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
  const targetW = Math.max(1, Math.round((img.width || 1) * scale));
  const targetH = Math.max(1, Math.round((img.height || 1) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const dataUrl = canvasToBoundedJpeg(canvas, 0.82, 650000);

  return {
    id: makeAttachmentId('img'),
    kind: 'image',
    name: file.name,
    mimeType: 'image/jpeg',
    size: file.size,
    width: targetW,
    height: targetH,
    dataUrl,
    previewUrl: dataUrl,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Render a PDF.js page onto an offscreen canvas and return a bounded JPEG data URL
 */
async function renderPdfPageAsJpeg(page, maxDim = 1280, quality = 0.78) {
  const baseViewport = page.getViewport({ scale: 1 });
  const scale = Math.min(2, maxDim / Math.max(baseViewport.width || 1, baseViewport.height || 1));
  const viewport = page.getViewport({ scale });

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(viewport.width));
  canvas.height = Math.max(1, Math.round(viewport.height));

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvasToBoundedJpeg(canvas, quality, 520000);
}

/**
 * Extract readable text page-by-page from a PDF entirely inside the browser.
 * If the PDF is scanned / handwritten images (very low selectable text),
 * also renders up to the first 5 pages as JPEG data URLs so Vision AI can read it seamlessly.
 */
async function processPdfAttachment(file) {
  if (file.size > MAX_PDF_BYTES) {
    throw new Error(`"${file.name}" exceeds 25 MB browser limit.`);
  }

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdfDoc = await loadingTask.promise;

  try {
    const totalPages = pdfDoc.numPages || 1;
    const pagesToExtract = Math.min(totalPages, MAX_PDF_PAGES_TEXT);
    const pageTexts = [];
    const lowTextPages = [];
    let nonWhitespaceChars = 0;

    for (let pageNum = 1; pageNum <= pagesToExtract; pageNum += 1) {
      const page = await pdfDoc.getPage(pageNum);
      const textContent = await page.getTextContent();

      const items = Array.isArray(textContent?.items) ? textContent.items : [];
      let lastY = null;
      const lines = [];
      let currentLine = [];

      for (const item of items) {
        const str = item?.str || '';
        if (!str) continue;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          if (currentLine.length > 0) {
            lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
            currentLine = [];
          }
        }
        currentLine.push(str);
        if (y !== null) lastY = y;
      }
      if (currentLine.length > 0) {
        lines.push(currentLine.join(' ').replace(/\s+/g, ' ').trim());
      }

      const cleanedPage = lines.filter(Boolean).join('\n').trim();
      const pageChars = cleanedPage.replace(/\s+/g, '').length;
      if (cleanedPage) {
        nonWhitespaceChars += pageChars;
        pageTexts.push(`[Page ${pageNum}]\n${cleanedPage}`);
      } else {
        pageTexts.push(`[Page ${pageNum}]\n[Visual / Diagram Page — See attached page image]`);
      }

      // Detect both scanned PDFs and mixed PDFs containing diagram/chart-only pages
      if (pageChars < 40) {
        lowTextPages.push(pageNum);
      }
    }

    // Thumbnail preview from Page 1
    let previewUrl = null;
    try {
      const firstPage = await pdfDoc.getPage(1);
      previewUrl = await renderPdfPageAsJpeg(firstPage, 320, 0.72);
    } catch (_) {}

    const extractedText = pageTexts.join('\n\n').trim();
    const avgCharsPerPage = nonWhitespaceChars / Math.max(1, pagesToExtract);
    const isScannedPdf = nonWhitespaceChars < 120 || avgCharsPerPage < 45;
    const hasVisualPages = lowTextPages.length > 0;

    let scannedPageImages = [];
    if (isScannedPdf || hasVisualPages) {
      const targetPageNums = isScannedPdf
        ? Array.from({ length: Math.min(totalPages, MAX_SCANNED_PDF_PAGES) }, (_, i) => i + 1)
        : lowTextPages.slice(0, MAX_SCANNED_PDF_PAGES);

      for (const p of targetPageNums) {
        try {
          const page = await pdfDoc.getPage(p);
          const dataUrl = await renderPdfPageAsJpeg(page, 1280, 0.78);
          scannedPageImages.push({
            name: `${file.name} (Page ${p})`,
            dataUrl,
          });
        } catch (_) {}
      }
    }

    return {
      id: makeAttachmentId('pdf'),
      kind: 'pdf',
      name: file.name,
      mimeType: 'application/pdf',
      size: file.size,
      pageCount: totalPages,
      pagesExtracted: pagesToExtract,
      wordCount: countWords(extractedText),
      extractedText,
      isScannedPdf,
      hasVisualPages,
      scannedPageImages,
      previewUrl,
      createdAt: new Date().toISOString(),
    };
  } finally {
    try {
      await pdfDoc.destroy();
    } catch (_) {}
  }
}

async function processTextAttachment(file) {
  if (file.size > MAX_TEXT_BYTES) {
    throw new Error(`"${file.name}" exceeds 8 MB text file limit.`);
  }
  const raw = await file.text();
  const extractedText = String(raw || '').slice(0, 80000).trim();

  return {
    id: makeAttachmentId('txt'),
    kind: 'text',
    name: file.name,
    mimeType: file.type || 'text/plain',
    size: file.size,
    pageCount: 1,
    wordCount: countWords(extractedText),
    extractedText,
    previewUrl: null,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Fallback UTF-8 plain text detector for unrecognized extensions (e.g., extensionless notes/configs)
 */
async function tryFallbackTextAttachment(file) {
  if (file.size > 2 * 1024 * 1024) {
    throw new Error(`Unsupported binary file "${file.name}". Supported files: PDF, Word (.docx), PowerPoint (.pptx), Excel (.xlsx), Images, and Text/Code files.`);
  }
  const buf = new Uint8Array(await file.slice(0, 4096).arrayBuffer());
  const hasNullByte = buf.some((b) => b === 0);
  if (hasNullByte) {
    throw new Error(`Unsupported binary format "${file.name}". Please upload PDF, DOCX, PPTX, XLSX, an Image, or a text/code file.`);
  }
  return processTextAttachment(file);
}

/**
 * Process any supported browser file locally (PDF, DOCX, PPTX, XLSX, images, or text/code) without server upload.
 */
export async function processBrowserAttachment(file) {
  if (!file) throw new Error('No file provided');
  if (isPdfFile(file)) return processPdfAttachment(file);
  if (isDocxFile(file)) return processDocxAttachment(file);
  if (isPptxFile(file)) return processPptxAttachment(file);
  if (isXlsxFile(file)) return processXlsxAttachment(file);
  if (isImageFile(file)) return processImageAttachment(file);
  if (isTextFile(file)) return processTextAttachment(file);
  return tryFallbackTextAttachment(file);
}
