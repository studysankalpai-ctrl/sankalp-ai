import { canNativeSharePdfFile, triggerPdfBlobDownload } from './pdfExport';
import useAppStore from '../store/appStore';
import toast from 'react-hot-toast';

/**
 * Generates a PDF artifact and shares it via WhatsApp:
 * - On mobile / Web Share Level 2 browsers: opens the native OS Share Sheet with the
 *   actual .pdf File attachment + summary caption directly (pick WhatsApp -> Send PDF).
 * - On Desktop / unsupported browsers: downloads the .pdf immediately and opens the
 *   global WhatsAppPdfShareModal with 1-click WhatsApp launch & editable summary caption.
 *
 * @param {Function|Object} artifactOrBuilder - Sync/async builder returning artifact or artifact object
 * @param {Object} [options]
 * @param {string} [options.loadingMessage]
 * @returns {Promise<{ status: string, artifact?: Object }>}
 */
export async function shareReportPdfOnWhatsApp(
  artifactOrBuilder,
  { loadingMessage = 'Preparing official PDF for WhatsApp...' } = {}
) {
  const toastId = toast.loading(loadingMessage);
  try {
    const artifact =
      typeof artifactOrBuilder === 'function' ? await artifactOrBuilder() : artifactOrBuilder;

    if (!artifact || !artifact.blob) {
      toast.error('No report content available to share as PDF.', { id: toastId });
      return { status: 'empty' };
    }

    // Attempt direct OS File Share (works seamlessly on Android Chrome & iOS Safari)
    if (canNativeSharePdfFile(artifact.file)) {
      try {
        toast.dismiss(toastId);
        await navigator.share({
          files: [artifact.file],
          title: artifact.title || 'SANKALP AI Report',
          text: artifact.summaryText || '',
        });
        toast.success('Shared PDF report!', { duration: 2500 });
        return { status: 'shared_native', artifact };
      } catch (shareErr) {
        if (shareErr?.name === 'AbortError') {
          return { status: 'cancelled', artifact };
        }
        // Gesture timeout or OS block -> fall through smoothly to download + WhatsApp modal
      }
    }

    // Fallback (Desktop Chrome / Edge / WhatsApp Web): download .pdf and open WhatsApp assist modal
    triggerPdfBlobDownload(artifact.blob, artifact.filename);
    useAppStore.getState().openWhatsappShare(artifact);
    toast.success('PDF downloaded! Ready to send on WhatsApp.', { id: toastId });
    return { status: 'opened_modal', artifact };
  } catch (err) {
    console.error('WhatsApp PDF share error:', err);
    toast.error(err?.message || 'Failed to prepare PDF for WhatsApp.', { id: toastId });
    return { status: 'error', error: err };
  }
}
