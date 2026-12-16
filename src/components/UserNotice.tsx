import { useState, useEffect } from 'react';
import { Cookie, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const COOKIE_CONSENT_KEY = 'cookie_consent_accepted';

const UserNotice: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { t } = useLanguage();

  useEffect(() => {
    const hasConsented = localStorage.getItem(COOKIE_CONSENT_KEY);
    if (!hasConsented) {
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem(COOKIE_CONSENT_KEY, 'true');
    setIsVisible(false);
  };

  const handleDecline = () => {
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] max-w-sm w-[calc(100%-2rem)] animate-slide-up">
      <div className="bg-white dark:bg-[#21232c] rounded-xl border border-zinc-950/10 dark:border-white/[0.09] shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 mt-0.5 text-zinc-500 dark:text-zinc-400">
            <Cookie className="w-4 h-4" strokeWidth={1.5} />
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {t.cookieTitle}
              </h3>
              <button
                onClick={handleDecline}
                className="h-6 w-6 inline-flex items-center justify-center rounded-md text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#232325] transition-colors duration-150 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed mt-1">
              {t.cookieMessage}
            </p>

            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={handleAccept}
                className="h-8 px-3 bg-indigo-600 dark:bg-indigo-500 hover:bg-indigo-700 dark:hover:bg-indigo-600 text-white text-xs font-medium rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
              >
                {t.cookieAccept}
              </button>
              <button
                onClick={handleDecline}
                className="h-8 px-3 bg-zinc-100 dark:bg-[#232325] hover:bg-zinc-200 dark:hover:bg-white/10 text-zinc-700 dark:text-zinc-300 text-xs font-medium rounded-lg border border-zinc-950/10 dark:border-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 transition-colors duration-150 cursor-pointer"
              >
                {t.cookieDecline}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserNotice;
