import React from 'react';
import { Search, ChevronUp, ChevronDown, X } from 'lucide-react';

export const MessageSearch = ({
  searchQuery,
  onSearchChange,
  matchCount,
  currentIndex,
  onPrevMatch,
  onNextMatch,
  onClose
}) => {
  return (
    <div className="bg-brand-50/70 dark:bg-[#142436] border-b border-brand-100/80 dark:border-[#1B324B] px-4 py-2 flex items-center justify-between space-x-2 text-xs animate-slide-up z-10 transition-colors">
      <div className="flex items-center space-x-2 flex-1 max-w-md">
        <Search className="w-4 h-4 text-brand-600/60 dark:text-brand-400/60 flex-shrink-0" />
        <input
          type="text"
          autoFocus
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search in conversation…"
          className="w-full bg-white dark:bg-[#0F1D2C] border border-brand-200 dark:border-[#1B324B] rounded-xl py-1.5 px-2.5 text-xs text-[#0F2438] dark:text-[#F1F7FB] placeholder-slate-400 dark:placeholder-[#7E9DB8] focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div className="flex items-center space-x-2 text-slate-600 dark:text-[#7E9DB8] flex-shrink-0 font-medium">
        {searchQuery && (
          <span className="text-[11px] font-bold">
            {matchCount > 0 ? `${currentIndex + 1} of ${matchCount}` : 'No matches'}
          </span>
        )}

        <div className="flex items-center space-x-0.5 border border-brand-200/60 dark:border-[#1B324B] rounded-xl p-0.5 bg-white dark:bg-[#0F1D2C]">
          <button
            onClick={onPrevMatch}
            disabled={matchCount === 0}
            title="Previous match"
            className="p-1 rounded-lg hover:bg-brand-50 dark:hover:bg-[#1A2E44] disabled:opacity-30 transition cursor-pointer text-slate-600 dark:text-[#F1F7FB]"
          >
            <ChevronUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onNextMatch}
            disabled={matchCount === 0}
            title="Next match"
            className="p-1 rounded-lg hover:bg-brand-50 dark:hover:bg-[#1A2E44] disabled:opacity-30 transition cursor-pointer text-slate-600 dark:text-[#F1F7FB]"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 rounded-lg hover:bg-brand-100 dark:hover:bg-[#1A2E44] text-slate-500 hover:text-[#0F2438] dark:text-[#7E9DB8] dark:hover:text-[#F1F7FB] transition cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
