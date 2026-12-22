import type { ThemeConfig } from './themes';

export interface ThemePalette {
  bg: string;
  node: string;
  accent: string;
  isDark: boolean;
}

function parseHexLuminance(color: string | undefined): number | null {
  if (!color) return null;
  const hex = color.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{3,8}$/.test(hex)) return null;
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex.slice(0, 6);
  const r = Number.parseInt(full.slice(0, 2), 16) / 255;
  const g = Number.parseInt(full.slice(2, 4), 16) / 255;
  const b = Number.parseInt(full.slice(4, 6), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function getThemePalette(config: ThemeConfig): ThemePalette {
  const vars = (config.mermaidConfig.themeVariables ?? {}) as Record<string, string | undefined>;
  const bg = vars.background || (config.mermaidConfig.theme === 'dark' ? '#16171d' : '#ffffff');
  const node = vars.primaryColor || vars.mainBkg || bg;
  const accent = config.annotationColors.primary || vars.lineColor || '#6366f1';
  const lum = parseHexLuminance(bg);
  const darkByClass = /-(900|950)\b|bg-black|#0|#1|#2/.test(config.bgClass);
  const isDark = lum !== null ? lum < 0.35 : darkByClass || config.mermaidConfig.theme === 'dark';
  return { bg, node, accent, isDark };
}
