import { PAGES, SITE, renderPage, renderSitemap } from '../../seo';

const shell =
  '<html lang="en"><head><!--seo--><!--/seo--></head><body><!--noscript--><!--/noscript--></body></html>';

const parse = (html: string) => new DOMParser().parseFromString(html, 'text/html');

describe('SEO pages', () => {
  it.each(PAGES)('gives $path its own canonical, title and structured data', (page) => {
    const doc = parse(renderPage(shell, page));
    expect(doc.documentElement.lang).toBe(page.lang);
    expect(doc.title).toBe(page.title);
    expect(doc.querySelector('link[rel=canonical]')?.getAttribute('href')).toBe(SITE + page.path);
    const data = doc.querySelector('script[type="application/ld+json"]')?.textContent ?? '';
    expect(() => JSON.parse(data)).not.toThrow();
    // Google penalizes ratings that do not come from real users.
    expect(data).not.toMatch(/aggregateRating|"review"/);
  });

  it('replaces the previous page when rendered twice', () => {
    const twice = renderPage(renderPage(shell, PAGES[0]), PAGES[1]);
    expect(twice).toBe(renderPage(shell, PAGES[1]));
  });

  it('lists every page in the sitemap', () => {
    const sitemap = renderSitemap();
    for (const page of PAGES) expect(sitemap).toContain(`<loc>${SITE}${page.path}</loc>`);
  });
});
