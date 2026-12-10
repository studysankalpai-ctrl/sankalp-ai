import React, { useState, useEffect, useId, useMemo, useRef } from 'react';
import mermaid from 'mermaid';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
  X,
  Download,
  Image as ImageIcon,
  FileCode2,
  Copy,
  Check,
  AlertCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';

let mermaidConfigured = false;
const DIAGRAM_RENDER_CACHE = new Map();
const MAX_DIAGRAM_CACHE = 80;

function getCachedDiagram(key) {
  return DIAGRAM_RENDER_CACHE.get(key) || null;
}

function setCachedDiagram(key, value) {
  if (DIAGRAM_RENDER_CACHE.size >= MAX_DIAGRAM_CACHE) {
    const oldestKey = DIAGRAM_RENDER_CACHE.keys().next().value;
    if (oldestKey !== undefined) DIAGRAM_RENDER_CACHE.delete(oldestKey);
  }
  DIAGRAM_RENDER_CACHE.set(key, value);
}

// Isolated fixed offscreen container so Mermaid never mutates document.body layout/scrollbars while measuring SVGs
function getMermaidSandbox() {
  if (typeof document === 'undefined') return undefined;
  let el = document.getElementById('sankalp-mermaid-sandbox');
  if (!el) {
    el = document.createElement('div');
    el.id = 'sankalp-mermaid-sandbox';
    el.setAttribute('aria-hidden', 'true');
    el.style.cssText =
      'position:fixed;left:-99999px;top:0;width:860px;height:600px;visibility:hidden;pointer-events:none;overflow:hidden;z-index:-1;';
    document.body.appendChild(el);
  }
  return el;
}

function ensureMermaidConfigured() {
  if (mermaidConfigured) return;
  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: 'base',
    fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
    flowchart: {
      curve: 'basis',
      padding: 10,
      nodeSpacing: 28,
      rankSpacing: 34,
      htmlLabels: true,
      useMaxWidth: true,
    },
    sequence: {
      actorMargin: 32,
      boxMargin: 8,
      messageMargin: 24,
      useMaxWidth: true,
    },
    er: {
      layoutDirection: 'TB',
      useMaxWidth: true,
    },
    themeVariables: {
      fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
      fontSize: '14px',
      primaryColor: '#eff6ff',
      primaryTextColor: '#0f172a',
      primaryBorderColor: '#0284c7',
      lineColor: '#334155',
      secondaryColor: '#ecfdf5',
      secondaryBorderColor: '#059669',
      tertiaryColor: '#fef3c7',
      tertiaryBorderColor: '#d97706',
      background: '#ffffff',
      mainBkg: '#ffffff',
      nodeBorder: '#0284c7',
      clusterBkg: '#f8fafc',
      clusterBorder: '#cbd5e1',
      titleColor: '#0f172a',
      edgeLabelBackground: '#ffffff',
    },
  });
  mermaidConfigured = true;
}

const MERMAID_START_RE =
  /^(flowchart|graph|sequenceDiagram|classDiagram|stateDiagram(?:-v2)?|erDiagram|mindmap|timeline|pie|gantt|gitGraph)\b/i;

/**
 * Clean common LLM formatting quirks inside Mermaid diagrams before rendering
 */
export function sanitizeMermaidSource(raw = '') {
  let code = String(raw || '').replace(/\r\n/g, '\n').trim();
  if (!code) return '';

  const lines = code.split('\n');
  const startIdx = lines.findIndex((l) => MERMAID_START_RE.test(l.trim()));
  if (startIdx > 0) {
    code = lines.slice(startIdx).join('\n').trim();
  }

  code = code.replace(/\*\*([^*\n]+)\*\*/g, '$1');
  code = code.replace(/`([^`\n]+)`/g, '$1');

  // Auto-quote unquoted flowchart square labels with special characters
  code = code.replace(/\b([A-Za-z0-9_-]+)\[([^\]"\n][^\]\n]*)\]/g, (match, id, label) => {
    if (label.startsWith('"') && label.endsWith('"')) return match;
    if (/[()/:<>&,|]/.test(label)) {
      return `${id}["${label.replace(/"/g, "'")}"]`;
    }
    return match;
  });

  // Auto-quote unquoted diamond decision nodes
  code = code.replace(/\b([A-Za-z0-9_-]+)\{([^\}"\n][^\}\n]*)\}/g, (match, id, label) => {
    if (label.startsWith('"') && label.endsWith('"')) return match;
    if (/[()/:<>&,|?]/.test(label)) {
      return `${id}{"${label.replace(/"/g, "'")}"}`;
    }
    return match;
  });

  return code;
}

