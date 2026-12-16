import mermaid from 'mermaid';
import { examples } from '../utils/examples';
import { mermaidIconsReady } from '../utils/mermaidIcons';

describe('Architecture examples', () => {
  it('renders all architecture-beta examples across every language without errors or missing icons', async () => {
    await mermaidIconsReady;

    for (const example of examples.architecture) {
      for (const [lang, code] of Object.entries(example.code)) {
        const { svg } = await mermaid.render(`${example.id}-${lang}`, code);
        expect(svg, `${example.id} (${lang})`).toContain('<svg');
        expect(svg, `${example.id} (${lang})`).not.toContain('>?</text>');
        expect(svg, `${example.id} (${lang})`).not.toContain('Syntax error');
      }
    }
  });
});
