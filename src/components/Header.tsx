import { Moon, Sun, Github, BookOpen } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { useDarkMode } from '../contexts/DarkModeContext';
import { useLanguage } from '../contexts/LanguageContext';
import Logo from './Logo';
import type { AppRoute } from '../App';

interface HeaderProps {
  currentRoute?: AppRoute;
  onNavigate?: (route: AppRoute) => void;
}

const Header: React.FC<HeaderProps> = ({ currentRoute = 'editor', onNavigate }) => {
  const { isDarkMode, toggleDarkMode } = useDarkMode();
  const { t } = useLanguage();

  return (
    <header className="h-14 bg-white dark:bg-[#16171d] border-b border-zinc-950/10 dark:border-white/[0.08] px-4 flex items-center justify-between relative z-50 transition-colors duration-150">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={() => onNavigate?.('editor')}
          className="flex items-center gap-2 text-left rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 cursor-pointer"
        >
          <Logo size={28} className="flex-shrink-0 text-zinc-900 dark:text-zinc-100" />
          <h1 className="text-base font-semibold text-zinc-900 dark:text-zinc-100 leading-none truncate">
            Modern Mermaid
          </h1>
        </button>

        <span className="hidden md:inline-block h-3.5 w-px bg-zinc-950/10 dark:bg-white/[0.08]" aria-hidden="true" />

        <a
          href="https://github.com/mjanez"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors duration-150"
        >
          <span>{t.poweredBy}</span>
          <span className="font-medium text-zinc-700 dark:text-zinc-300">@mjanez</span>
        </a>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate?.(currentRoute === 'docs' ? 'editor' : 'docs')}
          className={`h-8 inline-flex items-center gap-1.5 px-2.5 text-sm font-medium rounded-lg border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer ${
            currentRoute === 'docs'
              ? 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-300 border-indigo-500/20'
              : 'text-zinc-700 dark:text-zinc-200 bg-white dark:bg-[#1b1d24] hover:bg-zinc-100 dark:hover:bg-[#272a35] border-zinc-950/10 dark:border-white/[0.09]'
          }`}
          aria-current={currentRoute === 'docs' ? 'page' : undefined}
          title={t.docs}
        >
          <BookOpen className="w-4 h-4 text-zinc-500 dark:text-zinc-400" strokeWidth={1.5} />
          <span className="hidden sm:inline">{t.docs}</span>
        </button>

        <button
          type="button"
          onClick={toggleDarkMode}
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#272a35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          aria-label={t.toggleDarkMode}
          title={t.toggleDarkMode}
        >
          {isDarkMode ? (
            <Sun className="w-4 h-4" strokeWidth={1.5} />
          ) : (
            <Moon className="w-4 h-4" strokeWidth={1.5} />
          )}
        </button>
        <LanguageSwitcher />
        <a
          href="https://github.com/mjanez/modern-mermaid"
          target="_blank"
          rel="noopener noreferrer"
          className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-[#272a35] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
          aria-label={t.githubRepo}
          title={t.githubRepo}
        >
          <Github className="w-4 h-4" strokeWidth={1.5} />
        </a>
      </div>
    </header>
  );
};

export default Header;