function detectDiagramTitle(type, code, svgStr = '') {
  if (type === 'svg' && svgStr) {
    const titleMatch = svgStr.match(/<title[^>]*>([^<]{2,80})<\/title>/i);
    if (titleMatch?.[1]) return titleMatch[1].trim();
  }
  if (type === 'mermaid') {
    const accMatch = code.match(/^\s*(?:%%|title)\s*[:\-]?\s*(.{3,70})$/im);
    if (accMatch?.[1] && !MERMAID_START_RE.test(accMatch[1])) return accMatch[1].trim();
    const first = (code.trim().split('\n')[0] || '').toLowerCase();
    if (first.startsWith('sequencediagram')) return 'Sequence Diagram';
    if (first.startsWith('erdiagram')) return 'ER Schema';
    if (first.startsWith('classdiagram')) return 'Class Diagram';
    if (first.startsWith('statediagram')) return 'State Transition Diagram';
    if (first.startsWith('mindmap')) return 'Concept Mind Map';
    if (first.startsWith('timeline')) return 'Process Timeline';
    if (first.startsWith('pie')) return 'Distribution Chart';
    return 'Process Flowchart';
  }
  return 'Textbook Figure';
}

/**
 * Strictly sanitize AI-generated vector SVG markup via DOMParser (client-side only)
 */
