import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import { formatLastSeen } from '../../utils/date';
import { WALLPAPER_OPTIONS } from './ChatWallpaper';
import {
  ArrowLeft,
  Search,
  PanelRight,
  Palette,
  Check,
  Trash2,
  Sparkles
} from 'lucide-react';

export const ChatHeader = ({
  onToggleSearch,
  onOpenDetails,
  isSearchOpen,
  isInspectorOpen,
  onToggleInspector,
  isAIOpen,
  onToggleAI,
  wallpaperVariant = 'dots',
  onChangeWallpaper
}) => {
  const { activeConversation, setIsMobileChatOpen, deleteConversation } = useChat();
  const { isUserOnline, typingMap } = useSocket();
  const [isWallpaperMenuOpen, setIsWallpaperMenuOpen] = useState(false);
  const wallpaperMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wallpaperMenuRef.current && !wallpaperMenuRef.current.contains(e.target)) {
        setIsWallpaperMenuOpen(false);
      }
    };
    if (isWallpaperMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isWallpaperMenuOpen]);

  if (!activeConversation) return null;

  const isGroup = activeConversation.type === 'group';
  const otherUser = activeConversation.otherUser;
  const isOnline = !isGroup && otherUser ? isUserOnline(otherUser.id) : false;

  // Typing state
  const typers = typingMap[activeConversation.id] || [];
  const isTyping = typers.length > 0;

  const renderSubtitle = () => {
    if (isTyping) {
      return (
        <span className="text-teal-600 dark:text-teal-400 font-bold animate-pulse">
          {typers.length === 1 ? `${typers[0]} is typing…` : `${typers.length} people are typing…`}
        </span>
      );
    }

    if (isGroup) {
      const count = activeConversation.participants?.length || 0;
      return <span>{count} team members</span>;
    }

    if (otherUser) {
      return (
        <span className="flex items-center space-x-1.5">
          {isOnline && <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-xs animate-pulse" />}
          <span>{formatLastSeen(isOnline ? 'online' : 'offline', otherUser.lastSeen)}</span>
        </span>
      );
    }

    return null;
  };

  const intensityOptions = [
    { id: 'subtle', label: 'Subtle', desc: '14%' },
    { id: 'normal', label: 'Balanced', desc: '28%' },
    { id: 'vivid', label: 'Vivid & Bold', desc: '45%' }
  ];

  return (
    <header className="p-3 sm:px-5 border-b border-[#E2EDF3] dark:border-[#1B324B] bg-white/90 dark:bg-[#0F1D2C]/90 backdrop-blur-md flex items-center justify-between z-10 select-none transition-colors">
      <div className="flex items-center space-x-3 min-w-0">
        {/* Mobile back button */}
        <button
          onClick={() => setIsMobileChatOpen(false)}
          className="md:hidden p-2 -ml-1 rounded-xl text-slate-500 hover:text-[#0F2438] dark:text-[#7E9DB8] dark:hover:text-[#F1F7FB] hover:bg-[#F4F8FB] dark:hover:bg-[#1A2E44] transition"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div onClick={onToggleInspector || onOpenDetails} className="cursor-pointer">
          <Avatar
            src={activeConversation.avatar}
            name={activeConversation.name}
            size="md"
            isGroup={isGroup}
            isOnline={isOnline}
            showStatus={!isGroup}
          />
        </div>

        <div onClick={onToggleInspector || onOpenDetails} className="cursor-pointer min-w-0">
          <h2 className="text-sm sm:text-base font-black text-[#0F2438] dark:text-[#F1F7FB] truncate">
            {activeConversation.name}
          </h2>
          <div className="text-xs text-slate-500 dark:text-[#7E9DB8] flex items-center space-x-1 truncate font-medium">
            {renderSubtitle()}
          </div>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center space-x-1 sm:space-x-1.5 relative">
        {/* Wallpaper selector button */}
        <div className="relative" ref={wallpaperMenuRef}>
          <button
            onClick={() => setIsWallpaperMenuOpen(!isWallpaperMenuOpen)}
            title="Customize chat wallpaper and designs"
            className={`p-2 rounded-xl transition cursor-pointer flex items-center space-x-1.5 ${
              isWallpaperMenuOpen
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-800 shadow-xs'
                : 'text-slate-500 hover:text-[#0F2438] dark:text-[#7E9DB8] dark:hover:text-[#F1F7FB] hover:bg-[#F4F8FB] dark:hover:bg-[#1A2E44]'
            }`}
          >
            <Palette className="w-4 h-4" />
          </button>

          {/* Simple Wallpaper Dropdown */}
          {isWallpaperMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-52 rounded-2xl bg-white/95 dark:bg-[#0C1927]/95 border border-[#E2EDF3] dark:border-[#1B324B] shadow-xl backdrop-blur-xl p-2 z-50 animate-slide-up">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 border-b border-slate-100 dark:border-slate-800/80 mb-1">
                Background Design
              </div>
              <div className="space-y-0.5">
                {WALLPAPER_OPTIONS.map((opt) => {
                  const isSelected = wallpaperVariant === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        if (onChangeWallpaper) onChangeWallpaper(opt.id);
                        setIsWallpaperMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-xl text-xs flex items-center justify-between transition cursor-pointer ${
                        isSelected
                          ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 font-bold'
                          : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100/70 dark:hover:bg-[#14263B]'
                      }`}
                    >
                      <div>
                        <div className="font-semibold">{opt.name}</div>
                        <div className="text-[10px] text-slate-400 dark:text-slate-500 font-normal">
                          {opt.desc}
                        </div>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* AI Assistant Toggle Button */}
        {onToggleAI && (
          <button
            onClick={onToggleAI}
            title="Open E-Talk AI Assistant"
            className={`px-2.5 py-2 rounded-xl transition cursor-pointer flex items-center space-x-1 text-xs font-bold ${
              isAIOpen
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 border border-teal-200 dark:border-teal-800 shadow-xs'
                : 'text-slate-500 hover:text-teal-600 dark:text-[#7E9DB8] dark:hover:text-teal-400 hover:bg-[#F4F8FB] dark:hover:bg-[#1A2E44]'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span className="hidden sm:inline">AI</span>
          </button>
        )}

        <button
          onClick={onToggleSearch}
          title="Search in conversation"
          className={`p-2 rounded-xl transition cursor-pointer ${
            isSearchOpen
              ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800'
              : 'text-slate-500 hover:text-[#0F2438] dark:text-[#7E9DB8] dark:hover:text-[#F1F7FB] hover:bg-[#F4F8FB] dark:hover:bg-[#1A2E44]'
          }`}
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Toggle Context Inspector Button */}
        <button
          onClick={onToggleInspector}
          title="Toggle Details Inspector"
          className={`p-2 rounded-xl transition cursor-pointer ${
            isInspectorOpen
              ? 'bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400 border border-brand-200 dark:border-brand-800'
              : 'text-slate-500 hover:text-[#0F2438] dark:text-[#7E9DB8] dark:hover:text-[#F1F7FB] hover:bg-[#F4F8FB] dark:hover:bg-[#1A2E44]'
          }`}
        >
          <PanelRight className="w-4 h-4" />
        </button>

        {/* Delete Conversation Button */}
        <button
          onClick={() => {
            if (window.confirm(`Are you sure you want to delete this chat with "${activeConversation.name}"? All messages will be permanently removed.`)) {
              deleteConversation(activeConversation.id);
            }
          }}
          title="Delete this conversation"
          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition cursor-pointer"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
