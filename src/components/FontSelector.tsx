import React, { useState, useEffect } from 'react';
import { Type } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { fonts, type FontOption } from '../utils/fonts';

interface FontSelectorProps {
  selectedId: string;
  onSelectFont: (font: FontOption) => void;
}

const FontSelector: React.FC<FontSelectorProps> = ({ selectedId, onSelectFont }) => {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  
  const selectedFont = fonts.find(f => f.id === selectedId) || fonts[0];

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
        title={t.selectFont}
      >
        <Type className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
        <span className="hidden sm:inline">{selectedFont.name[language]}</span>
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-[60]" onClick={() => setIsOpen(false)} />
          <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-[70] p-1 max-h-80 overflow-y-auto animate-scale-in">
            {fonts.map((font) => (
              <button
                key={font.id}
                onClick={() => {
                  onSelectFont(font);
                  setIsOpen(false);
                }}
                className={`block w-full text-left px-3 py-2 text-sm rounded-lg transition-colors duration-150 cursor-pointer ${
                  selectedId === font.id
                    ? 'bg-indigo-500/10 dark:bg-indigo-500/15'
                    : 'hover:bg-zinc-100 dark:hover:bg-[#2b2e3b]'
                }`}
              >
                <div className="flex flex-col gap-0.5">
                  <div className={`font-medium text-xs ${selectedId === font.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-zinc-500 dark:text-zinc-400'}`}>
                    {font.name[language]}
                  </div>
                  <div
                    className={`text-sm ${selectedId === font.id ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-700 dark:text-zinc-300'}`}
                    style={{ fontFamily: font.fontFamily || 'inherit' }}
                  >
                    {font.previewText[language]}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default FontSelector;