export function sanitizeVectorSvg(raw = '') {
  const input = String(raw || '').trim();
  if (!input) {
    return { svg: '', inlineSvg: '', title: '', intrinsicW: 720, intrinsicH: 360, isTall: false, error: 'Empty SVG markup' };
  }

  if (typeof DOMParser === 'undefined') {
    return { svg: input, inlineSvg: input, title: '', intrinsicW: 720, intrinsicH: 360, isTall: false, error: null };
  }

  try {
    const svgMatch = input.match(/<svg[\s\S]*<\/svg>/i);
    const cleanedInput = svgMatch ? svgMatch[0] : input;

    const parser = new DOMParser();
    const doc = parser.parseFromString(cleanedInput, 'image/svg+xml');
    const parseErr = doc.querySelector('parsererror');

    if (parseErr || !doc.documentElement || doc.documentElement.nodeName.toLowerCase() !== 'svg') {
      return { svg: '', inlineSvg: '', title: '', intrinsicW: 720, intrinsicH: 360, isTall: false, error: 'Incomplete or invalid SVG vector markup' };
    }

    const svgEl = doc.documentElement;

    const blockedTags = ['script', 'iframe', 'object', 'embed', 'foreignobject', 'link', 'meta'];
    blockedTags.forEach((tag) => {
      svgEl.querySelectorAll(tag).forEach((el) => el.remove());
    });

    const allEls = [svgEl, ...Array.from(svgEl.querySelectorAll('*'))];
    for (const el of allEls) {
      if (el.tagName?.toLowerCase() === 'style') {
        const cssText = el.textContent || '';
        if (/@import|javascript:|expression\s*\(/i.test(cssText)) {
          el.textContent = cssText.replace(/@import[^;]+;?/gi, '').replace(/javascript:/gi, '');
        }
      }
      for (const attr of Array.from(el.attributes || [])) {
        const name = attr.name.toLowerCase();
        const val = String(attr.value || '').trim();
        if (name.startsWith('on')) {
          el.removeAttribute(attr.name);
        } else if ((name === 'href' || name === 'xlink:href') && val && !val.startsWith('#')) {
          el.removeAttribute(attr.name);
        } else if (/javascript:/i.test(val)) {
          el.removeAttribute(attr.name);
        }
      }
    }

    if (!svgEl.getAttribute('xmlns')) {
      svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }

    let viewBox = svgEl.getAttribute('viewBox');
    const attrW = parseFloat(svgEl.getAttribute('width'));
    const attrH = parseFloat(svgEl.getAttribute('height'));
    if (!viewBox) {
      const vbW = Number.isFinite(attrW) && attrW > 20 ? attrW : 720;
      const vbH = Number.isFinite(attrH) && attrH > 20 ? attrH : 360;
      viewBox = `0 0 ${vbW} ${vbH}`;
      svgEl.setAttribute('viewBox', viewBox);
    }

    const vbParts = viewBox.trim().split(/[\s,]+/).map(Number);
    const intrinsicW = vbParts.length === 4 && vbParts[2] > 0 ? vbParts[2] : 720;
    const intrinsicH = vbParts.length === 4 && vbParts[3] > 0 ? vbParts[3] : 360;
    const isTall = intrinsicH / intrinsicW > 1.25;

    svgEl.removeAttribute('width');
    svgEl.removeAttribute('height');
    svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');

    const titleEl = svgEl.querySelector('title');
    const titleText = titleEl?.textContent?.trim() || '';

    const serializer = new XMLSerializer();

    // Full modal version keeps explicit natural proportions so zoom in/out works cleanly from top=0
    svgEl.setAttribute('width', String(intrinsicW));
    svgEl.setAttribute('height', String(intrinsicH));
    svgEl.setAttribute(
      'style',
      'width: 100%; height: auto; display: block; margin: 0 auto; font-family: Inter, ui-sans-serif, system-ui, sans-serif;'
    );
    const modalSvg = serializer.serializeToString(svgEl);

    // Inline ChatGPT-style card version:
    // - Balanced/landscape figures fit cleanly within 300px height
    // - Tall portrait flowcharts render at legible readable width (never squashed into a tiny sliver!)
    //   and start cleanly at top inside a gently scrollable frame
    if (isTall) {
      const legibleW = Math.min(440, Math.max(300, Math.round(intrinsicW * 1.15)));
      svgEl.setAttribute(
        'style',
        `width: ${legibleW}px; max-width: 100%; height: auto; display: block; margin: 0 auto; font-family: Inter, ui-sans-serif, system-ui, sans-serif;`
      );
    } else {
      svgEl.setAttribute(
        'style',
        'max-width: 100%; max-height: 295px; width: auto; height: auto; display: block; margin: 0 auto; font-family: Inter, ui-sans-serif, system-ui, sans-serif;'
      );
    }
    const inlineSvg = serializer.serializeToString(svgEl);

    return { svg: modalSvg, inlineSvg, title: titleText, intrinsicW, intrinsicH, isTall, error: null };
  } catch (err) {
    return { svg: '', inlineSvg: '', title: '', intrinsicW: 720, intrinsicH: 360, isTall: false, error: err?.message || 'Failed to parse SVG diagram' };
  }
}

/**
 * Convert rendered SVG string into a crisp high-DPI PNG Blob
 */
async function renderSvgStringToPngBlob(svgStr, { scale = 2.5 } = {}) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(svgStr, 'image/svg+xml');
  const svgEl = doc.documentElement;

  let vbW = 760;
  let vbH = 420;
  const viewBox = svgEl.getAttribute('viewBox');
  if (viewBox) {
    const parts = viewBox.trim().split(/[\s,]+/).map(Number);
    if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
      vbW = parts[2];
      vbH = parts[3];
    }
  }

  const maxDim = 2800;
  const safeScale = Math.min(scale, maxDim / Math.max(vbW, vbH));
  const outW = Math.max(200, Math.round(vbW * safeScale));
  const outH = Math.max(120, Math.round(vbH * safeScale));
  const pad = 28;

  svgEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  svgEl.setAttribute('width', String(outW));
  svgEl.setAttribute('height', String(outH));
  svgEl.removeAttribute('style');

  const serialized = new XMLSerializer().serializeToString(svgEl);
  const svgDataUri = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(serialized);

  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not rasterize SVG to image'));
    image.src = svgDataUri;
  });

  const canvas = document.createElement('canvas');
  canvas.width = outW + pad * 2;
  canvas.height = outH + pad * 2;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, pad, pad, outW, outH);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('Failed to encode PNG'));
      else resolve(blob);
    }, 'image/png');
  });
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Compact ChatGPT-Style Graphical Diagram Card
 * Renders crisp readable inline diagrams starting cleanly at the top, with tap-to-zoom Fit/Zoom Lightbox & PNG/SVG download.
 */
