import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FileText, ChevronDown, Search, X, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { examples, getCategoryName, type Example, type ExampleCategory } from '../utils/examples';
import ConfirmDialog from './ConfirmDialog';

interface ExampleSelectorProps {
  onSelectExample: (code: string, exampleId?: string) => void;
  currentCode?: string;
  defaultCode?: string;
}

function isKnownCleanExample(code: string): boolean {
  for (const list of Object.values(examples)) {
    for (const ex of list) {
      for (const variant of Object.values(ex.code)) {
        if (variant === code) return true;
      }
    }
  }
  return false;
}

const ExampleSelector: React.FC<ExampleSelectorProps> = ({
  onSelectExample,
  currentCode,
  defaultCode,
}) => {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExampleCategory | null>(null);
  const [selectedExampleId, setSelectedExampleId] = useState<string | null>(null);
  const [pendingExample, setPendingExample] = useState<Example | null>(null);

  const lastLoadedCodeRef = useRef<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const categories = Object.keys(examples) as ExampleCategory[];

  const selectedExample = useMemo<Example | null>(() => {
    if (!selectedExampleId) return null;
    for (const cat of categories) {
      const found = examples[cat].find((ex) => ex.id === selectedExampleId);
      if (found) return found;
    }
    return null;
  }, [categories, selectedExampleId]);

  const applyExample = (example: Example) => {
    const nextCode = example.code[language];
    lastLoadedCodeRef.current = nextCode;
    setSelectedExampleId(example.id);
    onSelectExample(nextCode, example.id);
    setIsOpen(false);
    setQuery('');
  };

  const handleExampleClick = (example: Example) => {
    const hasUnsavedEdits =
      currentCode !== undefined &&
      currentCode.trim().length > 0 &&
      currentCode !== defaultCode &&
      currentCode !== lastLoadedCodeRef.current &&
      !isKnownCleanExample(currentCode);

    if (hasUnsavedEdits) {
      setPendingExample(example);
      setIsOpen(false);
      return;
    }

    applyExample(example);
  };

  // Re-interpolate selected example on UI language switch ONLY when the user has not edited it
  const prevLanguageRef = useRef(language);
  useEffect(() => {
    if (prevLanguageRef.current === language) return;
    prevLanguageRef.current = language;
    if (!selectedExample) return;
    if (
      currentCode !== undefined &&
      lastLoadedCodeRef.current !== null &&
      currentCode !== lastLoadedCodeRef.current
    ) {
      return;
    }
    const localizedCode = selectedExample.code[language];
    lastLoadedCodeRef.current = localizedCode;
    onSelectExample(localizedCode, selectedExample.id);
  }, [currentCode, language, onSelectExample, selectedExample]);

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => searchInputRef.current?.focus());
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    return categories
      .map((category) => {
        const list = examples[category];
        if (!normalizedQuery) {
          return { category, items: list };
        }
        const catName = getCategoryName(category, language).toLowerCase();
        if (catName.includes(normalizedQuery)) {
          return { category, items: list };
        }
        const matchingItems = list.filter(
          (ex) =>
            ex.name[language].toLowerCase().includes(normalizedQuery) ||
            ex.name.en.toLowerCase().includes(normalizedQuery) ||
            ex.id.toLowerCase().includes(normalizedQuery),
        );
        return { category, items: matchingItems };
      })
      .filter((entry) => entry.items.length > 0);
  }, [categories, language, normalizedQuery]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (!menuRef.current) return;
    const items = Array.from(
      menuRef.current.querySelectorAll<HTMLElement>('input, button[data-menu-item="true"]'),
    );
    if (items.length === 0) return;
    e.preventDefault();
    const currentIdx = items.indexOf(document.activeElement as HTMLElement);
    const nextIdx =
      e.key === 'ArrowDown'
        ? (currentIdx + 1) % items.length
        : (currentIdx - 1 + items.length) % items.length;
    items[nextIdx]?.focus();
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="h-8 inline-flex items-center gap-2 px-3 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 max-w-xs cursor-pointer"
        title={t.selectExample}
      >
        <FileText className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
        <span className="hidden sm:inline truncate">
          {selectedExample ? selectedExample.name[language] : t.examples}
        </span>
        <ChevronDown
          className={`w-4 h-4 flex-shrink-0 text-zinc-400 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
          strokeWidth={1.5}
        />
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[60]"
            onClick={() => {
              setIsOpen(false);
              setQuery('');
            }}
            aria-hidden="true"
          />
          <div
            ref={menuRef}
            role="menu"
            onKeyDown={handleMenuKeyDown}
            className="absolute left-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-[70] flex flex-col max-h-[26rem] overflow-hidden animate-scale-in"
          >
            {/* Search filter */}
            <div className="p-2 border-b border-zinc-950/10 dark:border-white/[0.08]">
              <div className="relative flex items-center">
                <Search
                  className="w-3.5 h-3.5 absolute left-2.5 text-zinc-400 dark:text-zinc-500 pointer-events-none"
                  strokeWidth={1.5}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.searchExamples}
                  aria-label={t.searchExamples}
                  className="w-full h-8 pl-8 pr-7 text-xs bg-zinc-50 dark:bg-[#16171d] text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 rounded-lg border border-zinc-950/10 dark:border-white/[0.08] focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      searchInputRef.current?.focus();
                    }}
                    aria-label={t.clearEditor}
                    className="absolute right-1.5 h-5 w-5 inline-flex items-center justify-center rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    <X className="w-3 h-3" strokeWidth={1.5} />
                  </button>
                )}
              </div>
            </div>

            {/* Category & example list */}
            <div className="p-1 overflow-y-auto flex-1">
              {filteredCategories.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  {t.noExamplesFound}
                </div>
              ) : (
                filteredCategories.map(({ category, items }) => {
                  const isExpanded = Boolean(normalizedQuery) || selectedCategory === category;
                  return (
                    <div key={category}>
                      <button
                        type="button"
                        data-menu-item="true"
                        aria-expanded={isExpanded}
                        onClick={() =>
                          setSelectedCategory((prev) => (prev === category ? null : category))
                        }
                        className="w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer"
                      >
                        <span className="truncate">{getCategoryName(category, language)}</span>
                        <span className="inline-flex items-center gap-1.5 flex-shrink-0">
                          <span className="font-mono tabular-nums text-[11px] text-zinc-400 dark:text-zinc-500">
                            {items.length}
                          </span>
                          <ChevronDown
                            className={`w-4 h-4 text-zinc-400 transition-transform duration-150 ${
                              isExpanded ? 'rotate-180' : ''
                            }`}
                            strokeWidth={1.5}
                          />
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="pl-2 py-1 space-y-0.5">
                          {items.map((example) => {
                            const isActive = example.id === selectedExampleId;
                            return (
                              <button
                                key={example.id}
                                type="button"
                                role="menuitem"
                                data-menu-item="true"
                                // eslint-disable-next-line react-hooks/refs -- runs on click, not during render
                                onClick={() => handleExampleClick(example)}
                                className={`w-full text-left px-3 py-1.5 text-sm rounded-lg flex items-center justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer ${
                                  isActive
                                    ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-medium'
                                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] hover:text-zinc-900 dark:hover:text-zinc-100'
                                }`}
                              >
                                <span className="truncate">{example.name[language]}</span>
                                {isActive && (
                                  <Check className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.75} />
                                )}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={pendingExample !== null}
        title={t.confirmReplaceExampleTitle}
        message={t.confirmReplaceExampleMessage}
        variant="warning"
        onConfirm={() => {
          if (pendingExample) applyExample(pendingExample);
        }}
        onCancel={() => setPendingExample(null)}
      />
    </div>
  );
};

export default ExampleSelector;
