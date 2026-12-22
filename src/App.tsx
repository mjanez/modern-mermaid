import { useState, useEffect, useCallback, lazy, Suspense } from 'react';
import Layout from './components/Layout';
import type { DocsSection } from './components/DocsPage';
import { LanguageProvider } from './contexts/LanguageContext';
import { DarkModeProvider } from './contexts/DarkModeContext';
import GoogleAnalytics from './components/GoogleAnalytics';
import UserNotice from './components/UserNotice';

const DocsPage = lazy(() => import('./components/DocsPage'));

export type AppRoute = 'editor' | 'docs';

interface RouteState {
  route: AppRoute;
  docsSection: DocsSection;
}

const VALID_SECTIONS: DocsSection[] = ['getting-started', 'diagram-types', 'icons', 'shortcuts'];

function parseDocsSection(segment?: string): DocsSection {
  if (segment && VALID_SECTIONS.includes(segment as DocsSection)) {
    return segment as DocsSection;
  }
  return 'getting-started';
}

function getRouteFromLocation(): RouteState {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
  const pathname = window.location.pathname;
  const relativePath = base && pathname.startsWith(base) ? pathname.slice(base.length) : pathname;
  const hash = window.location.hash;

  if (hash.startsWith('#/docs')) {
    const part = hash.replace(/^#\/docs\/?/, '').split('/')[0];
    return { route: 'docs', docsSection: parseDocsSection(part) };
  }

  if (relativePath === '/docs' || relativePath.startsWith('/docs/')) {
    const part = relativePath.replace(/^\/docs\/?/, '').split('/')[0];
    return { route: 'docs', docsSection: parseDocsSection(part) };
  }

  return { route: 'editor', docsSection: 'getting-started' };
}

function App() {
  const [{ route, docsSection }, setRouteState] = useState<RouteState>(getRouteFromLocation);
  const [pendingCode, setPendingCode] = useState<string | null>(null);

  useEffect(() => {
    const syncRoute = () => setRouteState(getRouteFromLocation());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, section: DocsSection = 'getting-started') => {
    const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
    const targetUrl =
      nextRoute === 'docs'
        ? section === 'getting-started'
          ? `${base}/docs`
          : `${base}/docs/${section}`
        : `${base || '/'}`;

    if (window.location.protocol === 'chrome-extension:' || window.location.protocol === 'file:') {
      window.location.hash =
        nextRoute === 'docs'
          ? section === 'getting-started'
            ? '#/docs'
            : `#/docs/${section}`
          : '';
    } else {
      window.history.pushState({}, '', targetUrl);
    }
    setRouteState({ route: nextRoute, docsSection: section });
    window.scrollTo({ top: 0 });
  }, []);

  const handleTryInEditor = useCallback(
    (snippet: string) => {
      setPendingCode(snippet);
      navigate('editor');
    },
    [navigate]
  );

  return (
    <DarkModeProvider>
      <LanguageProvider>
        <GoogleAnalytics />
        <UserNotice />
        {route === 'docs' ? (
          <Suspense
            fallback={
              <div className="min-h-screen bg-zinc-50 dark:bg-[#111216] flex items-center justify-center">
                <div className="animate-spin rounded-full h-7 w-7 border-2 border-zinc-200 dark:border-zinc-800 border-t-indigo-600 dark:border-t-indigo-400" />
              </div>
            }
          >
            <DocsPage
              activePage={docsSection}
              onSelectPage={(section) => navigate('docs', section)}
              onBackToEditor={() => navigate('editor')}
              onTryInEditor={handleTryInEditor}
              onNavigate={(r) => navigate(r)}
            />
          </Suspense>
        ) : (
          <Layout
            initialCodeOverride={pendingCode}
            onConsumeCodeOverride={() => setPendingCode(null)}
            onNavigate={(r) => navigate(r)}
          />
        )}
      </LanguageProvider>
    </DarkModeProvider>
  );
}

export default App;
