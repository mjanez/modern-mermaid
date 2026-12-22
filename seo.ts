import type { Plugin } from 'vite';

export const SITE = 'https://modern-mermaid.mjanez.dev';
const NAME = 'Modern Mermaid';
const IMAGE = `${SITE}/og-image.png`;

interface Page {
  /** File in dist. GitHub Pages serves `docs/icons.html` at `/docs/icons`. */
  file: string;
  path: string;
  lang: string;
  title: string;
  description: string;
  /** Docs pages only: the trail after the home page. */
  breadcrumb?: { name: string; path: string }[];
}

function homePage(lang: string, title: string, description: string): Page {
  const dir = lang === 'en' ? '' : `${lang}/`;
  return { file: `${dir}index.html`, path: `/${dir}`, lang, title, description };
}

const HOME: Page[] = [
  homePage(
    'en',
    'Modern Mermaid: free online Mermaid diagram editor',
    'Free online Mermaid editor with live preview, themes, cloud icons and annotations. Create flowcharts, sequence, architecture, ER and Gantt diagrams and export them to PNG, SVG or ASCII.',
  ),
  homePage(
    'es',
    'Modern Mermaid: editor online gratuito de diagramas Mermaid',
    'Editor Mermaid online y gratuito con vista previa en vivo, temas, iconos cloud y anotaciones. Crea diagramas de flujo, secuencia, arquitectura, ER y Gantt y expórtalos a PNG, SVG o ASCII.',
  ),
  homePage(
    'pt',
    'Modern Mermaid: editor online gratuito de diagramas Mermaid',
    'Editor Mermaid online e gratuito com visualização ao vivo, temas, ícones de nuvem e anotações. Crie fluxogramas e diagramas de sequência, arquitetura, ER e Gantt e exporte para PNG, SVG ou ASCII.',
  ),
  homePage(
    'ja',
    'Modern Mermaid: 無料のオンライン Mermaid ダイアグラムエディタ',
    'ライブプレビュー、テーマ、クラウドアイコン、注釈を備えた無料のオンライン Mermaid エディタ。フローチャート、シーケンス図、アーキテクチャ図、ER 図、ガントチャートを作成し、PNG、SVG、ASCII に書き出せます。',
  ),
  homePage(
    'zh-CN',
    'Modern Mermaid：免费在线 Mermaid 图表编辑器',
    '免费的在线 Mermaid 编辑器，支持实时预览、多种主题、云服务图标和标注。轻松创建流程图、时序图、架构图、ER 图和甘特图，并导出为 PNG、SVG 或 ASCII。',
  ),
  homePage(
    'zh-TW',
    'Modern Mermaid：免費線上 Mermaid 圖表編輯器',
    '免費的線上 Mermaid 編輯器，支援即時預覽、多種主題、雲端服務圖示與標註。輕鬆建立流程圖、循序圖、架構圖、ER 圖和甘特圖，並匯出為 PNG、SVG 或 ASCII。',
  ),
];

const DOCS_ROOT = { name: 'Documentation', path: '/docs/' };

function docsPage(slug: string, name: string, title: string, description: string): Page {
  const path = `/docs/${slug}`;
  return {
    file: `docs/${slug}.html`,
    path,
    lang: 'en',
    title: `${title} | ${NAME}`,
    description,
    breadcrumb: [DOCS_ROOT, { name, path }],
  };
}

const DOCS: Page[] = [
  {
    file: 'docs/index.html',
    path: DOCS_ROOT.path,
    lang: 'en',
    title: `Mermaid editor documentation | ${NAME}`,
    description:
      'Learn to write Mermaid diagrams in Modern Mermaid: editor basics, themes, annotations, share links and image export.',
    breadcrumb: [DOCS_ROOT],
  },
  docsPage(
    'diagram-types',
    'Diagram types',
    'Mermaid diagram types and syntax examples',
    'Mermaid syntax reference with ready-to-copy examples: flowchart, sequence, class, state, ER, Gantt, architecture, mindmap, timeline, Sankey, C4 and more.',
  ),
  docsPage(
    'icons',
    'Icons',
    'Mermaid architecture icons for Azure, AWS and Google Cloud',
    'Searchable catalog of icons for Mermaid architecture diagrams: Azure, AWS, Google Cloud, Kubernetes, databases and developer tools.',
  ),
  docsPage(
    'shortcuts',
    'Shortcuts',
    'Mermaid editor keyboard shortcuts',
    'Keyboard shortcuts and canvas controls of the Modern Mermaid diagram editor.',
  ),
];

