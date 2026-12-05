/**
 * Traditional Interactive Terminal Formatter for Sankalp Coding Lab
 * Emulates the exact step-by-step TTY terminal experience (like Command Prompt, Turbo C, Bash).
 * Input is taken inline, prompt-by-prompt and scan-by-scan.
 */

/**
 * Removes line (// or #) and block (/* ... *\/) comments so comments never trigger fake input prompts
 */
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
 * Extracts a brace-balanced { ... } loop block, or a single statement for braceless loops
 */
function extractLoopBlock(lines, startIdx) {
  const firstLine = lines[startIdx] || '';
  // Find end of `for (...)` header using paren depth so we inspect body syntax accurately
  let afterForHeader = firstLine;
  const forIdx = firstLine.indexOf('for');
  if (forIdx !== -1) {
    const openParen = firstLine.indexOf('(', forIdx);
    if (openParen !== -1) {
      let depth = 0;
      for (let idx = openParen; idx < firstLine.length; idx++) {
        if (firstLine[idx] === '(') depth++;
        else if (firstLine[idx] === ')') {
          depth--;
          if (depth === 0) {
            afterForHeader = firstLine.slice(idx + 1);
            break;
          }
        }
      }
    }
  }

  const trimmedAfter = afterForHeader.trim();
  // Single-line braceless loop on same line: e.g. `for (int i = 0; i < 5; i++) printf("%d", i);`
  if (trimmedAfter && !trimmedAfter.startsWith('{') && trimmedAfter.includes(';')) {
    return { loopBody: afterForHeader + '\n', endIndex: startIdx };
  }

  // Next line starts without `{` -> single-statement braceless loop
  const nextNonEmpty = lines[startIdx + 1]?.trim() || '';
  if (!trimmedAfter.includes('{') && nextNonEmpty && !nextNonEmpty.startsWith('{')) {
    return {
      loopBody: `${afterForHeader}\n${lines[startIdx + 1]}\n`,
      endIndex: startIdx + 1,
    };
  }

  // Brace-balanced loop body
  let loopBody = '';
  let braceDepth = 0;
  let foundStart = false;
  let endIndex = startIdx;

  for (let j = startIdx; j < lines.length; j++) {
    const l = lines[j];
    for (const char of l) {
      if (char === '{') {
        braceDepth++;
        foundStart = true;
      } else if (char === '}') {
        braceDepth--;
      }
    }
    loopBody += l + '\n';
    endIndex = j;
    if (foundStart && braceDepth === 0) {
      break;
    }
  }

  return { loopBody, endIndex };
}

/**
 * Checks if code contains input statements (ignoring comments)
 */
