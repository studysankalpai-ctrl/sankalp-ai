import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  AlertTriangle,
  Download,
  ExternalLink,
  FileWarning,
  Loader2,
  RefreshCw,
} from 'lucide-react';

// Configure PDF.js worker once via Vite static asset URL
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MIN_ZOOM = 50;
const MAX_ZOOM = 250;
const MAX_CANVAS_DIM = 3600;
const DEFAULT_ASPECT_RATIO = 1.414; // Portrait A4 fallback before page 1 loads

/**
 * Single lazy-rendered PDF page drawn onto a high-DPI <canvas>.
 * Only allocates canvas memory while within +/- 600px of the scroll viewport.
 */
const PdfPageCanvas = React.memo(function PdfPageCanvas({
  pdfDoc,
  pageNumber,
  targetWidth,
  rotation,
  defaultAspectRatio,
  scrollRootRef,
}) {
  const wrapperRef = useRef(null);
  const canvasRef = useRef(null);
  const renderTaskRef = useRef(null);

  const [inViewport, setInViewport] = useState(pageNumber <= 2);
  const [rendered, setRendered] = useState(false);
  const [pageAspect, setPageAspect] = useState(null);

  // Determine exact container height before drawing so scroll positions never jump
  const effectiveAspect = pageAspect ?? defaultAspectRatio;
  const displayWidth = Math.max(200, Math.round(targetWidth));
  const displayHeight = Math.max(140, Math.round(displayWidth * effectiveAspect));

  // Observe proximity to scroll container
  useEffect(() => {
    const el = wrapperRef.current;
    const rootEl = scrollRootRef?.current || null;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setInViewport(entry.isIntersecting);
        }
      },
      {
        root: rootEl,
        rootMargin: '600px 0px',
        threshold: 0.01,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [scrollRootRef]);

  // Render PDF page onto canvas whenever visible or zoom/rotation changes
  useEffect(() => {
    let cancelled = false;

    const cancelActiveRender = () => {
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore cancellation errors
        }
        renderTaskRef.current = null;
      }
    };

    if (!pdfDoc || !inViewport) {
      cancelActiveRender();
      setRendered(false);
      // Release off-screen bitmap memory for huge multi-hundred-page books
      if (!inViewport && canvasRef.current) {
        canvasRef.current.width = 0;
        canvasRef.current.height = 0;
      }
      return;
    }

    const drawPage = async () => {
      try {
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseVp = page.getViewport({ scale: 1, rotation });
        const exactRatio = baseVp.height / Math.max(1, baseVp.width);
        setPageAspect(exactRatio);

        const cssScale = displayWidth / Math.max(1, baseVp.width);
        const cssViewport = page.getViewport({ scale: cssScale, rotation });

        const rawDpr = Math.min(window.devicePixelRatio || 1, 2.25);
        const maxSide = Math.max(cssViewport.width, cssViewport.height);
        const safeDpr = maxSide * rawDpr > MAX_CANVAS_DIM
          ? Math.max(1, MAX_CANVAS_DIM / Math.max(1, maxSide))
          : rawDpr;

        const canvas = canvasRef.current;
        if (!canvas || cancelled) return;

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) return;

        canvas.width = Math.max(1, Math.floor(cssViewport.width * safeDpr));
        canvas.height = Math.max(1, Math.floor(cssViewport.height * safeDpr));

        ctx.setTransform(safeDpr, 0, 0, safeDpr, 0, 0);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, cssViewport.width, cssViewport.height);

        cancelActiveRender();
        const task = page.render({
          canvasContext: ctx,
          viewport: cssViewport,
        });
        renderTaskRef.current = task;

        await task.promise;
        if (!cancelled) {
          setRendered(true);
        }
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException' && !cancelled) {
          console.warn(`[PDF Page ${pageNumber} render warning]:`, err?.message || err);
        }
      }
    };

    drawPage();

    return () => {
      cancelled = true;
      cancelActiveRender();
    };
  }, [pdfDoc, pageNumber, displayWidth, rotation, inViewport]);

  return (
    <div
      ref={wrapperRef}
      data-page-number={pageNumber}
      style={{ width: `${displayWidth}px`, height: `${displayHeight}px` }}
      className="relative mx-auto shrink-0 bg-white rounded-lg sm:rounded-xl shadow-md border border-gray-200/90 dark:border-gray-700/80 overflow-hidden select-none"
    >
      <canvas
        ref={canvasRef}
        style={{ width: `${displayWidth}px`, height: `${displayHeight}px` }}
        className="block bg-white"
      />

      {!rendered && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 text-gray-400 gap-2 pointer-events-none">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
          <span className="text-[11px] font-medium">Page {pageNumber}</span>
        </div>
      )}

      {/* Subtle page pill badge in corner */}
      <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/55 backdrop-blur-xs text-[10px] font-medium text-white/90 pointer-events-none">
        {pageNumber}
      </div>
    </div>
  );
});

