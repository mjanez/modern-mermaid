import type { Language } from './i18n';
import enExamples from '../locales/examples/en.json';
import zhCNExamples from '../locales/examples/zh-CN.json';
import zhTWExamples from '../locales/examples/zh-TW.json';
import jaExamples from '../locales/examples/ja.json';
import esExamples from '../locales/examples/es.json';
import ptExamples from '../locales/examples/pt.json';

export interface Example {
  id: string;
  name: {
    [key in Language]: string;
  };
  code: {
    [key in Language]: string;
  };
}

export const exampleCategories = {
  architecture: 'architecture',
  flowchart: 'flowchart',
  sequence: 'sequence',
  class: 'class',
  state: 'state',
  er: 'er',
  gantt: 'gantt',
  pie: 'pie',
  git: 'git',
  chart: 'chart',
  mindmap: 'mindmap',
  timeline: 'timeline',
  quadrant: 'quadrant',
  journey: 'journey',
  sankey: 'sankey',
  kanban: 'kanban',
  block: 'block',
  c4: 'c4',
  radar: 'radar',
  strategy: 'strategy',
} as const;

export type ExampleCategory = keyof typeof exampleCategories;

type ExampleLocale = typeof enExamples;
export type ExampleId = keyof ExampleLocale['items'];

const LANGUAGES: readonly Language[] = ['en', 'zh-CN', 'zh-TW', 'ja', 'es', 'pt'];

const exampleLocales: Record<Language, ExampleLocale> = {
  en: enExamples,
  'zh-CN': zhCNExamples,
  'zh-TW': zhTWExamples,
  ja: jaExamples,
  es: esExamples,
  pt: ptExamples,
};

const EXAMPLE_REGISTRY: Record<ExampleCategory, readonly ExampleId[]> = {
  architecture: [
    'architecture-cloud',
    'architecture-microservices',
    'architecture-genai-rag',
    'architecture-aws-serverless',
    'architecture-lakehouse',
  ],
  flowchart: ['flowchart-login', 'flowchart-simple'],
  sequence: ['sequence-payment', 'sequence-api'],
  class: ['class-ecommerce'],
  state: ['state-order'],
  er: ['er-blog'],
  gantt: ['gantt-project'],
  pie: ['pie-market'],
  git: ['git-workflow'],
  chart: ['chart-line', 'chart-bar', 'chart-multi'],
  mindmap: ['mindmap-governance'],
  timeline: ['timeline-roadmap'],
  quadrant: ['quadrant-priorities'],
  journey: ['journey-onboarding'],
  sankey: ['sankey-dataflow'],
  kanban: ['kanban-sprint'],
  block: ['block-platform'],
  c4: ['c4-context'],
  radar: ['radar-maturity'],
  strategy: ['agentflow-orchestrator', 'wardley-ai', 'ishikawa-latency'],
};

const rawTemplateModules = import.meta.glob('../examples/*.mmd', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const exampleTemplates: Record<ExampleId, string> = Object.fromEntries(
  Object.entries(rawTemplateModules).map(([filePath, content]) => {
    const id = filePath.match(/\/([^/]+)\.mmd$/)?.[1];
    if (!id) {
      throw new Error(`Invalid example template path: ${filePath}`);
    }
    return [id, content.trimEnd()];
  }),
) as Record<ExampleId, string>;

const PLACEHOLDER_RE = /\$\{([a-zA-Z0-9_]+)\}/g;

export const renderExampleTemplate = (
  template: string,
  labels: Record<string, string>,
): string =>
  template.replace(PLACEHOLDER_RE, (_, key: string) => {
    if (!(key in labels)) {
      throw new Error(`Missing example translation placeholder: "${key}"`);
    }
    return labels[key];
  });

const buildExample = (id: ExampleId): Example => {
  const template = exampleTemplates[id];
  if (!template) {
    throw new Error(`Missing Mermaid template file for example "${id}"`);
  }

  const name = {} as Record<Language, string>;
  const code = {} as Record<Language, string>;

  for (const lang of LANGUAGES) {
    const localized = exampleLocales[lang].items[id];
    name[lang] = localized.name;
    code[lang] = renderExampleTemplate(template, localized.labels);
  }

  return { id, name, code };
};

export const examples: Record<ExampleCategory, Example[]> = Object.fromEntries(
  (Object.keys(EXAMPLE_REGISTRY) as ExampleCategory[]).map((category) => [
    category,
    EXAMPLE_REGISTRY[category].map(buildExample),
  ]),
) as Record<ExampleCategory, Example[]>;

export const getCategoryName = (category: ExampleCategory, lang: Language): string =>
  exampleLocales[lang].categories[category];

// Find example by ID across all categories
export const findExampleById = (
  id: string,
): { category: ExampleCategory; example: Example; index: number } | null => {
  for (const [category, exampleList] of Object.entries(examples)) {
    const index = exampleList.findIndex((ex) => ex.id === id);
    if (index !== -1) {
      return {
        category: category as ExampleCategory,
        example: exampleList[index],
        index,
      };
    }
  }
  return null;
};
