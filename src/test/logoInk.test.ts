import mermaid from 'mermaid';
import { logosIconPack } from '../utils/logoIconPack';
import { mermaidIconsReady } from '../utils/mermaidIcons';
import { getThemePalette } from '../utils/themePalette';
import { themes } from '../utils/themes';

describe('logo ink', () => {
  it.each(['aws', 'kafka-icon', 'github-icon', 'apache-spark', 'openai-icon'])(
    'lets dark themes recolor the near-black parts of %s',
    (name) => {
      expect(logosIconPack.icons[name].body).toContain('fill="currentColor" color="#');
    },
  );

  it('keeps the dark backdrop of logos that contain white', () => {
    expect(logosIconPack.icons['nextjs-icon'].body).not.toContain('currentColor');
  });

  it('survives Mermaid icon sanitizing', async () => {
    await mermaidIconsReady;
    const { svg } = await mermaid.render(
      'logo-ink-test',
      `architecture-beta
        service kafka(logos:kafka-icon)[Kafka]`,
    );
    expect(svg).toMatch(/fill="currentColor"[^>]*color="#1a1919"|color="#1a1919"[^>]*fill="currentColor"/);
  });

  it('tells dark themes from light ones', () => {
    expect(getThemePalette(themes.githubDark).isDark).toBe(true);
    expect(getThemePalette(themes.cyberpunk).isDark).toBe(true);
    expect(getThemePalette(themes.githubLight).isDark).toBe(false);
  });
});