const PdfCanvasViewer = forwardRef(function PdfCanvasViewer(
  {
    pdfUrl,
    fallbackUrl,
    downloadUrl,
    title = 'Academic Document',
    zoom = 100,
    onZoomChange,
    rotation = 0,
    onPageChange,
    onDocumentLoad,
    onBack,
  },
  ref
) {
  const scrollContainerRef = useRef(null);
  const currentPageRef = useRef(1);
  const zoomRef = useRef(zoom);
  const pinchRatioRef = useRef(1);
  const pinchStateRef = useRef({ active: false, startDist: 0, startZoom: 100 });
  const callbacksRef = useRef({ onZoomChange, onPageChange, onDocumentLoad });

  zoomRef.current = zoom;
  callbacksRef.current = { onZoomChange, onPageChange, onDocumentLoad };

  const [pdfDoc, setPdfDoc] = useState(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [errorState, setErrorState] = useState(null);
  const [useIframeFallback, setUseIframeFallback] = useState(false);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [containerWidth, setContainerWidth] = useState(390);
  const [baseAspectRatio, setBaseAspectRatio] = useState(DEFAULT_ASPECT_RATIO);
  const [pinchPreviewRatio, setPinchPreviewRatio] = useState(1);

  // Measure available width of scroll container for fit-to-width at 100% zoom
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    const updateWidth = () => {
      if (el.clientWidth > 0) {
        setContainerWidth(el.clientWidth);
      }
    };

    updateWidth();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', updateWidth);
      return () => window.removeEventListener('resize', updateWidth);
    }

    const observer = new ResizeObserver(updateWidth);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Load real PDF binary document via PDF.js (supports Range 206 streaming + Cloudinary CDN)
  useEffect(() => {
    let active = true;
    let loadingTask = null;
    let loadedDoc = null;

    if (!pdfUrl) {
      setPdfDoc(null);
      setNumPages(0);
      setLoading(false);
      setErrorState({
        kind: 'not_found',
        status: 404,
        message: 'No PDF file URL is linked to this record.',
      });
      return;
    }

    setLoading(true);
    setLoadProgress(0);
    setErrorState(null);
    setUseIframeFallback(false);
    setPdfDoc(null);
    setNumPages(0);
    currentPageRef.current = 1;

    try {
      loadingTask = pdfjsLib.getDocument({
        url: pdfUrl,
        rangeChunkSize: 65536,
        disableAutoFetch: true,
        disableStream: false,
      });

      loadingTask.onProgress = ({ loaded, total }) => {
        if (!active) return;
        if (total > 0) {
          setLoadProgress(Math.min(99, Math.round((loaded / total) * 100)));
        }
      };

      loadingTask.promise
        .then(async (doc) => {
          if (!active) {
            Promise.resolve(doc.destroy?.() ?? doc.cleanup?.()).catch(() => {});
            return;
          }
          loadedDoc = doc;
          setPdfDoc(doc);
          setNumPages(doc.numPages);
          setLoading(false);
          setLoadProgress(100);
          callbacksRef.current.onDocumentLoad?.(doc.numPages);
          callbacksRef.current.onPageChange?.(1);

          // Read page 1 unrotated aspect ratio so page placeholders match exact PDF size
          try {
            const firstPage = await doc.getPage(1);
            if (!active) return;
            const vp = firstPage.getViewport({ scale: 1, rotation: 0 });
            if (vp.width > 0 && vp.height > 0) {
              setBaseAspectRatio(vp.height / vp.width);
            }
          } catch {
            // Keep default A4 ratio if page 1 metadata probe fails
          }
        })
        .catch((err) => {
          if (!active) return;
          console.error('[PDF.js Load Error]:', err);
          setLoading(false);

          const status = err?.status;
          const msg = String(err?.message || '');
          const isMissing =
            status === 404 ||
            /404|not\s+found|missing/i.test(msg);

          if (isMissing) {
            setErrorState({
              kind: 'not_found',
              status: 404,
              message:
                'This PDF file is not available on the server or cloud storage (404). Please re-upload it from the Admin Panel.',
            });
            return;
          }

          // If an unexpected browser CORS restriction blocks canvas on an external desktop PDF,
          // use direct iframe only when appropriate and NOT for missing 404 or invalid PDFs
          const isNetworkOrCors =
            status === 0 ||
            /failed to fetch|networkerror|cors/i.test(msg);
          const isMobileViewport = window.innerWidth < 768;

          if (isNetworkOrCors && fallbackUrl && !isMobileViewport) {
            setUseIframeFallback(true);
            return;
          }

          setErrorState({
            kind: 'load_failed',
            status: status || 500,
            message:
              'Unable to load this PDF document right now. You can retry or open the original PDF directly.',
          });
        });
    } catch (err) {
      console.error('[PDF.js Init Error]:', err);
      setLoading(false);
      setErrorState({
        kind: 'load_failed',
        status: 500,
        message: 'Failed to initialize the PDF viewer.',
      });
    }

    return () => {
      active = false;
      Promise.resolve(loadingTask?.destroy?.()).catch(() => {});
      Promise.resolve(loadedDoc?.destroy?.() ?? loadedDoc?.cleanup?.()).catch(() => {});
    };
  }, [pdfUrl, fallbackUrl, reloadNonce]);

  // Swap portrait/landscape fallback ratio when document is rotated 90 or 270 deg
  const defaultRotatedRatio = useMemo(() => {
    const quarterTurns = Math.abs(rotation) % 180;
    return quarterTurns === 90 ? 1 / Math.max(0.25, baseAspectRatio) : baseAspectRatio;
  }, [baseAspectRatio, rotation]);

  // Responsive page width at 100%: fits full mobile width cleanly; caps nicely on wide desktops
  const targetPageWidth = useMemo(() => {
    const isSmallScreen = containerWidth < 640;
    const baseWidth = isSmallScreen
      ? Math.max(240, containerWidth - 20)
      : Math.min(820, Math.max(320, containerWidth - 48));
    return Math.round(baseWidth * (zoom / 100));
  }, [containerWidth, zoom]);

  // Track visible page index during vertical scrolling
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || numPages <= 0) return;

    let rafId = null;
    const updateActivePage = () => {
      rafId = null;
      const children = container.querySelectorAll('[data-page-number]');
      if (!children.length) return;

      const anchorY = container.scrollTop + Math.min(180, container.clientHeight * 0.3);
      let bestPage = 1;
      let bestDistance = Infinity;

      for (const node of children) {
        const pageNo = Number(node.getAttribute('data-page-number'));
        const midY = node.offsetTop + node.offsetHeight * 0.4;
        const dist = Math.abs(midY - anchorY);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestPage = pageNo;
        }
      }

      if (bestPage !== currentPageRef.current) {
        currentPageRef.current = bestPage;
        callbacksRef.current.onPageChange?.(bestPage);
      }
    };

    const handleScroll = () => {
      if (rafId == null) {
        rafId = window.requestAnimationFrame(updateActivePage);
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafId != null) window.cancelAnimationFrame(rafId);
    };
  }, [numPages]);

  // Expose scrollToPage for top/mobile navigation bars
  useImperativeHandle(
    ref,
    () => ({
      scrollToPage: (pageNumber) => {
        const container = scrollContainerRef.current;
        if (!container || !numPages) return;
        const clamped = Math.max(1, Math.min(numPages, Number(pageNumber) || 1));
        const targetEl = container.querySelector(`[data-page-number="${clamped}"]`);
        if (targetEl) {
          container.scrollTo({
            top: Math.max(0, targetEl.offsetTop - 12),
            behavior: 'smooth',
          });
          currentPageRef.current = clamped;
          callbacksRef.current.onPageChange?.(clamped);
        }
      },
    }),
    [numPages]
  );

  // Two-finger pinch-to-zoom on touch screens (leaves 1-finger scroll untouched)
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    const getTouchDist = (t1, t2) =>
      Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);

    const onTouchStart = (e) => {
      if (e.touches.length === 2 && callbacksRef.current.onZoomChange) {
        pinchRatioRef.current = 1;
        pinchStateRef.current = {
          active: true,
          startDist: Math.max(10, getTouchDist(e.touches[0], e.touches[1])),
          startZoom: zoomRef.current,
        };
      }
    };

    const onTouchMove = (e) => {
      if (e.touches.length === 2 && pinchStateRef.current.active) {
        e.preventDefault();
        const dist = getTouchDist(e.touches[0], e.touches[1]);
        const ratio = dist / pinchStateRef.current.startDist;
        const clampedTarget = Math.max(
          MIN_ZOOM,
          Math.min(MAX_ZOOM, pinchStateRef.current.startZoom * ratio)
        );
        const nextRatio = clampedTarget / pinchStateRef.current.startZoom;
        pinchRatioRef.current = nextRatio;
        setPinchPreviewRatio(nextRatio);
      }
    };

    const onTouchEnd = () => {
      if (!pinchStateRef.current.active) return;
      const finalZoom =
        Math.round(
          Math.max(
            MIN_ZOOM,
            Math.min(MAX_ZOOM, pinchStateRef.current.startZoom * pinchRatioRef.current)
          ) / 10
        ) * 10;
      pinchStateRef.current.active = false;
      pinchRatioRef.current = 1;
      setPinchPreviewRatio(1);
      if (finalZoom !== zoomRef.current) {
        callbacksRef.current.onZoomChange?.(finalZoom);
      }
    };

    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: false });
    container.addEventListener('touchend', onTouchEnd, { passive: true });
    container.addEventListener('touchcancel', onTouchEnd, { passive: true });

    return () => {
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      container.removeEventListener('touchend', onTouchEnd);
      container.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const pageNumbers = useMemo(
    () => Array.from({ length: numPages }, (_, idx) => idx + 1),
    [numPages]
  );

  const handleRetry = useCallback(() => {
    setReloadNonce((n) => n + 1);
  }, []);

  if (useIframeFallback && fallbackUrl) {
    return (
      <div className="w-full h-full flex-1 min-h-0 rounded-xl sm:rounded-2xl overflow-hidden shadow-sm bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800">
        <iframe
          src={`${fallbackUrl}#toolbar=1&navpanes=0&view=FitH`}
          className="w-full h-full border-0 bg-white"
          title={title}
        />
      </div>
    );
  }

  return (
    <div
      ref={scrollContainerRef}
      className="w-full h-full flex-1 min-h-0 rounded-xl sm:rounded-2xl overflow-auto shadow-sm bg-gray-100/95 dark:bg-gray-950/90 border border-gray-200 dark:border-gray-800 relative"
      style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-x pan-y' }}
    >
      {/* Loading PDF stream overlay */}
      {loading && (
        <div className="w-full h-full min-h-[260px] flex flex-col items-center justify-center p-6 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-3">
            <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
          </div>
          <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">
            Loading PDF document{loadProgress > 0 ? ` (${loadProgress}%)` : '...'}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs truncate">
            {title}
          </p>
          {loadProgress > 0 && (
            <div className="w-44 h-1.5 bg-gray-200 dark:bg-gray-800 rounded-full overflow-hidden mt-3">
              <div
                className="h-full bg-amber-500 transition-all duration-150"
                style={{ width: `${loadProgress}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Clean PDF Error / 404 Unavailable state (never renders extracted HTML text) */}
      {!loading && errorState && (
        <div className="w-full h-full min-h-[280px] flex items-center justify-center p-4 sm:p-6">
          <div className="max-w-md w-full rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-lg p-6 text-center">
            <div className="w-12 h-12 mx-auto rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-3.5 text-red-500">
              {errorState.kind === 'not_found' ? (
                <FileWarning className="w-6 h-6" />
              ) : (
                <AlertTriangle className="w-6 h-6" />
              )}
            </div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white mb-1.5">
              {errorState.kind === 'not_found'
                ? 'PDF File Unavailable (404)'
                : 'Failed to Load PDF'}
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed mb-5">
              {errorState.message}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleRetry}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-gray-950 font-semibold text-xs transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry PDF
              </button>
              {errorState.kind !== 'not_found' && (fallbackUrl || pdfUrl) && (
                <a
                  href={fallbackUrl || pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium text-xs transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Open PDF Tab
                </a>
              )}
              {errorState.kind !== 'not_found' && downloadUrl && (
                <a
                  href={downloadUrl}
                  download
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-medium text-xs transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download
                </a>
              )}
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-medium transition-colors"
                >
                  Go Back
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Multi-page visual PDF stack (uses min-w-full w-max so zoomed left margin never clips) */}
      {!loading && !errorState && pdfDoc && numPages > 0 && (
        <div
          className="min-w-full w-max flex flex-col items-center py-3 sm:py-5 px-2.5 sm:px-6 gap-3 sm:gap-5 origin-top"
          style={
            pinchPreviewRatio !== 1
              ? { transform: `scale(${pinchPreviewRatio})` }
              : undefined
          }
        >
          {pageNumbers.map((pageNumber) => (
            <PdfPageCanvas
              key={pageNumber}
              pdfDoc={pdfDoc}
              pageNumber={pageNumber}
              targetWidth={targetPageWidth}
              rotation={rotation}
              defaultAspectRatio={defaultRotatedRatio}
              scrollRootRef={scrollContainerRef}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default PdfCanvasViewer;
