import React, { useRef, useEffect, useState, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { Loader2, Sparkles, Copy, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { parseCompilerErrors } from '../../lib/errorParser';
import { copyTextToClipboard } from '../../lib/codeFileExport';
import { formatCode } from '../../lib/codeFormatter';
import useAppStore from '../../store/appStore';

// Language identifier mapping for Monaco Editor
const MONACO_LANG_MAP = {
  c: 'c',
  cpp: 'cpp',
  python: 'python',
  java: 'java',
  javascript: 'javascript',
  typescript: 'typescript',
};

const CUSTOM_FORMATTER_LANGS = ['c', 'cpp', 'java', 'python'];
const FILE_NAME_MAP = {
  c: 'main.c',
  cpp: 'main.cpp',
  python: 'main.py',
  java: 'Main.java',
  javascript: 'index.js',
  typescript: 'index.ts',
};
let monacoFormattersRegistered = false;

function registerSankalpMonacoFormatters(monaco) {
  if (monacoFormattersRegistered || !monaco?.languages?.registerDocumentFormattingEditProvider) return;
  monacoFormattersRegistered = true;

  CUSTOM_FORMATTER_LANGS.forEach((langId) => {
    monaco.languages.registerDocumentFormattingEditProvider(langId, {
      provideDocumentFormattingEdits(model) {
        const current = model.getValue();
        const formatted = formatCode(current, langId);
        if (!formatted || formatted === current) return [];
        return [
          {
            range: model.getFullModelRange(),
            text: formatted,
          },
        ];
      },
    });
  });
}

export default function CodeEditor({
  language = 'python',
  code = '',
  onChange,
  onRun,
  onSubmit,
  onSave,
  errorText = '',
  readOnly = false,
  fontSize = 14,
}) {
  const { darkMode } = useAppStore();
  const editorRef = useRef(null);
  const monacoRef = useRef(null);
  const onRunRef = useRef(onRun);
  const onSubmitRef = useRef(onSubmit);
  const onSaveRef = useRef(onSave);
  const onFormatRef = useRef(null);
  const languageRef = useRef(language);
  const [copied, setCopied] = useState(false);

  onRunRef.current = onRun;
  onSubmitRef.current = onSubmit;
  onSaveRef.current = onSave;
  languageRef.current = language;

  const monacoLanguage = MONACO_LANG_MAP[language] || 'plaintext';

  const handleEditorDidMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;

    // 1. Dark Theme (AMOLED)
    monaco.editor.defineTheme('sankalp-dark', {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: '', background: '0a0a0a', foreground: 'e4e4e7' },
        { token: 'comment', foreground: '71717a', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'c084fc', fontStyle: 'bold' },
        { token: 'string', foreground: '4ade80' },
        { token: 'number', foreground: 'f59e0b' },
        { token: 'type', foreground: '60a5fa' },
        { token: 'function', foreground: '38bdf8' },
        { token: 'delimiter', foreground: 'a1a1aa' },
      ],
      colors: {
        'editor.background': '#0a0a0a',
        'editor.foreground': '#e4e4e7',
        'editor.lineHighlightBackground': '#141414',
        'editorLineNumber.foreground': '#52525b',
        'editorLineNumber.activeForeground': '#fafafa',
        'editorCursor.foreground': '#818cf8',
        'editor.selectionBackground': '#27272a88',
        'editor.inactiveSelectionBackground': '#27272a44',
        'editorBracketMatch.background': '#3f3f4655',
        'editorBracketMatch.border': '#818cf8',
        'editorGutter.background': '#0a0a0a',
      },
    });

    // 2. Light Theme (Crisp & Clean)
    monaco.editor.defineTheme('sankalp-light', {
      base: 'vs',
      inherit: true,
      rules: [
        { token: '', background: 'ffffff', foreground: '1e293b' },
        { token: 'comment', foreground: '64748b', fontStyle: 'italic' },
        { token: 'keyword', foreground: '7c3aed', fontStyle: 'bold' },
        { token: 'string', foreground: '16a34a' },
        { token: 'number', foreground: 'd97706' },
        { token: 'type', foreground: '2563eb' },
        { token: 'function', foreground: '0284c7' },
        { token: 'delimiter', foreground: '475569' },
      ],
      colors: {
        'editor.background': '#ffffff',
        'editor.foreground': '#1e293b',
        'editor.lineHighlightBackground': '#f8fafc',
        'editorLineNumber.foreground': '#94a3b8',
        'editorLineNumber.activeForeground': '#0f172a',
        'editorCursor.foreground': '#6366f1',
        'editor.selectionBackground': '#e0e7ff',
        'editor.inactiveSelectionBackground': '#f1f5f9',
        'editorBracketMatch.background': '#e2e8f0',
        'editorBracketMatch.border': '#6366f1',
        'editorGutter.background': '#ffffff',
      },
    });

    monaco.editor.setTheme(darkMode ? 'sankalp-dark' : 'sankalp-light');
    registerSankalpMonacoFormatters(monaco);

    // Register keyboard shortcuts using latest callback refs
    // Ctrl+Enter / Cmd+Enter => Run Code
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      onRunRef.current?.();
    });

    // Ctrl+Shift+Enter / Cmd+Shift+Enter => Submit Solution
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Shift | monaco.KeyCode.Enter, () => {
      onSubmitRef.current?.();
    });

    // Ctrl+S / Cmd+S => Save Code to Computer (.txt / .pdf)
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      onSaveRef.current?.();
    });

    // Alt+Shift+F => Auto Format Document
    editor.addCommand(monaco.KeyMod.Shift | monaco.KeyMod.Alt | monaco.KeyCode.KeyF, () => {
      onFormatRef.current?.();
    });
  };

  // Sync theme when user toggles light/dark mode in app
  useEffect(() => {
    if (monacoRef.current) {
      monacoRef.current.editor.setTheme(darkMode ? 'sankalp-dark' : 'sankalp-light');
    }
  }, [darkMode]);

  // Sync compiler error markers to Monaco model
  useEffect(() => {
    if (editorRef.current && monacoRef.current) {
      const model = editorRef.current.getModel();
      if (model) {
        if (errorText && errorText.trim().length > 0) {
          const markers = parseCompilerErrors(errorText, language);
          monacoRef.current.editor.setModelMarkers(model, 'compiler', markers);
        } else {
          monacoRef.current.editor.setModelMarkers(model, 'compiler', []);
        }
      }
    }
  }, [errorText, language]);

  const handleCopyCode = async () => {
    const currentCode = editorRef.current?.getValue() ?? code;
    if (!currentCode) return;
    const ok = await copyTextToClipboard(currentCode);
    if (ok) {
      setCopied(true);
      toast.success('Code copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error('Failed to copy');
    }
  };

  const handleFormatCode = useCallback(async () => {
    const editor = editorRef.current;
    if (!editor || readOnly) return;

    const model = editor.getModel();
    if (!model) return;

    const activeLang = languageRef.current;
    const before = model.getValue();
    if (!before.trim()) {
      toast('Editor is empty');
      return;
    }

    const prevPos = editor.getPosition();

    // Try Monaco built-in / registered DocumentFormattingEditProvider first (preserves Ctrl+Z undo)
    try {
      await editor.getAction('editor.action.formatDocument')?.run();
    } catch {
      // Fallback below
    }

    let after = model.getValue();

    // If Monaco worker produced no change (or TS worker wasn't ready for JS/TS), apply client formatter directly
    if (after === before) {
      const formatted = formatCode(before, activeLang);
      if (formatted && formatted !== before) {
        editor.pushUndoStop();
        editor.executeEdits('sankalp-format', [
          {
            range: model.getFullModelRange(),
            text: formatted,
            forceMoveMarkers: true,
          },
        ]);
        editor.pushUndoStop();
        after = model.getValue();
      }
    }

    if (prevPos) {
      const targetLine = Math.min(prevPos.lineNumber, model.getLineCount());
      const maxCol = model.getLineMaxColumn(targetLine);
      editor.setPosition({
        lineNumber: targetLine,
        column: Math.min(prevPos.column, maxCol),
      });
    }

    editor.focus();

    if (after !== before) {
      toast.success('Code formatted cleanly');
    } else {
      toast.success('Already neatly formatted');
    }
  }, [readOnly]);

  onFormatRef.current = handleFormatCode;

  const lineCount = code ? code.split('\n').length : 1;
  const displayFileName = FILE_NAME_MAP[language] || `main.${language}`;

  return (
    <div className="relative w-full h-full flex flex-col bg-white dark:bg-[#0a0a0a] rounded-xl border border-gray-200/85 dark:border-neutral-800/85 overflow-hidden shadow-2xs dark:shadow-xl">
      {/* Minimal Editor Sub-header */}
      <div className="flex items-center justify-between px-2.5 py-1 bg-gray-50/95 dark:bg-[#101218] border-b border-gray-200/85 dark:border-neutral-800/85 text-xs text-gray-500 dark:text-neutral-400 select-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-rose-500/75 inline-block" />
            <span className="w-2 h-2 rounded-full bg-amber-500/75 inline-block" />
            <span className="w-2 h-2 rounded-full bg-emerald-500/75 inline-block" />
          </div>
          <span className="font-mono font-semibold text-gray-700 dark:text-neutral-200 text-[11px]">
            {displayFileName}
          </span>
          <span className="hidden sm:inline font-mono text-[10px] text-gray-400 dark:text-neutral-500">
            · {lineCount} ln
          </span>
        </div>

        <div className="flex items-center gap-1">
          {!readOnly && (
            <button
              type="button"
              onClick={handleFormatCode}
              title="Auto Format Code (Alt+Shift+F)"
              className="px-2 py-0.5 rounded-md text-[11px] font-medium text-gray-600 dark:text-neutral-300 hover:text-indigo-600 dark:hover:text-indigo-300 hover:bg-gray-200/70 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1 cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
              <span>Format</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopyCode}
            title="Copy Code"
            className="px-2 py-0.5 rounded-md text-[11px] font-medium text-gray-600 dark:text-neutral-300 hover:text-gray-900 dark:hover:text-white hover:bg-gray-200/70 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1 cursor-pointer"
          >
            {copied ? (
              <Check className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
            ) : (
              <Copy className="w-3 h-3" />
            )}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>

      {/* Monaco Editor Container */}
      <div className="flex-1 w-full h-full min-h-0 relative">
        <Editor
          height="100%"
          language={monacoLanguage}
          value={code}
          onChange={(val) => onChange && onChange(val || '')}
          onMount={handleEditorDidMount}
          theme={darkMode ? 'sankalp-dark' : 'sankalp-light'}
          loading={
            <div className="w-full h-full flex flex-col items-center justify-center bg-white dark:bg-[#0a0a0a] text-gray-500 dark:text-neutral-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-500" />
              <span className="text-xs font-mono">Initializing Monaco Editor...</span>
            </div>
          }
          options={{
            readOnly,
            fontSize,
            fontFamily: "'Fira Code', 'JetBrains Mono', Menlo, Monaco, Consolas, monospace",
            fontLigatures: true,
            tabSize: language === 'javascript' || language === 'typescript' ? 2 : 4,
            insertSpaces: true,
            lineNumbers: 'on',
            lineNumbersMinChars: 3,
            lineDecorationsWidth: 10,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            wrappingIndent: 'indent',
            automaticLayout: true,
            bracketPairColorization: { enabled: true },
            autoClosingBrackets: 'always',
            autoClosingQuotes: 'always',
            renderLineHighlight: 'all',
            padding: { top: 12, bottom: 12 },
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            smoothScrolling: true,
            contextmenu: true,
            quickSuggestions: true,
            suggestOnTriggerCharacters: true,
          }}
        />
      </div>
    </div>
  );
}
