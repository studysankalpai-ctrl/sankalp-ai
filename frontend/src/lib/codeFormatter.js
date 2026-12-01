/**
 * Pure-client syntax-aware source code formatter for Coding Lab.
 * Handles C, C++, Java, Python, and provides clean fallback formatting for JavaScript / TypeScript.
 */

const BRACE_FLOW_KEYWORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'synchronized']);

const C_TYPE_KEYWORDS = new Set([
  'void',
  'char',
  'short',
  'int',
  'long',
  'float',
  'double',
  'signed',
  'unsigned',
  'bool',
  'wchar_t',
  'char8_t',
  'char16_t',
  'char32_t',
  'size_t',
  'ssize_t',
  'int8_t',
  'int16_t',
  'int32_t',
  'int64_t',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'uint64_t',
  'auto',
  'const',
  'volatile',
  'static',
  'extern',
  'register',
  'struct',
  'class',
  'enum',
  'union',
  'typename',
  'string',
]);

const GENERIC_CONTAINER_NAMES = new Set([
  'template',
  'vector',
  'array',
  'deque',
  'list',
  'forward_list',
  'set',
  'multiset',
  'unordered_set',
  'map',
  'multimap',
  'unordered_map',
  'pair',
  'tuple',
  'stack',
  'queue',
  'priority_queue',
  'optional',
  'variant',
  'unique_ptr',
  'shared_ptr',
  'weak_ptr',
  'function',
  'span',
  'bitset',
  'List',
  'ArrayList',
  'LinkedList',
  'Set',
  'HashSet',
  'TreeSet',
  'Map',
  'HashMap',
  'TreeMap',
  'Queue',
  'Deque',
  'ArrayDeque',
  'Stack',
  'PriorityQueue',
  'Collection',
  'Iterable',
  'Iterator',
  'Comparable',
  'Optional',
  'Stream',
  'Promise',
  'Array',
  'Record',
  'Partial',
  'Required',
  'Readonly',
  'Pick',
  'Omit',
]);

const MULTI_CHAR_OPS = [
  '>>>=',
  '===',
  '!==',
  '>>>',
  '<<=',
  '>>=',
  '...',
  '::',
  '->',
  '=>',
  '?.',
  '??',
  '&&',
  '||',
  '<=',
  '>=',
  '==',
  '!=',
  '<<',
  '>>',
  '++',
  '--',
  '+=',
  '-=',
  '*=',
  '/=',
  '%=',
  '&=',
  '|=',
  '^=',
  '**',
];

const SINGLE_CHAR_OPS = new Set(['=', '+', '-', '*', '/', '%', '<', '>', '&', '|', '^', '!', '~', '?', ':']);
const PUNCT_CHARS = new Set(['{', '}', '(', ')', '[', ']', ';', ',', '.']);

function isIdentStart(ch) {
  return /[A-Za-z_$@]/.test(ch);
}

function isIdentPart(ch) {
  return /[A-Za-z0-9_$]/.test(ch);
}

function isUnaryPrefixPrev(prev) {
  if (!prev) return true;
  if (prev.type === 'punct') {
    return ['(', '[', '{', ',', ';', ':'].includes(prev.value);
  }
  if (prev.type === 'operator') {
    return prev.value !== '++' && prev.value !== '--';
  }
  if (prev.type === 'ident') {
    return [
      'return',
      'case',
      'throw',
      'delete',
      'typeof',
      'void',
      'await',
      'yield',
      'new',
      'in',
      'of',
      'else',
    ].includes(prev.value);
  }
  return false;
}

function shouldRegexFollow(prev) {
  if (!prev) return true;
  if (prev.type === 'punct') {
    return ['(', '[', '{', ',', ';'].includes(prev.value);
  }
  if (prev.type === 'operator') {
    return prev.value !== '++' && prev.value !== '--';
  }
  if (prev.type === 'ident') {
    return ['return', 'case', 'throw', 'await', 'yield', 'else'].includes(prev.value);
  }
  return false;
}

