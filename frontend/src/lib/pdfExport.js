/**
 * SANKALP AI - Autonomous University Examination Preparation Platform
 * Enterprise-Grade Highly Formatted Native PDF Engine (Powered by jsPDF)
 * 
 * FEATURES:
 * 1. 100% Native Vector PDF: 0% dependency on screenshots/html2canvas. Never blank.
 * 2. Real Grid Tables: Header row with dark fill, white bold text, cell borders,
 *    alternating zebra striping, and automatic multi-line cell wrapping.
 * 3. Structured Headings & Callouts: H1 executive accent banners, H2 underline section
 *    dividers, H3 subheadings, indented bullet lists, and callout quote boxes.
 * 4. Comprehensive Examination Marksheet: Mock test exports include both an Executive
 *    Marksheet Table AND in-depth cards with the student's exact typed answers.
 * 5. Universal Academic Footers: Automated "Page X of Y" and institutional seals.
 */

import { jsPDF } from 'jspdf';

// Page geometry constants (A4 in mm)
const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN_LEFT = 15;
const MARGIN_RIGHT = 15;
const USABLE_WIDTH = PAGE_WIDTH - MARGIN_LEFT - MARGIN_RIGHT; // 180mm
const MAX_Y = 270; // Printable ceiling before page split
const HEADER_START_Y = 16;

/**
 * Strips markdown emphasis symbols while preserving text integrity and converting
 * non-ASCII or LaTeX symbols into clean, 100% PDF-safe Latin text.
 * Prevents jsPDF Helvetica encoding bugs that produce garbage artifacts (e.g. "%¸", "!’", "& ")
 */
export function cleanMarkdownText(str) {
  if (!str) return '';
  let clean = String(str);

  // 1. Remove LaTeX \boxed{...} wrappers
  clean = clean.replace(/\\boxed\{([^{}]*(?:\{[^{}]*\}[^{}]*)*)\}/g, '$1');

  // 2. Normalize LaTeX & Math notations to clean plain ASCII
  clean = clean
    .replace(/\\cdot/g, ' * ')
    .replace(/\\times/g, ' x ')
    .replace(/\\div/g, ' / ')
    .replace(/\\pm/g, ' +/- ')
    .replace(/\\neq/g, ' != ')
    .replace(/\\leq?/g, ' <= ')
    .replace(/\\geq?/g, ' >= ')
    .replace(/\\forall/g, ' for all ')
    .replace(/\\exists/g, ' there exists ')
    .replace(/\\in\b/g, ' in ')
    .replace(/\\notin\b/g, ' not in ')
    .replace(/\\subset\b/g, ' subset of ')
    .replace(/\\subseteq\b/g, ' subset of ')
    .replace(/\\cap\b/g, ' intersect ')
    .replace(/\\cup\b/g, ' union ')
    .replace(/\\rightarrow|\\to\b/g, ' -> ')
    .replace(/\\leftarrow/g, ' <- ')
    .replace(/\\implies/g, ' => ')
    .replace(/\\iff/g, ' <=> ')
    .replace(/\\infty/g, ' inf ')
    .replace(/\\approx/g, ' ~ ')
    .replace(/\\sqrt\{([^}]+)\}/g, 'sqrt($1)')
    .replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, '($1 / $2)')
    .replace(/\\([()[\]{}])/g, '$1');

  // 3. Numbered emojis (Keycap 1️⃣, 2️⃣, etc.) -> Standard numbered labels (Prevents "1þ ã" corruption)
  clean = clean.replace(/([0-9])\uFE0F?\u20E3/g, '$1. ');

  // 4. Academic callout emojis -> clean, elegant ASCII badges (Prevents "Ø<ß¯", "Ø=Ü¡", "Ø=ÜÝ", "&¡")
  clean = clean
    .replace(/💡/g, '[NOTE] ')
    .replace(/🎯/g, '[ANALOGY] ')
    .replace(/🏆/g, '[EXAM SCORING] ')
    .replace(/⚡/g, '[EXAM TIP] ')
    .replace(/📌/g, '[KEY POINT] ')
    .replace(/🔥/g, '[IMPORTANT] ')
    .replace(/🔍/g, '[OVERVIEW] ')
    .replace(/[✅✔️✓]/g, '[OK]')
    .replace(/[❌✖️✗]/g, '[X]')
    .replace(/[⚠️⚠]/g, '[!]')
    .replace(/[⭐🌟]/g, '[*]')
    .replace(/📝/g, '[NOTE] ')
    .replace(/📖/g, '[BOOK] ')
    .replace(/🎓/g, '[ACADEMIC] ')
    .replace(/[⏱️⏳]/g, '[TIME] ')
    .replace(/📊/g, '[CHART] ')
    .replace(/[❓❔]/g, '[?]')
    .replace(/❗/g, '[!]');

  // 5. Aggressively strip all remaining emojis and surrogate pairs
  clean = clean.replace(/[\u{1F000}-\u{1FAFF}\u{1F300}-\u{1F5FF}\u{1F600}-\u{1F64F}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '');

  // 6. Unicode whitespace normalization (CRITICAL: prevents \u202F turning into ' /' in WinAnsi)
  clean = clean
    .replace(/[\u202F\u00A0\u2000-\u200B\uFEFF]/g, ' ')
    .replace(/[\u200C\u200D\u2060]/g, '');

  // 7. Unicode dashes, hyphens, and quotes
  clean = clean
    .replace(/[\u2010\u2011\u2012\u2013\u2014\u2015\u2212]/g, '-')
    .replace(/[–]/g, '-')
    .replace(/[\u201C\u201D\u201E\u201F«»]/g, '"')
    .replace(/[\u2018\u2019\u201A\u201B‹›`]/g, "'")
    .replace(/…/g, '...');

  // 8. Box-drawing characters (CRITICAL: prevents \u251C turning into '% %' in WinAnsi)
  clean = clean
    .replace(/[─━═┄┅┈┉]/g, '-')
    .replace(/[│┃║┆┇┊┋]/g, '|')
    .replace(/[┌┍┎┏┐┑┒┓└┕┖┗┘┙┚┛├┝┞┟┠┡┢┣┤┥┦┧┨┩┪┫┬┭┮┯┰┱┲┳┴┵┶┷┸┹┺┻┼┽┾┿╀╁╂╃╄╅╆╇╈╉╊╋╭╮╯╰═║╒╓╔╕╖╗╘╙╚╛╜╝╞╟╠╡╢╣╤╥╦╧╨╩╪╫╬]/g, '+')
    .replace(/[╱╲╳╴╵╶╷╸╹╺╻╼╽╾╿]/g, '-');

  // 9. Unicode arrows
  clean = clean
    .replace(/[➔→⇒➜➝➞➟➠➡➢➣➤➥➦➧➨➩➪➫➬➭➮➯➱➲➳➴➵➶➷➸➹➺➻➼➽➾]/g, ' -> ')
    .replace(/[←⇐]/g, ' <- ')
    .replace(/[↔⇔]/g, ' <-> ')
    .replace(/[↑⇑]/g, ' ^ ')
    .replace(/[↓⇓]/g, ' v ')
    .replace(/[▼▽▾▿]/g, ' v ')
    .replace(/[▲△▴▵]/g, ' ^ ')
    .replace(/[►▶▸▹►▻]/g, ' > ')
    .replace(/[◄◀◂◃◄◅]/g, ' < ');

  // 10. Bullets & geometric shapes
  clean = clean
    .replace(/[•●○■□▪▫◆◇◈◉◊◦]/g, '-')
    .replace(/[·]/g, '*')
    .replace(/[≠]/g, '!=')
    .replace(/[≤]/g, '<=')
    .replace(/[≥]/g, '>=')
    .replace(/[±]/g, '+/-')
    .replace(/[×]/g, 'x')
    .replace(/[÷]/g, '/')
    .replace(/[≈]/g, '~')
    .replace(/[≡]/g, '==')
    .replace(/[∞]/g, 'inf');

  // 11. HTML entity decode
  clean = clean
    .replace(/&bull;/gi, '-')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&mdash;/gi, '-')
    .replace(/&ndash;/gi, '-');

  // 12. Clean up markdown bold, italic, code, links
  clean = clean
    .replace(/\*\*\*(.*?)\*\*\*/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/___(.*?)___/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/~~(.*?)~~/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, ''); // Strip leading header hashes if inside paragraphs

  // 13. Clean up stray / corrupt slash artifacts (e.g. " /C", " /Kanetkar", " /1", " /%")
  clean = clean
    .replace(/ \/([0-9A-Za-z%])/g, ' $1')
    .replace(/<=\\([0-9])/g, '<= $1');

  // 14. FINAL INVARIANT: Strict ASCII only (codes 32-126 + newline + tab)
  // Ensures jsPDF Helvetica NEVER drops into 2-byte UTF-16 mode with null bytes and slashes
  clean = clean.replace(/[^\x20-\x7E\t\n]/g, '');

  return clean.trim();
}

/**
 * Parses markdown into structured blocks: h1, h2, h3, h4, table, code, hr, quote, bullet, number_list, text
 */
export function parseMarkdownBlocks(md) {
  if (!md) return [];
  const lines = md.split('\n');
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Code Block Fence (```lang ... ```)
    if (trimmed.startsWith('```')) {
      const lang = trimmed.replace(/^```/, '').trim();
      i++;
      const codeLines = [];
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length && lines[i].trim().startsWith('```')) {
        i++;
      }
      blocks.push({
        type: 'code',
        lang: lang || 'text',
        code: codeLines.join('\n'),
      });
      continue;
    }

    // 2. Horizontal Divider (---, ***, ___)
    if (/^([-*_]){3,}$/.test(trimmed)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // 3. Table Detection (| Header 1 | Header 2 |)
    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      const tableLines = [];
      while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      if (tableLines.length >= 2) {
        const rawHeaders = tableLines[0].split('|').map((c) => cleanMarkdownText(c.trim()));
        const headers = rawHeaders.filter((_, idx) => idx > 0 && idx < rawHeaders.length - 1);
        const rows = [];
        const startRow = tableLines[1].includes('---') ? 2 : 1;
        for (let r = startRow; r < tableLines.length; r++) {
          const rawCells = tableLines[r].split('|').map((c) => cleanMarkdownText(c.trim()));
          const cells = rawCells.filter((_, idx) => idx > 0 && idx < rawCells.length - 1);
          if (cells.length > 0) rows.push(cells);
        }
        if (headers.length > 0) {
          blocks.push({ type: 'table', headers, rows });
          continue;
        }
      }
    }

    // 4. Multi-line Blockquotes (> Quote text)
    if (trimmed.startsWith('>')) {
      const quoteLines = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s*/, ''));
        i++;
      }
      blocks.push({ type: 'quote', text: quoteLines.join(' ') });
      continue;
    }

    // 5. Headings & Lists
    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', text: trimmed.replace(/^#\s+/, '') });
    } else if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', text: trimmed.replace(/^##\s+/, '') });
    } else if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', text: trimmed.replace(/^###\s+/, '') });
    } else if (trimmed.startsWith('#### ') || trimmed.startsWith('##### ') || trimmed.startsWith('###### ')) {
      blocks.push({ type: 'h4', text: trimmed.replace(/^#{4,6}\s+/, '') });
    } else if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      blocks.push({ type: 'bullet', text: trimmed.replace(/^[-*]\s+/, '') });
    } else if (/^(\d+)\.\s+/.test(trimmed)) {
      const match = trimmed.match(/^(\d+)\.\s+/);
      blocks.push({
        type: 'number_list',
        index: match ? match[1] : '1',
        text: trimmed.replace(/^\d+\.\s+/, ''),
      });
    } else {
      blocks.push({ type: 'text', text: trimmed });
    }
    i++;
  }
  return blocks;
}

/**
 * Draws an authentic grid table with auto-balanced columns, wrapped text, and alternating row stripes
 */
