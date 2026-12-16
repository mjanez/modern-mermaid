import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import mermaid from 'mermaid';
import { azureIconPack } from '../utils/azureIconPack';
import { gcpIconPack } from '../utils/gcpIconPack';
import { logosIconPack } from '../utils/logoIconPack';
import { mermaidIconsReady } from '../utils/mermaidIcons';

describe('Mermaid icon packs', () => {
  it('renders the Microsoft logo from the registered logos pack', async () => {
    await mermaidIconsReady;
    const { svg } = await mermaid.render(
      'microsoft-logo-test',
      `architecture-beta
        service microsoft(logos:microsoft)[Microsoft]`,
    );

    expect(svg).toContain('fill="#706d6e"');
    expect(svg).not.toContain('>?</text>');
  });

  it('renders the Azure logo with brand blues, centered inside its box, without currentColor fallback', async () => {
    await mermaidIconsReady;
    const { svg } = await mermaid.render(
      'azure-logo-test',
      `architecture-beta
        group project(logos:microsoft-azure)[Suscripción proyecto]
        service app(logos:microsoft-azure)[ca-pre-amgdato] in project`,
    );

    expect(svg).toContain('fill="#0c5aa4"');
    expect(svg).toContain('fill="#0078d4"');
    expect(svg).toContain('fill="#32afea"');
    expect(svg).not.toContain('fill="currentColor"');
    const serviceTranslate = svg.match(
      /data-id="service:app"[\s\S]*?<g transform="translate\(([\d.]+),([\d.]+)\) scale\(/,
    );
    expect(serviceTranslate).not.toBeNull();
    const dx = Number.parseFloat(serviceTranslate![1]);
    expect(dx).toBeGreaterThan(4);
    expect(dx).toBeLessThan(15);
  });

  it('renders Power BI with gold bars instead of a simplified black silhouette', async () => {
    await mermaidIconsReady;
    const { svg } = await mermaid.render(
      'power-bi-logo-test',
      `architecture-beta
        service fabric(logos:microsoft-power-bi)[Power BI]`,
    );

    expect(svg).toContain('fill="#d7960f"');
    expect(svg).toContain('fill="#eec231"');
    expect(svg).toContain('fill="#f8de6d"');
    expect(svg).not.toContain('fill="currentColor"');
  });

  it('renders specific Azure and GCP service icons from demo/diagram.mmd without fallbacks', async () => {
    await mermaidIconsReady;
    const demoDiagram = readFileSync(resolve(process.cwd(), 'demo/diagram.mmd'), 'utf8');
    const { svg } = await mermaid.render('demo-azure-gcp-test', demoDiagram);

    expect(svg).not.toContain('>?</text>');
    expect(svg).not.toContain('fill="currentColor"');
    expect(svg).toContain('#f2b800'); // azure:subscription key
    expect(svg).toContain('#4285f4'); // gcp:bigquery blue
    expect(svg).toContain('#773ADC'); // azure:purview accent
  });

  it('provides explicit dimensions and Mermaid-safe SVG bodies for every bundled icon pack', () => {
    for (const pack of [logosIconPack, azureIconPack, gcpIconPack]) {
      expect(pack.width, `${pack.prefix} width`).toBeGreaterThan(0);
      expect(pack.height, `${pack.prefix} height`).toBeGreaterThan(0);

      for (const [name, icon] of Object.entries(pack.icons)) {
        const w = icon.width ?? pack.width;
        const h = icon.height ?? pack.height;
        expect(w, `${pack.prefix}:${name} width`).toBeGreaterThan(0);
        expect(h, `${pack.prefix}:${name} height`).toBeGreaterThan(0);
        expect(icon.body, `${pack.prefix}:${name} body`).not.toMatch(
          /<defs\b|<mask\b|<clipPath\b|<use\b|url\(#/i,
        );
      }
    }
  });
});
