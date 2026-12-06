/**
 * Traditional Interactive Terminal Formatter for Sankalp Coding Lab
 * Emulates the exact step-by-step TTY terminal experience (CMD / Turbo C / Linux bash).
 * Supports 1D/2D/3D nested loops, struct & union members, multi-specifier scanf,
 * dynamic bounds (n, r x c), and per-section banner prompts.
 */

const SCANF_SPEC_REGEX = /(?<!%)%(?!\*)(?:\d+)?(?:hh|ll|[hlLzjt])?(?:\[[^\]]+\]|[diuoxXfFeEgGaAcspn])/g;
const LINE_INPUT_REGEX = /%\[[^\]]+\]|fgets\s*\(|gets\s*\(|getline\s*\(|\.nextLine\s*\(/;

function stripCodeComments(code = '', language = '') {
  if (!code) return '';
  if (language === 'python') {
    return code.replace(/#.*$/gm, '');
  }
  return code
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '');
}

/**
 * Finds the matching closing brace index or end line for a control-flow header starting at `startIdx`.
 * Returns { bodyLines, endIndex, headerRemainder }.
 */
function extractBlockLines(lines, startIdx) {
  const firstLine = lines[startIdx] || '';

  // Find end of condition `(...)` on the `for` / `while` header line
  let afterHeader = firstLine;
  const kwMatch = firstLine.match(/\b(?:for|while)\b/);
  if (kwMatch) {
    const openParen = firstLine.indexOf('(', kwMatch.index);
    if (openParen !== -1) {
      let depth = 0;
      for (let idx = openParen; idx < firstLine.length; idx += 1) {
        if (firstLine[idx] === '(') depth += 1;
        else if (firstLine[idx] === ')') {
          depth -= 1;
          if (depth === 0) {
            afterHeader = firstLine.slice(idx + 1);
            break;
          }
        }
      }
    }
  }

  const trimmedAfter = afterHeader.trim();

  // Single-line braceless loop on same line: `for (...) scanf(...);`
  if (trimmedAfter && !trimmedAfter.startsWith('{')) {
    return {
      bodyLines: [afterHeader],
      endIndex: startIdx,
    };
  }

  // Next line starts without `{` -> single-statement braceless loop (could be nested `for`!)
  if (!trimmedAfter.includes('{')) {
    const nextIdx = startIdx + 1;
    const nextTrimmed = lines[nextIdx]?.trim() || '';
    if (nextTrimmed && !nextTrimmed.startsWith('{')) {
      if (/^(?:for|while)\b/.test(nextTrimmed)) {
        const nested = extractBlockLines(lines, nextIdx);
        return {
          bodyLines: lines.slice(nextIdx, nested.endIndex + 1),
          endIndex: nested.endIndex,
        };
      }
      return {
        bodyLines: [lines[nextIdx] || ''],
        endIndex: nextIdx,
      };
    }
  }

  // Brace-balanced `{ ... }` block (tracks string/char literals roughly via simple scan)
  const bodyLines = [];
  let braceDepth = 0;
  let foundStart = false;
  let endIndex = startIdx;

  for (let j = startIdx; j < lines.length; j += 1) {
    const l = lines[j];
    let strippedFirstBraceLine = l;

    if (j === startIdx) {
      const openIdx = firstLine.indexOf('{', Math.max(0, firstLine.length - afterHeader.length - 1));
      strippedFirstBraceLine = openIdx !== -1 ? firstLine.slice(openIdx + 1) : '';
    }

    let inStr = null;
    for (let ci = 0; ci < l.length; ci += 1) {
      const ch = l[ci];
      if (inStr) {
        if (ch === '\\') {
          ci += 1;
          continue;
        }
        if (ch === inStr) inStr = null;
        continue;
      }
      if (ch === '"' || ch === "'") {
        inStr = ch;
        continue;
      }
      if (ch === '{') {
        if (j === startIdx && ci < firstLine.length - afterHeader.length) continue;
        braceDepth += 1;
        foundStart = true;
      } else if (ch === '}') {
        braceDepth -= 1;
      }
    }

    if (j === startIdx) {
      if (strippedFirstBraceLine.trim()) bodyLines.push(strippedFirstBraceLine);
    } else if (foundStart && braceDepth <= 0) {
      const closePos = l.lastIndexOf('}');
      const beforeClose = closePos !== -1 ? l.slice(0, closePos) : l;
      if (beforeClose.trim()) bodyLines.push(beforeClose);
      endIndex = j;
      break;
    } else {
      bodyLines.push(l);
    }

    endIndex = j;
    if (foundStart && braceDepth <= 0) {
      break;
    }
  }

  return { bodyLines, endIndex };
}

function collectCConstants(cleanCode) {
  const map = {};
  const lines = cleanCode.split('\n');
  for (const raw of lines) {
    const line = raw.trim();
    const defMatch = line.match(/^#\s*define\s+([A-Za-z_]\w*)\s+(\d+)\b/);
    if (defMatch) {
      map[defMatch[1]] = parseInt(defMatch[2], 10);
      continue;
    }
    const constMatch = line.match(/^(?:const\s+)?(?:int|size_t|long)\s+([A-Za-z_]\w*)\s*=\s*(\d+)\s*;/);
    if (constMatch) {
      map[constMatch[1]] = parseInt(constMatch[2], 10);
    }
  }
  return map;
}

function parseForLoopHeader(line, constMap) {
  const m = line.match(
    /for\s*\(\s*(?:int\s+|size_t\s+|long\s+)?([a-zA-Z_]\w*)\s*=\s*(\d+|[a-zA-Z_]\w*)\s*;\s*\1\s*(<=|<)\s*(\d+|[a-zA-Z_]\w*)\s*;\s*[^)]+\)/
  );
  if (!m) return null;

  const varName = m[1];
  const startRaw = m[2];
  const op = m[3];
  const endRaw = m[4];

  const startVal = /^\d+$/.test(startRaw) ? parseInt(startRaw, 10) : (constMap[startRaw] ?? null);
  const endVal = /^\d+$/.test(endRaw) ? parseInt(endRaw, 10) : (constMap[endRaw] ?? null);

  if (startVal !== null && endVal !== null) {
    const count = Math.max(0, op === '<=' ? endVal - startVal + 1 : endVal - startVal);
    return { varName, startVal, endVal, op, isConst: true, count };
  }

  return {
    varName,
    startVal: startVal ?? 0,
    limitVar: endRaw,
    op,
    isConst: false,
    count: 0,
  };
}

function formatLoopPrompt(rawPromptTemplate, loopBindings) {
  if (!rawPromptTemplate) {
    if (loopBindings.length >= 2) {
      return `${loopBindings.map((b) => `[${b.val}]`).join('')}:`;
    }
    if (loopBindings.length === 1) {
      return `Element ${loopBindings[0].val}:`;
    }
    return '> ';
  }

  let out = rawPromptTemplate;
  const specPositions = out.match(/%-?\d*(?:\.\d+)?[diu]/g) || [];
  let bindingIdx = 0;

  // Replace %d placeholders sequentially using loop counters (`%d + 1` heuristics not changed; exact raw substitution)
  if (specPositions.length > 0 && loopBindings.length > 0) {
    out = out.replace(/%-?\d*(?:\.\d+)?[diu]/g, () => {
      const b = loopBindings[Math.min(bindingIdx, loopBindings.length - 1)];
      bindingIdx += 1;
      return String(b.val);
    });
    return out.trim();
  }

  const last = loopBindings[loopBindings.length - 1];
  return last ? `${out.trim()} ${last.val}:` : out.trim();
}

function extractPrintPromptText(line, language) {
  if (language === 'java') {
    const m = line.match(/System\.out\.print(?:ln)?\s*\(\s*["']([^"'\\]*(?:\\.[^"'\\]*)*)["']/);
    if (!m) return { text: '', hasExprFormat: false };
    const text = m[1].replace(/\\n/g, '').trim();
    const isOutputOnly = /\b(?:Result|Total|Sum\s+is|Average|Elements\s+Are)\b/i.test(text);
    return { text: isOutputOnly ? '' : text, rawTemplate: m[1].replace(/\\n/g, '').trim() };
  }

  // C / C++ printf or cout
  const printfMatch = line.match(/printf\s*\(\s*"([^"\\]*(?:\\.[^"\\]*)*)"\s*(?:,([\s\S]*))?\)/);
  if (printfMatch) {
    const rawStr = printfMatch[1].replace(/\\n/g, '').replace(/\\t/g, ' ').trim();
    const argsStr = (printfMatch[2] || '').trim();
    const hasSpec = /%[0-9.]*[hlLz]*[diuoxXfFeEgGaAcsp]/.test(rawStr);
    // If printf prints variables (`printf("Sum = %d", sum)`), ignore as output unless prompt inside loop (`Enter a[%d]:`, i)
    const looksLikeOutputValue =
      hasSpec &&
      (!/enter|input|type|give|element|row|col|student|employee|data|record|matrix|value/i.test(rawStr) ||
        /\b(?:sum|total|result|avg|average|ans|diff|sub|prod)\b/i.test(rawStr));

    if (looksLikeOutputValue) {
      return { text: '', rawTemplate: '' };
    }

    if (argsStr && hasSpec && /enter|input|element|row|col|student|record|matrix|value/i.test(rawStr)) {
      return { text: rawStr, rawTemplate: rawStr, isLoopTemplate: true };
    }
    return { text: rawStr, rawTemplate: rawStr, isLoopTemplate: false };
  }

  const coutMatch = line.match(/cout\s*<<\s*"([^"\\]*(?:\\.[^"\\]*)*)"/);
  if (coutMatch) {
    const rawStr = coutMatch[1].replace(/\\n/g, '').trim();
    const isOutputOnly = /\b(?:Result|Sum\s*=|Total\s*=|Elements\s+Are)\b/i.test(rawStr) && !/enter|input/i.test(rawStr);
    return {
      text: isOutputOnly ? '' : rawStr,
      rawTemplate: isOutputOnly ? '' : rawStr,
      isLoopTemplate: false,
    };
  }

  return { text: '', rawTemplate: '' };
}

function extractScanVarNames(argsSegment = '') {
  return argsSegment
    .split(',')
    .map((part) => {
      const cleaned = part.replace(/&/g, '').trim();
      const m = cleaned.match(/^([A-Za-z_]\w*)$/);
      return m ? m[1] : null;
    })
    .filter(Boolean);
}

/**
 * Recursively walks statements in C / C++ / Java lines and returns structured input steps + dynamic nodes.
 */
function walkBraceStatements(lines, language, constMap, activeLoops = []) {
  const nodes = [];
  const extraStripPrompts = [];
  let pendingPrompt = null; // { rawTemplate, text, isLoopTemplate }
  let inTypeDefBlock = false;
  let typeDefDepth = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line || line.startsWith('#')) continue;

    // Skip struct / union / enum definition bodies so member declarations never affect flow
    if (
      !inTypeDefBlock &&
      /^(?:typedef\s+)?(?:struct|union|enum)\b[^;]*\{/.test(line) &&
      !/\b(?:scanf|cin|printf|cout|fgets|gets)\b/.test(line)
    ) {
      inTypeDefBlock = true;
      typeDefDepth = 0;
    }
    if (inTypeDefBlock) {
      for (const ch of line) {
        if (ch === '{') typeDefDepth += 1;
        else if (ch === '}') typeDefDepth -= 1;
      }
      if (typeDefDepth <= 0 && line.includes(';')) {
        inTypeDefBlock = false;
      }
      continue;
    }

    // 1. `for` loop (constant or dynamic)
    const loopInfo = language === 'java' ? parseJavaForHeader(line, constMap) : parseForLoopHeader(line, constMap);
    if (loopInfo) {
      const { bodyLines, endIndex } = extractBlockLines(lines, i);
      i = endIndex;

      if (loopInfo.isConst) {
        const bannerForLoop = pendingPrompt?.text || '';
        if (bannerForLoop) {
          extraStripPrompts.push(bannerForLoop);
          pendingPrompt = null;
        }

        let producedAnyInput = false;
        let attachedBanner = false;

        for (let k = loopInfo.startVal; loopInfo.op === '<=' ? k <= loopInfo.endVal : k < loopInfo.endVal; k += 1) {
          const nextLoops = [...activeLoops, { varName: loopInfo.varName, val: k }];
          const child = walkBraceStatements(bodyLines, language, constMap, nextLoops);
          if (child.extraStripPrompts.length > 0) {
            extraStripPrompts.push(...child.extraStripPrompts);
          }
          for (const node of child.nodes) {
            producedAnyInput = true;
            if (!attachedBanner && bannerForLoop && node.kind === 'step' && !node.banner) {
              node.banner = bannerForLoop;
              attachedBanner = true;
            }
            nodes.push(node);
          }
        }

        // If loop had NO inputs (compute/print loop), restore pendingPrompt if unused? Usually compute loop doesn't have an input banner.
        if (!producedAnyInput && bannerForLoop) {
          // Remove wrongly consumed strip prompt if the loop wasn't an input loop!
          const idx = extraStripPrompts.lastIndexOf(bannerForLoop);
          if (idx !== -1) extraStripPrompts.splice(idx, 1);
        }
      } else {
        // Dynamic loop bound (variable like `n`, `r`, `c`)
        const templateChild = walkBraceStatements(bodyLines, language, constMap, [
          ...activeLoops,
          { varName: loopInfo.varName, val: `{${loopInfo.varName}}` },
        ]);
        if (templateChild.nodes.length > 0) {
          const bannerForLoop = pendingPrompt?.text || '';
          if (bannerForLoop) {
            extraStripPrompts.push(bannerForLoop);
            pendingPrompt = null;
          }
          nodes.push({
            kind: 'dynamic_loop',
            varName: loopInfo.varName,
            startVal: loopInfo.startVal,
            op: loopInfo.op,
            limitVar: loopInfo.limitVar,
            banner: bannerForLoop,
            bodyLines,
            language,
            constMap,
          });
        }
      }
      continue;
    }

    // 2. Check for print prompt on the line (could share line with `scanf` too!)
    const printed = extractPrintPromptText(line, language);
    if (printed.text) {
      pendingPrompt = printed;
    }

    // 3. Check for input statements on this line (supports C scanf/fgets/getchar, C++ cin/getline, Java Scanner/readLine)
    if (language === 'c' || language === 'cpp') {
      const scanfAll = [...line.matchAll(/scanf\s*\(\s*"([^"]*)"(?:\s*,([\s\S]*?))?\)\s*;/g)];
      if (scanfAll.length > 0) {
        for (const sm of scanfAll) {
          const fmt = sm[1] || '';
          const argsSeg = sm[2] || '';
          const specs = fmt.match(SCANF_SPEC_REGEX) || [];
          const count = Math.max(1, specs.length);
          const isLine = LINE_INPUT_REGEX.test(fmt);
          const varNames = extractScanVarNames(argsSeg);

          let banner = '';
          let promptLabel = '';

          if (pendingPrompt?.text) {
            if (activeLoops.length > 0 && pendingPrompt.isLoopTemplate) {
              promptLabel = formatLoopPrompt(pendingPrompt.rawTemplate, activeLoops);
              extraStripPrompts.push(promptLabel);
            } else if (activeLoops.length > 0) {
              promptLabel = `${pendingPrompt.text} ${activeLoops.map((b) => `[${b.val}]`).join('')}:`;
              extraStripPrompts.push(pendingPrompt.text);
            } else {
              promptLabel = pendingPrompt.text;
              extraStripPrompts.push(pendingPrompt.text);
            }
            pendingPrompt = null;
          } else {
            promptLabel = formatLoopPrompt('', activeLoops);
          }

          nodes.push({
            kind: 'step',
            prompt: promptLabel,
            banner,
            count,
            isLine,
            varNames,
          });
        }
        continue;
      }

      if (/\b(?:fgets|gets|getchar)\s*\(|std::getline\s*\(|getline\s*\(/.test(line)) {
        const isLine = /\b(?:fgets|gets|getline)\b/.test(line);
        let promptLabel = '';
        if (pendingPrompt?.text) {
          promptLabel = activeLoops.length > 0
            ? `${pendingPrompt.text} ${activeLoops.map((b) => `[${b.val}]`).join('')}:`
            : pendingPrompt.text;
          extraStripPrompts.push(pendingPrompt.text);
          pendingPrompt = null;
        } else {
          promptLabel = formatLoopPrompt('', activeLoops);
        }
        nodes.push({
          kind: 'step',
          prompt: promptLabel,
          banner: '',
          count: 1,
          isLine,
          varNames: [],
        });
        continue;
      }

      const cinMatches = line.match(/>>\s*[a-zA-Z0-9_.\[\]]+/g);
      if (cinMatches && cinMatches.length > 0) {
        const varNames = cinMatches
          .map((seg) => seg.replace(/^>>\s*/, '').trim())
          .filter((v) => /^[A-Za-z_]\w*$/.test(v));
        let promptLabel = '';
        if (pendingPrompt?.text) {
          promptLabel = activeLoops.length > 0
            ? `${pendingPrompt.text} ${activeLoops.map((b) => `[${b.val}]`).join('')}:`
            : pendingPrompt.text;
          extraStripPrompts.push(pendingPrompt.text);
          pendingPrompt = null;
        } else {
          promptLabel = formatLoopPrompt('', activeLoops);
        }
        nodes.push({
          kind: 'step',
          prompt: promptLabel,
          banner: '',
          count: cinMatches.length,
          isLine: false,
          varNames,
        });
      }
    } else if (language === 'java') {
      const javaInputMatch = line.match(/\b([A-Za-z_]\w*)\s*=.*\b(?:sc|scanner|in|input|br|reader)\.(next(?:Line|Int|Double|Float|Long|Byte|Short|Boolean)?|readLine)\s*\(/i)
        || line.match(/\b(?:sc|scanner|in|input|br|reader)\.(next(?:Line|Int|Double|Float|Long|Byte|Short|Boolean)?|readLine)\s*\(/i);
      if (javaInputMatch) {
        const isLine = LINE_INPUT_REGEX.test(line);
        const targetVar = javaInputMatch[1] && !/^(?:sc|scanner|in|input|br|reader)$/i.test(javaInputMatch[1])
          ? [javaInputMatch[1]]
          : [];
        let promptLabel = '';
        if (pendingPrompt?.text) {
          promptLabel = activeLoops.length > 0
            ? `${pendingPrompt.text} ${activeLoops.map((b) => `[${b.val}]`).join('')}:`
            : pendingPrompt.text;
          extraStripPrompts.push(pendingPrompt.text);
          pendingPrompt = null;
        } else {
          promptLabel = formatLoopPrompt('', activeLoops);
        }
        nodes.push({
          kind: 'step',
          prompt: promptLabel,
          banner: '',
          count: 1,
          isLine,
          varNames: targetVar,
        });
      }
    }
  }

  return { nodes, extraStripPrompts };
}

function parseJavaForHeader(line, constMap) {
  return parseForLoopHeader(line, constMap);
}

/**
 * Expands a dynamic loop node once captured variables (like `n` or `r` & `c`) are known!
 */
export function expandDynamicLoopNode(node, capturedVars = {}, parentLoops = []) {
  if (!node || node.kind !== 'dynamic_loop') return { steps: [], stripPrompts: [] };
  const rawLimit = capturedVars[node.limitVar];
  const limitNum = parseInt(rawLimit, 10);
  if (isNaN(limitNum) || limitNum < 0 || limitNum > 100) {
    return { steps: [], stripPrompts: [] };
  }

  const steps = [];
  const stripPrompts = [];
  if (node.banner) stripPrompts.push(node.banner);

  let attachedBanner = false;
  for (let k = node.startVal; node.op === '<=' ? k <= limitNum : k < limitNum; k += 1) {
    const nextLoops = [...parentLoops, { varName: node.varName, val: k }];
    const child = walkBraceStatements(node.bodyLines, node.language, node.constMap || {}, nextLoops);
    if (child.extraStripPrompts.length > 0) stripPrompts.push(...child.extraStripPrompts);

    for (const childNode of child.nodes) {
      if (childNode.kind === 'step') {
        if (!attachedBanner && node.banner && !childNode.banner) {
          childNode.banner = node.banner;
          attachedBanner = true;
        }
        steps.push(childNode);
      } else if (childNode.kind === 'dynamic_loop') {
        const nested = expandDynamicLoopNode(childNode, capturedVars, nextLoops);
        stripPrompts.push(...nested.stripPrompts);
        for (const ns of nested.steps) {
          if (!attachedBanner && node.banner && !ns.banner) {
            ns.banner = node.banner;
            attachedBanner = true;
          }
          steps.push(ns);
        }
      }
    }
  }

  return { steps, stripPrompts };
}

export function codeExpectsInput(code = '', language = '') {
  const clean = stripCodeComments(code, language);
  if (!clean) return false;
  return /(?:scanf\s*\(|cin\s*>>|getchar\s*\(|gets\s*\(|fgets\s*\(|getline\s*\(|readline|readLine|\.next(?:Line|Int|Double|Float|Long|Byte|Short|Boolean)?\s*\(|input\s*\(|sys\.stdin)/i.test(clean);
}

/**
 * Analyzes code to extract structured sequential input steps, prompts, counts, and dynamic loops.
 */
export function analyzeCodeInputs(code = '', language = 'c') {
  if (!code) {
    return { expectedCount: 0, prompts: [], steps: [], stripPrompts: [], introPrompts: [], dynamicLoop: null };
  }

  const cleanCode = stripCodeComments(code, language);
  const lines = cleanCode.split('\n');

  if (language === 'c' || language === 'cpp' || language === 'java') {
    const constMap = collectCConstants(cleanCode);
    const { nodes, extraStripPrompts } = walkBraceStatements(lines, language, constMap, []);

    const expectedCount = nodes.reduce((sum, n) => sum + (n.kind === 'step' ? n.count : 0), 0);
    const prompts = nodes.filter((n) => n.kind === 'step').map((n) => n.prompt);
    // Preserve exact occurrence count of extraStripPrompts so loop prompts (`Enter Roll:`) strip every iteration
    const stripPrompts = [...extraStripPrompts];
    for (const p of prompts) {
      if (p && !extraStripPrompts.includes(p)) {
        stripPrompts.push(p);
      }
    }

    if (nodes.length === 0 && codeExpectsInput(code, language)) {
      const fallbackStep = { kind: 'step', prompt: '> ', banner: '', count: 1, isLine: false, varNames: [] };
      return {
        expectedCount: 1,
        prompts: ['> '],
        steps: [fallbackStep],
        stripPrompts: [],
        introPrompts: [],
        dynamicLoop: null,
      };
    }

    return {
      expectedCount,
      prompts,
      steps: nodes,
      stripPrompts,
      introPrompts: [],
      dynamicLoop: null,
    };
  }

  // Python input analysis
  const steps = [];
  const prompts = [];
  let expectedCount = 0;
  let dynamicLoop = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();
    if (!line) continue;

    const rangeMatch = line.match(/for\s+([a-zA-Z_]\w*)\s+in\s+range\s*\(\s*(?:(\d+)\s*,\s*)?([a-zA-Z0-9_]+)\s*\)/);
    if (rangeMatch) {
      const loopVar = rangeMatch[1];
      const startVal = rangeMatch[2] ? parseInt(rangeMatch[2], 10) : 0;
      const limitStr = rangeMatch[3];
      const isConstLimit = /^\d+$/.test(limitStr);

      let loopPromptTemplate = '';
      let hasLoopInput = false;
      let lastBodyIndex = i;

      for (let j = i + 1; j < lines.length; j += 1) {
        const bodyLine = lines[j];
        if (!bodyLine.startsWith(' ') && !bodyLine.startsWith('\t') && bodyLine.trim().length > 0) {
          break;
        }
        lastBodyIndex = j;
        const bodyInputMatch = bodyLine.match(/input\s*\(\s*(?:f|r|b)?["']([^"'\\]*(?:\\.[^"'\\]*)*)["']/);
        if (bodyInputMatch) {
          hasLoopInput = true;
          loopPromptTemplate = bodyInputMatch[1].trim();
        } else if (bodyLine.includes('input(')) {
          hasLoopInput = true;
          loopPromptTemplate = '';
        }
      }

      i = lastBodyIndex;

      if (hasLoopInput) {
        if (isConstLimit) {
          const endVal = parseInt(limitStr, 10);
          const count = Math.max(0, endVal - startVal);
          expectedCount += count;
          for (let k = startVal; k < endVal; k += 1) {
            let p = loopPromptTemplate;
            if (p) {
              p = p.replace(new RegExp(`\\{\\s*${loopVar}\\s*\\+\\s*1\\s*\\}`, 'g'), String(k + 1));
              p = p.replace(new RegExp(`\\{\\s*${loopVar}\\s*\\}`, 'g'), String(k));
            } else {
              p = `Element ${k + 1}:`;
            }
            prompts.push(p);
            steps.push({ kind: 'step', prompt: p, banner: '', count: 1, isLine: true, varNames: [] });
          }
        } else {
          dynamicLoop = { loopVar, limitVar: limitStr, startVal, template: loopPromptTemplate };
        }
      }
      continue;
    }

    const assignMatch = line.match(/^([a-zA-Z_]\w*)\s*=\s*(?:int|float|str)?\s*\(?\s*input\s*\(\s*(?:f|r|b)?["']([^"'\\]*(?:\\.[^"'\\]*)*)["']/);
    if (assignMatch) {
      const varName = assignMatch[1];
      const promptText = assignMatch[2].trim();
      expectedCount += 1;
      prompts.push(promptText);
      steps.push({ kind: 'step', prompt: promptText, banner: '', count: 1, isLine: true, varNames: [varName] });
      continue;
    }

    const pyInputMatch = line.match(/input\s*\(\s*(?:f|r|b)?["']([^"'\\]*(?:\\.[^"'\\]*)*)["']\s*\)/);
    if (pyInputMatch) {
      const promptText = pyInputMatch[1].trim();
      expectedCount += 1;
      prompts.push(promptText);
      steps.push({ kind: 'step', prompt: promptText, banner: '', count: 1, isLine: true, varNames: [] });
    } else if (line.includes('input(')) {
      const varAssignPlain = line.match(/^([a-zA-Z_]\w*)\s*=/);
      expectedCount += 1;
      prompts.push('');
      steps.push({
        kind: 'step',
        prompt: '',
        banner: '',
        count: 1,
        isLine: true,
        varNames: varAssignPlain ? [varAssignPlain[1]] : [],
      });
    }
  }

  if (expectedCount === 0 && codeExpectsInput(code, language)) {
    expectedCount = 1;
    steps.push({ kind: 'step', prompt: '> ', banner: '', count: 1, isLine: true, varNames: [] });
    prompts.push('> ');
  }

  return {
    expectedCount,
    prompts,
    steps,
    stripPrompts: prompts.filter(Boolean),
    introPrompts: [],
    dynamicLoop,
  };
}

/**
 * Removes prompt strings from the program's raw stdout so only the computed output is displayed
 */
export function extractProgramOutput(rawStdout = '', prompts = []) {
  if (!rawStdout) return '';
  let cleaned = rawStdout;

  for (const p of prompts) {
    if (!p) continue;
    if (cleaned.includes(p)) {
      cleaned = cleaned.replace(p, '');
    } else {
      const pNorm = p.replace(/\s+/g, ' ').trim();
      if (pNorm) {
        const escaped = pNorm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const reg = new RegExp(escaped, 'i');
        cleaned = cleaned.replace(reg, '');
      }
    }
  }

  cleaned = cleaned.trim();
  return cleaned || rawStdout.trim();
}

export function getTerminalCommand(language = 'c') {
  switch (language) {
    case 'c':
    case 'cpp':
      return './main';
    case 'python':
      return 'python3 main.py';
    case 'java':
      return 'java Main';
    case 'javascript':
      return 'node main.js';
    case 'typescript':
      return 'ts-node main.ts';
    default:
      return './run';
  }
}