export const PAGES = [...HOME, ...DOCS];

const ALTERNATES = [
  ...HOME.map((page) => ({ lang: page.lang, href: SITE + page.path })),
  { lang: 'x-default', href: `${SITE}/` },
];

const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function structuredData(page: Page) {
  if (page.breadcrumb) {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ name: NAME, path: '/' }, ...page.breadcrumb].map((item, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: item.name,
        item: SITE + item.path,
      })),
    };
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: NAME,
        alternateName: 'Modern Mermaid Editor',
        url: `${SITE}/`,
      },
      {
        '@type': 'WebApplication',
        name: NAME,
        description: page.description,
        url: SITE + page.path,
        inLanguage: page.lang,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        isAccessibleForFree: true,
        offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
        image: `${SITE}/icon-512.png`,
        screenshot: IMAGE,
      },
    ],
  };
}

function renderHead(page: Page): string {
  const title = escapeHtml(page.title);
  const description = escapeHtml(page.description);
  const url = SITE + page.path;
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    `<link rel="canonical" href="${url}" />`,
    ...(page.breadcrumb
      ? []
      : ALTERNATES.map((a) => `<link rel="alternate" hreflang="${a.lang}" href="${a.href}" />`)),
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${NAME}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:image" content="${IMAGE}" />`,
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    `<meta property="og:image:alt" content="${NAME}: code editor next to the rendered diagram" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<script type="application/ld+json">${JSON.stringify(structuredData(page))}</script>`,
  ].join('\n    ');
}

/** Content and links for crawlers that do not run JavaScript. */
function renderNoscript(page: Page): string {
  const links = PAGES.map(
    (p) => `<li><a href="${p.path}" hreflang="${p.lang}">${escapeHtml(p.title)}</a></li>`,
  ).join('');
  return `<noscript><h1>${escapeHtml(page.title)}</h1><p>${escapeHtml(page.description)}</p><ul>${links}</ul></noscript>`;
}

export function renderPage(html: string, page: Page): string {
  return html
    .replace(/<html lang="[^"]*">/, () => `<html lang="${page.lang}">`)
    .replace(/<!--seo-->[\s\S]*?<!--\/seo-->/, () => `<!--seo-->${renderHead(page)}<!--/seo-->`)
    .replace(
      /<!--noscript-->[\s\S]*?<!--\/noscript-->/,
      () => `<!--noscript-->${renderNoscript(page)}<!--/noscript-->`,
    );
}

export function renderSitemap(): string {
  const links = ALTERNATES.map(
    (a) => `<xhtml:link rel="alternate" hreflang="${a.lang}" href="${a.href}"/>`,
  ).join('');
  const urls = PAGES.map(
    (page) => `  <url><loc>${SITE}${page.path}</loc>${page.breadcrumb ? '' : links}</url>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

/** GitHub Pages has no SPA fallback, so every indexable URL needs its own HTML file. */
export function seoPages(): Plugin {
  return {
    name: 'seo-pages',
    enforce: 'post',
    transformIndexHtml: (html) => renderPage(html, HOME[0]),
    generateBundle(_, bundle) {
      const index = bundle['index.html'];
      if (index?.type !== 'asset') throw new Error('seo-pages: index.html is missing from the bundle');
      const html = String(index.source);
      for (const page of PAGES.slice(1)) {
        this.emitFile({ type: 'asset', fileName: page.file, source: renderPage(html, page) });
      }
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: renderSitemap() });
    },
  };
}
