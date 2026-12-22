import type { ThemeConfig } from './themes';

interface FlatPalette {
  name: string;
  dark?: boolean;
  background: string;
  surface: string;
  border: string;
  text: string;
  mutedText: string;
  line: string;
  /** Series colors. They also color annotations, so they must be 6-digit hex. */
  accents: string[];
  /** Text over a solid accent. Defaults to the background. */
  accentText?: string;
  fontFamily: string;
}

const SANS = '"Inter", "Noto Sans SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const SERIF = '"Noto Serif SC", "Times New Roman", Times, serif';
const MONO = '"JetBrains Mono", "Noto Sans SC", ui-monospace, Menlo, Consolas, monospace';

function mix(color: string, base: string, amount: number): string {
  const channel = (hex: string, i: number) => Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) => Math.round(channel(color, i) * amount + channel(base, i) * (1 - amount)))
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')}`;
}

function scale(prefix: string, length: number, colors: string[]): Record<string, string> {
  return Object.fromEntries(
    Array.from({ length }, (_, i) => [`${prefix}${i}`, colors[i % colors.length]]),
  );
}

/** A plain-background theme whose text always sits on the background or on a light tint of it. */
function flatTheme(p: FlatPalette): ThemeConfig {
  const tints = p.accents.map((color) => mix(color, p.background, 0.2));
  const slices = p.accents.map((color) => mix(color, p.background, 0.3));
  const [primary, secondary] = p.accents;
  return {
    name: p.name,
    annotationColors: { primary, secondary, text: p.text },
    mermaidConfig: {
      theme: 'base',
      themeVariables: {
        darkMode: Boolean(p.dark),
        background: p.background,
        primaryColor: p.surface,
        primaryTextColor: p.text,
        primaryBorderColor: p.border,
        secondaryColor: tints[0],
        secondaryTextColor: p.text,
        secondaryBorderColor: primary,
        tertiaryColor: p.surface,
        tertiaryTextColor: p.text,
        tertiaryBorderColor: p.border,
        lineColor: p.line,
        textColor: p.text,
        titleColor: p.text,
        clusterBkg: mix(p.surface, p.background, 0.5),
        clusterBorder: p.border,
        edgeLabelBackground: p.background,
        noteBkgColor: tints[1],
        noteTextColor: p.text,
        noteBorderColor: secondary,
        dropShadow: 'none',
        sectionBkgColor: tints[0],
        sectionBkgColor2: tints[0],
        altSectionBkgColor: p.background,
        gridColor: p.border,
        taskBkgColor: p.surface,
        taskBorderColor: p.line,
        taskTextColor: p.text,
        taskTextDarkColor: p.text,
        taskTextOutsideColor: p.text,
        activeTaskBkgColor: slices[0],
        activeTaskBorderColor: primary,
        doneTaskBkgColor: mix(p.line, p.background, 0.25),
        doneTaskBorderColor: p.line,
        rowOdd: p.surface,
        rowEven: p.background,
        commitLabelColor: p.text,
        commitLabelBackground: p.surface,
        ...scale('cScale', 12, tints),
        ...scale('cScaleLabel', 12, [p.text]),
        ...scale('cScalePeer', 12, p.accents),
        ...scale('git', 8, p.accents),
        ...scale('gitBranchLabel', 8, [p.accentText ?? p.background]),
        ...Object.fromEntries(slices.concat(slices).slice(0, 12).map((c, i) => [`pie${i + 1}`, c])),
        pieStrokeColor: p.background,
        pieSectionTextColor: p.text,
        pieLegendTextColor: p.text,
        pieTitleTextColor: p.text,
        xyChart: {
          backgroundColor: p.background,
          titleColor: p.text,
          xAxisLabelColor: p.mutedText,
          yAxisLabelColor: p.mutedText,
          xAxisTitleColor: p.text,
          yAxisTitleColor: p.text,
          plotColorPalette: p.accents.join(','),
        },
        fontFamily: p.fontFamily,
        fontSize: '14px',
      },
    },
    bgClass: `bg-[${p.background}]`,
    bgStyle: { backgroundColor: p.background },
  };
}

const GITHUB_FONT =
  '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", "Noto Sans SC", Helvetica, Arial, sans-serif';

