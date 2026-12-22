import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WrapText, Shapes, Search, X } from 'lucide-react';
import { useDarkMode } from '../contexts/DarkModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { highlightMermaidLine } from '../utils/syntaxHighlight';

interface EditorProps {
  code: string;
  onChange: (code: string) => void;
  errorLine?: number | null;
  jumpRequest?: { line: number; nonce: number } | null;
}

interface AutocompleteIcon {
  name: string;
  syntax: string;
  body: string;
  viewBox: string;
}

interface HistoryEntry {
  code: string;
  selectionStart: number;
  selectionEnd: number;
}

type IconPackPrefix = 'logos' | 'azure' | 'gcp' | 'builtin';

const INDENT = '  ';
const PAIR_MAP: Record<string, string> = {
  '[': ']',
  '(': ')',
  '{': '}',
  '"': '"',
  "'": "'",
};

const BUILTIN_AUTOCOMPLETE_ICONS: AutocompleteIcon[] = [
  {
    name: 'cloud',
    syntax: 'cloud',
    viewBox: '0 0 24 24',
    body: '<path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  },
  {
    name: 'database',
    syntax: 'database',
    viewBox: '0 0 24 24',
    body: '<ellipse cx="12" cy="5" rx="9" ry="3" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3 5v14a9 3 0 0 0 18 0V5"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3 12a9 3 0 0 0 18 0"/>',
  },
  {
    name: 'disk',
    syntax: 'disk',
    viewBox: '0 0 24 24',
    body: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  },
  {
    name: 'internet',
    syntax: 'internet',
    viewBox: '0 0 24 24',
    body: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"/>',
  },
  {
    name: 'server',
    syntax: 'server',
    viewBox: '0 0 24 24',
    body: '<rect x="3" y="4" width="18" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/><rect x="3" y="14" width="18" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="7" cy="7" r="1" fill="currentColor"/><circle cx="7" cy="17" r="1" fill="currentColor"/>',
  },
];

const iconPackCache: Partial<Record<IconPackPrefix, AutocompleteIcon[]>> = {
  builtin: BUILTIN_AUTOCOMPLETE_ICONS,
};

async function loadPackIcons(prefix: IconPackPrefix): Promise<AutocompleteIcon[]> {
  const cached = iconPackCache[prefix];
  if (cached) return cached;

  let pack: {
    width?: number;
    height?: number;
    icons: Record<string, { body: string; width?: number; height?: number; left?: number; top?: number }>;
  };

  if (prefix === 'logos') {
    pack = (await import('../utils/logoIconPack')).logosIconPack;
  } else if (prefix === 'azure') {
    pack = (await import('../utils/azureIconPack')).azureIconPack;
  } else {
    pack = (await import('../utils/gcpIconPack')).gcpIconPack;
  }

  const defaultW = pack.width ?? 64;
  const defaultH = pack.height ?? 64;
  const items = Object.entries(pack.icons).map(([name, data]) => ({
    name,
    syntax: `${prefix}:${name}`,
    body: data.body,
    viewBox: `${data.left ?? 0} ${data.top ?? 0} ${data.width ?? defaultW} ${data.height ?? defaultH}`,
  }));

  iconPackCache[prefix] = items;
  return items;
}

interface AutocompleteContext {
  packs: IconPackPrefix[];
  query: string;
  replaceStart: number;
}

function getAutocompleteContext(code: string, cursor: number): AutocompleteContext | null {
  const before = code.slice(0, cursor);

  // Explicit prefix: (logos:..., (azure:..., (gcp:..., or convenience (aws:...
  const explicitMatch = before.match(/\((logos|azure|gcp|aws):([a-z0-9-]*)$/i);
  if (explicitMatch && explicitMatch.index !== undefined) {
    const rawPrefix = explicitMatch[1].toLowerCase();
    const query = explicitMatch[2].toLowerCase();
    const replaceStart = explicitMatch.index + 1;
    if (rawPrefix === 'aws') {
      return {
        packs: ['logos'],
        query: query ? `aws-${query}` : 'aws',
        replaceStart,
      };
    }
    return {
      packs: [rawPrefix as IconPackPrefix],
      query,
      replaceStart,
    };
  }

  // Inside architecture-beta: typing after `service id(` or `group id(` searches all packs
  if (/architecture-beta/i.test(code)) {
    const archMatch = before.match(/(?:service|group)\s+[a-z0-9_-]+\(([a-z0-9-]*)$/i);
    if (archMatch && archMatch.index !== undefined) {
      const parenIdx = before.lastIndexOf('(');
      return {
        packs: ['builtin', 'logos', 'azure', 'gcp'],
        query: archMatch[1].toLowerCase(),
        replaceStart: parenIdx + 1,
      };
    }
  }

  return null;
}

const Editor: React.FC<EditorProps> = ({ code, onChange, errorLine = null, jumpRequest = null }) => {
  const { isDarkMode } = useDarkMode();
  const { t } = useLanguage();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const highlightRef = useRef<HTMLDivElement>(null);
  const lineNumberRef = useRef<HTMLDivElement>(null);
  const iconSearchInputRef = useRef<HTMLInputElement>(null);

  const [cursorPos, setCursorPos] = useState(0);
  const [wordWrap, setWordWrap] = useState(false);
  const [dismissedAtCursor, setDismissedAtCursor] = useState<number | null>(null);
  const [selectedSuggestionIdx, setSelectedSuggestionIdx] = useState(0);
  const [isIconPickerOpen, setIsIconPickerOpen] = useState(false);
  const [iconPickerQuery, setIconPickerQuery] = useState('');
  const [iconPickerIdx, setIconPickerIdx] = useState(0);
  const [loadedPacks, setLoadedPacks] = useState<Partial<Record<IconPackPrefix, AutocompleteIcon[]>>>({
    builtin: BUILTIN_AUTOCOMPLETE_ICONS,
  });

  // Undo / Redo history stack (supports both typing and programmatic edits like Tab, %%, autocomplete)
  const undoStackRef = useRef<HistoryEntry[]>([]);
  const redoStackRef = useRef<HistoryEntry[]>([]);
  const lastEditTimeRef = useRef<number>(0);
  const lastCommittedCodeRef = useRef<string>(code);

  const commitChange = (
    nextCode: string,
    nextStart: number,
    nextEnd: number,
    forceSnapshot = true
  ) => {
    const el = textareaRef.current;
    const prevStart = el ? el.selectionStart : cursorPos;
    const prevEnd = el ? el.selectionEnd : cursorPos;
    const now = Date.now();
    const shouldCoalesce =
      !forceSnapshot &&
      now - lastEditTimeRef.current < 450 &&
      Math.abs(nextCode.length - code.length) <= 1 &&
      !nextCode.endsWith('\n');

    if (!shouldCoalesce || undoStackRef.current.length === 0) {
      undoStackRef.current.push({
        code,
        selectionStart: prevStart,
        selectionEnd: prevEnd,
      });
      if (undoStackRef.current.length > 200) {
        undoStackRef.current.shift();
      }
    }

    redoStackRef.current = [];
    lastEditTimeRef.current = now;
    lastCommittedCodeRef.current = nextCode;
    onChange(nextCode);

    if (el) {
      requestAnimationFrame(() => {
        el.selectionStart = nextStart;
        el.selectionEnd = nextEnd;
        setCursorPos(nextStart);
      });
    }
  };

  const handleUndo = () => {
    const el = textareaRef.current;
    if (undoStackRef.current.length === 0) return;
    const prev = undoStackRef.current.pop()!;
    redoStackRef.current.push({
      code,
      selectionStart: el ? el.selectionStart : cursorPos,
      selectionEnd: el ? el.selectionEnd : cursorPos,
    });
    lastCommittedCodeRef.current = prev.code;
    onChange(prev.code);
    if (el) {
      requestAnimationFrame(() => {
        el.focus();
        el.selectionStart = prev.selectionStart;
        el.selectionEnd = prev.selectionEnd;
        setCursorPos(prev.selectionStart);
      });
    }
  };

  const handleRedo = () => {
    const el = textareaRef.current;
    if (redoStackRef.current.length === 0) return;
    const next = redoStackRef.current.pop()!;
    undoStackRef.current.push({
      code,
      selectionStart: el ? el.selectionStart : cursorPos,
      selectionEnd: el ? el.selectionEnd : cursorPos,
    });
    lastCommittedCodeRef.current = next.code;
    onChange(next.code);
    if (el) {
      requestAnimationFrame(() => {
        el.focus();
        el.selectionStart = next.selectionStart;
        el.selectionEnd = next.selectionEnd;
        setCursorPos(next.selectionStart);
      });
    }
  };

  useEffect(() => {
    if (code !== lastCommittedCodeRef.current) {
      undoStackRef.current.push({
        code: lastCommittedCodeRef.current,
        selectionStart: 0,
        selectionEnd: 0,
      });
      redoStackRef.current = [];
      lastCommittedCodeRef.current = code;
    }
  }, [code]);

  const lines = useMemo(() => code.split('\n'), [code]);

  const { activeLine, activeCol } = useMemo(() => {
    const clamped = Math.min(cursorPos, code.length);
    const before = code.slice(0, clamped);
    const split = before.split('\n');
    return {
      activeLine: split.length,
      activeCol: split[split.length - 1].length + 1,
    };
  }, [code, cursorPos]);

  const autocompleteCtx = useMemo(() => {
    if (dismissedAtCursor === cursorPos) return null;
    return getAutocompleteContext(code, cursorPos);
  }, [code, cursorPos, dismissedAtCursor]);

  const missingPacks = useMemo(() => {
    const requested: IconPackPrefix[] = isIconPickerOpen
      ? ['builtin', 'azure', 'gcp', 'logos']
      : autocompleteCtx
        ? autocompleteCtx.packs
        : [];
    return requested.filter((p) => !loadedPacks[p] && !iconPackCache[p]);
  }, [autocompleteCtx, isIconPickerOpen, loadedPacks]);

  useEffect(() => {
    if (missingPacks.length === 0) return;
    let mounted = true;
    Promise.all(missingPacks.map(async (p) => [p, await loadPackIcons(p)] as const)).then(
      (entries) => {
        if (!mounted) return;
        setLoadedPacks((prev) => {
          const next = { ...prev };
          for (const [p, items] of entries) {
            next[p] = items;
          }
          return next;
        });
      }
    );
    return () => {
      mounted = false;
    };
  }, [missingPacks]);

  const suggestions = useMemo(() => {
    if (!autocompleteCtx) return [];
    const pool: AutocompleteIcon[] = [];
    for (const p of autocompleteCtx.packs) {
      const items = loadedPacks[p] ?? iconPackCache[p];
      if (items) pool.push(...items);
    }
    const q = autocompleteCtx.query;
    const filtered = q
      ? pool.filter((icon) => icon.syntax.toLowerCase().includes(q) || icon.name.toLowerCase().includes(q))
      : pool;
    return filtered.slice(0, 12);
  }, [autocompleteCtx, loadedPacks]);

  const safeSuggestionIdx =
    suggestions.length > 0 ? Math.min(selectedSuggestionIdx, suggestions.length - 1) : 0;

  const pickerResults = useMemo(() => {
    if (!isIconPickerOpen) return [];
    const allPacks: IconPackPrefix[] = ['azure', 'gcp', 'logos', 'builtin'];
    const pool: AutocompleteIcon[] = [];
    for (const p of allPacks) {
      const items = loadedPacks[p] ?? iconPackCache[p];
      if (items) pool.push(...items);
    }
    const q = iconPickerQuery.trim().toLowerCase();
    const filtered = q
      ? pool.filter(
          (icon) =>
            icon.syntax.toLowerCase().includes(q) || icon.name.toLowerCase().includes(q),
        )
      : pool;
    return filtered.slice(0, 36);
  }, [isIconPickerOpen, iconPickerQuery, loadedPacks]);

  const safePickerIdx =
    pickerResults.length > 0 ? Math.min(iconPickerIdx, pickerResults.length - 1) : 0;

  const insertFromIconPicker = (icon: AutocompleteIcon) => {
    const el = textareaRef.current;
    const pos = el ? el.selectionStart : cursorPos;
    const prevChar = pos > 0 ? code[pos - 1] : '';
    const nextChar = pos < code.length ? code[pos] : '';
    const token =
      prevChar === '('
        ? `${icon.syntax}${nextChar === ')' ? '' : ')'}`
        : `(${icon.syntax})`;
    const nextCode = code.slice(0, pos) + token + code.slice(pos);
    const nextPos = pos + token.length;
    setIsIconPickerOpen(false);
    setIconPickerQuery('');
    setIconPickerIdx(0);
    commitChange(nextCode, nextPos, nextPos, true);
    requestAnimationFrame(() => textareaRef.current?.focus());
  };

  useEffect(() => {
    if (!isIconPickerOpen) return;
    const raf = requestAnimationFrame(() => iconSearchInputRef.current?.focus());
    return () => cancelAnimationFrame(raf);
  }, [isIconPickerOpen]);

  // Jump to requested line when clicking syntax error banner
  const lastHandledJumpNonceRef = useRef<number | null>(null);
  useEffect(() => {
    if (!jumpRequest || !textareaRef.current) return;
    if (lastHandledJumpNonceRef.current === jumpRequest.nonce) return;
    lastHandledJumpNonceRef.current = jumpRequest.nonce;

    const el = textareaRef.current;
    const targetLine = Math.max(1, Math.min(lines.length, jumpRequest.line));
    let offset = 0;
    for (let i = 0; i < targetLine - 1; i++) {
      offset += lines[i].length + 1;
    }
    const lineEnd = offset + (lines[targetLine - 1]?.length ?? 0);
    el.focus();
    el.setSelectionRange(offset, lineEnd);
    const approxLineHeight = 22.75;
    const nextScrollTop = Math.max(0, (targetLine - 1) * approxLineHeight - el.clientHeight / 3);
    el.scrollTop = nextScrollTop;
    if (highlightRef.current && lineNumberRef.current) {
      highlightRef.current.scrollTop = nextScrollTop;
      highlightRef.current.scrollLeft = el.scrollLeft;
      lineNumberRef.current.scrollTop = nextScrollTop;
    }
  }, [jumpRequest, lines]);

  const syncCursor = (el: HTMLTextAreaElement) => {
    setCursorPos(el.selectionStart);
  };

  const handleScroll = () => {
    if (textareaRef.current && highlightRef.current && lineNumberRef.current) {
      highlightRef.current.scrollTop = textareaRef.current.scrollTop;
      highlightRef.current.scrollLeft = textareaRef.current.scrollLeft;
      lineNumberRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const insertAutocomplete = (icon: AutocompleteIcon) => {
    if (!autocompleteCtx || !textareaRef.current) return;
    const afterChar = code[cursorPos] === ')' ? '' : ')';
    const nextCode =
      code.slice(0, autocompleteCtx.replaceStart) +
      icon.syntax +
      afterChar +
      code.slice(cursorPos);
    const nextCursor = autocompleteCtx.replaceStart + icon.syntax.length + (afterChar ? 1 : 0);

    setDismissedAtCursor(nextCursor);
    setSelectedSuggestionIdx(0);
    commitChange(nextCode, nextCursor, nextCursor, true);
  };

  const toggleComment = (el: HTMLTextAreaElement) => {
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const lineStart = code.lastIndexOf('\n', start - 1) + 1;
    const lineEndIdx = code.indexOf('\n', end);
    const blockEnd = lineEndIdx === -1 ? code.length : lineEndIdx;
    const block = code.slice(lineStart, blockEnd);
    const blockLines = block.split('\n');

    const allCommented = blockLines.every((l) => l.trimStart().startsWith('%%'));
    let deltaStart = 0;
    let deltaTotal = 0;

    const updated = blockLines.map((line, idx) => {
      if (allCommented) {
        const match = line.match(/^(\s*)%%\s?/);
        if (!match) return line;
        const removed = match[0].length - match[1].length;
        if (idx === 0) deltaStart = -removed;
        deltaTotal -= removed;
        return match[1] + line.slice(match[0].length);
      }
      if (idx === 0) deltaStart = 3;
      deltaTotal += 3;
      return `%% ${line}`;
    });

    const nextCode = code.slice(0, lineStart) + updated.join('\n') + code.slice(blockEnd);
    const nextStart = Math.max(lineStart, start + deltaStart);
    const nextEnd = Math.max(lineStart, end + deltaTotal);
    commitChange(nextCode, nextStart, nextEnd, true);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;

    // Undo (Ctrl/Cmd + Z) & Redo (Ctrl/Cmd + R, Ctrl/Cmd + Y, Ctrl/Cmd + Shift + Z)
    if ((e.ctrlKey || e.metaKey) && !e.altKey) {
      const keyLower = e.key.toLowerCase();
      if (keyLower === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
        return;
      }
      if (keyLower === 'r' || keyLower === 'y' || (keyLower === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
        return;
      }
      if (keyLower === 'k') {
        e.preventDefault();
        setIsIconPickerOpen((prev) => !prev);
        return;
      }
    }

    // Autocomplete keyboard navigation
    if (suggestions.length > 0 && autocompleteCtx) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedSuggestionIdx((prev) => (prev + 1) % suggestions.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedSuggestionIdx((prev) => (prev - 1 + suggestions.length) % suggestions.length);
        return;
      }
      if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        insertAutocomplete(suggestions[safeSuggestionIdx]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setDismissedAtCursor(cursorPos);
        return;
      }
    }

    // Ctrl/Cmd + / (works on US & international/Spanish keyboards): toggle %% comment
    if ((e.ctrlKey || e.metaKey) && (e.key === '/' || e.code === 'Slash')) {
      e.preventDefault();
      toggleComment(el);
      return;
    }

    // Auto-close brackets & quotes
    if (PAIR_MAP[e.key] && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const close = PAIR_MAP[e.key];
      const selected = code.slice(start, end);
      const nextCode = code.slice(0, start) + e.key + selected + close + code.slice(end);
      const nextStart = start + 1;
      const nextEnd = start === end ? start + 1 : end + 1;
      commitChange(nextCode, nextStart, nextEnd, true);
      return;
    }

    // Backspace removes matching empty pair
    if (e.key === 'Backspace' && el.selectionStart === el.selectionEnd && el.selectionStart > 0) {
      const pos = el.selectionStart;
      const prevChar = code[pos - 1];
      const nextChar = code[pos];
      if (PAIR_MAP[prevChar] === nextChar) {
        e.preventDefault();
        const nextCode = code.slice(0, pos - 1) + code.slice(pos + 1);
        commitChange(nextCode, pos - 1, pos - 1, true);
        return;
      }
    }

    // Tab / Shift+Tab indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = el.selectionStart;
      const end = el.selectionEnd;

      if (e.shiftKey) {
        const lineStart = code.lastIndexOf('\n', start - 1) + 1;
        const lineEndIdx = code.indexOf('\n', end);
        const blockEnd = lineEndIdx === -1 ? code.length : lineEndIdx;
        const block = code.slice(lineStart, blockEnd);
        const blockLines = block.split('\n');
        let removedBeforeStart = 0;
        let totalRemoved = 0;

        const outdented = blockLines.map((line, idx) => {
          const match = line.match(/^( {1,2}|\t)/);
          if (!match) return line;
          const len = match[0].length;
          if (idx === 0) removedBeforeStart = Math.min(len, start - lineStart);
          totalRemoved += len;
          return line.slice(len);
        });

        const nextCode = code.slice(0, lineStart) + outdented.join('\n') + code.slice(blockEnd);
        commitChange(
          nextCode,
          Math.max(lineStart, start - removedBeforeStart),
          Math.max(lineStart, end - totalRemoved),
          true
        );
        return;
      }

      if (start === end) {
        const nextCode = code.slice(0, start) + INDENT + code.slice(end);
        commitChange(nextCode, start + INDENT.length, start + INDENT.length, true);
        return;
      }

      const lineStart = code.lastIndexOf('\n', start - 1) + 1;
      const block = code.slice(lineStart, end);
      const blockLines = block.split('\n');
      const indented = blockLines.map((l) => INDENT + l).join('\n');
      const nextCode = code.slice(0, lineStart) + indented + code.slice(end);
      commitChange(
        nextCode,
        start + INDENT.length,
        end + blockLines.length * INDENT.length,
        true
      );
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Main Editor Area */}
      <div className="flex-1 min-h-0 relative flex overflow-hidden">
        {/* Line number gutter */}
        <div className="flex-shrink-0 w-12 bg-zinc-50 dark:bg-[#16171d] border-r border-zinc-950/10 dark:border-white/[0.06] overflow-hidden">
          <div
            ref={lineNumberRef}
            className="h-full py-4 px-2 text-right text-sm leading-relaxed font-mono tabular-nums overflow-hidden"
          >
            {lines.map((_, idx) => {
              const lineNum = idx + 1;
              const isActive = lineNum === activeLine;
              const isError = errorLine === lineNum;
              return (
                <div
                  key={lineNum}
                  className={`select-none transition-colors duration-100 flex items-center justify-end gap-1 ${
                    isError
                      ? 'text-red-600 dark:text-red-400 font-semibold'
                      : isActive
                        ? 'text-zinc-900 dark:text-zinc-100 font-medium'
                        : 'text-zinc-400 dark:text-zinc-500'
                  }`}
                >
                  {isError && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-red-500 dark:bg-red-400 flex-shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{lineNum}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Code editing surface */}
        <div className="flex-1 relative bg-white dark:bg-[#1b1d24] overflow-hidden">
          {/* Syntax highlight layer */}
          <div
            ref={highlightRef}
            className="absolute inset-0 p-4 font-mono text-sm leading-relaxed overflow-auto pointer-events-none select-none text-zinc-800 dark:text-[#c0caf5]"
            style={{
              wordWrap: wordWrap ? 'break-word' : 'normal',
              overflowWrap: wordWrap ? 'break-word' : 'normal',
              tabSize: 2,
              whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
            }}
          >
            {code ? (
              lines.map((line, idx) => {
                const lineNum = idx + 1;
                const isError = errorLine === lineNum;
                const isActive = lineNum === activeLine;
                return (
                  <div
                    key={idx}
                    className={
                      isError
                        ? 'bg-red-500/[0.08] dark:bg-red-500/[0.14] -mx-4 px-4'
                        : isActive
                          ? 'bg-zinc-950/[0.03] dark:bg-white/[0.03] -mx-4 px-4'
                          : ''
                    }
                  >
                    {highlightMermaidLine(line, idx)}
                  </div>
                );
              })
            ) : (
              <div className="text-zinc-400 dark:text-zinc-500">Enter Mermaid syntax</div>
            )}
          </div>

          {/* Transparent textarea layer */}
          <textarea
            ref={textareaRef}
            value={code}
            onChange={(e) => {
              commitChange(
                e.target.value,
                e.target.selectionStart,
                e.target.selectionEnd,
                false
              );
              setSelectedSuggestionIdx(0);
            }}
            onClick={(e) => syncCursor(e.currentTarget)}
            onKeyUp={(e) => syncCursor(e.currentTarget)}
            onSelect={(e) => syncCursor(e.currentTarget)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            aria-label="Mermaid diagram code editor"
            className="absolute inset-0 w-full h-full p-4 m-0 resize-none focus:outline-none font-mono text-sm leading-relaxed bg-transparent transition-colors duration-150 overflow-auto"
            style={{
              color: 'transparent',
              caretColor: isDarkMode ? '#818cf8' : '#4f46e5',
              wordWrap: wordWrap ? 'break-word' : 'normal',
              overflowWrap: wordWrap ? 'break-word' : 'normal',
              whiteSpace: wordWrap ? 'pre-wrap' : 'pre',
              tabSize: 2,
              WebkitTextFillColor: 'transparent',
              textShadow: 'none',
              outline: 'none',
            }}
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
          />

          {/* Contextual Icon Autocomplete Popover */}
          {suggestions.length > 0 && autocompleteCtx && (
            <div
              role="listbox"
              aria-label="Icon autocomplete"
              className="absolute bottom-3 left-3 right-3 sm:right-auto sm:w-72 max-h-56 overflow-y-auto bg-white dark:bg-[#21232c] border border-zinc-950/10 dark:border-white/[0.09] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.1)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-1 z-30 animate-scale-in"
            >
              {suggestions.map((icon, idx) => {
                const isSelected = idx === safeSuggestionIdx;
                return (
                  <button
                    key={icon.syntax}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      insertAutocomplete(icon);
                    }}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-mono rounded-lg transition-colors duration-100 cursor-pointer text-left ${
                      isSelected
                        ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
                    }`}
                  >
                    <svg
                      viewBox={icon.viewBox}
                      className="w-4 h-4 flex-shrink-0"
                      aria-hidden="true"
                      dangerouslySetInnerHTML={{ __html: icon.body }}
                    />
                    <span className="truncate">{icon.syntax}</span>
                  </button>
                );
              })}
            </div>
          )}
          {/* Discoverable Icon Picker Popover */}
          {isIconPickerOpen && (
            <div
              role="dialog"
              aria-label={t.insertIconTitle}
              className="absolute bottom-3 right-3 left-3 sm:left-auto sm:w-80 bg-white dark:bg-[#21232c] border border-zinc-950/10 dark:border-white/[0.09] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.12)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-30 flex flex-col max-h-64 overflow-hidden animate-scale-in"
            >
              <div className="p-2 border-b border-zinc-950/10 dark:border-white/[0.08] flex items-center gap-1.5">
                <div className="relative flex-1 flex items-center">
                  <Search
                    className="w-3.5 h-3.5 absolute left-2.5 text-zinc-400 dark:text-zinc-500 pointer-events-none"
                    strokeWidth={1.5}
                  />
                  <input
                    ref={iconSearchInputRef}
                    type="text"
                    value={iconPickerQuery}
                    onChange={(e) => {
                      setIconPickerQuery(e.target.value);
                      setIconPickerIdx(0);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Escape') {
                        e.preventDefault();
                        setIsIconPickerOpen(false);
                        textareaRef.current?.focus();
                      } else if (e.key === 'ArrowDown' && pickerResults.length > 0) {
                        e.preventDefault();
                        setIconPickerIdx((prev) => (prev + 1) % pickerResults.length);
                      } else if (e.key === 'ArrowUp' && pickerResults.length > 0) {
                        e.preventDefault();
                        setIconPickerIdx(
                          (prev) => (prev - 1 + pickerResults.length) % pickerResults.length,
                        );
                      } else if (e.key === 'Enter' && pickerResults[safePickerIdx]) {
                        e.preventDefault();
                        insertFromIconPicker(pickerResults[safePickerIdx]);
                      }
                    }}
                    placeholder={t.searchIconsShort}
                    aria-label={t.searchIconsShort}
                    className="w-full h-7 pl-8 pr-2 text-xs bg-zinc-50 dark:bg-[#16171d] text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 rounded-lg border border-zinc-950/10 dark:border-white/[0.08] focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsIconPickerOpen(false);
                    textareaRef.current?.focus();
                  }}
                  aria-label={t.closeDialog}
                  className="h-7 w-7 inline-flex items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" strokeWidth={1.5} />
                </button>
              </div>
              <div role="listbox" className="p-1 overflow-y-auto flex-1">
                {pickerResults.length === 0 ? (
                  <div className="px-3 py-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
                    {t.docsNoResults}
                  </div>
                ) : (
                  pickerResults.map((icon, idx) => {
                    const isSelected = idx === safePickerIdx;
                    return (
                      <button
                        key={icon.syntax}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          insertFromIconPicker(icon);
                        }}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-mono rounded-lg transition-colors duration-100 cursor-pointer text-left ${
                          isSelected
                            ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                            : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
                        }`}
                      >
                        <svg
                          viewBox={icon.viewBox}
                          className="w-4 h-4 flex-shrink-0"
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: icon.body }}
                        />
                        <span className="truncate">{icon.syntax}</span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Status Bar */}
      <div className="flex-shrink-0 h-7 px-3 border-t border-zinc-950/10 dark:border-white/[0.06] bg-zinc-50 dark:bg-[#16171d] flex items-center justify-between text-[11px] text-zinc-500 dark:text-zinc-400">
        <div className="flex items-center gap-3 font-mono tabular-nums">
          <span>
            Ln {activeLine}, Col {activeCol}
          </span>
          <span className="hidden sm:inline text-zinc-400 dark:text-zinc-500">
            {lines.length} {t.linesCount}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setIsIconPickerOpen((prev) => !prev)}
            aria-pressed={isIconPickerOpen}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
              isIconPickerOpen
                ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-[#272a35]'
            }`}
            title={t.insertIconTitle}
          >
            <Shapes className="w-3 h-3" strokeWidth={1.5} />
            <span>{t.insertIcon}</span>
          </button>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              if (textareaRef.current) {
                textareaRef.current.focus();
                toggleComment(textareaRef.current);
              }
            }}
            className="hidden sm:inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-[#272a35] transition-colors duration-150 cursor-pointer"
            title="Ctrl/⌘ + /"
          >
            <code className="font-mono text-[#4b7553] dark:text-[#7ca67f]">%%</code>
            <span>{t.commentAction}</span>
          </button>
          <button
            type="button"
            onClick={() => setWordWrap((w) => !w)}
            aria-pressed={wordWrap}
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-medium transition-colors duration-150 cursor-pointer ${
              wordWrap
                ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-[#272a35]'
            }`}
            title={t.wrapLines}
          >
            <WrapText className="w-3 h-3" strokeWidth={1.5} />
            <span>{t.wrapLines}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Editor;