export function drawPdfTable(doc, headers, rows, startY, customWidths = null) {
  const marginX = MARGIN_LEFT;
  const totalW = USABLE_WIDTH;
  const numCols = headers.length;
  if (numCols === 0) return startY;

  let widths = customWidths;
  if (!widths || widths.length !== numCols) {
    const colLengths = headers.map((h, c) => {
      let maxLen = String(h || '').length;
      for (let r = 0; r < Math.min(rows.length, 12); r++) {
        const cell = String(rows[r]?.[c] || '');
        if (cell.length > maxLen) maxLen = cell.length;
      }
      return Math.max(12, Math.min(maxLen, 90));
    });

    const sumLengths = colLengths.reduce((a, b) => a + b, 0);
    const minW = Math.max(16, Math.floor(totalW / (numCols * 2)));
    widths = colLengths.map((len) => (len / sumLengths) * totalW);

    let underMinTotal = 0;
    let overMinTotal = 0;
    for (let c = 0; c < numCols; c++) {
      if (widths[c] < minW) {
        underMinTotal += (minW - widths[c]);
        widths[c] = minW;
      } else {
        overMinTotal += widths[c];
      }
    }
    if (underMinTotal > 0 && overMinTotal > 0) {
      for (let c = 0; c < numCols; c++) {
        if (widths[c] > minW) {
          widths[c] -= underMinTotal * (widths[c] / overMinTotal);
        }
      }
    }
  }

  let y = startY;

  // Check if header fits on current page
  if (y + 16 > MAX_Y) {
    doc.addPage();
    y = HEADER_START_Y + 6;
  }

  // Header Row
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(marginX, y, totalW, 8.5, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);

  let currentX = marginX;
  for (let c = 0; c < numCols; c++) {
    const colW = widths[c] || totalW / numCols;
    const hText = cleanMarkdownText(String(headers[c] || ''));
    let safeH = hText;
    while (safeH.length > 3 && doc.getTextWidth(safeH) > colW - 5) {
      safeH = safeH.substring(0, safeH.length - 4) + '...';
    }
    doc.text(safeH, currentX + 3, y + 5.5);
    currentX += colW;
  }
  y += 8.5;

  // Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);

  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];

    let maxLines = 1;
    const cellLines = [];
    for (let c = 0; c < numCols; c++) {
      const colW = widths[c] || totalW / numCols;
      const val = cleanMarkdownText(String(row[c] || ''));
      const rawLines = doc.splitTextToSize(val, colW - 6);
      const safeLines = rawLines.map((l) => {
        let line = l;
        while (line.length > 3 && doc.getTextWidth(line) > colW - 5) {
          line = line.substring(0, line.length - 4) + '...';
        }
        return line;
      });
      cellLines.push(safeLines);
      if (safeLines.length > maxLines) maxLines = safeLines.length;
    }
    const rowH = Math.max(7, maxLines * 4 + 3);

    // Page split check
    if (y + rowH > MAX_Y) {
      doc.addPage();
      y = HEADER_START_Y + 6;

      // Re-draw header on new page for table continuity
      doc.setFillColor(15, 23, 42);
      doc.rect(marginX, y, totalW, 8.5, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(255, 255, 255);
      let hX = marginX;
      for (let c = 0; c < numCols; c++) {
        const colW = widths[c] || totalW / numCols;
        const hText = cleanMarkdownText(String(headers[c] || ''));
        let safeH = hText;
        while (safeH.length > 3 && doc.getTextWidth(safeH) > colW - 5) {
          safeH = safeH.substring(0, safeH.length - 4) + '...';
        }
        doc.text(safeH, hX + 3, y + 5.5);
        hX += colW;
      }
      y += 8.5;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
    }

    // Zebra striping
    if (r % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(marginX, y, totalW, rowH, 'F');
    }

    // Cell text
    doc.setTextColor(30, 41, 59);
    let cellX = marginX;
    for (let c = 0; c < numCols; c++) {
      const colW = widths[c] || totalW / numCols;
      const lines = cellLines[c];
      let lineY = y + 4.5;
      for (let l of lines) {
        doc.text(l, cellX + 3, lineY);
        lineY += 4;
      }
      cellX += colW;
    }

    // Bottom border
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.25);
    doc.line(marginX, y + rowH, marginX + totalW, y + rowH);

    y += rowH;
  }

  // Outer border
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.rect(marginX, startY, totalW, y - startY, 'D');

  return y;
}

/**
 * Render structured markdown blocks with rich typography
 */
export function renderFormattedBlocks(doc, blocks, startY) {
  let y = startY;

  for (let idx = 0; idx < blocks.length; idx++) {
    const block = blocks[idx];

    switch (block.type) {
      case 'h1': {
        const h1Lines = doc.splitTextToSize(cleanMarkdownText(block.text), USABLE_WIDTH - 12);
        const h1Height = Math.max(9.5, h1Lines.length * 4.8 + 4.5);
        if (y + h1Height + 3 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setFillColor(241, 245, 249); // slate-100 banner
        doc.rect(MARGIN_LEFT, y, USABLE_WIDTH, h1Height, 'F');
        doc.setFillColor(15, 23, 42); // slate-900 left accent bar
        doc.rect(MARGIN_LEFT, y, 3, h1Height, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.setTextColor(15, 23, 42);
        let h1Y = y + 5.5;
        for (let l of h1Lines) {
          doc.text(l, MARGIN_LEFT + 6, h1Y);
          h1Y += 4.8;
        }
        y += h1Height + 4;
        break;
      }

      case 'h2': {
        const h2Lines = doc.splitTextToSize(cleanMarkdownText(block.text), USABLE_WIDTH);
        const h2Height = h2Lines.length * 4.5 + 4;
        if (y + h2Height + 3 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(30, 41, 59);
        let h2Y = y + 4;
        for (let l of h2Lines) {
          doc.text(l, MARGIN_LEFT, h2Y);
          h2Y += 4.5;
        }

        doc.setDrawColor(203, 213, 225);
        doc.setLineWidth(0.3);
        doc.line(MARGIN_LEFT, h2Y - 1, MARGIN_LEFT + USABLE_WIDTH, h2Y - 1);
        y = h2Y + 3.5;
        break;
      }

      case 'h3': {
        const h3Lines = doc.splitTextToSize(cleanMarkdownText(block.text), USABLE_WIDTH - 8);
        const h3Height = h3Lines.length * 4.2 + 2;
        if (y + h3Height + 2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        // Sleek vector square bullet
        doc.setFillColor(99, 102, 241); // indigo-500
        doc.rect(MARGIN_LEFT, y + 1.2, 2, 2, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(51, 65, 85);
        let h3Y = y + 3.5;
        for (let l of h3Lines) {
          doc.text(l, MARGIN_LEFT + 4.5, h3Y);
          h3Y += 4.2;
        }
        y = h3Y + 2;
        break;
      }

      case 'h4': {
        const h4Lines = doc.splitTextToSize(cleanMarkdownText(block.text), USABLE_WIDTH - 6);
        const h4Height = h4Lines.length * 4 + 2;
        if (y + h4Height + 2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setFillColor(100, 116, 139); // slate-500 dot
        doc.circle(MARGIN_LEFT + 2, y + 2, 0.6, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(71, 85, 105);
        let h4Y = y + 3.2;
        for (let l of h4Lines) {
          doc.text(l, MARGIN_LEFT + 4.5, h4Y);
          h4Y += 4;
        }
        y = h4Y + 1.5;
        break;
      }

      case 'table': {
        y = drawPdfTable(doc, block.headers, block.rows, y);
        y += 5.5;
        break;
      }

      case 'code': {
        const lowerLang = (block.lang || '').toLowerCase();
        const isDiagramBlock =
          lowerLang === 'svg' ||
          lowerLang === 'mermaid' ||
          /^\s*<svg\b/i.test(block.code || '');

        if (isDiagramBlock) {
          if (y + 18 > MAX_Y) {
            doc.addPage();
            y = HEADER_START_Y + 6;
          }
          const titleMatch = (block.code || '').match(/<title[^>]*>([^<]{2,80})<\/title>/i);
          const figTitle = titleMatch?.[1]?.trim() || `${lowerLang === 'mermaid' ? 'Mermaid Flowchart / Schema' : 'Vector Architecture Diagram'}`;
          doc.setFillColor(239, 246, 255);
          doc.setDrawColor(147, 197, 253);
          doc.setLineWidth(0.35);
          doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 14, 1.5, 1.5, 'FD');
          doc.setFillColor(2, 132, 199);
          doc.rect(MARGIN_LEFT, y, 2.5, 14, 'F');
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8.2);
          doc.setTextColor(3, 105, 161);
          doc.text(`TEXTBOOK GRAPHICAL DIAGRAM: ${cleanMarkdownText(figTitle).slice(0, 72)}`, MARGIN_LEFT + 6, y + 5.8);
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(51, 65, 85);
          doc.text('Interactive vector diagram available in SANKALP AI Mentor (zoom & PNG/SVG download enabled).', MARGIN_LEFT + 6, y + 10.8);
          y += 18;
          break;
        }

        const codeLines = block.code.split('\n');
        doc.setFont('courier', 'normal');
        doc.setFontSize(7.5);

        const wrappedLines = [];
        for (let cl of codeLines) {
          const cleanCl = cleanMarkdownText(cl);
          const split = doc.splitTextToSize(cleanCl, USABLE_WIDTH - 12);
          wrappedLines.push(...split);
        }

        let lineIdx = 0;
        while (lineIdx < wrappedLines.length) {
          if (y + 14 > MAX_Y) {
            doc.addPage();
            y = HEADER_START_Y + 6;
          }

          const availableH = MAX_Y - y;
          const maxLinesOnThisPage = Math.max(2, Math.floor((availableH - 8) / 3.6));
          const linesToDraw = wrappedLines.slice(lineIdx, lineIdx + maxLinesOnThisPage);
          const boxH = linesToDraw.length * 3.6 + 6;

          doc.setFillColor(248, 250, 252); // slate-50
          doc.setDrawColor(203, 213, 225); // slate-300
          doc.setLineWidth(0.3);
          doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, boxH, 1.5, 1.5, 'FD');

          doc.setFillColor(71, 85, 105); // slate-600 left accent
          doc.rect(MARGIN_LEFT, y, 2.5, boxH, 'F');

          if (lineIdx === 0 && block.lang && block.lang !== 'text') {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(6.5);
            doc.setTextColor(148, 163, 184);
            doc.text(block.lang.toUpperCase(), MARGIN_LEFT + USABLE_WIDTH - 4, y + 4.5, { align: 'right' });
          }

          doc.setFont('courier', 'normal');
          doc.setFontSize(7.5);
          doc.setTextColor(15, 23, 42);
          let cY = y + 4.5;
          for (let cl of linesToDraw) {
            doc.text(cl, MARGIN_LEFT + 6, cY);
            cY += 3.6;
          }

          y += boxH + 3.5;
          lineIdx += linesToDraw.length;
        }
        break;
      }

      case 'hr': {
        if (y + 6 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.35);
        doc.line(MARGIN_LEFT, y + 2, MARGIN_LEFT + USABLE_WIDTH, y + 2);
        y += 5;
        break;
      }

      case 'quote': {
        const qLines = doc.splitTextToSize(cleanMarkdownText(block.text), USABLE_WIDTH - 12);
        const qHeight = Math.max(9, qLines.length * 4.2 + 5);
        if (y + qHeight > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }

        doc.setFillColor(248, 250, 252);
        doc.rect(MARGIN_LEFT, y, USABLE_WIDTH, qHeight, 'F');
        doc.setFillColor(99, 102, 241); // indigo-500 accent bar
        doc.rect(MARGIN_LEFT, y, 2.5, qHeight, 'F');

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        let qY = y + 4.5;
        for (let l of qLines) {
          doc.text(l, MARGIN_LEFT + 6, qY);
          qY += 4.2;
        }
        y += qHeight + 4;
        break;
      }

      case 'bullet':
      case 'number_list': {
        const isNum = block.type === 'number_list';
        const bLines = doc.splitTextToSize(cleanMarkdownText(block.text), USABLE_WIDTH - 6);
        if (y + bLines.length * 4.2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }

        if (isNum && block.index) {
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(8);
          doc.setTextColor(99, 102, 241);
          doc.text(`${block.index}.`, MARGIN_LEFT + 1, y + 3.5);
        } else {
          // Native vector circle dot
          doc.setFillColor(99, 102, 241);
          doc.circle(MARGIN_LEFT + 2.5, y + 2.2, 0.65, 'F');
        }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(15, 23, 42);
        let bY = y + 3.5;
        for (let l of bLines) {
          doc.text(l, MARGIN_LEFT + 6, bY);
          bY += 4.2;
        }
        y += bLines.length * 4.2 + 1.5;
        break;
      }

      default: {
        // Normal paragraph text
        const lines = doc.splitTextToSize(cleanMarkdownText(block.text), USABLE_WIDTH);
        if (y + lines.length * 4.2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(30, 41, 59);
        let tY = y + 3.5;
        for (let l of lines) {
          doc.text(l, MARGIN_LEFT, tY);
          tY += 4.2;
        }
        y += lines.length * 4.2 + 2;
        break;
      }
    }
  }

  return y;
}

/**
 * Universal Academic Header
 */
function renderDocumentHeader(doc, title, subtitle, metaText) {
  const cleanTitle = cleanMarkdownText(title);
  const cleanSubtitle = cleanMarkdownText(subtitle);
  const cleanMeta = metaText ? cleanMarkdownText(metaText) : '';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('SANKALP AI | AUTONOMOUS UNIVERSITY EXAMINATION PLATFORM', MARGIN_LEFT, HEADER_START_Y);

  doc.setFontSize(14);
  doc.setTextColor(15, 23, 42);
  doc.text(cleanTitle, MARGIN_LEFT, HEADER_START_Y + 6.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(51, 65, 85);
  doc.text(cleanSubtitle, MARGIN_LEFT, HEADER_START_Y + 12.5);

  if (cleanMeta) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(cleanMeta, MARGIN_LEFT, HEADER_START_Y + 17);
  }

  const dividerY = cleanMeta ? HEADER_START_Y + 20.5 : HEADER_START_Y + 16;
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.5);
  doc.line(MARGIN_LEFT, dividerY, MARGIN_LEFT + USABLE_WIDTH, dividerY);

  return dividerY + 6;
}

/**
 * Universal Page Numbers & Academic Seals
 */
function stampAllPageFooters(doc) {
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.3);
    doc.line(MARGIN_LEFT, 283, MARGIN_LEFT + USABLE_WIDTH, 283);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      'SANKALP AI | St. John\'s College, Agra Curriculum Grounded | Official Examination Document',
      MARGIN_LEFT,
      287.5
    );
    doc.text(`Page ${p} of ${totalPages}`, MARGIN_LEFT + USABLE_WIDTH, 287.5, { align: 'right' });
  }
}

/**
 * Triggers browser file download from an in-memory Blob (works cleanly on mobile & desktop)
 */
export function triggerPdfBlobDownload(blob, filename = 'SANKALP_Report.pdf') {
  if (!blob || typeof document === 'undefined') return false;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 2500);
  return true;
}