export const flatThemes = {
  githubLight: flatTheme({
    name: 'GitHub Light',
    background: '#ffffff',
    surface: '#f6f8fa',
    border: '#d1d9e0',
    text: '#1f2328',
    mutedText: '#59636e',
    line: '#59636e',
    accents: ['#0969da', '#1a7f37', '#8250df', '#bc4c00', '#bf3989', '#9a6700', '#cf222e'],
    fontFamily: GITHUB_FONT,
  }),
  githubDark: flatTheme({
    name: 'GitHub Dark',
    dark: true,
    background: '#0d1117',
    surface: '#151b23',
    border: '#3d444d',
    text: '#f0f6fc',
    mutedText: '#9198a1',
    line: '#9198a1',
    accents: ['#4493f8', '#3fb950', '#ab7df8', '#db6d28', '#db61a2', '#d29922', '#f85149'],
    fontFamily: GITHUB_FONT,
  }),
  gitlabLight: flatTheme({
    name: 'GitLab Light',
    background: '#ffffff',
    surface: '#f4f0ff',
    border: '#cbb8f7',
    text: '#333238',
    mutedText: '#626168',
    line: '#737278',
    accents: ['#6e49cb', '#c24b12', '#1f75cb', '#108548', '#dd2b0e', '#ab6100'],
    fontFamily: SANS,
  }),
  gitlabDark: flatTheme({
    name: 'GitLab Dark',
    dark: true,
    background: '#18171d',
    surface: '#28272d',
    border: '#5b4a8a',
    text: '#ececef',
    mutedText: '#a4a3a8',
    line: '#a4a3a8',
    accents: ['#a989f5', '#fc6d26', '#63a6e9', '#52b87a', '#f57f6c', '#d99530'],
    fontFamily: SANS,
  }),
  academic: flatTheme({
    name: 'Academic Paper',
    background: '#ffffff',
    surface: '#ffffff',
    border: '#1a1a1a',
    text: '#1a1a1a',
    mutedText: '#4d4d4d',
    line: '#1a1a1a',
    accents: ['#333333', '#666666', '#4d4d4d', '#737373'],
    fontFamily: SERIF,
  }),
  technicalReport: flatTheme({
    name: 'Technical Report',
    background: '#ffffff',
    surface: '#eef3f8',
    border: '#1f3a5f',
    text: '#14263d',
    mutedText: '#4a5d75',
    line: '#1f3a5f',
    accents: ['#1f3a5f', '#2f6f8f', '#8a5a1c', '#4b6b3c', '#7a3b46', '#5b5480'],
    fontFamily: SANS,
  }),
  oneDark: flatTheme({
    name: 'One Dark',
    dark: true,
    background: '#282c34',
    surface: '#21252b',
    border: '#5c6370',
    text: '#d7dae0',
    mutedText: '#abb2bf',
    line: '#abb2bf',
    accents: ['#61afef', '#98c379', '#c678dd', '#e5c07b', '#e06c75', '#56b6c2', '#d19a66'],
    accentText: '#000000',
    fontFamily: MONO,
  }),
  solarizedLight: flatTheme({
    name: 'Solarized Light',
    background: '#fdf6e3',
    surface: '#eee8d5',
    border: '#93a1a1',
    text: '#3b4f56',
    mutedText: '#586e75',
    line: '#657b83',
    accents: ['#268bd2', '#cb4b16', '#6c71c4', '#859900', '#d33682', '#2aa198', '#b58900'],
    accentText: '#000000',
    fontFamily: MONO,
  }),
  obsidianLight: flatTheme({
    name: 'Obsidian Light',
    background: '#ffffff',
    surface: '#f6f6f6',
    border: '#bdbdbd',
    text: '#222222',
    mutedText: '#5c5c5c',
    line: '#707070',
    accents: ['#7852ee', '#086ddd', '#07803a', '#b85a00', '#d32f6f', '#007f7d', '#d22638'],
    fontFamily: SANS,
  }),
  obsidianDark: flatTheme({
    name: 'Obsidian Dark',
    dark: true,
    background: '#1e1e1e',
    surface: '#2a2a2a',
    border: '#555555',
    text: '#dadada',
    mutedText: '#b3b3b3',
    line: '#999999',
    accents: ['#a882ff', '#53dfdd', '#44cf6e', '#e9973f', '#fa99cd', '#e0de71', '#fb464c'],
    fontFamily: SANS,
  }),
} satisfies Record<string, ThemeConfig>;
