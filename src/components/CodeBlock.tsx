import React, { useState } from 'react';
import { Check, Copy, Play } from 'lucide-react';
import { highlightMarkdownCode, highlightMermaidCode } from '../utils/syntaxHighlight';
import { useLanguage } from '../contexts/LanguageContext';

interface CodeBlockProps {
  code: string;
  language: 'mermaid' | 'markdown';
  label?: string;
  onTryInEditor?: (code: string) => void;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ code, language, label, onTryInEditor }) => {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
  };

  const rendered = language === 'markdown' ? highlightMarkdownCode(code) : highlightMermaidCode(code);

  return (
    <div className="relative rounded-xl bg-white dark:bg-[#1b1d24] border border-zinc-950/10 dark:border-white/[0.08] overflow-hidden">
      <div className="flex items-center justify-between gap-2 px-4 py-2 border-b border-zinc-950/10 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#16171d]">
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
          {label || language}
        </span>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {onTryInEditor && language === 'mermaid' && (
            <button
              type="button"
              onClick={() => onTryInEditor(code)}
              title={t.tryInEditor}
              className="h-7 inline-flex items-center gap-1.5 px-2.5 text-xs font-medium bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-500 dark:hover:text-white hover:border-transparent rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
            >
              <Play className="w-3 h-3 fill-current" strokeWidth={1.5} />
              <span>{t.tryInEditor}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleCopy}
            className="h-7 inline-flex items-center gap-1.5 px-2 text-xs font-medium text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/60 dark:hover:bg-[#272a35] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" strokeWidth={1.75} />
                <span>{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>{t.copy}</span>
              </>
            )}
          </button>
        </div>
      </div>
      <pre className="p-4 text-xs sm:text-sm font-mono leading-relaxed text-zinc-800 dark:text-[#c0caf5] overflow-x-auto">
        <code>{rendered}</code>
      </pre>
    </div>
  );
};

export default CodeBlock;
