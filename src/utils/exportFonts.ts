type FaceDescriptors = Pick<FontFace, 'family' | 'style' | 'weight' | 'unicodeRange'>;

const FETCH_TIMEOUT_MS = 8000;
const downloads = new Map<string, Promise<string>>();

const unquote = (family: string) => family.trim().replace(/["']/g, '');

/** Identifies a face the same way whether it comes from a CSS rule or from `document.fonts`. */
export function faceKey({ family, style, weight, unicodeRange }: FaceDescriptors): string {
  return [
    unquote(family),
    style || 'normal',
    !weight || weight === 'normal' ? '400' : weight === 'bold' ? '700' : weight,
    (unicodeRange || 'U+0-10FFFF').replace(/\s+/g, '').toUpperCase(),
  ].join('|');
}

function ruleKey({ style }: CSSFontFaceRule): string {
  return faceKey({
    family: style.getPropertyValue('font-family'),
    style: style.getPropertyValue('font-style'),
    weight: style.getPropertyValue('font-weight'),
    unicodeRange: style.getPropertyValue('unicode-range'),
  });
}

/** Runs once per URL; a failed download is forgotten so the next export retries it. */
function download(url: string, read: (response: Response) => Promise<string>): Promise<string> {
  let pending = downloads.get(url);
  if (!pending) {
    pending = fetch(url, { signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) }).then((response) => {
      if (!response.ok) throw new Error(`${response.status} ${url}`);
      return read(response);
    });
    pending.catch(() => downloads.delete(url));
    downloads.set(url, pending);
  }
  return pending;
}

const readDataUrl = async (response: Response) => {
  const blob = await response.blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
};

async function readRules(sheet: CSSStyleSheet): Promise<CSSRule[]> {
  try {
    return [...sheet.cssRules];
  } catch {
    // Rules of a cross-origin stylesheet are not readable, but its text can be fetched
    if (!sheet.href) return [];
    const copy = new CSSStyleSheet();
    copy.replaceSync(await download(sheet.href, (response) => response.text()));
    return [...copy.cssRules];
  }
}

async function inlineSources(rule: CSSFontFaceRule, baseUrl: string): Promise<string> {
  let css = rule.cssText;
  for (const [source, , url] of css.matchAll(/url\((["']?)(.*?)\1\)/g)) {
    if (url.startsWith('data:')) continue;
    const dataUrl = await download(new URL(url, baseUrl).href, readDataUrl);
    css = css.replace(source, () => `url("${dataUrl}")`);
  }
  return css;
}

/**
 * Builds self-contained `@font-face` rules for the text inside `root`. Only faces the browser
 * has already loaded are included, which leaves out the unused subsets of the CJK fonts.
 * A font that cannot be downloaded is skipped so it never blocks an export.
 */
export async function buildFontCss(root: Element): Promise<string> {
  const families = new Set(
    [...root.querySelectorAll('text, tspan, foreignObject *')].flatMap((element) =>
      getComputedStyle(element).fontFamily.split(',').map(unquote),
    ),
  );
  const loaded = new Set(
    [...document.fonts]
      .filter((face) => face.status === 'loaded' && families.has(unquote(face.family)))
      .map(faceKey),
  );
  if (loaded.size === 0) return '';

  const css = await Promise.allSettled(
    [...document.styleSheets].map(async (sheet) => {
      const rules = (await readRules(sheet)).filter(
        (rule): rule is CSSFontFaceRule => rule instanceof CSSFontFaceRule && loaded.has(ruleKey(rule)),
      );
      const inlined = await Promise.allSettled(
        rules.map((rule) => inlineSources(rule, sheet.href ?? document.baseURI)),
      );
      return inlined.flatMap((result) => (result.status === 'fulfilled' ? result.value : [])).join('\n');
    }),
  );
  return css.flatMap((result) => (result.status === 'fulfilled' ? result.value : [])).join('\n');
}
