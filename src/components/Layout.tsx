import { useRef, useState, useEffect } from 'react';
import Editor from './Editor';
import Preview from './Preview';
import type { PreviewHandle } from './Preview';
import Header from './Header';
import Toolbar from './Toolbar';
import ExampleSelector from './ExampleSelector';
import ResizableDivider from './ResizableDivider';
import ConfirmDialog from './ConfirmDialog';
import Toast from './Toast';
import { themes } from '../utils/themes';
import type { ThemeType } from '../utils/themes';
import { backgrounds, type BackgroundStyle } from '../utils/backgrounds';
import { fonts, type FontOption } from '../utils/fonts';
import type { AnnotationType } from '../types/annotation';
import { useLanguage } from '../contexts/LanguageContext';
import { useDarkMode } from '../contexts/DarkModeContext';
import { X, RefreshCw } from 'lucide-react';
import { trackEvent } from './GoogleAnalytics';
import { AnalyticsEvents } from '../hooks/useAnalytics';
import { findExampleById } from '../utils/examples';
import { generateShareURL, parseShareURL } from '../utils/compression';
import type { AppRoute } from '../App';

interface LayoutProps {
  initialCodeOverride?: string | null;
  onConsumeCodeOverride?: () => void;
  onNavigate?: (route: AppRoute) => void;
}

const DRAFT_STORAGE_KEY = 'modern_mermaid_draft';

