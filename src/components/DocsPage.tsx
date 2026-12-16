import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ExternalLink,
  Info,
  Keyboard,
  Layers,
  Search,
  Shapes,
  Sparkles,
} from 'lucide-react';
import Header from './Header';
import Kbd from './Kbd';
import CodeBlock from './CodeBlock';
import MermaidPreviewSnippet from './MermaidPreviewSnippet';
import { useLanguage } from '../contexts/LanguageContext';
import { DIAGRAM_TYPE_DOCS } from '../utils/docsData';
import type { AppRoute } from '../App';

export type DocsSection = 'getting-started' | 'diagram-types' | 'icons' | 'shortcuts';

interface DocsPageProps {
  activePage: DocsSection;
  onSelectPage: (page: DocsSection) => void;
  onBackToEditor: () => void;
  onTryInEditor?: (code: string) => void;
  onNavigate?: (route: AppRoute) => void;
}

interface CatalogIcon {
  id: string;
  pack: 'logos' | 'azure' | 'gcp' | 'builtin';
  name: string;
  syntax: string;
  body: string;
  viewBox: string;
}

interface TocItem {
  id: string;
  label: string;
}

type PackFilter = 'all' | 'logos' | 'aws' | 'azure' | 'gcp' | 'builtin';

function isAwsIcon(icon: CatalogIcon): boolean {
  return icon.pack === 'logos' && (icon.name === 'aws' || icon.name.startsWith('aws-'));
}

