import React, { useEffect, useState } from 'react';
import mermaid from 'mermaid';
import { useDarkMode } from '../contexts/DarkModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { themes } from '../utils/themes';
import { mermaidIconsReady } from '../utils/mermaidIcons';

interface MermaidPreviewSnippetProps {
  id: string;
  code: string;
}

const svgCache = new Map<string, string>();
let lastInitializedTheme: string | null = null;
let initPromise: Promise<void> | null = null;
let renderCounter = 0;

async function ensureMermaidReady(themeKey: 'linearLight' | 'linearDark'): Promise<void> {
  if (lastInitializedTheme === themeKey && initPromise) {
    return initPromise;
  }
  lastInitializedTheme = themeKey;
  initPromise = mermaidIconsReady.then(() => {
    const config = themes[themeKey].mermaidConfig;
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      ...config,
    });
  });
  return initPromise;
}

async function renderMermaidSnippet(code: string, isDarkMode: boolean): Promise<string> {
  const themeKey = isDarkMode ? 'linearDark' : 'linearLight';
  const cacheKey = `${themeKey}:${code}`;
  const cached = svgCache.get(cacheKey);
  if (cached) return cached;

  await ensureMermaidReady(themeKey);
  const uniqueId = `docs-preview-${++renderCounter}`;
  const { svg } = await mermaid.render(uniqueId, code);
  svgCache.set(cacheKey, svg);
  return svg;
}

const MermaidPreviewSnippet: React.FC<MermaidPreviewSnippetProps> = ({ id, code }) => {
  const { isDarkMode } = useDarkMode();
  const { t } = useLanguage();
  const themeKey = isDarkMode ? 'linearDark' : 'linearLight';
  const cacheKey = `${themeKey}:${code}`;
  const cachedSvg = svgCache.get(cacheKey);
  const [rendered, setRendered] = useState<{ key: string; svg: string; error: boolean } | null>(null);

  const theme = themes[themeKey];

  useEffect(() => {
    if (cachedSvg) return;
    let active = true;

    renderMermaidSnippet(code, isDarkMode)
      .then((svg) => {
        if (active) setRendered({ key: cacheKey, svg, error: false });
      })
      .catch(() => {
        if (active) setRendered({ key: cacheKey, svg: '', error: true });
      });

    return () => {
      active = false;
    };
  }, [code, isDarkMode, cacheKey, cachedSvg, id]);

  const svg = cachedSvg || (rendered?.key === cacheKey ? rendered.svg : '');
  const error = !cachedSvg && rendered?.key === cacheKey && rendered.error;

  return (
    <div className="rounded-xl bg-white dark:bg-[#1b1d24] border border-zinc-950/10 dark:border-white/[0.08] overflow-hidden flex flex-col">
      <div className="px-4 py-2 border-b border-zinc-950/10 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#16171d] flex items-center justify-between">
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          {t.preview}
        </span>
      </div>
      <div
        className={`flex-1 min-h-[160px] max-h-[260px] overflow-auto p-4 flex items-center justify-center ${theme.bgClass}`}
        style={theme.bgStyle}
      >
        {error ? (
          <span className="text-xs text-zinc-400 dark:text-zinc-500">Preview unavailable</span>
        ) : !svg ? (
          <div className="w-32 h-20 rounded-lg bg-zinc-200/60 dark:bg-[#252834] animate-pulse" />
        ) : (
          <div
            className="w-full flex items-center justify-center [&_svg]:max-w-full [&_svg]:max-h-[220px]"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        )}
      </div>
    </div>
  );
};

export default MermaidPreviewSnippet;