/**
 * Builds a clean WhatsApp wa.me share URL with optional recipient phone digits
 */
export function buildWhatsAppDeepLink(summaryText = '', phoneNumber = '') {
  const digits = String(phoneNumber || '').replace(/[^\d]/g, '');
  const base = digits ? `https://wa.me/${digits}` : 'https://wa.me/';
  return `${base}?text=${encodeURIComponent(summaryText || 'SANKALP AI Examination Report (PDF)')}`;
}

/**
 * Checks whether the current browser supports Web Share API Level 2 file sharing
 */
export function canNativeSharePdfFile(file) {
  if (!file || typeof navigator === 'undefined') return false;
  if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return false;
  }
  try {
    return Boolean(navigator.canShare({ files: [file] }));
  } catch {
    return false;
  }
}

/**
 * Finalizes every native jsPDF document cleanly: stamps footers and either saves
 * to disk directly or returns a complete shareable PDF artifact ({ blob, file, filename, title, summaryText }).
 */
function finalizePdfOutput(doc, { filename, title, summaryText = '', returnArtifact = false }) {
  stampAllPageFooters(doc);
  if (!returnArtifact) {
    doc.save(filename);
    return true;
  }
  const blob = doc.output('blob');
  let file = null;
  if (typeof File !== 'undefined') {
    try {
      file = new File([blob], filename, { type: 'application/pdf', lastModified: Date.now() });
    } catch {
      file = null;
    }
  }
  return {
    blob,
    file,
    filename,
    title: cleanMarkdownText(title || 'SANKALP AI Official Report'),
    summaryText: String(summaryText || '').trim(),
  };
}

/**
 * 1. Export Mock Test Scorecard PDF
 * (Includes Executive KPI Card, Official Marksheet Table, and Detailed Student Typed Answer Boxes)
 * 
 * @param {Object} res - Evaluation result object
 * @param {Object} [options]
 * @returns {Promise<boolean|Object>}
 */
export async function exportMockTestScorecardPdf(res, { returnArtifact = false } = {}) {
  if (!res) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeSubject = (res.subjectCode || res.subjectName || 'MockTest').replace(/[^a-zA-Z0-9_\-]/g, '_');
  const filename = `SANKALP_MockExam_${safeSubject}_Grade_${res.grade || 'A'}.pdf`;

  let y = renderDocumentHeader(
    doc,
    'OFFICIAL MOCK EXAMINATION SCORECARD',
    `${res.subjectName || 'Mock Examination'} (${res.subjectCode || 'N/A'})`,
    `Date Evaluated: ${res.date || new Date().toLocaleDateString()} | Duration: ${res.timeTaken || '10:00'} / ${res.totalTime || '10:00'} | Questions: ${res.attempted || 0} Attempted`
  );

  // 1. Executive Score Banner
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 21, 2, 2, 'FD');

  // Big Score Text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text(`${res.totalAwarded} / ${res.totalMaxMarks}`, MARGIN_LEFT + 6, y + 9.5);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`SCORE: ${res.percentage}% TOTAL`, MARGIN_LEFT + 6, y + 15.5);

  // Grade Pill
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(MARGIN_LEFT + 65, y + 4, 18, 13, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text(res.grade || 'A', MARGIN_LEFT + 74, y + 12.5, { align: 'center' });

  // Division Status
  const division =
    res.percentage >= 80
      ? 'Distinction (Honours)'
      : res.percentage >= 60
        ? 'First Division'
        : res.percentage >= 50
          ? 'Second Division'
          : 'Needs Improvement';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(21, 128, 61);
  doc.text(`Status: ${division}`, MARGIN_LEFT + 90, y + 9.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Attempted: ${res.attempted || 0} of ${res.evaluations?.length || 0} Questions`, MARGIN_LEFT + 90, y + 15.5);

  y += 26;

  // 2. Official Examination Marksheet Grid Table
  const evaluations = res.evaluations || [];
  if (evaluations.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('I. UNIVERSITY SUMMARY MARKSHEET TABLE', MARGIN_LEFT, y);
    y += 4.5;

    const tableHeaders = ['Q#', 'Examination Question / Topic Preview', 'Max', 'Awarded', 'Performance'];
    const tableRows = evaluations.map((ev, idx) => {
      const qSnippet = cleanMarkdownText(ev.question || '');
      const shortQ = qSnippet.length > 60 ? qSnippet.substring(0, 57) + '...' : qSnippet;
      const pct = Math.round(((ev.awarded || 0) / (ev.maxMarks || 10)) * 100);
      const perf = pct >= 80 ? 'Distinction' : pct >= 60 ? 'First Div' : pct >= 40 ? 'Pass' : 'Needs Review';
      return [
        `Q${idx + 1}`,
        shortQ,
        `${ev.maxMarks || 10}`,
        `${ev.awarded || 0}`,
        perf,
      ];
    });

    y = drawPdfTable(doc, tableHeaders, tableRows, y, [14, 90, 22, 24, 30]);
    y += 7;
  }

  // 3. Detailed Question Breakdown with Student Typed Answers & Rubrics
  if (y + 16 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('II. DETAILED QUESTION SCRUTINY, STUDENT TYPED RESPONSES & MODEL ANSWERS', MARGIN_LEFT, y);
  y += 5;

  for (let idx = 0; idx < evaluations.length; idx++) {
    const ev = evaluations[idx];

    const questionLines = doc.splitTextToSize(cleanMarkdownText(ev.question || ''), USABLE_WIDTH - 12);
    const answerLines = doc.splitTextToSize(cleanMarkdownText(ev.studentAnswer || 'Unattempted'), USABLE_WIDTH - 16);
    const feedbackLines = doc.splitTextToSize(cleanMarkdownText(ev.feedback || ''), USABLE_WIDTH - 16);
    const modelAnswerLines = ev.modelAnswer ? doc.splitTextToSize(cleanMarkdownText(ev.modelAnswer), USABLE_WIDTH - 16) : [];

    const estimatedBoxHeight =
      14 +
      questionLines.length * 4.2 +
      12 +
      answerLines.length * 4 +
      12 +
      feedbackLines.length * 4 +
      (modelAnswerLines.length ? 12 + modelAnswerLines.length * 4 : 0);

    if (y + estimatedBoxHeight > MAX_Y) {
      doc.addPage();
      y = HEADER_START_Y + 6;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Scorecard Continued - Question ${idx + 1}`, MARGIN_LEFT, y);
      y += 6;
    }

    const boxStartY = y;

    // Question header strip
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 8, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(`QUESTION ${idx + 1} (${ev.maxMarks || 10} MARKS)`, MARGIN_LEFT + 4, y + 5.5);

    const isPassing = (ev.awarded || 0) > 0;
    doc.setTextColor(isPassing ? 21 : 185, isPassing ? 128 : 28, isPassing ? 61 : 28);
    doc.text(`Awarded: ${ev.awarded || 0} / ${ev.maxMarks || 10} Marks`, MARGIN_LEFT + USABLE_WIDTH - 4, y + 5.5, { align: 'right' });

    y += 11.5;

    // Question Text
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    for (let l of questionLines) {
      doc.text(l, MARGIN_LEFT + 4, y);
      y += 4.2;
    }
    y += 2;

    // 1. Student Typed Answer Box
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    const ansBoxH = Math.max(12, 7.5 + answerLines.length * 4);
    doc.roundedRect(MARGIN_LEFT + 4, y, USABLE_WIDTH - 8, ansBoxH, 1, 1, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text("STUDENT'S SUBMITTED ANSWER:", MARGIN_LEFT + 7, y + 5);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(15, 23, 42);
    let ansY = y + 9.5;
    for (let l of answerLines) {
      doc.text(l, MARGIN_LEFT + 7, ansY);
      ansY += 4;
    }
    y += ansBoxH + 3;

    // 2. SANKALP AI Rubric Assessment
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    const fbBoxH = Math.max(12, 7.5 + feedbackLines.length * 4);
    doc.roundedRect(MARGIN_LEFT + 4, y, USABLE_WIDTH - 8, fbBoxH, 1, 1, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('SANKALP AI RUBRIC ASSESSMENT:', MARGIN_LEFT + 7, y + 5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    let fbY = y + 9.5;
    for (let l of feedbackLines) {
      doc.text(l, MARGIN_LEFT + 7, fbY);
      fbY += 4;
    }
    y += fbBoxH + 3;

    // 3. Model University Answer
    if (modelAnswerLines.length) {
      doc.setFillColor(240, 253, 244);
      doc.setDrawColor(187, 247, 208);
      const modelBoxH = Math.max(12, 7.5 + modelAnswerLines.length * 4);
      doc.roundedRect(MARGIN_LEFT + 4, y, USABLE_WIDTH - 8, modelBoxH, 1, 1, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(21, 128, 61);
      doc.text('MODEL UNIVERSITY ANSWER / KEY SCORING CONCEPTS:', MARGIN_LEFT + 7, y + 5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(6, 95, 70);
      let mY = y + 9.5;
      for (let l of modelAnswerLines) {
        doc.text(l, MARGIN_LEFT + 7, mY);
        mY += 4;
      }
      y += modelBoxH + 3;
    }

    // Outer card border
    const totalCardHeight = y - boxStartY;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.4);
    doc.roundedRect(MARGIN_LEFT, boxStartY, USABLE_WIDTH, totalCardHeight, 2, 2, 'D');

    y += 6.5;
  }

  const divisionSummary =
    res.percentage >= 80
      ? 'Distinction (Honours)'
      : res.percentage >= 60
        ? 'First Division'
        : res.percentage >= 50
          ? 'Second Division'
          : 'Needs Improvement';

  const mockSummaryText = [
    `*SANKALP AI - Mock Examination Scorecard*`,
    `Subject: ${res.subjectName || 'Mock Examination'} (${res.subjectCode || 'N/A'})`,
    `Score: ${res.totalAwarded} / ${res.totalMaxMarks} (${res.percentage}%) | Grade: ${res.grade || 'A'}`,
    `Status: ${divisionSummary}`,
    `Attempted: ${res.attempted || 0} / ${evaluations.length} Questions | Time: ${res.timeTaken || 'N/A'}`,
    ``,
    `Attached: Official Vector PDF Scorecard (${filename})`,
  ].join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: `${res.subjectName || 'Mock Examination'} Scorecard`,
    summaryText: mockSummaryText,
    returnArtifact,
  });
}

/**
 * 2. Export Official Oral Viva Voce Scorecard PDF
 * (Executive Summary, Marks Table, Spoken Transcripts, Examiner Feedback & Model Answers)
 * 
 * @param {Object} options
 * @returns {Promise<boolean|Object>}
 */
