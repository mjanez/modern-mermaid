import { flatThemes } from '../utils/flatThemes';

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe.each(Object.entries(flatThemes))('flat theme %s', (_, theme) => {
  const vars = theme.mermaidConfig.themeVariables as Record<string, string>;

  it('keeps text readable on every fill', () => {
    const fills = Object.keys(vars).filter((key) =>
      /^(background|primaryColor|secondaryColor|noteBkgColor|clusterBkg|(active|done)TaskBkgColor|cScale\d+|pie\d+)$/.test(key),
    );
    const unreadable = fills.filter((key) => contrast(vars.primaryTextColor, vars[key]) < 4.5);
    expect(unreadable).toEqual([]);
  });

  it('keeps git branch labels readable', () => {
    const unreadable = Array.from({ length: 8 }, (_, i) => i).filter(
      (i) => contrast(vars[`gitBranchLabel${i}`], vars[`git${i}`]) < 4.5,
    );
    expect(unreadable).toEqual([]);
  });
});
