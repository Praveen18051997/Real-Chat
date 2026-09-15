import React from 'react';

export const WALLPAPER_OPTIONS = [
  { id: 'dots', name: 'Subtle Dots', desc: 'Minimal delicate dot grid' },
  { id: 'grid', name: 'Soft Grid', desc: 'Light technical blueprint grid' },
  { id: 'waves', name: 'Gentle Waves', desc: 'Smooth flowing rhythm' },
  { id: 'clean', name: 'Clean Minimal', desc: 'Soft gradient glow without pattern' }
];

export const ChatWallpaper = ({ variant = 'dots' }) => {
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0">
      {/* Soft ambient corner glow */}
      <div className="absolute -top-16 -right-16 w-80 h-80 bg-teal-500/5 dark:bg-teal-400/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-16 -left-16 w-80 h-80 bg-cyan-500/5 dark:bg-cyan-400/8 rounded-full blur-3xl pointer-events-none" />

      {/* Subtle Pattern Layer */}
      {variant !== 'clean' && (
        <svg
          className="w-full h-full text-slate-600 dark:text-teal-200 opacity-[0.09] dark:opacity-[0.11] transition-opacity duration-300"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* 1. Subtle Dots */}
            <pattern
              id="pattern-dots"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="12" cy="12" r="1.3" fill="currentColor" />
            </pattern>

            {/* 2. Soft Grid */}
            <pattern
              id="pattern-grid"
              width="28"
              height="28"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 28 0 L 0 0 0 28"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.85"
              />
            </pattern>

            {/* 3. Gentle Waves */}
            <pattern
              id="pattern-waves"
              width="48"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 12 Q 12 6, 24 12 T 48 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.9"
              />
            </pattern>
          </defs>

          {variant === 'dots' && <rect width="100%" height="100%" fill="url(#pattern-dots)" />}
          {variant === 'grid' && <rect width="100%" height="100%" fill="url(#pattern-grid)" />}
          {variant === 'waves' && <rect width="100%" height="100%" fill="url(#pattern-waves)" />}
        </svg>
      )}
    </div>
  );
};