function DiagramViewer({ type = 'svg', code = '' }) {
  const reactId = useId().replace(/[:]/g, '_');
  const modalScrollRef = useRef(null);
  const trimmedCode = useMemo(() => String(code || '').trim(), [code]);
  const cacheKey = `${type}:${trimmedCode}`;
  const initialCached = getCachedDiagram(cacheKey);

  const [renderedSvg, setRenderedSvg] = useState(() => initialCached?.renderedSvg || '');
  const [inlineSvg, setInlineSvg] = useState(() => initialCached?.inlineSvg || '');
  const [svgMeta, setSvgMeta] = useState(
    () => initialCached?.svgMeta || { intrinsicW: 720, intrinsicH: 360, isTall: false }
  );
  const [renderError, setRenderError] = useState('');
  const [isRendering, setIsRendering] = useState(() => !initialCached);
  const [modalZoomMode, setModalZoomMode] = useState('fit'); // 'fit' | number
  const [showFullscreen, setShowFullscreen] = useState(false);
  const [showModalCode, setShowModalCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportingPng, setExportingPng] = useState(false);

  const diagramTitle = useMemo(
    () => detectDiagramTitle(type, trimmedCode, renderedSvg),
    [type, trimmedCode, renderedSvg]
  );

  // Reset modal scroll position cleanly to top=0 whenever opening fullscreen or changing zoom
  useEffect(() => {
    if (showFullscreen && modalScrollRef.current) {
      modalScrollRef.current.scrollTop = 0;
      modalScrollRef.current.scrollLeft = 0;
    }
  }, [showFullscreen, modalZoomMode, showModalCode]);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      if (!trimmedCode) {
        setRenderError('Empty diagram specification');
        setRenderedSvg('');
        setInlineSvg('');
        setIsRendering(false);
        return;
      }

      const hit = getCachedDiagram(cacheKey);
      if (hit) {
        setRenderedSvg(hit.renderedSvg);
        setInlineSvg(hit.inlineSvg);
        setSvgMeta(hit.svgMeta);
        setRenderError('');
        setIsRendering(false);
        return;
      }

      setIsRendering(true);
      setRenderError('');

      if (type === 'svg') {
        const res = sanitizeVectorSvg(trimmedCode);
        if (!cancelled) {
          if (res.error || !res.svg) {
            setRenderError(res.error || 'Could not render vector diagram');
            setRenderedSvg('');
            setInlineSvg('');
          } else {
            const meta = { intrinsicW: res.intrinsicW, intrinsicH: res.intrinsicH, isTall: res.isTall };
            setCachedDiagram(cacheKey, {
              renderedSvg: res.svg,
              inlineSvg: res.inlineSvg || res.svg,
              svgMeta: meta,
            });
            setRenderedSvg(res.svg);
            setInlineSvg(res.inlineSvg || res.svg);
            setSvgMeta(meta);
          }
          setIsRendering(false);
        }
        return;
      }

      try {
        ensureMermaidConfigured();
        const cleanedMermaid = sanitizeMermaidSource(trimmedCode);
        const renderId = `sankalp_mmd_${reactId}_${Date.now().toString(36)}`;
        const sandboxEl = getMermaidSandbox();
        const { svg } = await mermaid.render(renderId, cleanedMermaid, sandboxEl);
        const postSanitized = sanitizeVectorSvg(svg);
        if (!cancelled) {
          const finalModalSvg = postSanitized.svg || svg;
          const finalInlineSvg = postSanitized.inlineSvg || finalModalSvg;
          const meta = {
            intrinsicW: postSanitized.intrinsicW || 720,
            intrinsicH: postSanitized.intrinsicH || 360,
            isTall: Boolean(postSanitized.isTall),
          };
          setCachedDiagram(cacheKey, {
            renderedSvg: finalModalSvg,
            inlineSvg: finalInlineSvg,
            svgMeta: meta,
          });
          setRenderedSvg(finalModalSvg);
          setInlineSvg(finalInlineSvg);
          setSvgMeta(meta);
          setIsRendering(false);
        }
      } catch (err) {
        if (!cancelled) {
          setRenderError(err?.message || 'Diagram syntax could not be rendered');
          setRenderedSvg('');
          setInlineSvg('');
          setIsRendering(false);
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [type, trimmedCode, cacheKey, reactId]);

  const handleCopyCode = () => {
    navigator.clipboard?.writeText(code || '');
    setCopied(true);
    toast.success('Diagram code copied');
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadSvg = (e) => {
    if (e) e.stopPropagation();
    if (!renderedSvg) return;
    const slug = diagramTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32) || 'diagram';
    const blob = new Blob([renderedSvg], { type: 'image/svg+xml;charset=utf-8' });
    triggerDownload(blob, `SANKALP_${slug}.svg`);
    toast.success('SVG diagram downloaded');
  };

  const handleDownloadPng = async (e) => {
    if (e) e.stopPropagation();
    if (!renderedSvg || exportingPng) return;
    setExportingPng(true);
    try {
      const blob = await renderSvgStringToPngBlob(renderedSvg, { scale: 2.5 });
      const slug = diagramTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32) || 'diagram';
      triggerDownload(blob, `SANKALP_${slug}.png`);
      toast.success('PNG image downloaded');
    } catch (err) {
      console.warn('PNG raster fallback to SVG:', err);
      handleDownloadSvg();
    } finally {
      setExportingPng(false);
    }
  };

  if (!isRendering && (renderError || !inlineSvg)) {
    return (
      <div className="my-2.5 max-w-md rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/70 dark:bg-amber-950/20 overflow-hidden">
        <div className="px-3 py-1.5 border-b border-amber-200/80 dark:border-amber-800/50 flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>Diagram Source ({type.toUpperCase()})</span>
          </span>
          <button
            type="button"
            onClick={handleCopyCode}
            className="px-2 py-0.5 rounded bg-white dark:bg-neutral-900 border border-amber-200 dark:border-neutral-700 text-[10px] font-semibold text-gray-700 dark:text-neutral-200 flex items-center gap-1 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
        <pre className="p-2.5 text-[11px] font-mono text-gray-800 dark:text-neutral-200 overflow-x-auto whitespace-pre-wrap">
          <code>{code}</code>
        </pre>
      </div>
    );
  }

  const numericModalZoom = typeof modalZoomMode === 'number' ? modalZoomMode : 1;

  return (
    <>
      {/* Compact ChatGPT-Style Inline Diagram Image Card */}
      <figure
        onClick={() => {
          if (!isRendering && renderedSvg) {
            setModalZoomMode(svgMeta.isTall ? 1 : 'fit');
            setShowModalCode(false);
            setShowFullscreen(true);
          }
        }}
        className="my-3 w-full max-w-[460px] sm:max-w-[520px] rounded-2xl border border-gray-200/95 dark:border-neutral-800 bg-white overflow-hidden shadow-xs hover:shadow-md transition-all cursor-zoom-in group relative select-none"
      >
        {/* Minimal Floating Corner Buttons (Download + Expand) */}
        <div
          className="absolute top-2 right-2 z-10 flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            disabled={!renderedSvg || exportingPng}
            onClick={handleDownloadPng}
            className="p-1.5 rounded-lg bg-white/95 hover:bg-emerald-50 text-gray-800 hover:text-emerald-700 border border-gray-200/90 shadow-xs backdrop-blur-xs cursor-pointer transition-colors disabled:opacity-50"
            title="Download Diagram as PNG"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            disabled={!renderedSvg}
            onClick={() => {
              setModalZoomMode(svgMeta.isTall ? 1 : 'fit');
              setShowModalCode(false);
              setShowFullscreen(true);
            }}
            className="p-1.5 rounded-lg bg-white/95 hover:bg-gray-100 text-gray-800 border border-gray-200/90 shadow-xs backdrop-blur-xs cursor-pointer transition-colors disabled:opacity-50"
            title="Open Fullscreen & Zoom"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Crisp Paper Canvas (Anchored from TOP so first node/header is never clipped above viewport) */}
        <div
          className={`px-3 py-3 sm:px-4 sm:py-3.5 bg-[#FAFBFD] ${
            svgMeta.isTall
              ? 'max-h-[340px] overflow-y-auto overflow-x-hidden'
              : 'min-h-[140px] flex items-center justify-center'
          }`}
        >
          {isRendering ? (
            <div className="py-10 text-[11px] font-semibold text-gray-400 text-center animate-pulse">
              Drawing diagram...
            </div>
          ) : (
            <div
              className="w-full"
              dangerouslySetInnerHTML={{ __html: inlineSvg }}
            />
          )}
        </div>

        {/* Slim Bottom Caption */}
        <figcaption className="px-3 py-1.5 bg-gray-50/95 dark:bg-[#12151f] border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between gap-2 text-[10.5px]">
          <span className="font-semibold text-gray-700 dark:text-neutral-200 truncate">
            {diagramTitle}
          </span>
          <span className="text-[10px] text-gray-400 dark:text-neutral-500 font-medium shrink-0">
            {svgMeta.isTall ? 'Scroll or tap to zoom' : 'Tap to zoom'}
          </span>
        </figcaption>
      </figure>

      {/* Fullscreen Interactive Lightbox Modal (Starts Cleanly from Top = 0!) */}
      {showFullscreen && renderedSvg && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex flex-col p-3 sm:p-6"
          onClick={() => setShowFullscreen(false)}
        >
          <div
            className="w-full max-w-5xl mx-auto flex-1 rounded-2xl sm:rounded-3xl bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-4 py-2.5 bg-gray-50 dark:bg-[#131722] border-b border-gray-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 rounded-md bg-sky-50 dark:bg-sky-950 text-sky-700 dark:text-sky-300 text-[10px] font-extrabold uppercase">
                  {type === 'mermaid' ? 'Diagram' : 'Vector Fig'}
                </span>
                <h3 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white truncate">
                  {diagramTitle}
                </h3>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {!showModalCode && (
                  <div className="inline-flex items-center rounded-lg bg-white dark:bg-[#0b0d12] border border-gray-200 dark:border-neutral-800 p-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        setModalZoomMode((m) => {
                          const cur = typeof m === 'number' ? m : 1;
                          return Math.max(0.5, Number((cur - 0.2).toFixed(2)));
                        })
                      }
                      className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-neutral-800 text-gray-700 dark:text-neutral-200 cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalZoomMode(modalZoomMode === 'fit' ? 1 : 'fit')}
                      className="px-2 text-xs font-mono font-bold text-gray-800 dark:text-neutral-200 min-w-[46px] text-center cursor-pointer"
                      title="Toggle Fit vs 100%"
                    >
                      {modalZoomMode === 'fit' ? 'Fit' : `${Math.round(numericModalZoom * 100)}%`}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setModalZoomMode((m) => {
                          const cur = typeof m === 'number' ? m : 1;
                          return Math.min(2.6, Number((cur + 0.2).toFixed(2)));
                        })
                      }
                      className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-neutral-800 text-gray-700 dark:text-neutral-200 cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalZoomMode('fit')}
                      className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-neutral-800 text-gray-500 dark:text-neutral-400 cursor-pointer"
                      title="Fit to Window"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowModalCode((s) => !s)}
                  className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 cursor-pointer transition-colors ${
                    showModalCode
                      ? 'bg-gray-950 text-white dark:bg-white dark:text-black border-gray-950 dark:border-white'
                      : 'bg-white dark:bg-[#0b0d12] border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-200'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{showModalCode ? 'Visual' : 'Code'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadPng}
                  disabled={exportingPng}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSvg}
                  className="px-2.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-gray-900 dark:text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>SVG</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFullscreen(false)}
                  className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-neutral-800 cursor-pointer"
                  title="Close"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {showModalCode ? (
              <div className="flex-1 overflow-auto bg-gray-950 text-gray-100 p-4 font-mono text-xs relative">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="sticky top-0 float-right px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Code'}</span>
                </button>
                <pre className="whitespace-pre-wrap">{code}</pre>
              </div>
            ) : (
              /* IMPORTANT: Non-flex overflow-auto container guarantees scrollTop ALWAYS starts at very top (0px) with ZERO top-edge clipping! */
              <div
                ref={modalScrollRef}
                className="flex-1 overflow-auto bg-[#FAFBFD] p-4 sm:p-6"
                style={{
                  backgroundImage: 'radial-gradient(#cbd5e1 0.9px, transparent 0.9px)',
                  backgroundSize: '20px 20px',
                }}
              >
                {modalZoomMode === 'fit' ? (
                  <div className="min-h-full w-full flex items-center justify-center">
                    <div
                      className="max-w-full [&>svg]:max-h-[74vh] [&>svg]:w-auto [&>svg]:max-w-full [&>svg]:h-auto [&>svg]:mx-auto"
                      dangerouslySetInnerHTML={{ __html: renderedSvg }}
                    />
                  </div>
                ) : (
                  <div
                    className="mx-auto transition-[width] duration-150 ease-out"
                    style={{
                      width: `${Math.round(Math.min(920, Math.max(460, svgMeta.intrinsicW * 1.15)) * numericModalZoom)}px`,
                      maxWidth: numericModalZoom <= 1 ? '100%' : 'none',
                    }}
                    dangerouslySetInnerHTML={{ __html: renderedSvg }}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default React.memo(DiagramViewer);
