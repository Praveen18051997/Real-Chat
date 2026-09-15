import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle theme"
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      className="p-2.5 rounded-2xl bg-white/90 dark:bg-[#142436] hover:bg-brand-50/60 dark:hover:bg-[#1A2E44] text-brand-700 dark:text-brand-300 border border-slate-200/80 dark:border-[#1B324B] hover:border-brand-400 dark:hover:border-brand-500/50 transition shadow-sm cursor-pointer"
    >
      {theme === 'dark' ? (
        <Sun className="w-4 h-4 text-amber-400 animate-fade-in" />
      ) : (
        <Moon className="w-4 h-4 text-brand-600 animate-fade-in" />
      )}
    </button>
  );
};
