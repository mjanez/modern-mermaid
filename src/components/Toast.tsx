import React, { useEffect, useState } from 'react';
import { CheckCircle, X, AlertCircle, Info } from 'lucide-react';

interface ToastProps {
  message: string;
  onClose: () => void;
  duration?: number;
  type?: 'success' | 'error' | 'info';
}

const Toast: React.FC<ToastProps> = ({ message, onClose, duration = 3000, type = 'success' }) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => {
        onClose();
      }, 160);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => {
      onClose();
    }, 160);
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />;
      case 'error':
        return <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600 dark:text-red-400" strokeWidth={1.5} />;
      case 'info':
        return <Info className="w-4 h-4 flex-shrink-0 text-indigo-600 dark:text-indigo-400" strokeWidth={1.5} />;
      default:
        return <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-600 dark:text-emerald-400" strokeWidth={1.5} />;
    }
  };

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[9999]">
      <div className={`bg-white dark:bg-[#21232c] border border-zinc-950/10 dark:border-white/[0.09] px-4 py-3 rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5)] flex items-center gap-3 min-w-[280px] max-w-md ${isExiting ? 'animate-fade-out' : 'animate-slide-down'}`}>
        {getIcon()}
        <span className="flex-1 text-sm font-medium text-zinc-900 dark:text-zinc-100">{message}</span>
        <button
          onClick={handleClose}
          className="h-6 w-6 inline-flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200 transition-colors duration-150 rounded-md hover:bg-zinc-100 dark:hover:bg-[#2b2e3b] cursor-pointer"
          aria-label="Close"
        >
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};

export default Toast;