export async function exportVivaScorecardPdf({
  finalReport,
  vivaHistory = [],
  selectedSubject = null,
  selectedCourse = null,
  language = 'English',
  persona = 'Strict University External Examiner',
  returnArtifact = false,
}) {
  if (!finalReport) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const subjectName = selectedSubject?.name || 'General Subject';
  const subjectCode = selectedSubject?.code || 'N/A';
  const safeSubject = (subjectCode || subjectName).replace(/[^a-zA-Z0-9_\-]/g, '_');
  const filename = `SANKALP_VivaVoce_Scorecard_${safeSubject}_${new Date().toISOString().split('T')[0]}.pdf`;

  let y = renderDocumentHeader(
    doc,
    'OFFICIAL ORAL VIVA VOCE EXAMINATION SCORECARD',
    `${subjectName} (${subjectCode}) | ${selectedCourse?.name || 'University Examination'}`,
    `Date Evaluated: ${new Date().toLocaleDateString()} | Examiner Persona: ${persona} | Mode: ${language.toUpperCase()}`
  );

  // 1. Executive Performance Scorecard Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 23, 2, 2, 'FD');

  const calculatedTotal = vivaHistory && vivaHistory.length > 0
    ? vivaHistory.reduce((acc, v) => acc + (Number(v.marks) || 0), 0)
    : finalReport.overall_score || 0;
  const totalScore = Number(Number(calculatedTotal).toFixed(1));
  const maxScore = (vivaHistory.length > 0 ? vivaHistory.length * 5 : finalReport.max_possible_score) || 25;
  const percentage = Math.round((totalScore / maxScore) * 100);

  // Big Score Text
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(15, 23, 42);
  doc.text(`${totalScore} / ${maxScore}`, MARGIN_LEFT + 6, y + 10);

  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`OVERALL SCORE: ${percentage}% TOTAL`, MARGIN_LEFT + 6, y + 16.5);

  // Grade Pill
  doc.setFillColor(15, 23, 42);
  doc.roundedRect(MARGIN_LEFT + 60, y + 4.5, 26, 14, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(255, 255, 255);
  const rawGrade = typeof finalReport.grade === 'string'
    ? finalReport.grade
    : typeof finalReport.grade === 'object' && finalReport.grade?.letter
      ? `${finalReport.grade.letter} ${finalReport.grade.description || ''}`
      : 'Grade A';
  const cleanGrade = String(rawGrade).replace(/^Grade\s+/i, '');
  doc.text(cleanGrade.substring(0, 14), MARGIN_LEFT + 73, y + 13.5, { align: 'center' });

  // Status / Division
  const division =
    percentage >= 75
      ? 'Distinction / Exemplary'
      : percentage >= 60
        ? 'First Division / Competent'
        : percentage >= 50
          ? 'Second Division / Satisfactory'
          : 'Requires Further Preparation';

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(percentage >= 50 ? 21 : 220, percentage >= 50 ? 128 : 38, percentage >= 50 ? 61 : 38);
  doc.text(`Oral Verdict: ${division}`, MARGIN_LEFT + 92, y + 10);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Total Questions Answered: ${vivaHistory.length} Viva Turns`, MARGIN_LEFT + 92, y + 16.5);

  y += 28;

  // Examiner Verdict Callout
  const verdictText = typeof finalReport.verdict === 'string'
    ? finalReport.verdict
    : typeof finalReport.verdict === 'object'
      ? JSON.stringify(finalReport.verdict)
      : '';
  if (verdictText) {
    if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    const verdictLines = doc.splitTextToSize(`"${cleanMarkdownText(verdictText)}"`, USABLE_WIDTH - 14);
    const verdictBoxH = 8 + verdictLines.length * 4.2;
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, verdictBoxH, 1.5, 1.5, 'FD');
    doc.setFillColor(99, 102, 241);
    doc.rect(MARGIN_LEFT, y, 2.5, verdictBoxH, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text('OFFICIAL EXTERNAL EXAMINER REMARKS:', MARGIN_LEFT + 6, y + 5);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    let vY = y + 9.5;
    for (let l of verdictLines) {
      doc.text(l, MARGIN_LEFT + 6, vY);
      vY += 4.2;
    }
    y += verdictBoxH + 5;
  }

  // 2. Official Viva Voce Questions Summary Marksheet Table
  if (vivaHistory && vivaHistory.length > 0) {
    if (y + 20 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('I. ORAL VIVA MARKSHEET SUMMARY TABLE', MARGIN_LEFT, y);
    y += 4.5;

    const tableHeaders = ['Q#', 'Viva Examination Question', 'Max', 'Marks', 'Rating'];
    const tableRows = vivaHistory.map((v, idx) => {
      const qText = cleanMarkdownText(v.question || '');
      const shortQ = qText.length > 60 ? qText.substring(0, 57) + '...' : qText;
      const m = Number(v.marks) || 0;
      const rating = m >= 4.5 ? 'Excellent' : m >= 3.5 ? 'Good' : m >= 2.5 ? 'Average' : 'Needs Work';
      return [
        `Q${idx + 1}`,
        shortQ,
        '5',
        `${m}`,
        rating,
      ];
    });

    y = drawPdfTable(doc, tableHeaders, tableRows, y, [14, 96, 20, 22, 28]);
    y += 7;
  }

  // 3. Question-by-Question Review with Spoken Answer, Feedback & Model Answer
  if (y + 16 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('II. QUESTION-BY-QUESTION SCRUTINY, CANDIDATE TRANSCRIPT & MODEL ANSWERS', MARGIN_LEFT, y);
  y += 5;

  for (let idx = 0; idx < vivaHistory.length; idx++) {
    const v = vivaHistory[idx];
    const qLines = doc.splitTextToSize(cleanMarkdownText(v.question || ''), USABLE_WIDTH - 12);
    const ansLines = doc.splitTextToSize(v.answer ? `"${cleanMarkdownText(v.answer)}"` : '"Unattempted / No response recorded"', USABLE_WIDTH - 16);
    const fbLines = doc.splitTextToSize(cleanMarkdownText(v.feedback || 'Evaluated against prescribed syllabus.'), USABLE_WIDTH - 16);
    const modelAnsLines = v.modelAnswer ? doc.splitTextToSize(cleanMarkdownText(v.modelAnswer), USABLE_WIDTH - 16) : [];

    const estimatedBoxH =
      12 +
      qLines.length * 4.2 +
      10 +
      ansLines.length * 4 +
      10 +
      fbLines.length * 4 +
      (modelAnsLines.length ? 10 + modelAnsLines.length * 4 : 0);

    if (y + estimatedBoxH > MAX_Y) {
      doc.addPage();
      y = HEADER_START_Y + 6;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 116, 139);
      doc.text(`Viva Voce Transcript Continued - Question ${idx + 1}`, MARGIN_LEFT, y);
      y += 6;
    }

    // Header Strip for Question
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.3);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 8, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(`VIVA QUESTION ${idx + 1} (5 MARKS)`, MARGIN_LEFT + 4, y + 5.5);

    const m = Number(v.marks) || 0;
    doc.setTextColor(m >= 3 ? 21 : 185, m >= 3 ? 128 : 28, m >= 3 ? 61 : 28);
    doc.text(`Score: ${m} / 5 Marks`, MARGIN_LEFT + USABLE_WIDTH - 4, y + 5.5, { align: 'right' });
    y += 11.5;

    // Question
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    for (let l of qLines) {
      doc.text(l, MARGIN_LEFT + 4, y);
      y += 4.2;
    }
    y += 2;

    // Candidate Spoken Transcript
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(71, 85, 105);
    doc.text('CANDIDATE SPOKEN TRANSCRIPT:', MARGIN_LEFT + 4, y);
    y += 3.5;

    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    const ansBoxH = ansLines.length * 4 + 3;
    doc.roundedRect(MARGIN_LEFT + 4, y, USABLE_WIDTH - 8, ansBoxH, 1, 1, 'FD');
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    let ansY = y + 4;
    for (let l of ansLines) {
      doc.text(l, MARGIN_LEFT + 7, ansY);
      ansY += 4;
    }
    y += ansBoxH + 3.5;

    // Examiner Feedback
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.5);
    doc.setTextColor(180, 83, 9); // Amber
    doc.text('EXAMINER EVALUATION & FEEDBACK:', MARGIN_LEFT + 4, y);
    y += 3.5;

    doc.setFillColor(254, 252, 232); // amber-50
    doc.setDrawColor(254, 240, 138); // amber-200
    const fbBoxH = fbLines.length * 4 + 3;
    doc.roundedRect(MARGIN_LEFT + 4, y, USABLE_WIDTH - 8, fbBoxH, 1, 1, 'FD');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(113, 63, 18);
    let fbY = y + 4;
    for (let l of fbLines) {
      doc.text(l, MARGIN_LEFT + 7, fbY);
      fbY += 4;
    }
    y += fbBoxH + 3.5;

    // Ideal Viva Answer
    if (modelAnsLines.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.setTextColor(21, 128, 61); // Emerald
      doc.text('IDEAL UNIVERSITY VIVA ANSWER (MODEL SOLUTION):', MARGIN_LEFT + 4, y);
      y += 3.5;

      doc.setFillColor(240, 253, 244); // emerald-50
      doc.setDrawColor(187, 247, 208); // emerald-200
      const modelBoxH = modelAnsLines.length * 4 + 3;
      doc.roundedRect(MARGIN_LEFT + 4, y, USABLE_WIDTH - 8, modelBoxH, 1, 1, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(20, 83, 45);
      let mY = y + 4;
      for (let l of modelAnsLines) {
        doc.text(l, MARGIN_LEFT + 7, mY);
        mY += 4;
      }
      y += modelBoxH + 4;
    }

    y += 3;
  }

  // 4. Strengths & Weaknesses Checklist
  const rawStrengths = Array.isArray(finalReport.strengths)
    ? finalReport.strengths
    : typeof finalReport.strengths === 'string'
      ? [finalReport.strengths]
      : [];
  const rawWeaknesses = Array.isArray(finalReport.weaknesses)
    ? finalReport.weaknesses
    : typeof finalReport.weaknesses === 'string'
      ? [finalReport.weaknesses]
      : [];
  const rawTrapQuestions = Array.isArray(finalReport.examiner_trap_questions)
    ? finalReport.examiner_trap_questions
    : typeof finalReport.examiner_trap_questions === 'string'
      ? [finalReport.examiner_trap_questions]
      : [];

  if (rawStrengths.length > 0 || rawWeaknesses.length > 0) {
    if (y + 35 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('III. ORAL COMPETENCY CHECKLIST: STRENGTHS & REVISION TARGETS', MARGIN_LEFT, y);
    y += 5;

    // Strengths
    if (rawStrengths.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(21, 128, 61);
      doc.text('Demonstrated Strengths:', MARGIN_LEFT, y);
      y += 4.5;
      for (let s of rawStrengths) {
        const cleanS = cleanMarkdownText(s);
        const sLines = doc.splitTextToSize(cleanS, USABLE_WIDTH - 8);
        if (y + sLines.length * 4.2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setFillColor(21, 128, 61); // emerald green vector dot
        doc.circle(MARGIN_LEFT + 2.5, y + 2, 0.65, 'F');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        for (let l of sLines) {
          doc.text(l, MARGIN_LEFT + 5.5, y);
          y += 4.2;
        }
      }
      y += 2;
    }

    // Weaknesses / Revise
    if (rawWeaknesses.length > 0) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(180, 83, 9);
      doc.text('Concepts to Revise Before University Oral Viva Exam:', MARGIN_LEFT, y);
      y += 4.5;
      for (let w of rawWeaknesses) {
        const cleanW = cleanMarkdownText(w);
        const wLines = doc.splitTextToSize(cleanW, USABLE_WIDTH - 8);
        if (y + wLines.length * 4.2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setFillColor(180, 83, 9); // amber vector dot
        doc.circle(MARGIN_LEFT + 2.5, y + 2, 0.65, 'F');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(15, 23, 42);
        for (let l of wLines) {
          doc.text(l, MARGIN_LEFT + 5.5, y);
          y += 4.2;
        }
      }
      y += 2;
    }

    // Trap Questions
    if (rawTrapQuestions.length > 0) {
      if (y + 20 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(190, 18, 60); // rose-700
      doc.text('Top Examiner Trap Questions in This Subject:', MARGIN_LEFT, y);
      y += 4.5;
      for (let idx = 0; idx < rawTrapQuestions.length; idx++) {
        const tq = rawTrapQuestions[idx];
        const tLines = doc.splitTextToSize(`${idx + 1}.  ${cleanMarkdownText(tq)}`, USABLE_WIDTH - 4);
        if (y + tLines.length * 4.2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(30, 41, 59);
        for (let l of tLines) {
          doc.text(l, MARGIN_LEFT + 2, y);
          y += 4.2;
        }
      }
    }
  }

  const strengthsList = Array.isArray(finalReport.strengths) ? finalReport.strengths.slice(0, 3) : [];
  const weaknessesList = Array.isArray(finalReport.weaknesses) ? finalReport.weaknesses.slice(0, 3) : [];
  const vivaCalculatedTotal = vivaHistory && vivaHistory.length > 0
    ? Number(vivaHistory.reduce((acc, v) => acc + (Number(v.marks) || 0), 0).toFixed(1))
    : finalReport.overall_score || 0;
  const vivaMaxScore = (vivaHistory.length > 0 ? vivaHistory.length * 5 : finalReport.max_possible_score) || 25;
  const vivaPct = Math.round((vivaCalculatedTotal / Math.max(1, vivaMaxScore)) * 100);
  const rawVivaGrade = typeof finalReport.grade === 'string'
    ? finalReport.grade
    : typeof finalReport.grade === 'object' && finalReport.grade?.letter
      ? `${finalReport.grade.letter} ${finalReport.grade.description || ''}`.trim()
      : 'Grade A';
  const vivaVerdictText = typeof finalReport.verdict === 'string' ? finalReport.verdict : '';

  const vivaSummaryLines = [
    `*SANKALP AI - Official Oral Viva Scorecard*`,
    `Subject: ${subjectName} (${subjectCode})`,
    `Score: ${vivaCalculatedTotal} / ${vivaMaxScore} (${vivaPct}%) | Grade: ${rawVivaGrade}`,
    vivaVerdictText ? `Examiner Verdict: "${cleanMarkdownText(vivaVerdictText)}"` : '',
    strengthsList.length ? `Strengths: ${strengthsList.map((s) => cleanMarkdownText(s)).join('; ')}` : '',
    weaknessesList.length ? `Revise Next: ${weaknessesList.map((w) => cleanMarkdownText(w)).join('; ')}` : '',
    ``,
    `Attached: Official Vector PDF Scorecard (${filename})`,
  ].filter(Boolean);

  return finalizePdfOutput(doc, {
    filename,
    title: `${subjectName} Oral Viva Scorecard`,
    summaryText: vivaSummaryLines.join('\n'),
    returnArtifact,
  });
}

/**
 * 3. Export Revision Notes, Definitions, Checklist & Flashcards PDF
 * (Parses markdown into authentic H1/H2/H3 banners, real tables, callouts, and flashcards)
 * 
 * @param {Object} options
 * @returns {Promise<boolean|Object>}
 */
export async function exportRevisionPdf({
  subjectName = 'Subject',
  subjectCode = 'N/A',
  courseName = 'University Exam',
  tabTitle = 'Quick Revision Notes',
  content = '',
  flashcards = [],
  returnArtifact = false,
}) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeSubject = (subjectCode || subjectName || 'Subject').replace(/[^a-zA-Z0-9_\-]/g, '_');
  const safeTab = tabTitle.toLowerCase().replace(/[^a-zA-Z0-9_\-]/g, '_');
  const filename = `SANKALP_${safeSubject}_${safeTab}.pdf`;

  let y = renderDocumentHeader(
    doc,
    tabTitle.toUpperCase(),
    `${subjectName} (${subjectCode})`,
    `Academic Scope: ${courseName} | Generated: ${new Date().toLocaleDateString()}`
  );

  if (flashcards && flashcards.length > 0) {
    // Render Flashcard Cards
    for (let idx = 0; idx < flashcards.length; idx++) {
      const card = flashcards[idx];
      const qLines = doc.splitTextToSize(`Q: ${cleanMarkdownText(card.front || '')}`, USABLE_WIDTH - 12);
      const aLines = doc.splitTextToSize(`Answer: ${cleanMarkdownText(card.back || '')}`, USABLE_WIDTH - 16);
      const cardHeight = 15 + qLines.length * 4.2 + aLines.length * 4 + 5;

      if (y + cardHeight > MAX_Y) {
        doc.addPage();
        y = HEADER_START_Y + 6;
      }

      // Outer Card
      doc.setFillColor(255, 255, 255);
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.35);
      doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, cardHeight, 1.5, 1.5, 'FD');

      // Tag Bar
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      doc.text(`CARD ${idx + 1} | ${(card.tag || 'CONCEPT').toUpperCase()}`, MARGIN_LEFT + 4, y + 5.5);

      // Question
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      let qY = y + 10.5;
      for (let l of qLines) {
        doc.text(l, MARGIN_LEFT + 4, qY);
        qY += 4.2;
      }

      // Answer Box
      const ansBoxY = qY + 1;
      const ansBoxH = 5.5 + aLines.length * 4;
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(MARGIN_LEFT + 4, ansBoxY, USABLE_WIDTH - 8, ansBoxH, 1, 1, 'FD');

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      let aY = ansBoxY + 4.5;
      for (let l of aLines) {
        doc.text(l, MARGIN_LEFT + 7, aY);
        aY += 4;
      }

      y += cardHeight + 4.5;
    }
  } else {
    // Parse Markdown into blocks (H1, H2, H3, real grid tables, callout blocks, lists)
    const blocks = parseMarkdownBlocks(content || '');
    y = renderFormattedBlocks(doc, blocks, y);
  }

  const revSummary = [
    `*SANKALP AI - ${tabTitle}*`,
    `Subject: ${subjectName} (${subjectCode}) | ${courseName}`,
    flashcards?.length ? `Total Flashcards: ${flashcards.length}` : 'High-Yield Exam Revision Document',
    ``,
    `Attached: ${filename}`,
  ].join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: `${subjectName} - ${tabTitle}`,
    summaryText: revSummary,
    returnArtifact,
  });
}

/**
 * 4. Export AI Mentor Transcript PDF
 */
export async function exportMentorChatPdf({
  subjectName = 'General',
  subjectCode = 'N/A',
  messages = [],
  returnArtifact = false,
}) {
  if (!messages || messages.length === 0) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeSubject = (subjectCode || subjectName || 'MentorChat').replace(/[^a-zA-Z0-9_\-]/g, '_');
  const filename = `SANKALP_Mentor_Chat_${safeSubject}_${new Date().toISOString().split('T')[0]}.pdf`;

  let y = renderDocumentHeader(
    doc,
    'UNIVERSITY EXAMINATION MENTORSHIP TRANSCRIPT',
    `${subjectName} (${subjectCode})`,
    `Date: ${new Date().toLocaleDateString()} | Total Messages: ${messages.length}`
  );

  for (let idx = 0; idx < messages.length; idx++) {
    const msg = messages[idx];
    const isUser = msg.role === 'user';

    if (isUser) {
      // Student Question Card
      const qText = cleanMarkdownText(msg.content || '');
      const qLines = doc.splitTextToSize(qText, USABLE_WIDTH - 14);
      const cardHeight = Math.max(15, 9 + qLines.length * 4.2 + 4);

      if (y + cardHeight > MAX_Y) {
        doc.addPage();
        y = HEADER_START_Y + 6;
      }

      // Background & border
      doc.setFillColor(248, 250, 252); // slate-50
      doc.setDrawColor(203, 213, 225); // slate-300
      doc.setLineWidth(0.35);
      doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, cardHeight, 1.5, 1.5, 'FD');

      // Indigo left accent
      doc.setFillColor(79, 70, 229); // indigo-600
      doc.rect(MARGIN_LEFT, y, 3, cardHeight, 'F');

      // Header Tag
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(79, 70, 229);
      doc.text('STUDENT EXAMINATION QUERY', MARGIN_LEFT + 6, y + 5.5);

      // Question body
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      let lineY = y + 10;
      for (let l of qLines) {
        doc.text(l, MARGIN_LEFT + 6, lineY);
        lineY += 4.2;
      }

      y += cardHeight + 6;
    } else {
      // SANKALP AI Academic Mentor Answer
      if (y + 16 > MAX_Y) {
        doc.addPage();
        y = HEADER_START_Y + 6;
      }

      // Header Banner Strip
      doc.setFillColor(240, 253, 244); // emerald-50
      doc.setDrawColor(187, 247, 208); // emerald-200
      doc.setLineWidth(0.35);
      doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 8, 1.5, 1.5, 'FD');

      // Emerald left accent
      doc.setFillColor(21, 128, 61); // emerald-700
      doc.rect(MARGIN_LEFT, y, 3, 8, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(21, 128, 61);
      doc.text('SANKALP AI ACADEMIC MENTOR MODEL ANSWER', MARGIN_LEFT + 6, y + 5.2);
      y += 11;

      // Always parse structured blocks (headings, tables, code blocks, callouts, lists, paragraphs)
      const blocks = parseMarkdownBlocks(msg.content || '');
      y = renderFormattedBlocks(doc, blocks, y);

      // Separation line between question-answer pairs
      if (idx < messages.length - 1) {
        if (y + 6 > MAX_Y) {
          doc.addPage();
          y = HEADER_START_Y + 6;
        }
        doc.setDrawColor(226, 232, 240);
        doc.setLineWidth(0.3);
        doc.line(MARGIN_LEFT, y + 2, MARGIN_LEFT + USABLE_WIDTH, y + 2);
        y += 6;
      }
    }
  }

  const userQuestions = messages.filter((m) => m.role === 'user').length;
  const mentorSummary = [
    `*SANKALP AI - Study Mentor Transcript*`,
    `Subject: ${subjectName} (${subjectCode})`,
    `Questions Covered: ${userQuestions} | Total Messages: ${messages.length}`,
    ``,
    `Attached: ${filename}`,
  ].join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: `${subjectName} AI Mentor Transcript`,
    summaryText: mentorSummary,
    returnArtifact,
  });
}

/**
 * 5. Export Cheatsheet PDF
 */
export async function exportCheatsheetPdf({
  subjectName = 'Examination Subject',
  subjectCode = 'N/A',
  courseName = 'Degree Program',
  semesterName = 'Semester',
  content = '',
  returnArtifact = false,
}) {
  return await exportRevisionPdf({
    subjectName,
    subjectCode,
    courseName: `${courseName} | ${semesterName}`,
    tabTitle: '1-Page Examination Master Cheatsheet',
    content,
    flashcards: [],
    returnArtifact,
  });
}

/**
 * 6. Export Executive Business Case War Room Audit Report PDF
 */
export async function exportBusinessAuditPdf({
  currentCase = null,
  evaluation = null,
  vitals = {},
  decisionHistory = [],
  consequenceHistory = [],
  returnArtifact = false,
}) {
  if (!currentCase || !evaluation) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const companyName = currentCase.company_name || currentCase.case_title || 'Executive Case Simulation';
  const safeCompany = companyName.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 40);
  const filename = `SANKALP_BusinessAudit_${safeCompany}_${new Date().toISOString().split('T')[0]}.pdf`;

  const formatCashInr = (num) => {
    if (typeof num !== 'number') return 'INR 0';
    if (num >= 10000000) return `INR ${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `INR ${(num / 100000).toFixed(1)} L`;
    return `INR ${num.toLocaleString('en-IN')}`;
  };

  let y = renderDocumentHeader(
    doc,
    'EXECUTIVE BOARDROOM CRISIS AUDIT REPORT',
    `${companyName}${currentCase.case_title && currentCase.company_name ? ` - ${currentCase.case_title}` : ''}`,
    `Verdict: ${evaluation.verdict_badge || 'COMPLETED'} | Domain: ${(currentCase.domain || 'Strategy').toUpperCase()} | Date: ${new Date().toLocaleDateString()}`
  );

  // Verdict Banner
  const verdictTitle = cleanMarkdownText(evaluation.survival_verdict || 'Boardroom Evaluation Complete');
  const verdictLines = doc.splitTextToSize(verdictTitle, USABLE_WIDTH - 40);
  const bannerH = Math.max(16, 10 + verdictLines.length * 4.5);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.4);
  doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, bannerH, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('SURVIVAL VERDICT:', MARGIN_LEFT + 5, y + 5.5);

  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  let vY = y + 10.5;
  for (const l of verdictLines) {
    doc.text(l, MARGIN_LEFT + 5, vY);
    vY += 4.5;
  }

  const badgeText = String(evaluation.verdict_badge || 'AUDIT').toUpperCase();
  const isSuccess = badgeText === 'SUCCESS';
  doc.setFillColor(isSuccess ? 21 : 180, isSuccess ? 128 : 83, isSuccess ? 61 : 9);
  doc.roundedRect(MARGIN_LEFT + USABLE_WIDTH - 32, y + 4, 27, 8, 1.5, 1.5, 'F');
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(badgeText, MARGIN_LEFT + USABLE_WIDTH - 18.5, y + 9.2, { align: 'center' });
  y += bannerH + 5;

  // Executive Summary
  if (evaluation.executive_summary) {
    const sumLines = doc.splitTextToSize(cleanMarkdownText(evaluation.executive_summary), USABLE_WIDTH - 8);
    const sumH = 10 + sumLines.length * 4.2;
    if (y + sumH > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, sumH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text('EXECUTIVE SUMMARY:', MARGIN_LEFT + 4, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(30, 41, 59);
    let sY = y + 10;
    for (const l of sumLines) {
      doc.text(l, MARGIN_LEFT + 4, sY);
      sY += 4.2;
    }
    y += sumH + 6;
  }

  // Final Vitals Table
  if (y + 24 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('I. FINAL CORPORATE VITALS SNAPSHOT', MARGIN_LEFT, y);
  y += 4;
  y = drawPdfTable(
    doc,
    ['Cash Reserves', 'Brand Trust', 'Market Share', 'Employee Morale'],
    [[
      formatCashInr(vitals?.cash_reserves ?? 0),
      `${vitals?.brand_trust ?? 0} / 100`,
      `${vitals?.market_share ?? 0}%`,
      `${vitals?.employee_morale ?? 0} / 100`,
    ]],
    y,
    [48, 44, 44, 44]
  );
  y += 6;

  // Critical Thinking Metrics Table
  const metricsEntries = evaluation.critical_thinking_metrics
    ? Object.entries(evaluation.critical_thinking_metrics)
    : [];
  if (metricsEntries.length > 0) {
    if (y + 26 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('II. CRITICAL THINKING & LEADERSHIP SCORECARD', MARGIN_LEFT, y);
    y += 4;
    const mRows = metricsEntries.map(([k, item]) => [
      k.replace(/_/g, ' ').toUpperCase(),
      `${item?.score ?? 0} / 100`,
      `Grade ${item?.grade || 'B'}`,
    ]);
    y = drawPdfTable(doc, ['Competency Dimension', 'Audit Score', 'Grade'], mRows, y, [105, 40, 35]);
    y += 6;
  }

  // Decision History Log
  if (decisionHistory.length > 0) {
    if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('III. STRATEGIC DECISION & CONSEQUENCE LOG', MARGIN_LEFT, y);
    y += 5;

    for (let i = 0; i < decisionHistory.length; i++) {
      const dec = cleanMarkdownText(decisionHistory[i] || '');
      const consObj = consequenceHistory[i];
      const consText = cleanMarkdownText(
        typeof consObj === 'string'
          ? consObj
          : consObj?.narrative || consObj?.market_reaction || consObj?.outcome || ''
      );
      const decLines = doc.splitTextToSize(`Decision: ${dec}`, USABLE_WIDTH - 10);
      const consLines = consText ? doc.splitTextToSize(`Impact: ${consText}`, USABLE_WIDTH - 10) : [];
      const cardH = 10 + decLines.length * 4 + (consLines.length ? consLines.length * 4 + 3 : 0);
      if (y + cardH > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }

      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, cardH, 1.5, 1.5, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      doc.text(`PHASE ${i + 1}`, MARGIN_LEFT + 4, y + 5.5);

      let cy = y + 10;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      for (const l of decLines) {
        doc.text(l, MARGIN_LEFT + 4, cy);
        cy += 4;
      }
      if (consLines.length) {
        cy += 1;
        doc.setTextColor(71, 85, 105);
        for (const l of consLines) {
          doc.text(l, MARGIN_LEFT + 4, cy);
          cy += 4;
        }
      }
      y += cardH + 4;
    }
  }

  // Cognitive Biases & Devil's Advocate
  if (Array.isArray(evaluation.biases_detected) && evaluation.biases_detected.length > 0) {
    if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('IV. COGNITIVE BIASES DETECTED', MARGIN_LEFT, y);
    y += 5;
    for (const b of evaluation.biases_detected) {
      const bLines = doc.splitTextToSize(
        `[${cleanMarkdownText(b.bias_name || 'Bias')}]: ${cleanMarkdownText(b.description || '')}`,
        USABLE_WIDTH - 6
      );
      if (y + bLines.length * 4.2 + 2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(30, 41, 59);
      for (const l of bLines) {
        doc.text(l, MARGIN_LEFT + 2, y);
        y += 4.2;
      }
      y += 2;
    }
    y += 3;
  }

  if (evaluation.devils_advocate) {
    const devLines = doc.splitTextToSize(cleanMarkdownText(evaluation.devils_advocate), USABLE_WIDTH - 10);
    const devH = 10 + devLines.length * 4.2;
    if (y + devH > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, devH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text("DEVIL'S ADVOCATE (ALTERNATE TIMELINE):", MARGIN_LEFT + 4, y + 5.5);
    doc.setFont('helvetica', 'normal');
    let dY = y + 10;
    for (const l of devLines) {
      doc.text(l, MARGIN_LEFT + 4, dY);
      dY += 4.2;
    }
    y += devH + 4;
  }

  const metricSummary = metricsEntries
    .map(([k, item]) => `${k.replace(/_/g, ' ')}: ${item?.score ?? 0}/100 (${item?.grade || 'B'})`)
    .join(' | ');

  const auditSummary = [
    `*SANKALP AI - Business Case Audit Report*`,
    `Case: ${companyName}`,
    `Verdict: ${verdictTitle} [${badgeText}]`,
    `Vitals: Cash ${formatCashInr(vitals?.cash_reserves ?? 0)} | Brand Trust ${vitals?.brand_trust ?? 0}/100 | Market Share ${vitals?.market_share ?? 0}%`,
    metricSummary ? `Metrics: ${metricSummary}` : '',
    ``,
    `Attached: ${filename}`,
  ].filter(Boolean).join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: `${companyName} Boardroom Audit Report`,
    summaryText: auditSummary,
    returnArtifact,
  });
}

/**
 * 7. Export Examination Trend & High-Yield Predictions Report PDF
 */
export async function exportPredictionsReportPdf({
  subjectName = 'Subject',
  subjectCode = 'N/A',
  courseName = 'University Exam',
  summary = '',
  yearsAnalyzed = [],
  predictionsList = [],
  returnArtifact = false,
}) {
  if (!predictionsList || predictionsList.length === 0) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeSubject = (subjectCode || subjectName || 'Predictions').replace(/[^a-zA-Z0-9_\-]/g, '_');
  const filename = `SANKALP_Predictions_${safeSubject}_${new Date().toISOString().split('T')[0]}.pdf`;

  let y = renderDocumentHeader(
    doc,
    'HIGH-YIELD EXAMINATION PREDICTIONS REPORT',
    `${subjectName} (${subjectCode})`,
    `Course: ${courseName}${yearsAnalyzed?.length ? ` | Years Analyzed: ${yearsAnalyzed.join(', ')}` : ''} | Topics: ${predictionsList.length}`
  );

  if (summary) {
    const sumLines = doc.splitTextToSize(cleanMarkdownText(summary), USABLE_WIDTH - 10);
    const sumH = 10 + sumLines.length * 4.2;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, sumH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text('EXAMINATION TREND SUMMARY:', MARGIN_LEFT + 4, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    let sy = y + 10;
    for (const l of sumLines) {
      doc.text(l, MARGIN_LEFT + 4, sy);
      sy += 4.2;
    }
    y += sumH + 6;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('I. PRIORITY FORECAST SUMMARY TABLE', MARGIN_LEFT, y);
  y += 4;

  const tableRows = predictionsList.map((item, idx) => {
    const t = cleanMarkdownText(item.topic_or_question || item.topic || '');
    return [
      `#${idx + 1}`,
      t.length > 62 ? t.slice(0, 59) + '...' : t,
      cleanMarkdownText(item.relevant_unit || item.unit || 'Core Unit').slice(0, 22),
      `${item.suggested_marks || 10}M`,
      cleanMarkdownText(item.confidence_category || item.confidence || 'High').slice(0, 20),
    ];
  });
  y = drawPdfTable(doc, ['#', 'Predicted Topic / Question', 'Unit', 'Marks', 'Confidence'], tableRows, y, [12, 84, 34, 18, 32]);
  y += 6;

  if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('II. DETAILED RATIONALE & SCORING STRATEGY', MARGIN_LEFT, y);
  y += 5;

  for (let i = 0; i < predictionsList.length; i++) {
    const item = predictionsList[i];
    const title = cleanMarkdownText(item.topic_or_question || item.topic || '');
    const reason = cleanMarkdownText(item.reason_for_recommendation || item.reason || '');
    const advice = cleanMarkdownText(item.preparation_advice || item.advice || '');
    const tLines = doc.splitTextToSize(`${i + 1}. ${title} [${item.suggested_marks || 10} Marks]`, USABLE_WIDTH - 8);
    const rLines = reason ? doc.splitTextToSize(`Rationale: ${reason}`, USABLE_WIDTH - 10) : [];
    const aLines = advice ? doc.splitTextToSize(`Scoring Advice: ${advice}`, USABLE_WIDTH - 10) : [];
    const cardH = 8 + tLines.length * 4.2 + rLines.length * 4 + aLines.length * 4 + 4;
    if (y + cardH > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }

    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, cardH, 1.5, 1.5, 'FD');

    let cy = y + 6;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    for (const l of tLines) {
      doc.text(l, MARGIN_LEFT + 4, cy);
      cy += 4.2;
    }
    cy += 1;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    for (const l of rLines) {
      doc.text(l, MARGIN_LEFT + 4, cy);
      cy += 4;
    }
    doc.setTextColor(21, 128, 61);
    for (const l of aLines) {
      doc.text(l, MARGIN_LEFT + 4, cy);
      cy += 4;
    }
    y += cardH + 4;
  }

  const predSummary = [
    `*SANKALP AI - Exam Predictions Report*`,
    `Subject: ${subjectName} (${subjectCode})`,
    `Predicted High-Yield Topics: ${predictionsList.length}`,
    ``,
    `Attached: ${filename}`,
  ].join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: `${subjectName} Predictions Report`,
    summaryText: predSummary,
    returnArtifact,
  });
}

/**
 * 8. Export Master Final Question Paper PDF (with optional Model Solutions)
 */
export async function exportMasterPaperPdf({ paper, includeAnswers = false, returnArtifact = false }) {
  if (!paper) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeTitle = (paper.subject_code || paper.paper_title || 'FinalPaper')
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 42);
  const filename = `SANKALP_MasterPaper_${safeTitle}${includeAnswers ? '_with_Solutions' : ''}.pdf`;

  let y = renderDocumentHeader(
    doc,
    paper.paper_title || 'MODEL UNIVERSITY EXAMINATION PAPER',
    `${paper.subject_name || 'Subject'} (${paper.subject_code || 'N/A'}) | ${paper.course_name || 'Degree Program'}`,
    `Time Allowed: ${paper.duration || '3 Hours'} | Maximum Marks: ${paper.max_marks || 75}${includeAnswers ? ' | WITH MODEL SOLUTIONS' : ''}`
  );

  if (Array.isArray(paper.instructions) && paper.instructions.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(15, 23, 42);
    doc.text('GENERAL INSTRUCTIONS:', MARGIN_LEFT, y);
    y += 4.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(51, 65, 85);
    paper.instructions.forEach((ins, idx) => {
      const iLines = doc.splitTextToSize(`${idx + 1}. ${cleanMarkdownText(ins)}`, USABLE_WIDTH - 4);
      if (y + iLines.length * 4 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
      for (const l of iLines) {
        doc.text(l, MARGIN_LEFT + 2, y);
        y += 4;
      }
    });
    y += 4;
  }

  for (const sec of paper.sections || []) {
    if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 8, 1.5, 1.5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(255, 255, 255);
    doc.text(`${cleanMarkdownText(sec.section_name || 'SECTION')} (${sec.total_marks || ''} Marks)`, MARGIN_LEFT + 4, y + 5.5);
    y += 10;

    if (sec.section_instructions) {
      const sLines = doc.splitTextToSize(cleanMarkdownText(sec.section_instructions), USABLE_WIDTH);
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(8);
      doc.setTextColor(100, 116, 139);
      for (const l of sLines) {
        doc.text(l, MARGIN_LEFT, y);
        y += 4;
      }
      y += 2;
    }

    for (const q of sec.questions || []) {
      const qHead = `${q.q_num || ''}. ${cleanMarkdownText(q.question || '')} [${q.marks || 10} Marks]`;
      const qLines = doc.splitTextToSize(qHead, USABLE_WIDTH - 4);
      if (y + qLines.length * 4.4 + 6 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(15, 23, 42);
      for (const l of qLines) {
        doc.text(l, MARGIN_LEFT + 2, y);
        y += 4.3;
      }

      if (q.or_question) {
        const orLines = doc.splitTextToSize(`OR: ${cleanMarkdownText(q.or_question)}`, USABLE_WIDTH - 8);
        if (y + orLines.length * 4.2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(51, 65, 85);
        for (const l of orLines) {
          doc.text(l, MARGIN_LEFT + 6, y);
          y += 4.2;
        }
      }

      if (includeAnswers && q.model_solution) {
        y += 1.5;
        const blocks = parseMarkdownBlocks(q.model_solution);
        y = renderFormattedBlocks(doc, blocks, y);
      }
      y += 3.5;
    }
  }

  const paperSummary = [
    `*SANKALP AI - ${paper.paper_title || 'Final Model Paper'}*`,
    `Subject: ${paper.subject_name || ''} (${paper.subject_code || ''})`,
    `Max Marks: ${paper.max_marks || 75} | Duration: ${paper.duration || '3 Hours'}`,
    includeAnswers ? 'Includes complete model solutions' : 'Exam Question Paper PDF',
    ``,
    `Attached: ${filename}`,
  ].join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: paper.paper_title || 'Final Model Question Paper',
    summaryText: paperSummary,
    returnArtifact,
  });
}

/**
 * 9. Export Personalized Study Plan Timetable PDF
 */
export async function exportStudyPlanPdf({
  studyPlan,
  courseName = 'University Exam',
  semesterName = 'Semester',
  dailyHours = 4,
  examDate = '',
  returnArtifact = false,
}) {
  if (!studyPlan) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeTitle = (studyPlan.plan_title || semesterName || 'StudyPlan')
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 40);
  const filename = `SANKALP_StudyPlan_${safeTitle}_${new Date().toISOString().split('T')[0]}.pdf`;

  let y = renderDocumentHeader(
    doc,
    (studyPlan.plan_title || 'PERSONALIZED EXAMINATION STUDY PLAN').toUpperCase(),
    `${courseName} | ${semesterName}`,
    `Target Exam Date: ${examDate || 'Upcoming'} | Daily Commitment: ${dailyHours} Hours | Days Planned: ${studyPlan.daily_schedule?.length || 0}`
  );

  if (studyPlan.strategy_overview) {
    const sLines = doc.splitTextToSize(cleanMarkdownText(studyPlan.strategy_overview), USABLE_WIDTH - 10);
    const sH = 10 + sLines.length * 4.2;
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, sH, 1.5, 1.5, 'FD');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text('AI PREPARATION STRATEGY:', MARGIN_LEFT + 4, y + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    let sy = y + 10;
    for (const l of sLines) {
      doc.text(l, MARGIN_LEFT + 4, sy);
      sy += 4.2;
    }
    y += sH + 6;
  }

  if (Array.isArray(studyPlan.daily_schedule) && studyPlan.daily_schedule.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('I. DAY-BY-DAY STUDY TIMETABLE', MARGIN_LEFT, y);
    y += 4;

    const rows = studyPlan.daily_schedule.map((item, idx) => [
      `Day ${item.day || idx + 1}`,
      `${cleanMarkdownText(item.subject || '')}${item.topics?.length ? `\nTopics: ${cleanMarkdownText(item.topics.join(', '))}` : ''}`,
      cleanMarkdownText(item.session_type || 'Study'),
      `${item.target_hours || dailyHours}h`,
    ]);
    y = drawPdfTable(doc, ['Day', 'Subject & Focus Topics', 'Session Type', 'Hours'], rows, y, [18, 114, 30, 18]);
    y += 6;
  }

  if (Array.isArray(studyPlan.final_revision_checklist) && studyPlan.final_revision_checklist.length > 0) {
    if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('II. PRE-EXAM FINAL REVISION CHECKLIST', MARGIN_LEFT, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.2);
    doc.setTextColor(30, 41, 59);
    studyPlan.final_revision_checklist.forEach((chk, i) => {
      const cLines = doc.splitTextToSize(`${i + 1}. [ ] ${cleanMarkdownText(chk)}`, USABLE_WIDTH - 4);
      if (y + cLines.length * 4.2 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
      for (const l of cLines) {
        doc.text(l, MARGIN_LEFT + 2, y);
        y += 4.2;
      }
    });
  }

  const planSummary = [
    `*SANKALP AI - ${studyPlan.plan_title || 'Study Plan Timetable'}*`,
    `Scope: ${courseName} (${semesterName})`,
    `Schedule: ${studyPlan.daily_schedule?.length || 0} Days | ${dailyHours} hrs/day | Exam: ${examDate || 'Upcoming'}`,
    ``,
    `Attached: ${filename}`,
  ].join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: studyPlan.plan_title || 'Study Plan Timetable',
    summaryText: planSummary,
    returnArtifact,
  });
}

