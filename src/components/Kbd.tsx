import React from 'react';

interface KbdProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Tactile keyboard / input keycap badge matching the light & obsidian dark palettes.
 */
const Kbd: React.FC<KbdProps> = ({ children, className = '' }) => {
  return (
    <kbd
      className={`inline-flex items-center justify-center px-1.5 py-0.5 min-w-[1.35rem] rounded-md bg-zinc-100 dark:bg-[#272a35] border border-zinc-950/12 dark:border-white/[0.12] shadow-[0_1px_0_rgba(0,0,0,0.08)] dark:shadow-[0_1px_0_rgba(255,255,255,0.08)] font-mono text-[11px] font-medium leading-none text-zinc-700 dark:text-zinc-200 select-none ${className}`}
    >
      {children}
    </kbd>
  );
};

export default Kbd;