function tokenizeBraceCode(source, language) {
  const tokens = [];
  const n = source.length;
  let i = 0;
  let atLineStart = true;
  let lastNonTrivial = null;

  const pushToken = (tok) => {
    tokens.push(tok);
    if (tok.type !== 'newline' && tok.type !== 'line_comment' && tok.type !== 'block_comment') {
      lastNonTrivial = tok;
    }
  };

  while (i < n) {
    const ch = source[i];

    if (ch === '\r') {
      i += 1;
      continue;
    }

    if (ch === '\n') {
      pushToken({ type: 'newline', value: '\n' });
      atLineStart = true;
      i += 1;
      continue;
    }

    if (ch === ' ' || ch === '\t') {
      i += 1;
      continue;
    }

    // C / C++ preprocessor directives (#include, #define, etc.)
    if (atLineStart && ch === '#' && (language === 'c' || language === 'cpp')) {
      let end = i;
      while (end < n) {
        if (source[end] === '\n') {
          let prevIdx = end - 1;
          while (prevIdx >= i && source[prevIdx] === '\r') prevIdx -= 1;
          if (prevIdx >= i && source[prevIdx] === '\\') {
            end += 1;
            continue;
          }
          break;
        }
        end += 1;
      }
      let directive = source.slice(i, end).trim();
      directive = directive.replace(/^(#\s*include)\s*(?=[<"])/, '$1 ');
      pushToken({ type: 'preprocessor', value: directive });
      atLineStart = false;
      i = end;
      continue;
    }

    atLineStart = false;

    // Single-line comment
    if (ch === '/' && source[i + 1] === '/') {
      let end = i + 2;
      while (end < n && source[end] !== '\n') end += 1;
      pushToken({ type: 'line_comment', value: source.slice(i, end).trimEnd() });
      i = end;
      continue;
    }

    // Multi-line block comment
    if (ch === '/' && source[i + 1] === '*') {
      let end = i + 2;
      while (end < n - 1 && !(source[end] === '*' && source[end + 1] === '/')) {
        end += 1;
      }
      end = end < n - 1 ? end + 2 : n;
      pushToken({ type: 'block_comment', value: source.slice(i, end) });
      i = end;
      continue;
    }

    // Strings / char literals / template literals
    if (ch === '"' || ch === "'" || (ch === '`' && (language === 'javascript' || language === 'typescript'))) {
      const quote = ch;
      let end = i + 1;
      while (end < n) {
        if (source[end] === '\\') {
          end += 2;
          continue;
        }
        if (source[end] === quote) {
          end += 1;
          break;
        }
        end += 1;
      }
      pushToken({ type: 'string', value: source.slice(i, end) });
      i = end;
      continue;
    }

    // JavaScript / TypeScript regex literal
    if (
      ch === '/' &&
      (language === 'javascript' || language === 'typescript') &&
      shouldRegexFollow(lastNonTrivial)
    ) {
      let end = i + 1;
      let inClass = false;
      let validRegex = false;
      while (end < n && source[end] !== '\n') {
        const c = source[end];
        if (c === '\\') {
          end += 2;
          continue;
        }
        if (c === '[') inClass = true;
        else if (c === ']') inClass = false;
        else if (c === '/' && !inClass) {
          end += 1;
          while (end < n && /[a-z]/i.test(source[end])) end += 1;
          validRegex = true;
          break;
        }
        end += 1;
      }
      if (validRegex) {
        pushToken({ type: 'string', value: source.slice(i, end) });
        i = end;
        continue;
      }
    }

    // Number literal (including scientific notation like 1e-5, hex, binary)
    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(source[i + 1] || ''))) {
      let end = i + 1;
      while (end < n) {
        const c = source[end];
        if (/[A-Za-z0-9._']/.test(c)) {
          if ((c === 'e' || c === 'E' || c === 'p' || c === 'P') && (source[end + 1] === '+' || source[end + 1] === '-')) {
            end += 2;
            continue;
          }
          end += 1;
          continue;
        }
        break;
      }
      pushToken({ type: 'number', value: source.slice(i, end) });
      i = end;
      continue;
    }

    // Multi-character operators
    let matchedOp = null;
    for (const op of MULTI_CHAR_OPS) {
      if (source.startsWith(op, i)) {
        matchedOp = op;
        break;
      }
    }
    if (matchedOp) {
      pushToken({ type: 'operator', value: matchedOp });
      i += matchedOp.length;
      continue;
    }

    if (SINGLE_CHAR_OPS.has(ch)) {
      pushToken({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    if (PUNCT_CHARS.has(ch)) {
      pushToken({ type: 'punct', value: ch });
      i += 1;
      continue;
    }

    // Java/TS Annotation or normal identifier
    if (isIdentStart(ch)) {
      let end = i + 1;
      while (end < n && isIdentPart(source[end])) end += 1;
      const word = source.slice(i, end);
      pushToken({
        type: word.startsWith('@') ? 'annotation' : 'ident',
        value: word,
        hadLeadingSpace: i > 0 && /\s/.test(source[i - 1]),
      });
      i = end;
      continue;
    }

    // Unknown symbol - keep cleanly
    pushToken({ type: 'other', value: ch });
    i += 1;
  }

  return tokens;
}

function nextRealToken(tokens, startIdx) {
  for (let i = startIdx; i < tokens.length; i += 1) {
    const t = tokens[i];
    if (t.type !== 'newline' && t.type !== 'line_comment' && t.type !== 'block_comment') {
      return { token: t, index: i };
    }
  }
  return { token: null, index: -1 };
}

function looksLikeGenericStart(tokens, ltIdx) {
  // Preceding non-trivial token must exist on the same logical expression
  let prevIdx = ltIdx - 1;
  while (prevIdx >= 0 && tokens[prevIdx].type === 'newline') return false;
  while (prevIdx >= 0 && (tokens[prevIdx].type === 'line_comment' || tokens[prevIdx].type === 'block_comment')) {
    prevIdx -= 1;
  }
  if (prevIdx < 0) return false;
  const prev = tokens[prevIdx];
  if (prev.type !== 'ident' && !(prev.type === 'punct' && prev.value === ']')) return false;

  const isKnownContainer =
    GENERIC_CONTAINER_NAMES.has(prev.value) ||
    /^[A-Z][A-Za-z0-9_]*$/.test(prev.value) ||
    (prevIdx >= 2 && tokens[prevIdx - 1]?.type === 'operator' && tokens[prevIdx - 1].value === '::');

  if (!isKnownContainer) return false;

  let depth = 0;
  for (let i = ltIdx; i < tokens.length && i < ltIdx + 60; i += 1) {
    const t = tokens[i];
    if (t.type === 'newline') continue;
    if (t.type === 'punct' && (t.value === ';' || t.value === '{' || t.value === '}' || t.value === '(')) {
      return false;
    }
    if (t.type === 'operator') {
      if (['=', '==', '!=', '&&', '||', '+', '-', '/', '%', '!'].includes(t.value)) return false;
      if (t.value === '<') {
        depth += 1;
        continue;
      }
      if (t.value === '>') {
        depth -= 1;
        if (depth === 0) return true;
        continue;
      }
      if (t.value === '>>' && depth >= 2) {
        depth -= 2;
        if (depth === 0) return true;
        continue;
      }
    }
  }
  return false;
}

function findMatchingInlineBrace(tokens, openIdx) {
  let depth = 0;
  let parts = 0;
  for (let i = openIdx; i < tokens.length && i < openIdx + 80; i += 1) {
    const t = tokens[i];
    if (t.type === 'punct' && t.value === ';') return -1;
    if (t.type === 'line_comment') return -1;
    if (t.type === 'punct' && t.value === '{') {
      depth += 1;
    } else if (t.type === 'punct' && t.value === '}') {
      depth -= 1;
      if (depth === 0) return parts <= 36 ? i : -1;
    } else if (t.type !== 'newline') {
      parts += 1;
    }
  }
  return -1;
}

function isInlineBraceContext(tokens, openIdx, prevReal, language) {
  // Empty block "{}"
  const { token: firstInside } = nextRealToken(tokens, openIdx + 1);
  if (firstInside?.type === 'punct' && firstInside.value === '}') {
    return findMatchingInlineBrace(tokens, openIdx);
  }

  // Array / struct / object initializer after =, return, (, [, ,, :
  const isInitializerPrev =
    !prevReal ||
    (prevReal.type === 'operator' && ['=', ':', '=>'].includes(prevReal.value)) ||
    (prevReal.type === 'punct' && ['(', '[', ',', '{', ':'].includes(prevReal.value)) ||
    (prevReal.type === 'ident' && prevReal.value === 'return') ||
    (language === 'java' && prevReal.type === 'punct' && prevReal.value === ']');

  if (!isInitializerPrev) return -1;
  return findMatchingInlineBrace(tokens, openIdx);
}

function formatBraceCode(source, language) {
  const indentSize = language === 'javascript' || language === 'typescript' ? 2 : 4;
  const indentUnit = ' '.repeat(indentSize);
  const tokens = tokenizeBraceCode(source, language);

  if (tokens.length === 0) return source;

  const lines = [];
  let current = '';
  let indentLevel = 0;
  let parenDepth = 0;
  let genericDepth = 0;
  let inlineBraceDepth = 0;
  let pendingBlankLine = false;
  let prevSectionType = null; // 'preprocessor' | 'code'
  let prevToken = null; // last non-newline, non-comment token emitted on line/stream
  let prevLineToken = null; // last non-newline token on current line

  // Block stack tracks switches so case/default align neatly
  const blockStack = [];
  const parenStack = []; // 'for' | 'other'
  let unbracedFlowIndent = 0;

  // Statement start tracking for C/C++ pointer * and &
  let atStatementStart = true;

  const currentTotalIndent = () => indentLevel + unbracedFlowIndent;

  const flushLine = () => {
    const trimmed = current.replace(/[ \t]+$/g, '');
    if (trimmed.length > 0) {
      if (pendingBlankLine && lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      pendingBlankLine = false;
      lines.push(trimmed);
    }
    current = '';
    prevLineToken = null;
  };

  const ensureIndent = () => {
    if (current.length === 0) {
      current = indentUnit.repeat(Math.max(0, currentTotalIndent()));
    }
  };

  const appendText = (text) => {
    ensureIndent();
    current += text;
  };

  const endsWithSpace = () => current.length === 0 || current.endsWith(' ');

  const trimTrailingSpace = () => {
    current = current.replace(/[ ]+$/, '');
  };

  const isDeclarationPointer = (idx) => {
    if (prevToken?.type === 'ident' && C_TYPE_KEYWORDS.has(prevToken.value)) return true;
    const next = nextRealToken(tokens, idx + 1).token;
    if (!next) return false;
    if (atStatementStart && prevToken?.type === 'ident' && next.type === 'ident') {
      // Look ahead for =, ;, ,, [, ) so `Node *head = nullptr;` is pointer decl while `a * b;` is binary
      const afterIdent = nextRealToken(tokens, idx + 2).token;
      if (
        afterIdent &&
        ((afterIdent.type === 'operator' && afterIdent.value === '=') ||
          (afterIdent.type === 'punct' && [';', ',', '[', ')'].includes(afterIdent.value)))
      ) {
        return true;
      }
    }
    if (parenDepth > 0 && prevToken?.type === 'ident' && next.type === 'ident') {
      const afterIdent = nextRealToken(tokens, idx + 2).token;
      if (afterIdent?.type === 'punct' && [',', ')'].includes(afterIdent.value)) {
        // Distinguish function param `(Node *head)` vs call `(a * b)` via PascalCase or C type
        if (/^[A-Z]/.test(prevToken.value) || C_TYPE_KEYWORDS.has(prevToken.value)) return true;
      }
    }
    if (prevToken?.type === 'operator' && (prevToken.value === '>' || prevToken.value === '>>')) {
      return next.type === 'ident';
    }
    return false;
  };

  let consecutiveNewlines = 0;
  let justClosedGeneric = false;

  for (let i = 0; i < tokens.length; i += 1) {
    const tok = tokens[i];

    if (tok.type === 'newline') {
      consecutiveNewlines += 1;
      if (consecutiveNewlines >= 2 && current.trim().length === 0 && lines.length > 0) {
        pendingBlankLine = true;
      }
      continue;
    }

    const hadNewlineBefore = consecutiveNewlines > 0;
    consecutiveNewlines = 0;
    const prevWasClosedGeneric = justClosedGeneric;
    justClosedGeneric = false;

    // If previous line ended an unbraced flow statement (wait: only when newline breaks an unbraced stmt)
    if (tok.type === 'preprocessor') {
      flushLine();
      if (prevSectionType === 'code') pendingBlankLine = true;
      if (pendingBlankLine && lines.length > 0 && lines[lines.length - 1] !== '') {
        lines.push('');
      }
      pendingBlankLine = false;
      lines.push(tok.value);
      prevSectionType = 'preprocessor';
      atStatementStart = true;
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (prevSectionType === 'preprocessor') {
      pendingBlankLine = true;
    }
    prevSectionType = 'code';

    // Line comment
    if (tok.type === 'line_comment') {
      if (!hadNewlineBefore && current.trim().length > 0) {
        trimTrailingSpace();
        current += `  ${tok.value}`;
        flushLine();
      } else {
        flushLine();
        appendText(tok.value);
        flushLine();
      }
      continue;
    }

    // Block comment
    if (tok.type === 'block_comment') {
      const isMulti = tok.value.includes('\n');
      if (isMulti) {
        flushLine();
        const commentLines = tok.value.split('\n');
        commentLines.forEach((cl, idx) => {
          const clean = idx === 0 ? cl.trim() : cl.trim();
          const prefix = indentUnit.repeat(Math.max(0, currentTotalIndent()));
          lines.push(idx === 0 ? `${prefix}${clean}` : clean.startsWith('*') ? `${prefix} ${clean}` : `${prefix}${clean}`);
        });
      } else {
        if (!endsWithSpace()) appendText(' ');
        appendText(tok.value);
        appendText(' ');
      }
      continue;
    }

    // Inline brace blocks like {}, {1, 2, 3}, { a: 1 }
    if (tok.type === 'punct' && tok.value === '{' && inlineBraceDepth === 0) {
      const matchEndIdx = isInlineBraceContext(tokens, i, prevToken, language);
      if (matchEndIdx > i) {
        if (current.trim().length > 0 && !endsWithSpace() && prevToken?.value !== '(' && prevToken?.value !== '[') {
          appendText(' ');
        }
        appendText('{');
        inlineBraceDepth = 1;
        prevToken = tok;
        prevLineToken = tok;
        continue;
      }
    }

    if (inlineBraceDepth > 0) {
      if (tok.type === 'punct' && tok.value === '{') {
        if (!endsWithSpace() && prevToken?.value !== '{') appendText(' ');
        appendText('{');
        inlineBraceDepth += 1;
      } else if (tok.type === 'punct' && tok.value === '}') {
        inlineBraceDepth -= 1;
        trimTrailingSpace();
        appendText('}');
      } else if (tok.type === 'punct' && tok.value === ',') {
        trimTrailingSpace();
        appendText(', ');
      } else if (tok.type === 'operator' && tok.value === ':') {
        trimTrailingSpace();
        appendText(': ');
      } else {
        const needsSpace =
          prevToken &&
          prevToken.value !== '{' &&
          prevToken.value !== '(' &&
          prevToken.value !== '[' &&
          prevToken.value !== ',' &&
          prevToken.value !== ':' &&
          !(tok.type === 'operator' && (prevToken.value === ' ' || isUnaryPrefixPrev(prevToken)));
        if (tok.type === 'operator') {
          if (isUnaryPrefixPrev(prevToken)) {
            if (prevToken?.value === ',' || prevToken?.value === ':') appendText(' ');
            appendText(tok.value);
          } else {
            if (!endsWithSpace()) appendText(' ');
            appendText(`${tok.value} `);
          }
        } else {
          if (needsSpace && !endsWithSpace()) appendText(' ');
          appendText(tok.value);
        }
      }
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Standard block opening `{`
    if (tok.type === 'punct' && tok.value === '{') {
      unbracedFlowIndent = 0;
      const isSwitch = (() => {
        // Check if current line started with switch (...)
        return /^\s*switch\s*\(/.test(current);
      })();
      trimTrailingSpace();
      if (current.length > 0) {
        current += ' {';
      } else {
        appendText('{');
      }
      flushLine();
      indentLevel += 1;
      blockStack.push({ type: isSwitch ? 'switch' : 'block', caseActive: false });
      atStatementStart = true;
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Standard block closing `}`
    if (tok.type === 'punct' && tok.value === '}') {
      unbracedFlowIndent = 0;
      flushLine();
      const topBlock = blockStack.pop();
      if (topBlock?.type === 'switch' && topBlock.caseActive) {
        indentLevel = Math.max(0, indentLevel - 1);
      }
      indentLevel = Math.max(0, indentLevel - 1);
      appendText('}');

      const { token: nextTok } = nextRealToken(tokens, i + 1);
      const isContinuationAfterBrace =
        (nextTok?.type === 'ident' && ['else', 'catch', 'finally', 'while'].includes(nextTok.value)) ||
        (nextTok?.type === 'punct' && [';', ',', ')', ']'].includes(nextTok.value));

      if (isContinuationAfterBrace) {
        if (nextTok.type === 'ident') {
          appendText(' ');
        }
      } else {
        flushLine();
        if (indentLevel === 0 && nextTok) {
          pendingBlankLine = true;
        }
      }

      atStatementStart = true;
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Switch `case ...:` / `default:`
    if (
      blockStack.length > 0 &&
      blockStack[blockStack.length - 1].type === 'switch' &&
      tok.type === 'ident' &&
      (tok.value === 'case' || tok.value === 'default')
    ) {
      flushLine();
      const sw = blockStack[blockStack.length - 1];
      if (sw.caseActive) {
        indentLevel = Math.max(0, indentLevel - 1);
        sw.caseActive = false;
      }
      appendText(tok.value);
      atStatementStart = false;
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Annotations (`@Override`)
    if (tok.type === 'annotation') {
      if (current.trim().length > 0) flushLine();
      appendText(tok.value);
      const { token: nextTok } = nextRealToken(tokens, i + 1);
      if (nextTok && !(nextTok.type === 'punct' && nextTok.value === '(')) {
        flushLine();
      }
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Generic `<` and `>` handling in C++/Java/TS
    if (tok.type === 'operator' && tok.value === '<' && (genericDepth > 0 || looksLikeGenericStart(tokens, i))) {
      trimTrailingSpace();
      appendText('<');
      genericDepth += 1;
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (genericDepth > 0 && tok.type === 'operator' && (tok.value === '>' || tok.value === '>>')) {
      trimTrailingSpace();
      if (tok.value === '>>' && genericDepth >= 2) {
        appendText('>>');
        genericDepth -= 2;
      } else {
        appendText('>');
        genericDepth -= 1;
      }
      if (genericDepth === 0) {
        justClosedGeneric = true;
        const { token: nextTok } = nextRealToken(tokens, i + 1);
        if (nextTok && (nextTok.type === 'ident' || nextTok.type === 'number' || nextTok.value === '{')) {
          appendText(' ');
        }
      }
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Parentheses & Brackets
    if (tok.type === 'punct' && tok.value === '(') {
      parenDepth += 1;
      const isForParen = prevToken?.type === 'ident' && prevToken.value === 'for';
      parenStack.push(isForParen ? 'for' : 'other');

      if (prevToken?.type === 'ident' && BRACE_FLOW_KEYWORDS.has(prevToken.value)) {
        if (!endsWithSpace()) appendText(' ');
      } else if (
        prevWasClosedGeneric ||
        prevToken?.type === 'ident' ||
        prevToken?.type === 'annotation' ||
        prevToken?.value === ')' ||
        prevToken?.value === ']'
      ) {
        trimTrailingSpace();
      } else if (prevToken?.type === 'operator' && prevToken.value !== '!' && prevToken.value !== '~') {
        if (!endsWithSpace()) appendText(' ');
      }
      appendText('(');
      atStatementStart = false;
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (tok.type === 'punct' && tok.value === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      parenStack.pop();
      trimTrailingSpace();
      appendText(')');

      const { token: nextTok } = nextRealToken(tokens, i + 1);
      // Annotation followed by method/class breaks to new line
      if (current.trim().startsWith('@') && parenDepth === 0 && nextTok?.type !== 'punct') {
        flushLine();
      } else if (nextTok && nextTok.type === 'ident' && /^\s*(if|else if|for|while|switch|catch|synchronized)\s*\(/.test(current)) {
        // Single-line statement after `if (cond)` without `{`
        if (!hadNewlineBefore) appendText(' ');
      }
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (tok.type === 'punct' && tok.value === '[') {
      parenDepth += 1;
      if (prevToken?.type === 'operator' && prevToken.value !== ']' && !isUnaryPrefixPrev(prevToken)) {
        if (!endsWithSpace()) appendText(' ');
      } else {
        trimTrailingSpace();
      }
      appendText('[');
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (tok.type === 'punct' && tok.value === ']') {
      parenDepth = Math.max(0, parenDepth - 1);
      trimTrailingSpace();
      appendText(']');
      const { token: nextTok } = nextRealToken(tokens, i + 1);
      if (nextTok?.type === 'ident') appendText(' ');
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (tok.type === 'punct' && tok.value === '.') {
      trimTrailingSpace();
      appendText('.');
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (tok.type === 'punct' && tok.value === ',') {
      trimTrailingSpace();
      appendText(',');
      const { token: nextTok } = nextRealToken(tokens, i + 1);
      if (nextTok && nextTok.value !== ')' && nextTok.value !== ']' && nextTok.value !== '}') {
        appendText(' ');
      }
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    if (tok.type === 'punct' && tok.value === ';') {
      trimTrailingSpace();
      appendText(';');
      if (parenDepth > 0) {
        const { token: nextTok } = nextRealToken(tokens, i + 1);
        if (nextTok && nextTok.value !== ')' && nextTok.value !== ';') {
          appendText(' ');
        }
      } else {
        const nextIdx = i + 1;
        const inlineCommentAfter =
          tokens[nextIdx]?.type === 'line_comment' ? tokens[nextIdx] : null;
        if (inlineCommentAfter) {
          current += `  ${inlineCommentAfter.value}`;
          i = nextIdx;
        }
        const closedTypeDecl = prevToken?.type === 'punct' && prevToken.value === '}';
        flushLine();
        unbracedFlowIndent = 0;
        atStatementStart = true;

        // Add blank line after `using namespace ...;` or top-level `};` before functions/classes
        const lastLine = lines[lines.length - 1] || '';
        if (
          /^using\s+namespace\s+/.test(lastLine) ||
          (closedTypeDecl && indentLevel === 0)
        ) {
          const { token: afterSemi } = nextRealToken(tokens, i + 1);
          if (afterSemi && !(afterSemi.type === 'ident' && afterSemi.value === 'using')) {
            pendingBlankLine = true;
          }
        }
      }
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Colon `:` handling (case/default label vs ternary `a ? b : c` vs range-for `for (int x : arr)` vs TS type `x: string`)
    if (tok.type === 'operator' && tok.value === ':') {
      const topBlock = blockStack[blockStack.length - 1];
      if (
        topBlock?.type === 'switch' &&
        parenDepth === 0 &&
        /^\s*(case\b|default\b)/.test(current)
      ) {
        trimTrailingSpace();
        appendText(':');
        flushLine();
        if (!topBlock.caseActive) {
          indentLevel += 1;
          topBlock.caseActive = true;
        }
        atStatementStart = true;
      } else if (
        (language === 'typescript' || language === 'javascript') &&
        !current.includes('?') &&
        (prevToken?.type === 'ident' || prevToken?.value === ')' || prevToken?.value === ']')
      ) {
        trimTrailingSpace();
        appendText(': ');
      } else if (language === 'cpp' && parenDepth === 0 && /^\s*(public|private|protected)\s*$/.test(current)) {
        trimTrailingSpace();
        appendText(':');
        flushLine();
      } else {
        trimTrailingSpace();
        appendText(' : ');
      }
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Operators
    if (tok.type === 'operator') {
      if (tok.value === '::' || tok.value === '->' || tok.value === '?.') {
        trimTrailingSpace();
        appendText(tok.value);
      } else if (tok.value === '++' || tok.value === '--') {
        if (
          prevToken &&
          (prevToken.type === 'ident' || (prevToken.type === 'punct' && (prevToken.value === ')' || prevToken.value === ']')))
        ) {
          trimTrailingSpace();
          appendText(tok.value);
          const { token: nextTok } = nextRealToken(tokens, i + 1);
          if (nextTok && (nextTok.type === 'ident' || nextTok.type === 'number')) {
            appendText(' ');
          }
        } else {
          if (current.trim().length > 0 && !endsWithSpace() && prevToken?.value !== '(' && prevToken?.value !== '[') {
            appendText(' ');
          }
          appendText(tok.value);
        }
      } else if (tok.value === '!' || tok.value === '~') {
        if (
          current.trim().length > 0 &&
          !endsWithSpace() &&
          prevToken?.value !== '(' &&
          prevToken?.value !== '[' &&
          prevToken?.value !== '!'
        ) {
          appendText(' ');
        }
        appendText(tok.value);
      } else if ((tok.value === '+' || tok.value === '-') && isUnaryPrefixPrev(prevToken)) {
        if (current.trim().length > 0 && !endsWithSpace() && prevToken?.value !== '(' && prevToken?.value !== '[') {
          appendText(' ');
        }
        appendText(tok.value);
      } else if (tok.value === '*' && prevToken?.type === 'punct' && prevToken.value === '.') {
        // Java / TS wildcard import e.g. `import java.util.*;`
        trimTrailingSpace();
        appendText('*');
      } else if (tok.value === '*' || tok.value === '&') {
        if (isUnaryPrefixPrev(prevToken)) {
          if (current.trim().length > 0 && !endsWithSpace() && prevToken?.value !== '(' && prevToken?.value !== '[') {
            appendText(' ');
          }
          appendText(tok.value);
        } else if ((language === 'c' || language === 'cpp') && isDeclarationPointer(i)) {
          trimTrailingSpace();
          appendText(` ${tok.value}`);
        } else {
          if (!endsWithSpace()) appendText(' ');
          appendText(`${tok.value} `);
        }
      } else {
        if (!endsWithSpace()) appendText(' ');
        appendText(`${tok.value} `);
      }
      atStatementStart = false;
      prevToken = tok;
      prevLineToken = tok;
      continue;
    }

    // Identifiers, keywords, numbers, strings
    if (hadNewlineBefore && current.trim().length > 0) {
      // Unbraced control flow on previous line breaking onto next line -> indent +1 for single statement
      if (
        prevLineToken?.type === 'punct' &&
        prevLineToken.value === ')' &&
        /^\s*(if|else if|for|while)\s*\(/.test(current)
      ) {
        flushLine();
        unbracedFlowIndent = 1;
      } else if (prevLineToken?.type === 'ident' && prevLineToken.value === 'else') {
        if (tok.type === 'ident' && tok.value === 'if') {
          appendText(' ');
        } else {
          flushLine();
          unbracedFlowIndent = 1;
        }
      }
    }

    const needsSpaceBefore = (() => {
      if (current.trim().length === 0) return false;
      if (endsWithSpace()) return false;
      if (!prevToken) return false;
      if (prevToken.type === 'punct') {
        return !['(', '[', '.'].includes(prevToken.value);
      }
      if (prevToken.type === 'operator') {
        if (['::', '->', '?.', '!', '~', '<'].includes(prevToken.value)) return false;
        if (prevToken.value === '*' || prevToken.value === '&' || prevToken.value === '+' || prevToken.value === '-') {
          // Unary operators & C++ declaration pointers attach directly to their operand
          return false;
        }
        if (prevToken.value === '++' || prevToken.value === '--') return false;
        return true;
      }
      return true;
    })();

    if (needsSpaceBefore) appendText(' ');
    appendText(tok.value);

    // Note `else` without `{` when followed cleanly on same line
    if (tok.type === 'ident' && ['return', 'package', 'import', 'using', 'throw', 'export', 'const', 'let', 'var'].includes(tok.value)) {
      atStatementStart = false;
    }

    prevToken = tok;
    prevLineToken = tok;
  }

  flushLine();

  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines.length > 0 ? `${lines.join('\n')}\n` : '';
}

// ============================================================================
// PYTHON FORMATTER (Indentation-stack faithful + PEP-8 spacing normalizer)
// ============================================================================

const PY_PREFIX_KEYWORDS = new Set([
  'return',
  'yield',
  'raise',
  'del',
  'assert',
  'import',
  'from',
  'as',
  'in',
  'is',
  'not',
  'and',
  'or',
  'if',
  'elif',
  'else',
  'while',
  'for',
  'with',
  'pass',
  'break',
  'continue',
  'def',
  'class',
  'async',
  'await',
  'lambda',
  'global',
  'nonlocal',
  'except',
]);

function scanPythonStringsAndBrackets(lines) {
  // Returns metadata per line index: baseBracketDepthBefore, tripleQuoteStart/End, continuesFromPrev
  const meta = [];
  let tripleQuote = null; // '"""' | "'''" | null
  let bracketDepth = 0;

  for (let li = 0; li < lines.length; li += 1) {
    const raw = lines[li];
    const inTripleAtStart = Boolean(tripleQuote);
    const bracketDepthAtStart = bracketDepth;

    let i = 0;
    while (i < raw.length) {
      if (tripleQuote) {
        if (raw.startsWith(tripleQuote, i)) {
          tripleQuote = null;
          i += 3;
          continue;
        }
        if (raw[i] === '\\') {
          i += 2;
          continue;
        }
        i += 1;
        continue;
      }

      const ch = raw[i];
      if (ch === '#') break;

      if (raw.startsWith('"""', i) || raw.startsWith("'''", i)) {
        tripleQuote = raw.slice(i, i + 3);
        i += 3;
        continue;
      }

      if (ch === '"' || ch === "'") {
        const q = ch;
        i += 1;
        while (i < raw.length) {
          if (raw[i] === '\\') {
            i += 2;
            continue;
          }
          if (raw[i] === q) {
            i += 1;
            break;
          }
          i += 1;
        }
        continue;
      }

      if (ch === '(' || ch === '[' || ch === '{') bracketDepth += 1;
      else if (ch === ')' || ch === ']' || ch === '}') bracketDepth = Math.max(0, bracketDepth - 1);
      i += 1;
    }

    const trimmedRight = raw.trimEnd();
    const endsWithBackslash =
      !tripleQuote &&
      trimmedRight.endsWith('\\') &&
      !trimmedRight.slice(0, -1).includes('#');

    meta.push({
      inTripleAtStart,
      bracketDepthAtStart,
      bracketDepthAtEnd: bracketDepth,
      continuesNext: Boolean(tripleQuote) || bracketDepth > 0 || endsWithBackslash,
    });
  }

  return meta;
}

const PY_MULTI_OPS = ['//=', '**=', '>>=', '<<=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '@=', ':=', '->', '==', '!=', '<=', '>=', '//', '**', '<<', '>>'];
const PY_SINGLE_OPS = new Set(['=', '+', '-', '*', '/', '%', '<', '>', '&', '|', '^', '~', '@', ':']);

function formatPythonCodeSegment(segment, initialBracketStack) {
  // Formats code portion (excluding leading indent and trailing comment) preserving strings & slicing cleanly
  const toks = [];
  let i = 0;
  const n = segment.length;

  while (i < n) {
    const ch = segment[i];
    if (ch === ' ' || ch === '\t') {
      i += 1;
      continue;
    }

    // String with optional prefix (f, r, b, u, fr, rf, etc.) including triple quotes
    const strPrefixMatch = segment.slice(i).match(/^(?:[fFrRbBuU]{1,2})?("""|'''|"|')/);
    if (strPrefixMatch) {
      const quote = strPrefixMatch[1];
      const prefixLen = strPrefixMatch[0].length - quote.length;
      let end = i + prefixLen + quote.length;
      while (end < n) {
        if (segment[end] === '\\') {
          end += 2;
          continue;
        }
        if (quote.length === 3 ? segment.startsWith(quote, end) : segment[end] === quote) {
          end += quote.length;
          break;
        }
        end += 1;
      }
      toks.push({ type: 'string', value: segment.slice(i, end) });
      i = end;
      continue;
    }

    if (/[0-9]/.test(ch) || (ch === '.' && /[0-9]/.test(segment[i + 1] || ''))) {
      let end = i + 1;
      while (end < n) {
        const c = segment[end];
        if (/[A-Za-z0-9._]/.test(c)) {
          if ((c === 'e' || c === 'E') && (segment[end + 1] === '+' || segment[end + 1] === '-')) {
            end += 2;
            continue;
          }
          end += 1;
          continue;
        }
        break;
      }
      toks.push({ type: 'number', value: segment.slice(i, end) });
      i = end;
      continue;
    }

    let matchedOp = null;
    for (const op of PY_MULTI_OPS) {
      if (segment.startsWith(op, i)) {
        matchedOp = op;
        break;
      }
    }
    if (matchedOp) {
      toks.push({ type: 'operator', value: matchedOp });
      i += matchedOp.length;
      continue;
    }

    if (PY_SINGLE_OPS.has(ch)) {
      toks.push({ type: 'operator', value: ch });
      i += 1;
      continue;
    }

    if (['(', ')', '[', ']', '{', '}', ',', '.', ';'].includes(ch)) {
      toks.push({ type: 'punct', value: ch });
      i += 1;
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      let end = i + 1;
      while (end < n && /[A-Za-z0-9_]/.test(segment[end])) end += 1;
      toks.push({ type: 'ident', value: segment.slice(i, end) });
      i = end;
      continue;
    }

    toks.push({ type: 'other', value: ch });
    i += 1;
  }

  let out = '';
  const bStack = [...initialBracketStack];
  let prev = null;
  let seenAnnotationColonInParen = false;
  let parenLevel = bStack.filter((b) => b === '(').length;

  const isUnaryPyPrev = (p) => {
    if (!p) return true;
    if (p.type === 'punct' && ['(', '[', '{', ',', ';'].includes(p.value)) return true;
    if (p.type === 'operator') return true;
    if (p.type === 'ident' && PY_PREFIX_KEYWORDS.has(p.value)) return true;
    return false;
  };

  for (let tIdx = 0; tIdx < toks.length; tIdx += 1) {
    const t = toks[tIdx];
    const next = toks[tIdx + 1] || null;
    const topBracket = bStack[bStack.length - 1];

    if (t.type === 'punct') {
      if (t.value === '(' || t.value === '[' || t.value === '{') {
        bStack.push(t.value);
        if (t.value === '(') {
          parenLevel += 1;
          seenAnnotationColonInParen = false;
        }
        if (
          t.value === '(' &&
          prev &&
          (prev.type === 'operator' || (prev.type === 'ident' && PY_PREFIX_KEYWORDS.has(prev.value)))
        ) {
          if (out && !out.endsWith(' ') && !out.endsWith('(') && !out.endsWith('[')) out += ' ';
        } else if (t.value === '[' || t.value === '{') {
          if (prev && (prev.type === 'operator' || (prev.type === 'ident' && PY_PREFIX_KEYWORDS.has(prev.value)))) {
            if (out && !out.endsWith(' ') && !out.endsWith('(') && !out.endsWith('[')) out += ' ';
          } else {
            out = out.replace(/ +$/, '');
          }
        } else {
          out = out.replace(/ +$/, '');
        }
        out += t.value;
      } else if (t.value === ')' || t.value === ']' || t.value === '}') {
        const popped = bStack.pop();
        if (popped === '(') {
          parenLevel = Math.max(0, parenLevel - 1);
          seenAnnotationColonInParen = false;
        }
        out = out.replace(/ +$/, '');
        out += t.value;
      } else if (t.value === ',') {
        seenAnnotationColonInParen = false;
        out = out.replace(/ +$/, '');
        out += ',';
        if (next && ![')', ']', '}'].includes(next.value)) out += ' ';
      } else if (t.value === '.') {
        out = out.replace(/ +$/, '');
        out += '.';
      } else if (t.value === ';') {
        out = out.replace(/ +$/, '');
        out += '; ';
      }
      prev = t;
      continue;
    }

    if (t.type === 'operator') {
      if (t.value === ':') {
        if (topBracket === '[') {
          // Slice `arr[1:3]`, `word[::-1]`
          out = out.replace(/ +$/, '');
          out += ':';
        } else if (!next && bStack.length === 0) {
          // Trailing block colon `if x > 0:`
          out = out.replace(/ +$/, '');
          out += ':';
        } else {
          // Dict `{a: 1}`, type annotation `x: int`, or lambda `lambda x: x + 1`
          if (parenLevel > 0) seenAnnotationColonInParen = true;
          out = out.replace(/ +$/, '');
          out += next ? ': ' : ':';
        }
      } else if (t.value === '=' && parenLevel > 0 && !seenAnnotationColonInParen) {
        // PEP-8 keyword args / default parameter values: `func(a=1, reverse=True)`
        out = out.replace(/ +$/, '');
        out += '=';
      } else if ((t.value === '+' || t.value === '-' || t.value === '~' || t.value === '*' || t.value === '**') && isUnaryPyPrev(prev)) {
        if (
          out &&
          !out.endsWith(' ') &&
          !['(', '[', '{', ':'].includes(out[out.length - 1])
        ) {
          out += ' ';
        }
        out += t.value;
      } else if (t.value === '**' && topBracket === '{') {
        out += '**';
      } else {
        if (out && !out.endsWith(' ')) out += ' ';
        out += `${t.value}${next ? ' ' : ''}`;
      }
      prev = t;
      continue;
    }

    const needSpace =
      out.length > 0 &&
      !out.endsWith(' ') &&
      !['(', '[', '{', '.'].includes(out[out.length - 1]) &&
      !(
        prev?.type === 'operator' &&
        (prev.value === '=' && parenLevel > 0 && !seenAnnotationColonInParen)
      ) &&
      !(prev?.type === 'operator' && prev.value === ':' && topBracket === '[') &&
      !(
        prev?.type === 'operator' &&
        ['+', '-', '~', '*', '**'].includes(prev.value) &&
        isUnaryPyPrev(toks[tIdx - 2] || null)
      );

    if (needSpace) out += ' ';
    out += t.value;
    prev = t;
  }

  // Track net bracket changes for caller
  return { text: out.trimEnd(), nextBracketStack: bStack };
}

function splitPythonComment(line) {
  let i = 0;
  while (i < line.length) {
    const ch = line[i];
    if (ch === '#') {
      return { code: line.slice(0, i), comment: line.slice(i) };
    }
    if (line.startsWith('"""', i) || line.startsWith("'''", i)) {
      const q = line.slice(i, i + 3);
      i += 3;
      while (i < line.length && !line.startsWith(q, i)) {
        if (line[i] === '\\') i += 2;
        else i += 1;
      }
      i += 3;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      i += 1;
      while (i < line.length) {
        if (line[i] === '\\') {
          i += 2;
          continue;
        }
        if (line[i] === q) {
          i += 1;
          break;
        }
        i += 1;
      }
      continue;
    }
    i += 1;
  }
  return { code: line, comment: '' };
}

function formatPythonCode(source) {
  const rawLines = source.replace(/\r\n/g, '\n').split('\n');
  const meta = scanPythonStringsAndBrackets(rawLines);

  // Maintain offside-rule indentation mapping stack -> clean multiples of 4 spaces
  const indentStack = [0];
  let bracketStack = [];
  let continuationBaseLevel = 0;
  let blankRun = 0;
  const outLines = [];

  for (let i = 0; i < rawLines.length; i += 1) {
    const raw = rawLines[i];
    const lineMeta = meta[i];

    // Inside triple-quoted multi-line string: preserve verbatim
    if (lineMeta.inTripleAtStart) {
      blankRun = 0;
      outLines.push(raw.replace(/[ \t]+$/, ''));
      continue;
    }

    const trimmed = raw.trim();
    if (!trimmed) {
      if (outLines.length > 0 && blankRun < (indentStack.length === 1 ? 1 : 1)) {
        outLines.push('');
        blankRun += 1;
      }
      continue;
    }
    blankRun = 0;

    // Convert leading tabs to 4 spaces when measuring logical source indent
    const leadingMatch = raw.match(/^[ \t]*/);
    const expandedIndent = (leadingMatch ? leadingMatch[0] : '').replace(/\t/g, '    ').length;

    let targetLevel = 0;

    if (lineMeta.bracketDepthAtStart > 0) {
      // Multi-line bracket continuation: align closing bracket line with base, inner lines +1
      if (/^[)\]}]/.test(trimmed)) {
        targetLevel = continuationBaseLevel;
      } else {
        targetLevel = continuationBaseLevel + Math.min(1, lineMeta.bracketDepthAtStart);
      }
    } else {
      // Logical statement indentation
      if (trimmed.startsWith('#')) {
        // Align standalone comment with current logical level or dedent if matching
        while (indentStack.length > 1 && expandedIndent < indentStack[indentStack.length - 1]) {
          indentStack.pop();
        }
        targetLevel = indentStack.length - 1;
      } else {
        const top = indentStack[indentStack.length - 1];
        if (expandedIndent > top) {
          indentStack.push(expandedIndent);
        } else if (expandedIndent < top) {
          while (indentStack.length > 1 && expandedIndent < indentStack[indentStack.length - 1]) {
            indentStack.pop();
          }
        }
        targetLevel = indentStack.length - 1;
        continuationBaseLevel = targetLevel;
      }
    }

    const indentStr = '    '.repeat(Math.max(0, targetLevel));

    if (trimmed.startsWith('#')) {
      outLines.push(`${indentStr}${trimmed}`);
      continue;
    }

    const { code: codePart, comment: commentPart } = splitPythonComment(trimmed);
    const cleanComment = commentPart.trimEnd();

    // Decorators stay intact cleanly (`@property`, `@app.route(...)`)
    let formattedCode = '';
    if (codePart.trim().startsWith('@')) {
      formattedCode = codePart.trim();
    } else {
      const res = formatPythonCodeSegment(codePart.trimEnd(), bracketStack);
      formattedCode = res.text;
      bracketStack = res.nextBracketStack;
    }

    const lineBody = formattedCode
      ? cleanComment
        ? `${formattedCode}  ${cleanComment}`
        : formattedCode
      : cleanComment;

    outLines.push(`${indentStr}${lineBody}`);
  }

  while (outLines.length > 0 && outLines[outLines.length - 1] === '') outLines.pop();
  return outLines.length > 0 ? `${outLines.join('\n')}\n` : '';
}

/**
 * Formats source code safely for any Coding Lab language.
 */
export function formatCode(source, language) {
  const safeSource = typeof source === 'string' ? source : String(source ?? '');
  if (!safeSource.trim()) return safeSource;

  const lang = String(language || '').toLowerCase();
  if (lang === 'python') {
    return formatPythonCode(safeSource);
  }
  if (['c', 'cpp', 'java', 'javascript', 'typescript'].includes(lang)) {
    return formatBraceCode(safeSource, lang);
  }
  return safeSource;
}
