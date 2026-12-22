import mermaid from 'mermaid';
import {
  examples,
  exampleTemplates,
  findExampleById,
  getCategoryName,
  renderExampleTemplate,
  type ExampleCategory,
} from '../utils/examples';
import type { Language } from '../utils/i18n';
import { mermaidIconsReady } from '../utils/mermaidIcons';

const LANGUAGES: readonly Language[] = ['en', 'zh-CN', 'zh-TW', 'ja', 'es', 'pt'];

describe('Dynamic Mermaid examples', () => {
  it('loads all .mmd templates, interpolates every locale with no leftover placeholders, and resolves categories', () => {
    const categories = Object.keys(examples) as ExampleCategory[];
    const registeredIds = new Set<string>();

    for (const category of categories) {
      for (const lang of LANGUAGES) {
        expect(getCategoryName(category, lang).trim().length, `${category} (${lang})`).toBeGreaterThan(0);
      }

      for (const example of examples[category]) {
        registeredIds.add(example.id);
        expect(findExampleById(example.id)?.example.id).toBe(example.id);

        for (const lang of LANGUAGES) {
          expect(example.name[lang].trim().length, `${example.id} name (${lang})`).toBeGreaterThan(0);
          expect(example.code[lang].trim().length, `${example.id} code (${lang})`).toBeGreaterThan(0);
          expect(example.code[lang], `${example.id} unresolved placeholder (${lang})`).not.toMatch(/\$\{[a-zA-Z0-9_]+\}/);
        }
      }
    }

    expect(new Set(Object.keys(exampleTemplates))).toEqual(registeredIds);
  });

  it('preserves literal dollar signs and throws on missing template keys', () => {
    expect(renderExampleTemplate('y-axis "${label}"', { label: 'Revenue ($K)' })).toBe('y-axis "Revenue ($K)"');
    expect(() => renderExampleTemplate('A[${missing}]', {})).toThrow('Missing example translation placeholder: "missing"');
  });

  it('parses every localized example across all categories with Mermaid', async () => {
    await mermaidIconsReady;
    mermaid.initialize({ startOnLoad: false });

    for (const exampleList of Object.values(examples)) {
      for (const example of exampleList) {
        for (const [lang, code] of Object.entries(example.code)) {
          const parsed = await mermaid.parse(code);
          expect(parsed, `${example.id} (${lang})`).toBeTruthy();
        }
      }
    }
  });
});
