import React, { useState, useEffect } from 'react';
import { Wallpaper, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { backgrounds, type BackgroundStyle } from '../utils/backgrounds';

interface BackgroundSelectorProps {
  selectedId: string;
  onSelectBackground: (bg: BackgroundStyle) => void;
}

const BackgroundSelector: React.FC<BackgroundSelectorProps> = ({ selectedId, onSelectBackground }) => {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedBg = backgrounds.find(bg => bg.id === selectedId) || backgrounds[0];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className="h-8 inline-flex items-center gap-2 px-3 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
        title={t.selectBackground}
      >
        <Wallpaper className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
        <span className="hidden sm:inline">{selectedBg.name[language]}</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-[60]" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-[70] p-1 max-h-80 overflow-y-auto animate-scale-in">
            {backgrounds.map((bg) => (
              <button
                key={bg.id}
                onClick={() => {
                  onSelectBackground(bg);
                  setIsOpen(false);
                }}
                className={`block w-full text-left px-3 py-2 text-sm rounded-lg transition-colors duration-150 cursor-pointer ${
                  selectedId === bg.id
                    ? 'bg-indigo-500/10 dark:bg-indigo-500/15'
                    : 'hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Preview */}
                  <div
                    className={`w-8 h-8 rounded-md border border-zinc-950/10 dark:border-white/10 flex-shrink-0 ${bg.bgClass}`}
                    style={bg.bgStyle}
                  />
                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <div className={`font-medium truncate ${selectedId === bg.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-700 dark:text-zinc-300'}`}>
                      {bg.name[language]}
                    </div>
                  </div>
                  {/* Selected indicator */}
                  {selectedId === bg.id && (
                    <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0" strokeWidth={1.75} />
                  )}
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default BackgroundSelector;