/**
 * 10. Export Official Placement & HR Mock Interview Scorecard PDF
 */
export async function exportPlacementScorecardPdf({
  finalReport,
  vivaHistory = [],
  candidateName = '',
  interviewerName = 'Ananya',
  department = 'Computer Science & IT',
  targetRole = 'Software Developer',
  roundType = 'mixed',
  experienceLevel = 'fresher',
  resumeFileName = '',
  language = 'english',
  persona = 'strict',
  returnArtifact = false,
}) {
  if (!finalReport) return false;

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const safeCandidate = cleanMarkdownText(candidateName || finalReport.candidateName || '').trim();
  const safeRole = cleanMarkdownText(targetRole || 'Candidate')
    .replace(/[^a-zA-Z0-9_\-]/g, '_')
    .slice(0, 32);
  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `SANKALP_Placement_Scorecard_${safeRole}_${dateStr}.pdf`;

  const totalQ = finalReport.total_questions || finalReport.max_possible_score / 10 || vivaHistory.length || 5;
  const maxScore = finalReport.max_possible_score || totalQ * 10 || 50;
  const rawScore = finalReport.overall_score ?? vivaHistory.reduce((s, v) => s + (Number(v.marks ?? v.score ?? 0) || 0), 0);
  const percentage = finalReport.percentage ?? Math.round((rawScore / Math.max(maxScore, 1)) * 100);
  const hiringRec = finalReport.hiring_recommendation || (percentage >= 75 ? 'Shortlist / Good Fit' : percentage >= 55 ? 'Borderline / Needs Prep' : 'Not Ready Yet');
  const resumeNote = resumeFileName ? `Resume Analyzed (${resumeFileName})` : 'No Resume Attached';

  let y = renderDocumentHeader(
    doc,
    'PLACEMENT & HR MOCK INTERVIEW SCORECARD',
    `${safeCandidate ? `${safeCandidate}  |  ` : ''}${cleanMarkdownText(targetRole)}  |  ${cleanMarkdownText(department)}`,
    `Interviewer: ${cleanMarkdownText(finalReport.interviewerName || interviewerName)} | Round: ${String(roundType).toUpperCase()} | Level: ${String(experienceLevel).toUpperCase()} | Mode: ${String(language).toUpperCase()} | ${resumeNote}`
  );

  // 1. Score & Hiring Verdict Hero Card
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.35);
  doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 24, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.setTextColor(15, 23, 42);
  doc.text(`${rawScore} / ${maxScore}`, MARGIN_LEFT + 6, y + 11.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(`READINESS: ${percentage}%`, MARGIN_LEFT + 6, y + 18);

  doc.setFillColor(15, 23, 42);
  doc.roundedRect(MARGIN_LEFT + 54, y + 4.5, 42, 14, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255);
  doc.text(cleanMarkdownText(hiringRec).slice(0, 22), MARGIN_LEFT + 75, y + 13, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(percentage >= 60 ? 21 : 180, percentage >= 60 ? 128 : 83, percentage >= 60 ? 61 : 9);
  doc.text(`Grade: ${cleanMarkdownText(finalReport.grade || `${percentage}%`)}`, MARGIN_LEFT + 102, y + 10.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Turns Evaluated: ${vivaHistory.length} | ${resumeNote}`, MARGIN_LEFT + 102, y + 17);
  y += 29;

  // Panel Final Remarks
  const remarksText = cleanMarkdownText(finalReport.examiner_final_remarks || finalReport.verdict || '');
  if (remarksText) {
    if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    const rLines = doc.splitTextToSize(`"${remarksText}"`, USABLE_WIDTH - 14);
    const boxH = 8 + rLines.length * 4.2;
    doc.setFillColor(241, 245, 249);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, boxH, 1.5, 1.5, 'FD');
    doc.setFillColor(14, 165, 233);
    doc.rect(MARGIN_LEFT, y, 2.5, boxH, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(30, 41, 59);
    doc.text('HIRING PANEL SUMMARY VERDICT:', MARGIN_LEFT + 6, y + 5);
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    let ry = y + 9.5;
    for (const l of rLines) {
      doc.text(l, MARGIN_LEFT + 6, ry);
      ry += 4.2;
    }
    y += boxH + 6;
  }

  // 2. 4-Axis Placement Competency Matrix
  const comp = finalReport.competencies || {};
  const compItems = [
    ['Technical & Domain Depth', comp.technical_depth],
    ['Communication & Clarity', comp.communication_clarity],
    ['Problem Solving & Structured Logic', comp.problem_solving],
    ['Role & Resume Alignment', comp.role_resume_fit],
  ].filter(([, val]) => val !== undefined && val !== null);

  if (compItems.length > 0) {
    if (y + 24 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('I. INTERVIEW COMPETENCY MATRIX', MARGIN_LEFT, y);
    y += 4.5;

    const compRows = compItems.map(([label, score]) => {
      const n = Math.min(Math.max(Number(score) || 0, 0), 10);
      const band = n >= 8 ? 'Strong / Ready' : n >= 6 ? 'Good / Competitive' : n >= 4 ? 'Developing' : 'Focus Area';
      return [label, `${n.toFixed(1)} / 10`, band];
    });
    y = drawPdfTable(doc, ['Competency Axis', 'Score', 'Panel Rating'], compRows, y, [104, 34, 42]);
    y += 6;
  }

  // 3. Strengths & Prep Areas
  const strengths = Array.isArray(finalReport.strengths) ? finalReport.strengths : [];
  const improvements = Array.isArray(finalReport.improvements) ? finalReport.improvements : [];
  if (strengths.length > 0 || improvements.length > 0) {
    if (y + 22 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('II. KEY STRENGTHS & PREPARATION ROADMAP', MARGIN_LEFT, y);
    y += 4.5;

    const feedbackRows = [
      ...strengths.map((s) => ['Strength', cleanMarkdownText(String(s))]),
      ...improvements.map((imp) => ['To Improve', cleanMarkdownText(String(imp))]),
    ];
    y = drawPdfTable(doc, ['Dimension', 'Panel Observation'], feedbackRows, y, [32, 148]);
    y += 6;
  }

  // 4. Question-by-Question Transcript & Benchmark Answer
  if (Array.isArray(vivaHistory) && vivaHistory.length > 0) {
    if (y + 18 > MAX_Y) { doc.addPage(); y = HEADER_START_Y + 6; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text('III. INTERVIEW TRANSCRIPT & BENCHMARK RESPONSES', MARGIN_LEFT, y);
    y += 5;

    for (let idx = 0; idx < vivaHistory.length; idx++) {
      const v = vivaHistory[idx];
      const qScore = Number(v.score ?? v.marks ?? 0) || 0;
      const qLines = doc.splitTextToSize(cleanMarkdownText(v.question || ''), USABLE_WIDTH - 12);
      const ansLines = doc.splitTextToSize(
        v.answer ? `"${cleanMarkdownText(v.answer)}"` : '"Skipped / No spoken response"',
        USABLE_WIDTH - 16
      );
      const fbLines = doc.splitTextToSize(
        cleanMarkdownText(v.feedback || 'Evaluated by hiring panel.'),
        USABLE_WIDTH - 16
      );
      const modelLines = v.modelAnswer
        ? doc.splitTextToSize(cleanMarkdownText(v.modelAnswer), USABLE_WIDTH - 16)
        : [];

      const estH = 26 + (qLines.length + ansLines.length + fbLines.length + modelLines.length) * 4.1;
      if (y + estH > MAX_Y) {
        doc.addPage();
        y = HEADER_START_Y + 6;
      }

      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(MARGIN_LEFT, y, USABLE_WIDTH, 8, 1.5, 1.5, 'FD');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(30, 41, 59);
      doc.text(`Q${idx + 1}${v.topic ? ` • ${cleanMarkdownText(v.topic).slice(0, 42)}` : ''}`, MARGIN_LEFT + 4, y + 5.5);
      doc.setTextColor(qScore >= 6 ? 21 : 185, qScore >= 6 ? 128 : 28, qScore >= 6 ? 61 : 28);
      doc.text(`Score: ${qScore} / 10`, MARGIN_LEFT + USABLE_WIDTH - 4, y + 5.5, { align: 'right' });
      y += 11;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.4);
      doc.setTextColor(15, 23, 42);
      for (const l of qLines) {
        doc.text(l, MARGIN_LEFT + 4, y);
        y += 4.1;
      }
      y += 1.5;

      doc.setFont('helvetica', 'italic');
      doc.setFontSize(7.9);
      doc.setTextColor(51, 65, 85);
      for (const l of ansLines) {
        doc.text(`Answer: ${l}`, MARGIN_LEFT + 4, y);
        y += 3.9;
      }
      y += 1.5;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.9);
      doc.setTextColor(146, 64, 14);
      for (const l of fbLines) {
        doc.text(`Panel Note: ${l}`, MARGIN_LEFT + 4, y);
        y += 3.9;
      }

      if (modelLines.length > 0) {
        y += 1;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.9);
        doc.setTextColor(21, 128, 61);
        for (const l of modelLines) {
          doc.text(`Benchmark: ${l}`, MARGIN_LEFT + 4, y);
          y += 3.9;
        }
      }
      y += 5;
    }
  }

  const summaryText = [
    `*SANKALP AI - Placement & HR Interview Scorecard*`,
    `Role: ${targetRole} (${department})`,
    `Readiness: ${rawScore}/${maxScore} (${percentage}%) - ${hiringRec}`,
    resumeFileName ? `Resume Reviewed: ${resumeFileName}` : '',
    ``,
    `Attached: ${filename}`,
  ]
    .filter(Boolean)
    .join('\n');

  return finalizePdfOutput(doc, {
    filename,
    title: `${targetRole} Placement Scorecard`,
    summaryText,
    returnArtifact,
  });
}

/**
 * 7. Export ATS-Friendly Selectable Native Vector Resume PDF
 * Clean executive typography (zero watermark footers) across all 6 multi-profession templates.
 */
export function exportResumePdf(
  resumeData = {},
  { templateId = 'tech_ats', accentHex = '#0369a1', returnArtifact = false } = {}
) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const c = resumeData.contact || {};
  const hexClean = String(accentHex || '#0369a1').replace('#', '');
  const ar = parseInt(hexClean.slice(0, 2), 16) || 3;
  const ag = parseInt(hexClean.slice(2, 4), 16) || 105;
  const ab = parseInt(hexClean.slice(4, 6), 16) || 161;

  const isSerif = templateId === 'harvard_exec';
  const isTwoCol = templateId === 'modern_split';
  const baseFont = isSerif ? 'times' : 'helvetica';
  const safeName = (c.fullName || 'Candidate_Resume').trim().replace(/[^a-zA-Z0-9_\- ]+/g, '').replace(/\s+/g, '_');
  const filename = `${safeName}_Resume.pdf`;

  const nonEmptyBullets = (arr) => (Array.isArray(arr) ? arr.filter((b) => b && b.trim()) : []);
  const skills = (resumeData.skills || []).filter((s) => s.items?.trim());
  const experience = (resumeData.experience || []).filter(
    (e) => e.role?.trim() || e.organization?.trim() || nonEmptyBullets(e.bullets).length > 0
  );
  const projects = (resumeData.projects || []).filter(
    (p) => p.title?.trim() || p.techStack?.trim() || nonEmptyBullets(p.bullets).length > 0
  );
  const education = (resumeData.education || []).filter((e) => e.degree?.trim() || e.institution?.trim());
  const certifications = (resumeData.certifications || []).filter((x) => x && x.trim());
  const achievements = (resumeData.achievements || []).filter((x) => x && x.trim());
  const contactLine = [c.email, c.phone, c.location, c.linkedin, c.github, c.portfolio]
    .map((x) => (x || '').trim())
    .filter(Boolean)
    .join('  |  ');

  const drawTextLines = (text, x, yPos, maxW, lineH = 4.1, opts = {}) => {
    const cleaned = cleanMarkdownText(String(text || ''));
    if (!cleaned) return yPos;
    const lines = doc.splitTextToSize(cleaned, maxW);
    for (const line of lines) {
      if (yPos > 282) {
        doc.addPage();
        yPos = 15;
      }
      doc.text(line, x, yPos, opts);
      yPos += lineH;
    }
    return yPos;
  };

  const drawSectionHeading = (title, x, yPos, w) => {
    if (yPos > 270) {
      doc.addPage();
      yPos = 15;
    }
    yPos += 2.5;
    doc.setFont(baseFont, 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(isSerif ? 17 : ar, isSerif ? 24 : ag, isSerif ? 39 : ab);
    doc.text(cleanMarkdownText(title.toUpperCase()), x, yPos);
    yPos += 1.4;
    doc.setDrawColor(isSerif ? 30 : ar, isSerif ? 41 : ag, isSerif ? 59 : ab);
    doc.setLineWidth(isSerif ? 0.35 : 0.45);
    doc.line(x, yPos, x + w, yPos);
    return yPos + 4.2;
  };

  if (isTwoCol) {
    // Two-Column Clean ATS Layout (Left Sidebar x=12..72mm, Main Column x=78..198mm)
    const sideX = 12;
    const sideW = 58;
    const mainX = 76;
    const mainW = 122;

    doc.setFillColor(246, 248, 251);
    doc.rect(sideX - 2, 10, sideW + 3, 277, 'F');
    doc.setFillColor(ar, ag, ab);
    doc.rect(sideX - 2, 10, 1.5, 277, 'F');

    let sy = 19;
    doc.setFont(baseFont, 'bold');
    doc.setFontSize(15);
    doc.setTextColor(15, 23, 42);
    sy = drawTextLines(c.fullName || 'Your Name', sideX + 2, sy, sideW - 4, 5.5);
    if (c.headline) {
      doc.setFont(baseFont, 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(ar, ag, ab);
      sy = drawTextLines(c.headline, sideX + 2, sy + 0.5, sideW - 4, 3.8);
    }

    const sideItems = [c.email, c.phone, c.location, c.linkedin, c.github, c.portfolio].filter(Boolean);
    if (sideItems.length) {
      sy = drawSectionHeading('Contact', sideX + 2, sy + 1, sideW - 6);
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8);
      doc.setTextColor(55, 65, 81);
      for (const item of sideItems) {
        sy = drawTextLines(item, sideX + 2, sy, sideW - 6, 3.7);
      }
    }

    if (skills.length) {
      sy = drawSectionHeading('Skills', sideX + 2, sy + 1, sideW - 6);
      for (const s of skills) {
        if (s.category) {
          doc.setFont(baseFont, 'bold');
          doc.setFontSize(8);
          doc.setTextColor(15, 23, 42);
          sy = drawTextLines(s.category, sideX + 2, sy, sideW - 6, 3.6);
        }
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(7.9);
        doc.setTextColor(55, 65, 81);
        sy = drawTextLines(s.items, sideX + 2, sy, sideW - 6, 3.6);
        sy += 1;
      }
    }

    if (certifications.length || achievements.length) {
      sy = drawSectionHeading('Credentials', sideX + 2, sy + 1, sideW - 6);
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(7.9);
      doc.setTextColor(55, 65, 81);
      for (const item of [...certifications, ...achievements]) {
        sy = drawTextLines(`• ${item}`, sideX + 2, sy, sideW - 6, 3.6);
      }
    }

    let my = 16;
    if (resumeData.summary?.trim()) {
      my = drawSectionHeading('Profile', mainX, my, mainW);
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(31, 41, 55);
      my = drawTextLines(resumeData.summary, mainX, my, mainW, 4.0);
    }

    if (experience.length) {
      my = drawSectionHeading('Experience', mainX, my, mainW);
      for (const exp of experience) {
        if (my > 272) {
          doc.addPage();
          my = 15;
        }
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.2);
        doc.setTextColor(15, 23, 42);
        doc.text(cleanMarkdownText(`${exp.role || ''}${exp.organization ? ` — ${exp.organization}` : ''}`), mainX, my);
        if (exp.duration) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8);
          doc.setTextColor(100, 116, 139);
          doc.text(cleanMarkdownText(exp.duration), mainX + mainW, my, { align: 'right' });
        }
        my += 4;
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(31, 41, 55);
        for (const b of nonEmptyBullets(exp.bullets)) {
          my = drawTextLines(`• ${b}`, mainX + 2, my, mainW - 2, 3.9);
        }
        my += 1.8;
      }
    }

    if (projects.length) {
      my = drawSectionHeading('Projects', mainX, my, mainW);
      for (const p of projects) {
        if (my > 272) {
          doc.addPage();
          my = 15;
        }
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.2);
        doc.setTextColor(15, 23, 42);
        doc.text(cleanMarkdownText(p.title || 'Project'), mainX, my);
        if (p.link) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(7.8);
          doc.setTextColor(ar, ag, ab);
          doc.text(cleanMarkdownText(p.link), mainX + mainW, my, { align: 'right' });
        }
        my += 3.8;
        if (p.techStack) {
          doc.setFont(baseFont, 'italic');
          doc.setFontSize(8);
          doc.setTextColor(75, 85, 99);
          my = drawTextLines(p.techStack, mainX, my, mainW, 3.6);
        }
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(31, 41, 55);
        for (const b of nonEmptyBullets(p.bullets)) {
          my = drawTextLines(`• ${b}`, mainX + 2, my, mainW - 2, 3.9);
        }
        my += 1.6;
      }
    }

    if (education.length) {
      my = drawSectionHeading('Education', mainX, my, mainW);
      for (const ed of education) {
        if (my > 274) {
          doc.addPage();
          my = 15;
        }
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9);
        doc.setTextColor(15, 23, 42);
        doc.text(cleanMarkdownText(ed.degree || ''), mainX, my);
        if (ed.year) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8);
          doc.setTextColor(75, 85, 99);
          doc.text(cleanMarkdownText(ed.year), mainX + mainW, my, { align: 'right' });
        }
        my += 3.8;
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.3);
        doc.setTextColor(55, 65, 81);
        my = drawTextLines([ed.institution, ed.score].filter(Boolean).join(' • '), mainX, my, mainW, 3.7);
        my += 1;
      }
    }
  } else {
    // Crisp Single-Column ATS Layouts (Tech, Harvard Corporate, Academic CV, Fresher, Editorial)
    const x = 14;
    const w = 182;
    let y = 16;

    doc.setFont(baseFont, 'bold');
    doc.setFontSize(17.5);
    doc.setTextColor(15, 23, 42);
    if (isSerif) {
      doc.text(cleanMarkdownText((c.fullName || 'Your Name').toUpperCase()), 105, y, { align: 'center' });
      y += 5.5;
      if (c.headline) {
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(55, 65, 81);
        doc.text(cleanMarkdownText(c.headline), 105, y, { align: 'center' });
        y += 4.5;
      }
      if (contactLine) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(75, 85, 99);
        y = drawTextLines(contactLine, 105, y, w, 3.8, { align: 'center' });
      }
      doc.setDrawColor(17, 24, 39);
      doc.setLineWidth(0.6);
      doc.line(x, y + 0.5, x + w, y + 0.5);
      y += 4;
    } else {
      if (templateId === 'editorial_minimal') {
        doc.setFillColor(ar, ag, ab);
        doc.rect(x, y - 5, 1.5, 14, 'F');
      }
      const hx = templateId === 'editorial_minimal' ? x + 4 : x;
      doc.text(cleanMarkdownText(c.fullName || 'Your Name'), hx, y);
      y += 5;
      if (c.headline) {
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(ar, ag, ab);
        y = drawTextLines(c.headline, hx, y, w - 4, 4.1);
      }
      if (contactLine) {
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.2);
        doc.setTextColor(75, 85, 99);
        y = drawTextLines(contactLine, hx, y + 0.4, w - 4, 3.8);
      }
      doc.setDrawColor(226, 232, 240);
      doc.setLineWidth(0.3);
      doc.line(x, y + 0.8, x + w, y + 0.8);
      y += 3.5;
    }

    const renderSummary = () => {
      if (!resumeData.summary?.trim()) return;
      y = drawSectionHeading('Summary', x, y, w);
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8.9);
      doc.setTextColor(31, 41, 55);
      y = drawTextLines(resumeData.summary, x, y, w, 4.1);
    };

    const renderSkills = () => {
      if (!skills.length) return;
      y = drawSectionHeading('Skills', x, y, w);
      for (const s of skills) {
        doc.setFontSize(8.6);
        const prefix = s.category ? `${s.category}: ` : '';
        doc.setFont(baseFont, 'normal');
        doc.setTextColor(31, 41, 55);
        y = drawTextLines(`${prefix}${s.items}`, x, y, w, 4.0);
      }
    };

    const renderExp = () => {
      if (!experience.length) return;
      y = drawSectionHeading('Experience', x, y, w);
      for (const exp of experience) {
        if (y > 272) {
          doc.addPage();
          y = 15;
        }
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.3);
        doc.setTextColor(15, 23, 42);
        doc.text(cleanMarkdownText(`${exp.role || ''}${exp.organization ? ` — ${exp.organization}` : ''}`), x, y);
        const rightMeta = [exp.duration, exp.location].filter(Boolean).join(' • ');
        if (rightMeta) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8.2);
          doc.setTextColor(100, 116, 139);
          doc.text(cleanMarkdownText(rightMeta), x + w, y, { align: 'right' });
        }
        y += 4.2;
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.7);
        doc.setTextColor(31, 41, 55);
        for (const b of nonEmptyBullets(exp.bullets)) {
          y = drawTextLines(`• ${b}`, x + 2.5, y, w - 3, 4.0);
        }
        y += 1.6;
      }
    };

    const renderProj = () => {
      if (!projects.length) return;
      y = drawSectionHeading(templateId === 'academic_cv' ? 'Research & Key Projects' : 'Projects', x, y, w);
      for (const p of projects) {
        if (y > 272) {
          doc.addPage();
          y = 15;
        }
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.3);
        doc.setTextColor(15, 23, 42);
        doc.text(cleanMarkdownText(p.title || 'Project'), x, y);
        if (p.link) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8);
          doc.setTextColor(ar, ag, ab);
          doc.text(cleanMarkdownText(p.link), x + w, y, { align: 'right' });
        }
        y += 4.0;
        if (p.techStack) {
          doc.setFont(baseFont, 'italic');
          doc.setFontSize(8.1);
          doc.setTextColor(75, 85, 99);
          y = drawTextLines(p.techStack, x, y, w, 3.7);
        }
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.7);
        doc.setTextColor(31, 41, 55);
        for (const b of nonEmptyBullets(p.bullets)) {
          y = drawTextLines(`• ${b}`, x + 2.5, y, w - 3, 4.0);
        }
        y += 1.5;
      }
    };

    const renderEdu = () => {
      if (!education.length) return;
      y = drawSectionHeading('Education', x, y, w);
      for (const ed of education) {
        if (y > 274) {
          doc.addPage();
          y = 15;
        }
        doc.setFont(baseFont, 'bold');
        doc.setFontSize(9.2);
        doc.setTextColor(15, 23, 42);
        doc.text(cleanMarkdownText(ed.degree || ''), x, y);
        if (ed.year) {
          doc.setFont(baseFont, 'normal');
          doc.setFontSize(8.2);
          doc.setTextColor(75, 85, 99);
          doc.text(cleanMarkdownText(ed.year), x + w, y, { align: 'right' });
        }
        y += 4.0;
        doc.setFont(baseFont, 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(55, 65, 81);
        y = drawTextLines([ed.institution, ed.score].filter(Boolean).join('  •  '), x, y, w, 3.8);
        y += 1.2;
      }
    };

    const renderCreds = () => {
      if (!certifications.length && !achievements.length) return;
      y = drawSectionHeading('Certifications & Achievements', x, y, w);
      doc.setFont(baseFont, 'normal');
      doc.setFontSize(8.6);
      doc.setTextColor(31, 41, 55);
      for (const item of [...certifications, ...achievements]) {
        y = drawTextLines(`• ${item}`, x + 2.5, y, w - 3, 4.0);
      }
    };

    renderSummary();
    if (templateId === 'academic_cv' || templateId === 'fresher_onepage') {
      renderEdu();
      renderSkills();
      renderProj();
      renderExp();
      renderCreds();
    } else {
      renderSkills();
      renderExp();
      renderProj();
      renderEdu();
      renderCreds();
    }
  }

  if (!returnArtifact) {
    doc.save(filename);
    return true;
  }

  const blob = doc.output('blob');
  let file = null;
  if (typeof File !== 'undefined') {
    try {
      file = new File([blob], filename, { type: 'application/pdf', lastModified: Date.now() });
    } catch {
      file = null;
    }
  }

  return {
    blob,
    file,
    filename,
    title: `${c.fullName || 'Candidate'} Resume`,
    summaryText: `*${c.fullName || 'Candidate'} — Resume*\nRole: ${resumeData.targetRole || ''}\nAttached: ${filename}`,
  };
}

/**
 * Backwards compatibility generic export helper
 */
export async function exportToPdf(options) {
  return true;
}
