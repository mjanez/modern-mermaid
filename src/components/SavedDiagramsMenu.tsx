import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, Save, Trash2 } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import type { SavedDiagram } from '../utils/storage';
import ConfirmDialog from './ConfirmDialog';

interface SavedDiagramsMenuProps {
  diagrams: SavedDiagram[];
  activeId?: string | null;
  onSave: (name: string) => void;
  onLoad: (diagram: SavedDiagram) => void;
  onDelete: (id: string) => void;
}

const SavedDiagramsMenu: React.FC<SavedDiagramsMenuProps> = ({
  diagrams,
  activeId,
  onSave,
  onLoad,
  onDelete,
}) => {
  const { t, language } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const raf = requestAnimationFrame(() => inputRef.current?.select());
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onSave(trimmed);
    setIsOpen(false);
  };

  const formatDate = (ts: number) => {
    try {
      return new Intl.DateTimeFormat(language, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(ts));
    } catch {
      return '';
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setNameInput(diagrams.find((d) => d.id === activeId)?.name ?? '');
          setIsOpen((prev) => !prev);
        }}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        title={t.savedDiagrams}
        aria-label={t.savedDiagrams}
        className="h-8 inline-flex items-center gap-1.5 px-2.5 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
      >
        <Bookmark className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
        <span className="hidden lg:inline">{t.savedDiagrams}</span>
        {diagrams.length > 0 && (
          <span className="font-mono tabular-nums text-[11px] text-indigo-600 dark:text-indigo-400">
            {diagrams.length}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[60]"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-label={t.savedDiagrams}
            className="fixed left-3 right-3 mt-2 sm:absolute sm:left-0 sm:right-auto sm:w-80 bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-[70] flex flex-col max-h-96 overflow-hidden animate-scale-in"
          >
            <form
              onSubmit={handleSubmit}
              className="p-2 border-b border-zinc-950/10 dark:border-white/[0.08] flex items-center gap-1.5"
            >
              <input
                ref={inputRef}
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={t.diagramNamePlaceholder}
                aria-label={t.saveCurrentDiagram}
                className="flex-1 min-w-0 h-8 px-2.5 text-xs bg-zinc-50 dark:bg-[#16171d] text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 rounded-lg border border-zinc-950/10 dark:border-white/[0.08] focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
              <button
                type="submit"
                disabled={!nameInput.trim()}
                className="h-8 px-2.5 inline-flex items-center gap-1 text-xs font-medium text-white bg-indigo-600 dark:bg-indigo-500 hover:bg-indigo-700 dark:hover:bg-indigo-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{t.saveAction}</span>
              </button>
            </form>

            <div className="p-1 overflow-y-auto flex-1">
              {diagrams.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  {t.noSavedDiagrams}
                </div>
              ) : (
                diagrams.map((item) => {
                  const isActive = item.id === activeId;
                  return (
                    <div
                      key={item.id}
                      className={`group flex items-center gap-1 rounded-lg transition-colors duration-150 ${
                        isActive
                          ? 'bg-indigo-500/10 dark:bg-indigo-500/15'
                          : 'hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onLoad(item);
                          setIsOpen(false);
                        }}
                        className="flex-1 min-w-0 text-left px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 rounded-lg cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`text-sm truncate ${
                              isActive
                                ? 'text-indigo-600 dark:text-indigo-300 font-medium'
                                : 'text-zinc-800 dark:text-zinc-200'
                            }`}
                          >
                            {item.name}
                          </span>
                          {isActive && (
                            <Check
                              className="w-3.5 h-3.5 flex-shrink-0 text-indigo-600 dark:text-indigo-300"
                              strokeWidth={1.75}
                            />
                          )}
                        </div>
                        <span className="block text-[11px] font-mono tabular-nums text-zinc-400 dark:text-zinc-500 mt-0.5">
                          {formatDate(item.updatedAt)}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setPendingDeleteId(item.id);
                        }}
                        aria-label={t.deleteSavedTitle}
                        title={t.deleteSavedTitle}
                        className="mr-1.5 h-7 w-7 inline-flex items-center justify-center rounded-md text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500/40 transition-colors duration-150 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}

      <ConfirmDialog
        isOpen={pendingDeleteId !== null}
        title={t.deleteSavedTitle}
        message={t.deleteSavedMessage}
        variant="danger"
        onConfirm={() => {
          if (pendingDeleteId) onDelete(pendingDeleteId);
        }}
        onCancel={() => setPendingDeleteId(null)}
      />
    </div>
  );
};

export default SavedDiagramsMenu;
