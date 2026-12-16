import React, { useState, useEffect } from 'react';
import { FileText, ChevronDown } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { examples, getCategoryName, type ExampleCategory } from '../utils/examples';

interface ExampleSelectorProps {
  onSelectExample: (code: string, exampleId?: string) => void;
}

const ExampleSelector: React.FC<ExampleSelectorProps> = ({ onSelectExample }) => {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExampleCategory | null>(null);
  const [selectedExample, setSelectedExample] = useState<{ category: ExampleCategory; index: number } | null>(null);

  const categories = Object.keys(examples) as ExampleCategory[];

  const getSelectedExampleName = () => {
    if (!selectedExample) return null;
    const example = examples[selectedExample.category][selectedExample.index];
    return example.name[language];
  };

  const handleCategoryClick = (category: ExampleCategory) => {
    if (selectedCategory === category) {
      setSelectedCategory(null);
    } else {
      setSelectedCategory(category);
    }
  };

  const handleExampleClick = (category: ExampleCategory, exampleIndex: number) => {
    const example = examples[category][exampleIndex];
    const code = example.code[language];
    setSelectedExample({ category, index: exampleIndex });
    onSelectExample(code, example.id);
    setIsOpen(false);
    setSelectedCategory(null);
  };

  useEffect(() => {
    if (selectedExample) {
      const example = examples[selectedExample.category][selectedExample.index];
      const code = example.code[language];
      onSelectExample(code, example.id);
    }
  }, [language]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        setSelectedCategory(null);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className="h-8 inline-flex items-center gap-2 px-3 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 max-w-xs cursor-pointer"
        title={t.selectExample}
      >
        <FileText className="w-4 h-4 flex-shrink-0 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
        <span className="hidden sm:inline truncate">{getSelectedExampleName() || t.examples}</span>
        <ChevronDown
          className={`w-4 h-4 flex-shrink-0 text-zinc-400 transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
          strokeWidth={1.5}
        />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-[60]" onClick={() => { setIsOpen(false); setSelectedCategory(null); }} />
          <div className="absolute left-0 mt-2 w-72 sm:w-80 bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] z-[70] p-1 max-h-96 overflow-y-auto animate-scale-in">
            {categories.map((category) => (
              <div key={category}>
                <button
                  onClick={() => handleCategoryClick(category)}
                  className="w-full text-left px-3 py-2 text-sm font-medium rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] flex items-center justify-between transition-colors duration-150 cursor-pointer"
                >
                  <span>{getCategoryName(category, language)}</span>
                  <ChevronDown 
                    className={`w-4 h-4 text-zinc-400 transition-transform duration-150 ${
                      selectedCategory === category ? 'rotate-180' : ''
                    }`}
                    strokeWidth={1.5}
                  />
                </button>
                
                {selectedCategory === category && (
                  <div className="pl-2 py-1 space-y-0.5">
                    {examples[category].map((example, index) => (
                      <button
                        key={example.id}
                        onClick={() => handleExampleClick(category, index)}
                        className="w-full text-left px-3 py-2 text-sm rounded-lg text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-150 cursor-pointer"
                      >
                        {example.name[language]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default ExampleSelector;
