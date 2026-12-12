import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';

interface ThemeToggleProps {
  compact?: boolean;
  className?: string;
}

/**
 * Simple, compact global Light / Dark Mode toggle with clear active-state indication.
 */
export function ThemeToggle({ compact = false, className = '' }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();
  const isLight = theme === 'light';
  const isDark = theme === 'dark';

  if (compact) {
    return (
      <div
        role="group"
        aria-label="Theme mode"
        className={`flex items-center justify-between gap-1.5 p-1 rounded-xl border border-indigo-200/80 dark:border-white/[0.11] bg-gradient-to-r from-cyan-50/90 via-indigo-50/90 to-pink-50/90 dark:from-white/[0.04] dark:via-white/[0.04] dark:to-white/[0.04] shadow-xs dark:shadow-none transition-colors ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme('light')}
          aria-pressed={isLight}
          aria-label="Switch to Light Mode"
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
            isLight
              ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 text-white shadow-[0_6px_16px_rgba(249,115,22,0.34)]'
              : 'text-slate-600 dark:text-zinc-400 hover:text-indigo-950 dark:hover:text-white'
          }`}
        >
          <Sun className="w-3.5 h-3.5 shrink-0" />
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme('dark')}
          aria-pressed={isDark}
          aria-label="Switch to Dark Mode"
          className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 cursor-pointer ${
            isDark
              ? 'bg-red-600 text-white shadow-[0_4px_12px_rgba(220,38,38,0.34)]'
              : 'text-slate-600 dark:text-zinc-400 hover:text-indigo-950 dark:hover:text-white'
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" />
          <span>Dark</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Theme mode"
      className={`inline-flex items-center p-1 rounded-xl border border-indigo-200/80 dark:border-white/[0.12] bg-gradient-to-r from-cyan-50/95 via-violet-50/90 to-pink-50/95 dark:from-white/[0.05] dark:via-white/[0.04] dark:to-white/[0.05] shadow-[0_4px_14px_-6px_rgba(99,102,241,0.28)] dark:shadow-none transition-all ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={isLight}
        aria-label="Light Mode"
        title="Light Mode"
        className={`inline-flex items-center justify-center w-8 h-7 rounded-lg transition-all duration-200 cursor-pointer ${
          isLight
            ? 'bg-gradient-to-tr from-amber-400 via-orange-400 to-pink-500 text-white shadow-[0_4px_14px_rgba(249,115,22,0.4)]'
            : 'text-slate-500 dark:text-zinc-400 hover:text-indigo-700 dark:hover:text-white'
        }`}
      >
        <Sun className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={isDark}
        aria-label="Dark Mode"
        title="Dark Mode"
        className={`inline-flex items-center justify-center w-8 h-7 rounded-lg transition-all duration-200 cursor-pointer ${
          isDark
            ? 'bg-red-600 text-white shadow-[0_4px_12px_rgba(220,38,38,0.34)]'
            : 'text-slate-500 dark:text-zinc-400 hover:text-indigo-700 dark:hover:text-white'
        }`}
      >
        <Moon className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
