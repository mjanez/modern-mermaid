import { faceKey } from '../utils/exportFonts';

describe('faceKey', () => {
  it('matches a CSS rule with the loaded face it produced', () => {
    expect(faceKey({ family: '"JetBrains Mono"', style: '', weight: '', unicodeRange: '' })).toBe(
      faceKey({ family: 'JetBrains Mono', style: 'normal', weight: 'normal', unicodeRange: 'U+0-10FFFF' }),
    );
    expect(faceKey({ family: 'Inter', style: 'normal', weight: 'bold', unicodeRange: 'U+0-FF, U+131' })).toBe(
      faceKey({ family: "'Inter'", style: 'normal', weight: '700', unicodeRange: 'u+0-ff,u+131' }),
    );
  });

  it('tells subsets and weights of the same family apart', () => {
    const base = { family: 'Inter', style: 'normal', weight: '400', unicodeRange: 'U+0-FF' };
    expect(faceKey(base)).not.toBe(faceKey({ ...base, unicodeRange: 'U+100-2BA' }));
    expect(faceKey(base)).not.toBe(faceKey({ ...base, weight: '700' }));
  });
});
