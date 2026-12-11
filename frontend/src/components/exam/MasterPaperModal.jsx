import React, { useState, useEffect } from 'react';
import {
  X,
  Printer,
  Copy,
  Download,
  Eye,
  EyeOff,
  Sparkles,
  ChevronDown,
  ChevronUp,
  FileText,
  FileCode,
  Loader2,
} from 'lucide-react';
import MarkdownRenderer from '../common/MarkdownRenderer';
import { exportMasterPaperPdf } from '../../lib/pdfExport';
import { shareReportPdfOnWhatsApp } from '../../lib/whatsappShare';
import WhatsAppIcon from '../common/WhatsAppIcon';
import toast from 'react-hot-toast';

export default function MasterPaperModal({ paper, onClose }) {
  const [showAllSolutions, setShowAllSolutions] = useState(false);
  const [expandedSolutions, setExpandedSolutions] = useState({});
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [sharingWhatsapp, setSharingWhatsapp] = useState(false);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!paper) return null;

  const toggleSolution = (qKey) => {
    setExpandedSolutions((prev) => ({
      ...prev,
      [qKey]: !prev[qKey],
    }));
  };

  const escapeHtml = (str) => {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  };

  const formatSimpleMarkdownToHtml = (md) => {
    if (!md) return '';
    let html = escapeHtml(md);
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/^###\s+([^\n]+)/gm, '<h4 style="font-weight:700;margin:8px 0 3px;font-size:13px;">$1</h4>');
    html = html.replace(/^##\s+([^\n]+)/gm, '<h3 style="font-weight:700;margin:10px 0 4px;font-size:14px;border-bottom:1px solid #e5e7eb;padding-bottom:2px;">$1</h3>');
    html = html.replace(/^---$/gm, '<hr style="border:none;border-top:1px solid #e5e7eb;margin:8px 0;" />');
    html = html.replace(/^[-*•]\s+([^\n]+)/gm, '<li style="margin-bottom:3px;">$1</li>');
    html = html.replace(/((?:<li[\s\S]+?<\/li>\s*)+)/g, '<ul style="padding-left:20px;margin:6px 0;">$1</ul>');
    html = html.replace(/\n\n/g, '<p style="margin:6px 0;"></p>');
    return html;
  };

  const generateFullHtml = (includeAnswers = false, autoPrint = false) => {
    const sectionsHtml = (paper.sections || []).map((sec, sIdx) => {
      const questionsHtml = (sec.questions || []).map((q, qIdx) => {
        const orHtml = q.or_question ? `
          <div class="or-divider">[ OR ]</div>
          <div class="or-question">${escapeHtml(q.or_question)}</div>
        ` : '';

        const solutionHtml = (includeAnswers && q.model_solution) ? `
          <div class="model-solution">
            <div class="model-title">MODEL UNIVERSITY ANSWER &amp; MARKING BREAKDOWN (${q.marks || 10} MARKS):</div>
            <div class="model-body" style="font-size:12px;line-height:1.6;color:#1f2937;">${formatSimpleMarkdownToHtml(q.model_solution)}</div>
          </div>
        ` : '';

        return `
          <div class="question-row">
            <div class="q-left">
              <span class="q-num">Q.${escapeHtml(q.q_num || `${sIdx + 1}.${qIdx + 1}`)}</span>
              <div class="q-text">
                <p>${escapeHtml(q.question)}</p>
                ${q.repetition_status ? `<span class="repetition-badge">&#9733; ${escapeHtml(q.repetition_status)}</span>` : ''}
                ${orHtml}
                ${solutionHtml}
              </div>
            </div>
            <div class="q-marks">[ ${q.marks || 2} ]</div>
          </div>
        `;
      }).join('');

      return `
        <div class="section-block">
          <div class="section-header">
            <div class="sec-title">${escapeHtml(sec.section_name)}</div>
            <div class="sec-marks">Total: ${sec.total_marks || ''} Marks</div>
          </div>
          <div class="sec-instructions">${escapeHtml(sec.section_instructions || '')}</div>
          <div class="questions-list">
            ${questionsHtml}
          </div>
        </div>
      `;
    }).join('');

    const instructionsList = (paper.instructions || []).map((ins) => `<li>${escapeHtml(ins)}</li>`).join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(paper.paper_title)} - Official Examination Paper</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 15mm 15mm 20mm 15mm;
    }
    body {
      font-family: 'Times New Roman', Times, Georgia, serif;
      color: #000;
      background: #fff;
      margin: 0;
      padding: 24px;
      line-height: 1.45;
      font-size: 12.5pt;
    }
    .print-bar {
      background: #1e1b4b;
      color: #fff;
      padding: 10px 16px;
      border-radius: 8px;
      margin-bottom: 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: Arial, sans-serif;
      font-size: 13px;
    }
    .print-bar button {
      background: #6366f1;
      color: #fff;
      border: none;
      padding: 6px 16px;
      border-radius: 6px;
      font-weight: bold;
      cursor: pointer;
    }
    @media print {
      .print-bar { display: none !important; }
      body { padding: 0 !important; }
    }
    .exam-header {
      text-align: center;
      border-bottom: 2px solid #000;
      padding-bottom: 12px;
      margin-bottom: 14px;
    }
    .exam-header h3 {
      font-size: 11pt;
      font-weight: bold;
      letter-spacing: 2px;
      text-transform: uppercase;
      margin: 0 0 4px 0;
    }
    .exam-header h1 {
      font-size: 16pt;
      font-weight: 800;
      text-transform: uppercase;
      margin: 4px 0;
      letter-spacing: 0.5px;
    }
    .exam-meta {
      font-size: 11.5pt;
      margin-top: 4px;
    }
    .roll-box-table {
      width: 100%;
      border-collapse: collapse;
      margin: 12px 0;
      font-size: 11pt;
    }
    .roll-box-table td {
      border: 1px solid #000;
      padding: 6px 10px;
    }
    .roll-cells {
      display: inline-flex;
      margin-left: 8px;
      vertical-align: middle;
    }
    .roll-cell {
      width: 20px;
      height: 22px;
      border: 1px solid #000;
      border-right: none;
      display: inline-block;
    }
    .roll-cell:last-child {
      border-right: 1px solid #000;
    }
    .time-marks-bar {
      display: flex;
      justify-content: space-between;
      border-top: 1.5px solid #000;
      border-bottom: 1.5px solid #000;
      padding: 5px 0;
      margin: 10px 0 14px 0;
      font-weight: bold;
      font-size: 11.5pt;
      text-transform: uppercase;
    }
    .instructions-box {
      border: 1px solid #000;
      padding: 8px 14px;
      margin-bottom: 20px;
      font-size: 10.5pt;
      background: #fafafa;
    }
    @media print {
      .instructions-box { background: transparent; }
    }
    .instructions-box ol {
      margin: 4px 0 0 20px;
      padding: 0;
    }
    .section-block {
      margin-bottom: 24px;
      page-break-inside: avoid;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      border-bottom: 1.5px solid #000;
      padding-bottom: 3px;
      margin-bottom: 6px;
      font-weight: bold;
      font-size: 12pt;
      text-transform: uppercase;
    }
    .sec-instructions {
      font-style: italic;
      font-size: 10pt;
      margin-bottom: 12px;
    }
    .question-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 14px;
      page-break-inside: avoid;
      font-size: 11.5pt;
    }
    .q-left {
      display: flex;
      flex: 1;
      padding-right: 20px;
    }
    .q-num {
      font-weight: bold;
      min-width: 45px;
      padding-top: 1px;
    }
    .q-text {
      flex: 1;
    }
    .q-text p {
      margin: 0 0 4px 0;
      line-height: 1.4;
    }
    .q-marks {
      font-weight: bold;
      min-width: 50px;
      text-align: right;
    }
    .or-divider {
      text-align: center;
      font-weight: bold;
      margin: 8px 0;
      font-size: 10pt;
      letter-spacing: 1px;
    }
    .or-question {
      font-weight: 500;
    }
    .repetition-badge {
      display: inline-block;
      font-size: 9pt;
      font-family: Arial, sans-serif;
      background: #f1f5f9;
      color: #0f172a;
      border: 1px solid #cbd5e1;
      padding: 1px 7px;
      border-radius: 4px;
      margin-top: 3px;
    }
    .model-solution {
      margin-top: 10px;
      padding: 10px 14px;
      background: #f8fafc;
      border-left: 3px solid #4338ca;
      font-size: 10pt;
      font-family: Arial, sans-serif;
    }
    .model-solution .model-title {
      font-weight: bold;
      color: #3730a3;
      margin-bottom: 4px;
    }
    .model-solution pre {
      white-space: pre-wrap;
      font-family: inherit;
      margin: 0;
      line-height: 1.5;
    }
    .paper-footer {
      text-align: center;
      margin-top: 36px;
      padding-top: 12px;
      border-top: 1px dashed #666;
      font-size: 10pt;
      letter-spacing: 3px;
      text-transform: uppercase;
    }
  </style>
  ${autoPrint ? '<script>window.onload = function() { window.print(); };</script>' : ''}
</head>
<body>
  <div class="print-bar">
    <span><strong>SANKALP AI</strong> &bull; ${escapeHtml(paper.paper_title)} (Authentic University Exam Format)</span>
    <button onclick="window.print()">Print / Save as PDF</button>
  </div>

  <div class="exam-header">
    <div style="display: flex; align-items: center; justify-content: center; margin-bottom: 8px;">
      <img src="${window.location.origin}/Logo.png?v=3" alt="SANKALP Logo" style="height: 44px; width: 44px; border-radius: 10px; background: #000; object-fit: cover;" />
    </div>
    <h3>UNIVERSITY END-SEMESTER EXAMINATION BOARD</h3>
    <h1>${escapeHtml(paper.paper_title)}</h1>
    <div class="exam-meta">
      <strong>${escapeHtml(paper.course_name || '')}</strong> &bull; ${escapeHtml(paper.semester_name || '')}<br />
      Subject: <strong>${escapeHtml(paper.subject_name || '')}</strong> | Paper Code: <strong>${escapeHtml(paper.subject_code || 'N/A')}</strong>
    </div>
  </div>

  <table class="roll-box-table">
    <tr>
      <td style="width: 58%;">
        <strong>Candidate Roll No:</strong>
        <span class="roll-cells">
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
          <span class="roll-cell"></span>
        </span>
      </td>
      <td style="width: 42%; text-align: right;">
        <strong>Total Questions:</strong> ${(paper.sections || []).reduce((acc, s) => acc + (s.questions || []).length, 0)} &nbsp;|&nbsp; 
        <strong>Max Time:</strong> ${escapeHtml(paper.duration || '3 Hours')}
      </td>
    </tr>
  </table>

  <div class="time-marks-bar">
    <span>Time Allowed: ${escapeHtml(paper.duration || '3 Hours')}</span>
    <span>Maximum Marks: ${paper.max_marks || 70} Marks</span>
  </div>

  <div class="instructions-box">
    <strong>General Instructions to Candidates:</strong>
    <ol>
      ${instructionsList}
    </ol>
  </div>

  ${sectionsHtml}

  <div class="paper-footer">
    &bull;&bull;&bull; END OF QUESTION PAPER &bull;&bull;&bull;
  </div>
</body>
</html>`;
  };

  const handlePrintToPdf = (includeAnswers = false) => {
    const printWindow = window.open('', '_blank', 'width=950,height=850');
    if (!printWindow) {
      window.print();
      return;
    }
    const html = generateFullHtml(includeAnswers, true);
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const handleDownloadHtml = (includeAnswers = false) => {
    const html = generateFullHtml(includeAnswers, false);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeTitle = (paper.paper_title || 'Final_Paper')
      .replace(/[^a-zA-Z0-9_\-]/g, '_')
      .replace(/_+/g, '_');
    link.href = url;
    link.download = `${safeTitle}${includeAnswers ? '_with_Solutions' : ''}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Downloaded: ${safeTitle}${includeAnswers ? '_with_Solutions' : ''}.html`);
    setDownloadMenuOpen(false);
  };

  const handleDownloadMarkdown = (includeAnswers = false) => {
    handlePrintToPdf(includeAnswers);
    setDownloadMenuOpen(false);
  };

  const handleDownloadNativePdf = async (includeAnswers = showAllSolutions) => {
    setDownloadMenuOpen(false);
    setDownloadingPdf(true);
    const toastId = toast.loading('Generating Question Paper PDF...');
    try {
      await exportMasterPaperPdf({ paper, includeAnswers });
      toast.success('Master Paper PDF downloaded!', { id: toastId });
    } catch (err) {
      toast.error('Failed to generate PDF: ' + (err?.message || 'Error'), { id: toastId });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleShareWhatsApp = async () => {
    if (sharingWhatsapp) return;
    setSharingWhatsapp(true);
    try {
      await shareReportPdfOnWhatsApp(() =>
        exportMasterPaperPdf({
          paper,
          includeAnswers: showAllSolutions,
          returnArtifact: true,
        })
      );
    } finally {
      setSharingWhatsapp(false);
    }
  };

  const handleCopy = async () => {
    let text = `${paper.paper_title}\n`;
    text += `Course: ${paper.course_name} | Subject: ${paper.subject_name} (${paper.subject_code})\n`;
    text += `Time Allowed: ${paper.duration} | Maximum Marks: ${paper.max_marks}\n\n`;
    text += `INSTRUCTIONS:\n`;
    (paper.instructions || []).forEach((ins, idx) => {
      text += `${idx + 1}. ${ins}\n`;
    });
    text += `\n`;

    (paper.sections || []).forEach((sec) => {
      text += `=== ${sec.section_name} (${sec.total_marks} Marks) ===\n`;
      text += `${sec.section_instructions}\n\n`;
      (sec.questions || []).forEach((q) => {
        text += `${q.q_num}. ${q.question} [${q.marks} Marks] - (${q.repetition_status || 'Important'})\n`;
        if (q.or_question) {
          text += `   [OR]\n   ${q.or_question}\n`;
        }
        text += `\n`;
      });
      text += `\n`;
    });

    try {
      await navigator.clipboard.writeText(text);
      toast.success('Question paper copied to clipboard!');
    } catch {
      toast.error('Failed to copy paper text');
    }
  };

  const isVisible = (qKey) => showAllSolutions || !!expandedSolutions[qKey];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-black/75 backdrop-blur-sm overflow-y-auto print:p-0 print:bg-white print:static"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl bg-white dark:bg-[#0b0d12] rounded-2xl sm:rounded-3xl shadow-2xl border border-gray-200 dark:border-neutral-800 flex flex-col max-h-[96vh] sm:max-h-[92vh] overflow-hidden print:max-h-none print:shadow-none print:border-none print:rounded-none"
      >
        {/* Modal Top Actions (Hidden in Print) */}
        <div className="flex items-center justify-between px-3 sm:px-5 py-2.5 sm:py-3 border-b border-gray-200/90 dark:border-neutral-800 bg-gray-50/95 dark:bg-[#101218] shrink-0 print:hidden flex-wrap gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center shrink-0 border border-gray-200/80 dark:border-neutral-800 bg-black">
              <img src="/Logo.png?v=3" alt="SANKALP" className="w-full h-full object-cover" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-bold text-gray-900 dark:text-white truncate">
                {paper.paper_title}
              </h2>
              <p className="text-[10px] sm:text-[11px] text-gray-500 dark:text-neutral-400 truncate">
                5-Year Multi-Year Synthesis • University Exam Format
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {/* Toggle Solutions */}
            <button
              type="button"
              onClick={() => setShowAllSolutions(!showAllSolutions)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                showAllSolutions
                  ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-950/60 dark:border-indigo-800 dark:text-indigo-300'
                  : 'bg-white dark:bg-[#14161e] border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-[#1b1e28]'
              }`}
              title="Toggle all model solutions"
            >
              {showAllSolutions ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showAllSolutions ? 'Hide Answers' : 'Model Answers'}</span>
            </button>

            {/* Direct Print / Save as PDF */}
            <button
              type="button"
              onClick={() => handlePrintToPdf(showAllSolutions)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-gray-950 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-black shadow-2xs transition-colors cursor-pointer"
              title="Print or Save as Official PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              type="button"
              onClick={handleShareWhatsApp}
              disabled={sharingWhatsapp}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-[#25D366] hover:bg-[#1fb858] text-white shadow-2xs transition-colors cursor-pointer disabled:opacity-50"
              title="Share Question Paper PDF via WhatsApp"
            >
              {sharingWhatsapp ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <WhatsAppIcon className="w-3.5 h-3.5" />}
              <span>Share PDF</span>
            </button>

            {/* Download Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDownloadMenuOpen(!downloadMenuOpen)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-white dark:bg-[#14161e] border border-gray-200 dark:border-neutral-800 text-gray-700 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-[#1b1e28] transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-indigo-500" />
                <span>Download</span>
                <ChevronDown className="w-3 h-3 opacity-60" />
              </button>

              {downloadMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setDownloadMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-1.5 w-60 rounded-xl bg-white dark:bg-[#12141b] border border-gray-200 dark:border-neutral-800 shadow-xl p-1.5 z-40 space-y-1 text-xs animate-in fade-in">
                    <button
                      type="button"
                      onClick={() => handleDownloadNativePdf(showAllSolutions)}
                      disabled={downloadingPdf}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-gray-800 dark:text-neutral-200 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 hover:text-emerald-600 dark:hover:text-emerald-300 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <p className="font-semibold">Download PDF File (.pdf)</p>
                        <p className="text-[10px] text-gray-400">
                          {showAllSolutions ? 'Includes model solutions' : 'Question paper only'}
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadHtml(false)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-gray-800 dark:text-neutral-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                    >
                      <FileCode className="w-4 h-4 text-indigo-500 shrink-0" />
                      <div>
                        <p className="font-semibold">Question Paper (.html)</p>
                        <p className="text-[10px] text-gray-400">Offline printable paper</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDownloadHtml(true)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-gray-800 dark:text-neutral-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-purple-500 shrink-0" />
                      <div>
                        <p className="font-semibold">Paper + Solutions (.html)</p>
                        <p className="text-[10px] text-gray-400">Complete answer key &amp; rubrics</p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        handlePrintToPdf(showAllSolutions);
                        setDownloadMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-gray-800 dark:text-neutral-200 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                    >
                      <Printer className="w-4 h-4 text-emerald-500 shrink-0" />
                      <div>
                        <p className="font-semibold">Printable Exam PDF</p>
                        <p className="text-[10px] text-gray-400">Standard A4 question paper</p>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Copy Text */}
            <button
              type="button"
              onClick={handleCopy}
              className="p-1.5 rounded-lg bg-white dark:bg-[#14161e] border border-gray-200 dark:border-neutral-800 text-gray-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-[#1b1e28] transition-colors cursor-pointer"
              title="Copy Paper Text"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Paper Container */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-6 bg-white dark:bg-[#0b0d12] text-gray-900 dark:text-gray-100 print:p-0 print:overflow-visible">
          {/* Official University Paper Header */}
          <div className="text-center pb-4 sm:pb-5 border-b-2 border-gray-900 dark:border-neutral-300 print:border-black space-y-1.5">
            <p className="text-[10px] sm:text-[11px] font-bold tracking-widest uppercase text-indigo-600 dark:text-indigo-400 print:text-black">
              UNIVERSITY END-SEMESTER EXAMINATION • PREPARATION BOARD
            </p>
            <h1 className="md:font-display text-lg sm:text-2xl font-extrabold tracking-tight text-gray-950 dark:text-white uppercase print:text-black">
              {paper.paper_title}
            </h1>
            <p className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-neutral-300 print:text-black">
              {paper.course_name} • {paper.semester_name}
            </p>
            <p className="text-[11px] sm:text-xs text-gray-500 dark:text-neutral-400 font-mono print:text-black">
              Course Code: {paper.subject_code || 'N/A'} • Subject: {paper.subject_name}
            </p>

            <div className="flex items-center justify-between pt-3 text-[11px] sm:text-xs font-bold uppercase tracking-wider text-gray-800 dark:text-neutral-200 print:text-black border-t border-dashed border-gray-300 dark:border-neutral-700 mt-3">
              <span>Time Allowed: {paper.duration || '3 Hours'}</span>
              <span>Maximum Marks: {paper.max_marks || 70} Marks</span>
            </div>
          </div>

          {/* Candidate Details & Roll Number Box */}
          <div className="border border-gray-300 dark:border-neutral-700 print:border-black p-3 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs bg-gray-50/70 dark:bg-[#12141b] print:bg-transparent">
            <div className="flex items-center gap-2 flex-wrap max-w-full">
              <span className="font-bold uppercase tracking-wider text-gray-900 dark:text-neutral-200 print:text-black text-[11px]">
                Candidate Roll No:
              </span>
              <div className="inline-flex border border-gray-800 dark:border-neutral-400 print:border-black bg-white dark:bg-black/40 print:bg-transparent max-w-full overflow-x-auto">
                {Array.from({ length: 10 }).map((_, i) => (
                  <div
                    key={i}
                    className="w-5 h-5 border-r border-gray-800 dark:border-neutral-400 print:border-black last:border-r-0"
                  />
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2.5 text-gray-600 dark:text-neutral-300 print:text-black font-semibold text-[11px]">
              <span>Paper ID: <strong>{paper.subject_code || 'EXAM'}-FINAL</strong></span>
              <span>•</span>
              <span>Max Time: <strong>{paper.duration || '3 Hours'}</strong></span>
            </div>
          </div>

          {/* 5-Year Analysis Banner */}
          {paper.analysis_summary && (
            <div className="p-3.5 sm:p-4 rounded-xl bg-gray-50/90 dark:bg-[#12141b] border border-gray-200/90 dark:border-neutral-800 text-xs space-y-1.5 print:border print:border-gray-300">
              <div className="flex items-center justify-between gap-2 font-bold text-gray-900 dark:text-white flex-wrap">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                  5-Year Cross-Paper Analysis Insights
                </span>
                {paper.analysis_summary.years_analyzed?.length > 0 && (
                  <span className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                    Years: {paper.analysis_summary.years_analyzed.join(', ')}
                  </span>
                )}
              </div>
              <p className="text-gray-600 dark:text-neutral-300 leading-relaxed">
                {paper.analysis_summary.repetition_insights}
              </p>
              {paper.analysis_summary.preparation_advice && (
                <p className="text-[11px] text-gray-800 dark:text-neutral-200 font-medium">
                  <strong>Scoring Advice:</strong> {paper.analysis_summary.preparation_advice}
                </p>
              )}
            </div>
          )}

          {/* Instructions Box */}
          <div className="p-3.5 rounded-xl border border-gray-200/90 dark:border-neutral-800 bg-gray-50/90 dark:bg-[#12141b] text-xs space-y-1.5 print:bg-transparent print:border-black">
            <p className="font-bold uppercase tracking-wider text-gray-700 dark:text-neutral-300 print:text-black text-[11px]">
              General Instructions to Candidates:
            </p>
            <ul className="list-decimal list-inside space-y-1 text-gray-600 dark:text-neutral-400 print:text-black">
              {(paper.instructions || []).map((ins, i) => (
                <li key={i}>{ins}</li>
              ))}
            </ul>
          </div>

          {/* Paper Sections */}
          <div className="space-y-6">
            {(paper.sections || []).map((section, sIdx) => (
              <div key={sIdx} className="space-y-3">
                {/* Section Header */}
                <div className="pb-2 border-b-2 border-gray-800 dark:border-neutral-300 flex items-center justify-between flex-wrap gap-2 print:border-black">
                  <div>
                    <h3 className="md:font-display text-sm sm:text-base font-extrabold uppercase tracking-tight text-gray-900 dark:text-white print:text-black">
                      {section.section_name}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-neutral-400 italic print:text-black">
                      {section.section_instructions}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg text-[11px] font-bold bg-gray-100 dark:bg-[#14161e] text-gray-800 dark:text-neutral-200 border border-gray-200 dark:border-neutral-800 print:border-black print:bg-transparent font-mono">
                    Total: {section.total_marks} Marks
                  </span>
                </div>

                {/* Section Questions List */}
                <div className="space-y-3">
                  {(section.questions || []).map((q, qIdx) => {
                    const qKey = `sec-${sIdx}-q-${qIdx}`;
                    const solOpen = isVisible(qKey);

                    return (
                      <div
                        key={qIdx}
                        className="p-3.5 sm:p-4 rounded-xl bg-gray-50/80 dark:bg-[#12141b] border border-gray-200/85 dark:border-neutral-800 space-y-2.5 print:bg-transparent print:border-b print:border-gray-300 print:rounded-none print:px-0"
                      >
                        <div className="flex items-start justify-between gap-3 sm:gap-4">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-indigo-600 dark:text-indigo-400 print:text-black font-mono">
                                {q.q_num}
                              </span>
                              {q.repetition_status && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/45 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60 print:border print:text-black">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  {q.repetition_status}
                                </span>
                              )}
                              {q.unit && (
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white dark:bg-neutral-900 border border-gray-200/80 dark:border-neutral-800 text-gray-600 dark:text-neutral-400 print:hidden">
                                  {q.unit}
                                </span>
                              )}
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-neutral-100 leading-relaxed print:text-black">
                              {q.question}
                            </p>

                            {/* Internal Choice [OR] Question if present */}
                            {q.or_question && (
                              <div className="pt-1.5 pl-3.5 border-l-2 border-indigo-400 dark:border-indigo-500 space-y-1 mt-1.5">
                                <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 print:text-black tracking-wider">
                                  OR
                                </span>
                                <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-neutral-100 leading-relaxed print:text-black">
                                  {q.or_question}
                                </p>
                              </div>
                            )}
                          </div>

                          <div className="text-right shrink-0">
                            <span className="inline-block px-2 py-0.5 rounded-lg text-[11px] font-bold font-mono bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border border-indigo-200/80 dark:border-indigo-800/60 print:border-black print:bg-transparent print:text-black">
                              [{q.marks} Marks]
                            </span>
                          </div>
                        </div>

                        {/* Model Solution & Scoring Breakdown */}
                        {q.model_solution && (
                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() => toggleSolution(qKey)}
                              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 cursor-pointer print:hidden"
                            >
                              {solOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                              <span>{solOpen ? 'Hide Model Solution' : 'View Model Solution & Marking Key'}</span>
                            </button>

                            {solOpen && (
                              <div className="mt-2.5 p-3.5 rounded-xl bg-white dark:bg-[#0b0d12] border border-indigo-200/70 dark:border-indigo-900/50 shadow-2xs space-y-1.5 print:border-none print:p-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                  Model University Answer &amp; Marking Key ({q.marks} Marks):
                                </p>
                                <div className="text-xs text-gray-800 dark:text-neutral-200 leading-relaxed print:text-black">
                                  <MarkdownRenderer content={q.model_solution} />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* End of Question Paper Footer */}
          <div className="text-center pt-6 border-t border-dashed border-gray-300 dark:border-neutral-800 text-[11px] text-gray-400 dark:text-neutral-500 font-mono uppercase tracking-widest print:text-black">
            &bull;&bull;&bull; END OF QUESTION PAPER &bull;&bull;&bull;
          </div>
        </div>
      </div>
    </div>
  );
}