const BUILTIN_ICONS: CatalogIcon[] = [
  {
    id: 'builtin:cloud',
    pack: 'builtin',
    name: 'cloud',
    syntax: 'cloud',
    viewBox: '0 0 24 24',
    body: '<path fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  },
  {
    id: 'builtin:database',
    pack: 'builtin',
    name: 'database',
    syntax: 'database',
    viewBox: '0 0 24 24',
    body: '<ellipse cx="12" cy="5" rx="9" ry="3" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3 5v14a9 3 0 0 0 18 0V5"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3 12a9 3 0 0 0 18 0"/>',
  },
  {
    id: 'builtin:disk',
    pack: 'builtin',
    name: 'disk',
    syntax: 'disk',
    viewBox: '0 0 24 24',
    body: '<rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  },
  {
    id: 'builtin:internet',
    pack: 'builtin',
    name: 'internet',
    syntax: 'internet',
    viewBox: '0 0 24 24',
    body: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.75"/><path fill="none" stroke="currentColor" stroke-width="1.75" d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 0 0 18M12 3a14.5 14.5 0 0 1 0 18"/>',
  },
  {
    id: 'builtin:server',
    pack: 'builtin',
    name: 'server',
    syntax: 'server',
    viewBox: '0 0 24 24',
    body: '<rect x="3" y="4" width="18" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/><rect x="3" y="14" width="18" height="6" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.75"/><circle cx="7" cy="7" r="1" fill="currentColor"/><circle cx="7" cy="17" r="1" fill="currentColor"/>',
  },
];

const ARCHITECTURE_SNIPPET = `architecture-beta
  group cloud(azure:subscription)[Azure Cloud]
  service edge(internet)[Edge Gateway] in cloud
  service api(logos:nodejs-icon)[Node.js API] in cloud
  service db(azure:postgresql)[PostgreSQL] in cloud
  service bq(gcp:bigquery)[BigQuery]

  edge:R --> L:api
  api:R --> L:db
  api:B --> T:bq`;

const FLOWCHART_SNIPPET = `flowchart LR
  A[Draft Diagram] --> B{Choose Theme}
  B -->|Light| C[Linear Light]
  B -->|Dark| D[Linear Dark]
  C --> E[Export PNG / SVG]
  D --> E`;

const MARKDOWN_SNIPPET = `# System Architecture

> Embed Mermaid diagrams directly inside **Markdown** files (\`README.md\`, GitHub, Notion).

\`\`\`mermaid
graph LR
  User([Client]) --> API[Gateway]
  API --> DB[(Database)]
\`\`\``;

const DocsPage: React.FC<DocsPageProps> = ({
  activePage,
  onSelectPage,
  onBackToEditor,
  onTryInEditor,
  onNavigate,
}) => {
  const { t } = useLanguage();

  const [packFilter, setPackFilter] = useState<PackFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loadedIcons, setLoadedIcons] = useState<CatalogIcon[]>(BUILTIN_ICONS);
  const [loadingIcons, setLoadingIcons] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeAnchor, setActiveAnchor] = useState<string>('');

  useEffect(() => {
    let active = true;
    Promise.all([
      import('../utils/logoIconPack'),
      import('../utils/azureIconPack'),
      import('../utils/gcpIconPack'),
    ])
      .then(([{ logosIconPack }, { azureIconPack }, { gcpIconPack }]) => {
        if (!active) return;
        const mapPack = (
          pack: {
            prefix: string;
            width?: number;
            height?: number;
            icons: Record<string, { body: string; width?: number; height?: number; left?: number; top?: number }>;
          },
          packKey: 'logos' | 'azure' | 'gcp'
        ): CatalogIcon[] => {
          const defaultW = pack.width ?? 64;
          const defaultH = pack.height ?? 64;
          return Object.entries(pack.icons).map(([name, data]) => {
            const left = data.left ?? 0;
            const top = data.top ?? 0;
            const width = data.width ?? defaultW;
            const height = data.height ?? defaultH;
            return {
              id: `${packKey}:${name}`,
              pack: packKey,
              name,
              syntax: `${packKey}:${name}`,
              body: data.body,
              viewBox: `${left} ${top} ${width} ${height}`,
            };
          });
        };

        setLoadedIcons([
          ...BUILTIN_ICONS,
          ...mapPack(logosIconPack, 'logos'),
          ...mapPack(azureIconPack, 'azure'),
          ...mapPack(gcpIconPack, 'gcp'),
        ]);
        setLoadingIcons(false);
      })
      .catch(() => {
        if (active) setLoadingIcons(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const pages: { id: DocsSection; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }[] = [
    { id: 'getting-started', label: t.docsNavMermaid, icon: Sparkles },
    { id: 'diagram-types', label: t.docsNavDiagramTypes, icon: Shapes },
    { id: 'icons', label: t.docsNavCatalog, icon: Layers },
    { id: 'shortcuts', label: t.docsNavShortcuts, icon: Keyboard },
  ];

  const tocItems: TocItem[] = useMemo(() => {
    switch (activePage) {
      case 'getting-started':
        return [
          { id: 'overview', label: t.docsMermaidTitle },
          { id: 'markdown-embed', label: 'Markdown + Mermaid' },
          { id: 'official-docs', label: t.docsLinksTitle },
        ];
      case 'diagram-types':
        return DIAGRAM_TYPE_DOCS.map((d) => ({ id: d.id, label: d.name }));
      case 'icons':
        return [
          { id: 'using-icons', label: t.docsIconsTitle },
          { id: 'icon-catalog', label: t.docsCatalogTitle },
        ];
      case 'shortcuts':
        return [{ id: 'shortcuts-table', label: t.docsShortcutsTitle }];
    }
  }, [activePage, t]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveAnchor(entry.target.id);
          }
        }
      },
      { rootMargin: '-18% 0px -65% 0px' }
    );
    for (const item of tocItems) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [tocItems]);

  const effectiveActiveAnchor = tocItems.some((i) => i.id === activeAnchor)
    ? activeAnchor
    : (tocItems[0]?.id ?? '');

  const filteredIcons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return loadedIcons.filter((icon) => {
      if (packFilter === 'aws') {
        if (!isAwsIcon(icon)) return false;
      } else if (packFilter !== 'all' && icon.pack !== packFilter) {
        return false;
      }
      if (!q) return true;
      return icon.name.toLowerCase().includes(q) || icon.syntax.toLowerCase().includes(q);
    });
  }, [loadedIcons, packFilter, searchQuery]);

  const packCounts = useMemo(() => {
    const counts: Record<PackFilter, number> = {
      all: loadedIcons.length,
      builtin: 0,
      logos: 0,
      aws: 0,
      azure: 0,
      gcp: 0,
    };
    for (const icon of loadedIcons) {
      counts[icon.pack] += 1;
      if (isAwsIcon(icon)) counts.aws += 1;
    }
    return counts;
  }, [loadedIcons]);

  const handleCopyIcon = (id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    });
  };

  const shortcuts = [
    { keys: [t.scrollKey], desc: t.docsShortcutZoom },
    { keys: [t.dragKey], desc: t.docsShortcutPan },
    { keys: ['Esc'], desc: t.docsShortcutEsc },
    { keys: ['Del', 'Backspace'], desc: t.docsShortcutDelete },
    { keys: ['Ctrl / ⌘', 'C'], desc: t.docsShortcutCopy },
    { keys: ['Ctrl / ⌘', 'D'], desc: t.docsShortcutDuplicate },
    { keys: ['Enter'], desc: t.docsShortcutEnter },
  ];

  const officialLinks = [
    { title: t.docsLinkIntroTitle, desc: t.docsLinkIntroDesc, url: 'https://mermaid.js.org/intro/' },
    { title: t.docsLinkArchTitle, desc: t.docsLinkArchDesc, url: 'https://mermaid.js.org/syntax/architecture.html' },
    { title: t.docsLinkFlowTitle, desc: t.docsLinkFlowDesc, url: 'https://mermaid.js.org/syntax/flowchart.html' },
    { title: t.docsLinkSeqTitle, desc: t.docsLinkSeqDesc, url: 'https://mermaid.js.org/syntax/sequenceDiagram.html' },
    { title: t.docsLinkClassTitle, desc: t.docsLinkClassDesc, url: 'https://mermaid.js.org/syntax/classDiagram.html' },
    { title: 'Modern Mermaid GitHub', desc: t.docsLinkGithubDesc, url: 'https://github.com/mjanez/modern-mermaid' },
    { title: 'gotoailab/modern_mermaid', desc: t.docsLinkOriginalDesc, url: 'https://github.com/gotoailab/modern_mermaid' },
  ];

  const currentPageIndex = pages.findIndex((p) => p.id === activePage);
  const prevPage = currentPageIndex > 0 ? pages[currentPageIndex - 1] : null;
  const nextPage = currentPageIndex < pages.length - 1 ? pages[currentPageIndex + 1] : null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-[#111216] text-zinc-900 dark:text-zinc-100 flex flex-col font-sans transition-colors duration-150">
      <Header currentRoute="docs" onNavigate={onNavigate} />

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8">
        {/* Left Sidebar: Docs Pages Navigation */}
        <aside className="hidden lg:block w-52 flex-shrink-0">
          <div className="sticky top-8 space-y-6">
            <button
              onClick={onBackToEditor}
              className="h-8 inline-flex items-center gap-2 px-3 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg shadow-[0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
              <span>{t.backToEditor}</span>
            </button>

            <nav aria-label={t.docsPagesLabel} className="space-y-1">
              <p className="px-2.5 pb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {t.docsPagesLabel}
              </p>
              {pages.map((page) => {
                const Icon = page.icon;
                const isActive = activePage === page.id;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onSelectPage(page.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-2 px-2.5 py-1.5 text-sm rounded-lg transition-colors duration-150 cursor-pointer text-left ${
                      isActive
                        ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 font-medium'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/50 dark:hover:bg-[#272a35]'
                    }`}
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                    <span className="truncate">{page.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Center Reading Column */}
        <main className="flex-1 min-w-0 max-w-3xl space-y-8 pb-12">
          {/* Mobile Navigation: Back + Page Tabs */}
          <div className="lg:hidden space-y-3">
            <button
              onClick={onBackToEditor}
              className="h-8 inline-flex items-center gap-2 px-3 text-sm font-medium text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.09] rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
              <span>{t.backToEditor}</span>
            </button>
            <div className="flex flex-wrap gap-1.5">
              {pages.map((page) => {
                const isActive = activePage === page.id;
                return (
                  <button
                    key={page.id}
                    type="button"
                    onClick={() => onSelectPage(page.id)}
                    className={`h-8 px-2.5 text-xs font-medium rounded-lg border transition-colors duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-transparent'
                        : 'bg-white dark:bg-[#1b1d24] text-zinc-600 dark:text-zinc-300 border-zinc-950/10 dark:border-white/[0.09]'
                    }`}
                  >
                    {page.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Page Header */}
          <header className="border-b border-zinc-950/10 dark:border-white/[0.08] pb-6">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 mb-2">
              <BookOpen className="w-4 h-4" strokeWidth={1.5} />
              <span>{t.docsPagesLabel}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {activePage === 'getting-started' && t.docsTitle}
              {activePage === 'diagram-types' && t.docsDiagramTypesTitle}
              {activePage === 'icons' && t.docsCatalogTitle}
              {activePage === 'shortcuts' && t.docsShortcutsTitle}
            </h1>
            <p className="mt-2.5 text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-[68ch]">
              {activePage === 'getting-started' && t.docsSubtitle}
              {activePage === 'diagram-types' && t.docsDiagramTypesSubtitle}
              {activePage === 'icons' && t.docsIconsBody}
              {activePage === 'shortcuts' && t.docsSubtitle}
            </p>
          </header>

          {/* PAGE 1: Getting Started */}
          {activePage === 'getting-started' && (
            <div className="space-y-10">
              <div className="rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-500/20 dark:border-indigo-400/20 px-4 py-3.5 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  <Info className="w-4 h-4" strokeWidth={1.75} />
                  <span>{t.noteLabel}</span>
                </div>
                <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  <span>{t.docsOriginalCredit}</span>
                  <a
                    href="https://github.com/gotoailab/modern_mermaid"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    <span>gotoailab/modern_mermaid</span>
                    <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                  </a>
                </p>
              </div>

              <section id="overview" className="scroll-mt-8 space-y-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.docsMermaidTitle}
                </h2>
                <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-[70ch]">
                  {t.docsMermaidBody}
                </p>
                <CodeBlock
                  code={FLOWCHART_SNIPPET}
                  language="mermaid"
                  label="flowchart"
                  onTryInEditor={onTryInEditor}
                />
              </section>

              <section id="markdown-embed" className="scroll-mt-8 space-y-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  Markdown + Mermaid
                </h2>
                <CodeBlock code={MARKDOWN_SNIPPET} language="markdown" label="README.md" />
              </section>

              <section id="official-docs" className="scroll-mt-8 space-y-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.docsLinksTitle}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {officialLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-3 p-4 rounded-xl bg-white dark:bg-[#1b1d24] hover:bg-zinc-50 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.08] hover:border-indigo-500/40 dark:hover:border-indigo-400/40 transition-colors duration-150"
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors duration-150">
                          {link.title}
                        </div>
                        <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                          {link.desc}
                        </p>
                      </div>
                      <ExternalLink className="w-4 h-4 text-zinc-400 group-hover:text-indigo-500 flex-shrink-0 mt-0.5 transition-colors duration-150" strokeWidth={1.5} />
                    </a>
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* PAGE 2: Diagram Types */}
          {activePage === 'diagram-types' && (
            <div className="space-y-8">
              {DIAGRAM_TYPE_DOCS.map((diagram) => (
                <section key={diagram.id} id={diagram.id} className="scroll-mt-8 space-y-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {diagram.name}
                    </h2>
                    <a
                      href={diagram.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline flex-shrink-0"
                    >
                      <span>{t.docsOfficialRef}</span>
                      <ExternalLink className="w-3 h-3" strokeWidth={1.5} />
                    </a>
                  </div>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed max-w-[70ch]">
                    {t[diagram.descKey]}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <CodeBlock
                      code={diagram.snippet}
                      language="mermaid"
                      label={diagram.name}
                      onTryInEditor={onTryInEditor}
                    />
                    <MermaidPreviewSnippet id={diagram.id} code={diagram.snippet} />
                  </div>
                </section>
              ))}
            </div>
          )}

          {/* PAGE 3: Icons & Catalog */}
          {activePage === 'icons' && (
            <div className="space-y-10">
              <section id="using-icons" className="scroll-mt-8 space-y-4">
                <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.docsIconsTitle}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <CodeBlock
                    code={ARCHITECTURE_SNIPPET}
                    language="mermaid"
                    label="architecture-beta"
                    onTryInEditor={onTryInEditor}
                  />
                  <MermaidPreviewSnippet id="docs-arch-icons" code={ARCHITECTURE_SNIPPET} />
                </div>
              </section>

              <section id="icon-catalog" className="scroll-mt-8 space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                    {t.docsCatalogTitle}
                  </h2>
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 max-w-[70ch]">
                    {t.docsCatalogHint}
                  </p>
                </div>

                {/* Search & Pack Tabs */}
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                  <div className="relative flex-1 max-w-sm">
                    <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" strokeWidth={1.5} />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.docsSearchPlaceholder}
                      aria-label={t.docsSearchPlaceholder}
                      className="w-full h-9 pl-9 pr-3 text-sm bg-white dark:bg-[#1b1d24] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 border border-zinc-950/10 dark:border-white/[0.09] rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                    />
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'all', label: t.docsFilterAll },
                        { id: 'logos', label: 'logos:' },
                        { id: 'aws', label: 'aws' },
                        { id: 'azure', label: 'azure:' },
                        { id: 'gcp', label: 'gcp:' },
                        { id: 'builtin', label: t.docsFilterBuiltin },
                      ] as const
                    ).map((tab) => {
                      const active = packFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setPackFilter(tab.id)}
                          className={`h-8 px-2.5 text-xs font-medium rounded-lg border transition-colors duration-150 cursor-pointer ${
                            active
                              ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-transparent'
                              : 'bg-white dark:bg-[#1b1d24] text-zinc-600 dark:text-zinc-300 border-zinc-950/10 dark:border-white/[0.09] hover:bg-zinc-100 dark:hover:bg-[#272a35]'
                          }`}
                        >
                          <span>{tab.label}</span>
                          <span className={`ml-1.5 font-mono tabular-nums ${active ? 'text-indigo-100' : 'text-zinc-400 dark:text-zinc-500'}`}>
                            {packCounts[tab.id]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bounded Scrollable Icon Grid */}
                <div className="rounded-xl bg-white dark:bg-[#1b1d24] border border-zinc-950/10 dark:border-white/[0.08] overflow-hidden">
                  {loadingIcons ? (
                    <div className="p-3 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2">
                      {Array.from({ length: 12 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="h-16 rounded-lg bg-zinc-100 dark:bg-[#252834] animate-pulse"
                        />
                      ))}
                    </div>
                  ) : filteredIcons.length === 0 ? (
                    <div className="p-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
                      {t.docsNoResults}
                    </div>
                  ) : (
                    <div className="max-h-[380px] sm:max-h-[420px] overflow-y-auto p-3 grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2 bg-zinc-50/60 dark:bg-[#14151b]">
                      {filteredIcons.map((icon) => {
                        const isCopied = copiedId === icon.id;
                        return (
                          <button
                            key={icon.id}
                            onClick={() => handleCopyIcon(icon.id, icon.syntax)}
                            title={icon.syntax}
                            className="group flex flex-col items-center justify-center gap-1.5 px-2 py-2.5 rounded-lg bg-white dark:bg-[#1b1d24] hover:bg-zinc-50 dark:hover:bg-[#272a35] border border-zinc-950/10 dark:border-white/[0.08] hover:border-indigo-500/40 dark:hover:border-indigo-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer text-center"
                          >
                            <div className="w-7 h-7 flex items-center justify-center text-zinc-700 dark:text-zinc-200">
                              <svg
                                viewBox={icon.viewBox}
                                className="w-6 h-6"
                                aria-hidden="true"
                                dangerouslySetInnerHTML={{ __html: icon.body }}
                              />
                            </div>
                            <span className="w-full truncate font-mono text-[10px] leading-tight text-zinc-600 dark:text-zinc-300 group-hover:text-zinc-900 dark:group-hover:text-zinc-100">
                              {isCopied ? (
                                <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                                  {t.copied}
                                </span>
                              ) : (
                                icon.syntax
                              )}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  <div className="px-3.5 py-2 border-t border-zinc-950/10 dark:border-white/[0.08] bg-zinc-50 dark:bg-[#16171d] flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono tabular-nums">
                      {filteredIcons.length} / {loadedIcons.length}
                    </span>
                    <span className="truncate ml-3">{t.docsCatalogHint}</span>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* PAGE 4: Shortcuts */}
          {activePage === 'shortcuts' && (
            <section id="shortcuts-table" className="scroll-mt-8 space-y-4">
              <div className="rounded-xl bg-white dark:bg-[#1b1d24] border border-zinc-950/10 dark:border-white/[0.08] divide-y divide-zinc-950/10 dark:divide-white/[0.06] overflow-hidden">
                {shortcuts.map((item, idx) => (
                  <div key={idx} className="px-4 py-3 flex items-center justify-between gap-4">
                    <span className="text-sm text-zinc-700 dark:text-zinc-300">{item.desc}</span>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {item.keys.map((k, kIdx) => (
                        <React.Fragment key={k}>
                          {kIdx > 0 && <span className="text-xs text-zinc-400">/</span>}
                          <Kbd>{k}</Kbd>
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Previous / Next Page Navigation */}
          <div className="pt-4 border-t border-zinc-950/10 dark:border-white/[0.08] flex items-center justify-between gap-4">
            {prevPage ? (
              <button
                type="button"
                onClick={() => onSelectPage(prevPage.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-150 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" strokeWidth={1.5} />
                <span>{prevPage.label}</span>
              </button>
            ) : (
              <span />
            )}
            {nextPage && (
              <button
                type="button"
                onClick={() => onSelectPage(nextPage.id)}
                className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-150 cursor-pointer"
              >
                <span>{nextPage.label}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            )}
          </div>

          {/* Footer */}
          <footer className="pt-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-zinc-500 dark:text-zinc-400">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span>
                {t.poweredBy}{' '}
                <a
                  href="https://github.com/mjanez"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-150"
                >
                  @mjanez
                </a>
              </span>
              <span className="text-zinc-300 dark:text-zinc-700" aria-hidden="true">·</span>
              <span>
                {t.basedOn}{' '}
                <a
                  href="https://github.com/gotoailab/modern_mermaid"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors duration-150"
                >
                  gotoailab/modern_mermaid
                </a>
              </span>
            </div>
            <button
              onClick={onBackToEditor}
              className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium cursor-pointer"
            >
              {t.backToEditor}
            </button>
          </footer>
        </main>

        {/* Right Sidebar: Internal Document Navigation ("On this page") */}
        <aside className="hidden xl:block w-52 flex-shrink-0">
          <div className="sticky top-8">
            <nav aria-label={t.docsToc} className="space-y-1 border-l border-zinc-950/10 dark:border-white/[0.08] pl-3">
              <p className="pb-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {t.docsToc}
              </p>
              {tocItems.map((item) => {
                const isActive = effectiveActiveAnchor === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`block py-1 text-xs leading-snug transition-colors duration-150 truncate ${
                      isActive
                        ? 'text-indigo-600 dark:text-indigo-400 font-medium'
                        : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                    }`}
                    title={item.label}
                  >
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default DocsPage;