const Layout: React.FC<LayoutProps> = ({
  initialCodeOverride,
  onConsumeCodeOverride,
  onNavigate,
}) => {
  const defaultCode = `graph TD
  A[Start] --> B{Is it working?}
  B -- Yes --> C[Ready]
  B -- No --> D[Debug]`;
  
  const { isDarkMode } = useDarkMode();
  const [code, setCode] = useState<string>(() => {
    if (initialCodeOverride) return initialCodeOverride;
    try {
      const saved = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (saved !== null) return saved;
    } catch {
      // Ignore storage errors
    }
    return defaultCode;
  });
  const [currentTheme, setCurrentTheme] = useState<ThemeType>(isDarkMode ? 'linearDark' : 'linearLight');
  const [selectedBackground, setSelectedBackground] = useState<BackgroundStyle>(backgrounds[0]);
  const [selectedFont, setSelectedFont] = useState<FontOption>(fonts[0]);
  const [selectedTool, setSelectedTool] = useState<AnnotationType | 'select' | null>('select');
  const [annotationCount, setAnnotationCount] = useState<number>(0);
  const [leftPanelWidth, setLeftPanelWidth] = useState<number>(30); // 默认 30%
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [showClearAnnotationsDialog, setShowClearAnnotationsDialog] = useState(false);
  const [isExtension, setIsExtension] = useState(false);
  const [loadedFromUrl, setLoadedFromUrl] = useState<boolean>(false); // 追踪是否从 URL 加载
  const [isInitialLoad, setIsInitialLoad] = useState<boolean>(true); // 追踪是否是初始加载
  const [customStylesLoaded, setCustomStylesLoaded] = useState<boolean>(false); // 追踪是否加载了自定义背景/字体
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [syntaxErrorLine, setSyntaxErrorLine] = useState<number | null>(null);
  const [jumpRequest, setJumpRequest] = useState<{ line: number; nonce: number } | null>(null);
  const previewRef = useRef<PreviewHandle>(null);
  const { t, language } = useLanguage();

  const handleDownload = (transparent: boolean) => {
    // 追踪导出操作
    trackEvent(AnalyticsEvents.EXPORT_IMAGE, {
      format: transparent ? 'png' : 'jpg',
      transparent: transparent,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount
    });
    
    if (previewRef.current) {
      previewRef.current.exportImage(transparent);
    }
  };

  const handleDownloadSvg = () => {
    trackEvent(AnalyticsEvents.EXPORT_IMAGE, {
      format: 'svg',
      transparent: true,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount,
    });
    if (previewRef.current) {
      previewRef.current.exportSvg();
    }
  };

  const handleCopy = (transparent: boolean) => {
    // 追踪复制操作
    trackEvent('copy_image', {
      transparent: transparent,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount
    });
    
    if (previewRef.current) {
      previewRef.current.copyImage(transparent);
    }
  };

  const copyTextWithToast = (text: string, successMsg: string) => {
    const showSuccess = () => {
      setToastMessage(successMsg);
      setShowToast(true);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(showSuccess).catch(() => {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showSuccess();
      });
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showSuccess();
  };

  const handleCopyCode = (format: 'raw' | 'markdown') => {
    const payload =
      format === 'markdown' ? `\`\`\`mermaid\n${code.trimEnd()}\n\`\`\`` : code;
    trackEvent('copy_code', {
      format,
      theme: currentTheme,
      code_length: code.length,
    });
    copyTextWithToast(payload, t.codeCopied);
  };

  const handleDownloadMmd = () => {
    trackEvent(AnalyticsEvents.EXPORT_IMAGE, {
      format: 'mmd',
      transparent: false,
      theme: currentTheme,
      has_annotations: annotationCount > 0,
      annotation_count: annotationCount,
    });
    const content = code.endsWith('\n') ? code : `${code}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = `mermaid-diagram-${Date.now()}.mmd`;
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleJumpToLine = (line: number) => {
    if (isFullscreen) {
      setIsFullscreen(false);
    }
    setJumpRequest({ line, nonce: Date.now() });
  };

  const handleShare = () => {
    // 生成分享链接
    const shareURL = generateShareURL({
      code: code,
      theme: currentTheme,
      background: selectedBackground.id,
      font: selectedFont.id
    });
    
    // 追踪分享操作
    trackEvent('share_link', {
      theme: currentTheme,
      background: selectedBackground.id,
      font: selectedFont.id,
      code_length: code.length,
      compressed_url_length: shareURL.length
    });
    
    copyTextWithToast(shareURL, t.shareCopied);
  };

  const handleBackgroundChange = (bg: BackgroundStyle) => {
    // 追踪背景更改
    trackEvent(AnalyticsEvents.BACKGROUND_CHANGE, {
      background_id: bg.id,
      background_name: bg.name,
      theme: currentTheme
    });
    
    setSelectedBackground(bg);
    setCustomStylesLoaded(bg.id !== 'default' || selectedFont.id !== 'default');
  };

  const handleFontChange = (font: FontOption) => {
    // 追踪字体更改
    trackEvent(AnalyticsEvents.FONT_CHANGE, {
      font_id: font.id,
      font_name: font.name,
      theme: currentTheme
    });
    
    setSelectedFont(font);
    setCustomStylesLoaded(font.id !== 'default' || selectedBackground.id !== 'default');
  };

  // 清空编辑器
  const handleClearEditor = () => {
    setShowClearDialog(true);
  };

  const confirmClearEditor = () => {
    // 追踪清空编辑器操作
    trackEvent(AnalyticsEvents.EDITOR_CLEAR, {
      theme: currentTheme,
      code_length: code.length
    });
    
    setCode('');
    
    // 清除示例 URL 参数（但保留主题参数）
    const url = new URL(window.location.href);
    if (url.searchParams.has('example')) {
      url.searchParams.delete('example');
      // 保留主题参数
      window.history.replaceState({}, '', url.toString());
    }
    setLoadedFromUrl(false);
  };

  // 刷新预览（重新触发预览生成）
  const handleRefreshEditor = () => {
    // 追踪刷新操作
    trackEvent(AnalyticsEvents.EDITOR_REFRESH, {
      theme: currentTheme
    });
    
    if (previewRef.current) {
      previewRef.current.refresh();
    }
  };

  // 标注工具处理
  const handleSelectTool = (tool: AnnotationType | 'select') => {
    // 追踪标注工具选择
    trackEvent('annotation_tool_select', {
      tool: tool,
      previous_tool: selectedTool,
      theme: currentTheme
    });
    
    setSelectedTool(tool);
  };

  const handleClearAnnotations = () => {
    if (annotationCount > 0) {
      setShowClearAnnotationsDialog(true);
    }
  };

  const confirmClearAnnotations = () => {
    // 追踪清空标注操作
    trackEvent(AnalyticsEvents.ANNOTATION_CLEAR_ALL, {
      annotation_count: annotationCount,
      theme: currentTheme
    });
    
    // 这个会通过 Preview 的 ref 来处理
    if (previewRef.current && 'clearAnnotations' in previewRef.current) {
      (previewRef.current as any).clearAnnotations();
    }
    setShowClearAnnotationsDialog(false);
  };

  const handleAnnotationCountChange = (count: number) => {
    setAnnotationCount(count);
  };

  const handleResize = (width: number) => {
    setLeftPanelWidth(width);
  };

  const handleToggleFullscreen = () => {
    const newFullscreenState = !isFullscreen;
    
    // 追踪全屏切换
    trackEvent(AnalyticsEvents.FULLSCREEN_TOGGLE, {
      fullscreen: newFullscreenState,
      theme: currentTheme
    });
    
    setIsFullscreen(newFullscreenState);
  };

  // 主题更改处理
  const handleThemeChange = (theme: ThemeType) => {
    // 追踪主题更改
    trackEvent(AnalyticsEvents.THEME_CHANGE, {
      theme: theme,
      previous_theme: currentTheme
    });
    
    setCurrentTheme(theme);
    
    // 更新 URL 参数
    const url = new URL(window.location.href);
    url.searchParams.set('theme', theme);
    window.history.pushState({}, '', url.toString());
  };

  // 示例选择处理
  const handleExampleSelect = (exampleCode: string, exampleId?: string) => {
    // 追踪示例选择
    trackEvent(AnalyticsEvents.EXAMPLE_SELECT, {
      code_length: exampleCode.length,
      theme: currentTheme,
      example_id: exampleId
    });
    
    setCode(exampleCode);
    setLoadedFromUrl(true);
    
    // 更新 URL 参数（保留主题参数）
    if (exampleId) {
      const url = new URL(window.location.href);
      url.searchParams.set('example', exampleId);
      // 确保主题参数也存在
      url.searchParams.set('theme', currentTheme);
      window.history.pushState({}, '', url.toString());
    }
  };

  // 自定义的 setCode 函数，用于清除示例 URL 参数（保留主题参数）
  const handleCodeChange = (newCode: string) => {
    setCode(newCode);
    
    // 如果代码被修改，且之前是从 URL 加载的，清除示例参数（但保留主题参数）
    if (loadedFromUrl) {
      const url = new URL(window.location.href);
      if (url.searchParams.has('example')) {
        url.searchParams.delete('example');
        // 保留主题参数
        window.history.replaceState({}, '', url.toString());
        setLoadedFromUrl(false);
      }
    }
  };

  // 初始化：从 URL 参数加载示例、主题和分享内容
  useEffect(() => {
    // 检测是否为扩展模式
    const urlParams = new URLSearchParams(window.location.search);
    const isExt = urlParams.get('mode') === 'extension' || window.location.protocol === 'chrome-extension:';
    setIsExtension(isExt);
    
    if (isExt) {
      document.body.classList.add('extension-popup');
    }

    // 尝试解析分享参数（包含压缩的代码）
    const shareParams = parseShareURL();
    
    if (shareParams) {
      // 检查是否有自定义背景/字体
      const hasCustomStyles = !!(shareParams.background || shareParams.font);
      if (hasCustomStyles) {
        setCustomStylesLoaded(true);
      }
      
      // 加载背景（在主题之前）
      if (shareParams.background) {
        const bg = backgrounds.find(b => b.id === shareParams.background);
        if (bg) {
          setSelectedBackground(bg);
        }
      }
      
      // 加载字体（在主题之前）
      if (shareParams.font) {
        const font = fonts.find(f => f.id === shareParams.font);
        if (font) {
          setSelectedFont(font);
        }
      }
      
      // 加载主题（在背景和字体之后）
      if (shareParams.theme && shareParams.theme in themes) {
          setCurrentTheme(shareParams.theme as ThemeType);
          
          // 追踪从 URL 加载主题
          trackEvent('theme_loaded_from_url', {
            theme: shareParams.theme,
            from_share: !!shareParams.code
          });
      }
      
      // 标记初始加载完成
      setIsInitialLoad(false);
      
      // 加载代码（从分享链接）
      if (shareParams.code) {
        setCode(shareParams.code);
        setLoadedFromUrl(true);
        
        // 追踪从分享链接加载
        trackEvent('shared_link_opened', {
          theme: shareParams.theme || currentTheme,
          background: shareParams.background,
          font: shareParams.font,
          code_length: shareParams.code.length
        });
      } else if (shareParams.example) {
        // 加载示例（如果没有代码但有示例 ID）
        const found = findExampleById(shareParams.example);
        if (found) {
          const exampleCode = found.example.code[language];
          setCode(exampleCode);
          setLoadedFromUrl(true);
          
          // 追踪从 URL 加载示例
          trackEvent('example_loaded_from_url', {
            example_id: shareParams.example,
            category: found.category,
            theme: shareParams.theme || currentTheme
          });
        }
      }
    } else {
      // 没有 URL 参数时也要标记初始加载完成
      setIsInitialLoad(false);
    }
    if (initialCodeOverride) {
      onConsumeCodeOverride?.();
    }
  }, []); // 只在组件挂载时执行一次

  // ESC 键退出全屏
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  // Reset background and font when theme changes (but not on initial load or if custom styles were loaded from URL)
  useEffect(() => {
    if (!isInitialLoad && !customStylesLoaded) {
      setSelectedBackground(backgrounds[0]); // Reset to default
      setSelectedFont(fonts[0]); // Reset to default
    }
  }, [currentTheme, isInitialLoad, customStylesLoaded]);

  // Persist draft code in localStorage (unless loaded from a shared URL)
  useEffect(() => {
    if (loadedFromUrl) return;
    try {
      localStorage.setItem(DRAFT_STORAGE_KEY, code);
    } catch {
      // Ignore storage quota errors
    }
  }, [code, loadedFromUrl]);

  // Sync default light/dark diagram theme when toggling dark mode
  const prevDarkModeRef = useRef(isDarkMode);
  useEffect(() => {
    if (prevDarkModeRef.current === isDarkMode) return;
    prevDarkModeRef.current = isDarkMode;
    if (isDarkMode && currentTheme === 'linearLight') {
      setCurrentTheme('linearDark');
    } else if (!isDarkMode && currentTheme === 'linearDark') {
      setCurrentTheme('linearLight');
    }
  }, [isDarkMode, currentTheme]);

  return (
    <div className={`h-screen overflow-hidden bg-zinc-50 dark:bg-[#111216] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-150 ${isExtension ? 'extension-popup' : ''}`}>
      {!isFullscreen && !isExtension && <Header currentRoute="editor" onNavigate={onNavigate} />}
      <main 
        className="flex-1 flex flex-col md:flex-row overflow-hidden min-h-0"
        style={{ '--left-panel-width': `${leftPanelWidth}%` } as React.CSSProperties}
      >
        {/* Left Pane: Editor */}
        {!isFullscreen && (
          <div 
            className="w-full h-[38vh] min-h-[200px] md:h-auto md:w-[var(--left-panel-width)] md:flex-none border-b md:border-b-0 md:border-r border-zinc-950/10 dark:border-white/[0.08] flex flex-col bg-white dark:bg-[#1b1d24] z-10 min-w-0"
          >
           <div className="flex-shrink-0 h-12 px-3 sm:px-4 border-b border-zinc-950/10 dark:border-white/[0.08] bg-white dark:bg-[#16171d] flex items-center justify-between gap-2">
             <div className="flex items-center gap-2 min-w-0">
               <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{t.editor}</span>
               <ExampleSelector
                 onSelectExample={handleExampleSelect}
                 currentCode={code}
                 defaultCode={defaultCode}
               />
               
               {/* Refresh & clear buttons */}
               <div className="flex items-center gap-1">
                 <button
                   onClick={handleRefreshEditor}
                   className="h-8 w-8 inline-flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-white/5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                   title={t.refreshEditor}
                   aria-label={t.refreshEditor}
                 >
                   <RefreshCw className="w-4 h-4" strokeWidth={1.5} />
                 </button>
                 <button
                   onClick={handleClearEditor}
                   className="h-8 w-8 inline-flex items-center justify-center text-zinc-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-500/10 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
                   title={t.clearEditor}
                   aria-label={t.clearEditor}
                 >
                   <X className="w-4 h-4" strokeWidth={1.5} />
                 </button>
               </div>
             </div>
             <span className="hidden sm:inline text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">{t.editorSubtitle}</span>
           </div>
           <div className="flex-1 overflow-hidden min-h-0">
             <Editor
               code={code}
               onChange={handleCodeChange}
               errorLine={syntaxErrorLine}
               jumpRequest={jumpRequest}
             />
           </div>
        </div>
        )}
        
        {/* Resizable divider */}
        {!isFullscreen && (
          <ResizableDivider onResize={handleResize} currentWidth={leftPanelWidth} />
        )}
        
        {/* Right Pane: Preview */}
        <div 
          className="bg-zinc-50 dark:bg-[#111216] flex flex-col relative flex-1 min-h-0 min-w-0"
        >
           <div className="absolute top-3 right-3 left-14 md:left-auto md:top-4 md:right-4 z-10 flex items-start justify-end gap-2 pointer-events-none">
              <Toolbar 
                currentTheme={currentTheme} 
                onThemeChange={handleThemeChange}
                onDownload={handleDownload}
                onDownloadSvg={handleDownloadSvg}
                onDownloadMmd={handleDownloadMmd}
                onCopy={handleCopy}
                onCopyCode={handleCopyCode}
                onShare={handleShare}
                selectedBackground={selectedBackground.id}
                onBackgroundChange={handleBackgroundChange}
                selectedFont={selectedFont.id}
                onFontChange={handleFontChange}
                selectedTool={selectedTool}
                onSelectTool={handleSelectTool}
                onClearAnnotations={handleClearAnnotations}
                annotationCount={annotationCount}
              />
           </div>
           <Preview 
             ref={previewRef} 
             code={code} 
             themeConfig={themes[currentTheme]}
             customBackground={selectedBackground}
             customFont={selectedFont}
             onCodeChange={setCode}
             selectedTool={selectedTool}
             onSelectTool={handleSelectTool}
             onAnnotationCountChange={handleAnnotationCountChange}
             isFullscreen={isFullscreen}
             onToggleFullscreen={handleToggleFullscreen}
             onSyntaxErrorChange={(err) => setSyntaxErrorLine(err?.line ?? null)}
             onJumpToLine={handleJumpToLine}
           />
        </div>
      </main>

      {/* 清空编辑器确认对话框 */}
      <ConfirmDialog
        isOpen={showClearDialog}
        title={t.clearEditor}
        message={t.confirmClear}
        onConfirm={confirmClearEditor}
        onCancel={() => setShowClearDialog(false)}
        variant="danger"
      />

      {/* 清空标注确认对话框 */}
      <ConfirmDialog
        isOpen={showClearAnnotationsDialog}
        title={t.clearAnnotations}
        message={t.confirmClearAnnotations}
        onConfirm={confirmClearAnnotations}
        onCancel={() => setShowClearAnnotationsDialog(false)}
        variant="danger"
      />

      {/* Toast 通知 */}
      {showToast && (
        <Toast
          message={toastMessage}
          onClose={() => setShowToast(false)}
          duration={3000}
          type="success"
        />
      )}
    </div>
  );
};

export default Layout;