export function codeExpectsInput(code = '', language = '') {
  const clean = stripCodeComments(code, language);
  if (!clean) return false;
  return /(?:scanf\s*\(|cin\s*>>|getchar\s*\(|gets\s*\(|fgets\s*\(|readline|readLine|\.next(?:Line|Int|Double|Float|Long|Byte|Short|Boolean)?\s*\(|input\s*\(|sys\.stdin)/i.test(clean);
}

/**
 * Analyzes code to extract sequential prompts and expected input count.
 * Handles sequential print-input chains and bounded for-loops (e.g. for (int i = 1; i <= 5; i++)).
 */
export function analyzeCodeInputs(code = '', language = 'c') {
  if (!code) return { expectedCount: 0, prompts: [], stripPrompts: [], introPrompts: [], dynamicLoop: null };

  const cleanCode = stripCodeComments(code, language);
  const prompts = [];
  const introPrompts = [];
  const extraStripPrompts = [];
  let expectedCount = 0;
  let dynamicLoop = null;
  const lines = cleanCode.split('\n');

  if (language === 'java') {
    let currentPrompt = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Check for for-loop: for (int i = 1; i <= 5; i++) or for (int i = 0; i < n; i++)
      const loopMatch = line.match(/for\s*\(\s*(?:int\s+)?([a-zA-Z_]\w*)\s*=\s*(\d+)\s*;\s*\1\s*(<=|<)\s*(\d+|[a-zA-Z_]\w*)\s*;\s*[^)]+\)/);
      if (loopMatch) {
        const varName = loopMatch[1];
        const start = parseInt(loopMatch[2], 10);
        const op = loopMatch[3];
        const endStr = loopMatch[4];
        const isConst = /^\d+$/.test(endStr);

        const { loopBody, endIndex } = extractLoopBlock(lines, i);
        i = endIndex;

        const innerInputMatches = loopBody.match(/(?:\b[a-zA-Z_]\w*\.next(?:Line|Int|Double|Float|Long|Byte|Short|Boolean)?|readLine)\s*\(/g);
        if (!innerInputMatches || innerInputMatches.length === 0) {
          continue; // Loop has no keyboard input statements (output/compute loop only)
        }

        const innerPrintMatch = loopBody.match(/System\.out\.print(?:ln)?\s*\(\s*["']([^"']*)["'](?:\s*\+\s*([a-zA-Z_]\w*)\s*\+\s*["']([^"']*)["'])?/);
        let basePrompt = '';
        let hasVar = false;
        let suffix = '';

        if (innerPrintMatch) {
          basePrompt = innerPrintMatch[1];
          if (innerPrintMatch[2] === varName) {
            hasVar = true;
            suffix = innerPrintMatch[3] || '';
          }
        }

        const inputsPerIter = innerInputMatches.length;

        if (isConst) {
          const end = parseInt(endStr, 10);
          const count = op === '<=' ? (end - start + 1) : (end - start);
          expectedCount += count * inputsPerIter;

          for (let k = start; op === '<=' ? k <= end : k < end; k++) {
            if (hasVar) {
              prompts.push(`${basePrompt}${k}${suffix}`.trim());
            } else if (basePrompt) {
              prompts.push(`${basePrompt} (${k})`.trim());
            } else {
              prompts.push(`Element ${k}:`);
            }
          }
        } else {
          dynamicLoop = {
            loopVar: varName,
            limitVar: endStr,
            startVal: start,
            template: hasVar ? `${basePrompt}{${varName}}${suffix}` : (basePrompt || 'Element {i + 1}:'),
          };
        }

        continue;
      }

      // Check normal print statement outside loop:
      const printMatch = line.match(/System\.out\.print(?:ln)?\s*\(\s*["']([^"'\\]*(?:\\.[^"'\\]*)*)["']/);
      if (printMatch) {
        const pText = printMatch[1].replace(/\\n/g, '').trim();
        if (!line.includes('RESULT') && !line.includes('Invalid') && !line.includes('Please provide') && !line.includes('Error')) {
          currentPrompt = pText;
        }
      }

      // Check input statement outside loop:
      const inputMatch = line.match(/\b(?:sc|scanner|in|input|br|reader)\.(?:next(?:Line|Int|Double|Float|Long|Byte|Short|Boolean)?|readLine)\s*\(/i);
      if (inputMatch) {
        expectedCount++;
        if (currentPrompt) {
          prompts.push(currentPrompt);
          currentPrompt = '';
        }
      }
    }
  } else if (language === 'c' || language === 'cpp') {
    let currentPrompt = '';

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Check for for-loop: constant or variable limit
      const loopMatch = line.match(/for\s*\(\s*(?:int\s+)?([a-zA-Z_]\w*)\s*=\s*(\d+)\s*;\s*\1\s*(<=|<)\s*(\d+|[a-zA-Z_]\w*)\s*;\s*[^)]+\)/);
      if (loopMatch) {
        const varName = loopMatch[1];
        const start = parseInt(loopMatch[2], 10);
        const op = loopMatch[3];
        const endStr = loopMatch[4];
        const isConst = /^\d+$/.test(endStr);

        const { loopBody, endIndex } = extractLoopBlock(lines, i);
        i = endIndex;

        let inputsPerIter = 0;
        const scanfMatch = loopBody.match(/scanf\s*\(\s*["']([^"']*)["']/);
        if (scanfMatch) {
          const specs = scanfMatch[1].match(/%[a-zA-Z]/g);
          inputsPerIter = specs ? specs.length : 1;
        } else {
          const cinMatch = loopBody.match(/>>\s*[a-zA-Z0-9_\[\]]+/g);
          if (cinMatch) {
            inputsPerIter = cinMatch.length;
          } else if (/(?:getchar|gets|fgets)\s*\(/.test(loopBody)) {
            inputsPerIter = 1;
          }
        }

        if (inputsPerIter === 0) {
          continue; // Pure output / compute loop — never prompt user for input
        }

        const innerPrintMatch = loopBody.match(/(?:printf|cout\s*<<)\s*\(?\s*["']([^"']*)["']/);
        let basePrompt = innerPrintMatch ? innerPrintMatch[1].replace(/%[a-zA-Z]/g, '').replace(/\\n/g, '').trim() : '';

        if (isConst) {
          const end = parseInt(endStr, 10);
          const count = op === '<=' ? (end - start + 1) : (end - start);
          expectedCount += count * inputsPerIter;

          if (currentPrompt) {
            introPrompts.push(currentPrompt);
            extraStripPrompts.push(currentPrompt);
            currentPrompt = '';
          }

          for (let k = start; op === '<=' ? k <= end : k < end; k++) {
            prompts.push(basePrompt ? `${basePrompt} ${k}:` : `Element ${k}:`);
          }
        } else {
          if (currentPrompt) {
            extraStripPrompts.push(currentPrompt);
          }
          dynamicLoop = {
            loopVar: varName,
            limitVar: endStr,
            startVal: start,
            template: basePrompt ? `${basePrompt} {${varName} + 1}:` : 'Element {i + 1}:',
          };
        }

        continue;
      }

      // Check normal printf/cout outside loop:
      const printMatch = line.match(/(?:printf|cout\s*<<)\s*\(?\s*["']([^"'\\]*(?:\\.[^"'\\]*)*)["']/);
      if (printMatch) {
        const pText = printMatch[1].replace(/\\n/g, '').trim();
        const hasOnlyFormat = /^%[a-zA-Z0-9\s]+$/.test(pText);
        if (!hasOnlyFormat && !line.includes('Result') && !line.includes('Sum Of') && !line.includes('Total')) {
          currentPrompt = pText;
        }
      }

      // Check scanf or cin outside loop:
      const scanfMatch = line.match(/scanf\s*\(\s*["']([^"']*)["']/);
      if (scanfMatch) {
        const specs = scanfMatch[1].match(/%[a-zA-Z]/g);
        const count = specs ? specs.length : 1;
        expectedCount += count;
        if (currentPrompt) {
          prompts.push(currentPrompt);
          currentPrompt = '';
        }
      } else {
        const cinMatch = line.match(/>>\s*[a-zA-Z0-9_\[\]]+/g);
        if (cinMatch) {
          expectedCount += cinMatch.length;
          if (currentPrompt) {
            prompts.push(currentPrompt);
            currentPrompt = '';
          }
        }
      }
    }
  } else if (language === 'python') {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      // Check for Python loop: for i in range(n) or for i in range(5) or for i in range(1, 6)
      const rangeMatch = line.match(/for\s+([a-zA-Z_]\w*)\s+in\s+range\s*\(\s*(?:(\d+)\s*,\s*)?([a-zA-Z0-9_]+)\s*\)/);
      if (rangeMatch) {
        const loopVar = rangeMatch[1];
        const startVal = rangeMatch[2] ? parseInt(rangeMatch[2], 10) : 0;
        const limitStr = rangeMatch[3];
        const isConstLimit = /^\d+$/.test(limitStr);

        let loopPromptTemplate = '';
        let hasLoopInput = false;
        let lastBodyIndex = i;

        for (let j = i + 1; j < lines.length; j++) {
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

        i = lastBodyIndex; // skip past loop body lines to prevent duplicate matches

        if (hasLoopInput) {
          if (isConstLimit) {
            const endVal = parseInt(limitStr, 10);
            const count = endVal - startVal;
            expectedCount += count;
            for (let k = startVal; k < endVal; k++) {
              let p = loopPromptTemplate;
              if (p) {
                p = p.replace(new RegExp(`\\{\\s*${loopVar}\\s*\\+\\s*1\\s*\\}`, 'g'), String(k + 1));
                p = p.replace(new RegExp(`\\{\\s*${loopVar}\\s*\\}`, 'g'), String(k));
                prompts.push(p);
              } else {
                prompts.push(`Element ${k + 1}:`);
              }
            }
          } else {
            dynamicLoop = {
              loopVar,
              limitVar: limitStr,
              startVal,
              template: loopPromptTemplate,
            };
          }
        }
        continue;
      }

      // Check for assignment: n = int(input(...))
      const assignMatch = line.match(/^([a-zA-Z_]\w*)\s*=\s*(?:int|float|str)?\s*\(?\s*input\s*\(\s*(?:f|r|b)?["']([^"'\\]*(?:\\.[^"'\\]*)*)["']/);
      if (assignMatch) {
        const promptText = assignMatch[2].trim();
        expectedCount++;
        prompts.push(promptText);
        continue;
      }

      // Check standard input("prompt") outside loop (including f-strings: input(f"...") or input('...'))
      const pyInputMatch = line.match(/input\s*\(\s*(?:f|r|b)?["']([^"'\\]*(?:\\.[^"'\\]*)*)["']\s*\)/);
      if (pyInputMatch) {
        expectedCount++;
        prompts.push(pyInputMatch[1].trim());
      } else if (line.includes('input(')) {
        // Plain input() without string prompt - do NOT push "Enter input:"!
        expectedCount++;
        prompts.push('');
      }
    }
  }

  // Safety fallback
  if (expectedCount === 0 && codeExpectsInput(code, language)) {
    expectedCount = 1;
  }

  const stripPrompts = Array.from(new Set([...extraStripPrompts, ...prompts])).filter(Boolean);
  return { expectedCount, prompts, stripPrompts, introPrompts, dynamicLoop };
}

/**
 * Robustly removes prompt strings from the program's raw stdout so only the resultant output is displayed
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
  // Safe fallback: never suppress output if cleaned is empty but rawStdout had real text
  return cleaned || rawStdout.trim();
}

/**
 * Returns terminal executable command for the language
 */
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
