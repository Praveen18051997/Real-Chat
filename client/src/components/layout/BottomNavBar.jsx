import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Users,
  User,
  BellRing,
  Plus,
  UserPlus,
  UsersRound,
  X
} from 'lucide-react';

export const BottomNavBar = ({
  activeTab,
  setActiveTab,
  unreadTotal = 0,
  onOpenNewChat,
  onOpenNewGroup
}) => {
  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const plusMenuRef = useRef(null);

  // Close plus menu on outside tap
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target)) {
        setShowPlusMenu(false);
      }
    };
    if (showPlusMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showPlusMenu]);

  const tabs = [
    { id: 'all', label: 'Chats', icon: MessageSquare },
    { id: 'direct', label: 'Direct', icon: User },
    // Center action button handled separately
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'unread', label: 'Unread', icon: BellRing, badge: unreadTotal }
  ];

  return (
    <div className="relative w-full select-none">
      {/* Popover Quick-Launch Menu for Center '+' Button */}
      {showPlusMenu && (
        <div
          ref={plusMenuRef}
          className="absolute bottom-16 left-1/2 -translate-x-1/2 w-64 bg-white/95 dark:bg-[#0F1D2C]/95 backdrop-blur-xl border border-slate-200/90 dark:border-[#1B324B] rounded-2xl shadow-island-dark p-2 z-50 animate-slide-up space-y-1"
        >
          <div className="flex items-center justify-between px-2.5 py-1 border-b border-slate-100 dark:border-[#1B324B]">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400">
              Start Conversation
            </span>
            <button
              onClick={() => setShowPlusMenu(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => {
              setShowPlusMenu(false);
              onOpenNewChat();
            }}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A2E44] active:scale-98 transition text-left"
          >
            <div className="p-1.5 rounded-lg bg-teal-50 dark:bg-teal-950/70 text-brand-600 dark:text-brand-400">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">New Direct Chat</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">Message a peer directly</p>
            </div>
          </button>

          <button
            onClick={() => {
              setShowPlusMenu(false);
              onOpenNewGroup();
            }}
            className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A2E44] active:scale-98 transition text-left"
          >
            <div className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/70 text-glacier-500">
              <UsersRound className="w-4 h-4" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100">New Group Channel</p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-normal">Collaborate with multiple peers</p>
            </div>
          </button>
        </div>
      )}

      {/* Floating Bottom Navigation Bar */}
      <nav className="h-16 px-2 py-1 bg-white/95 dark:bg-[#09131D]/95 backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-[#1B324B] shadow-bento flex items-center justify-around gap-1 transition-colors flex-shrink-0">
        {/* Tab 1: Chats (All) */}
        {(() => {
          const tab = tabs[0];
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 h-full flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-slate-500 dark:text-[#7E9DB8] hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-teal-50 dark:bg-teal-950/60' : ''}`}>
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-brand-600 dark:text-brand-400' : ''}`} />
              </div>
              <span className="leading-none mt-0.5">{tab.label}</span>
            </button>
          );
        })()}

        {/* Tab 2: Direct */}
        {(() => {
          const tab = tabs[1];
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 h-full flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-slate-500 dark:text-[#7E9DB8] hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-teal-50 dark:bg-teal-950/60' : ''}`}>
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-brand-600 dark:text-brand-400' : ''}`} />
              </div>
              <span className="leading-none mt-0.5">{tab.label}</span>
            </button>
          );
        })()}

        {/* Center Primary Action: + New Chat/Group Button */}
        <div className="flex-shrink-0 px-1.5 flex items-center justify-center">
          <button
            onClick={() => setShowPlusMenu(!showPlusMenu)}
            title="Create New Conversation"
            className={`w-10 h-10 rounded-full flex items-center justify-center nordic-gradient text-white shadow-teal transition-all transform active:scale-90 ${
              showPlusMenu ? 'rotate-45 scale-105' : 'hover:scale-105'
            }`}
          >
            <Plus className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Tab 3: Groups */}
        {(() => {
          const tab = tabs[2];
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 h-full flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-slate-500 dark:text-[#7E9DB8] hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className={`p-1 rounded-lg transition-colors ${isActive ? 'bg-teal-50 dark:bg-teal-950/60' : ''}`}>
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-brand-600 dark:text-brand-400' : ''}`} />
              </div>
              <span className="leading-none mt-0.5">{tab.label}</span>
            </button>
          );
        })()}

        {/* Tab 4: Unread */}
        {(() => {
          const tab = tabs[3];
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 h-full flex flex-col items-center justify-center py-1 px-1 rounded-xl text-[10px] font-semibold transition-all active:scale-95 relative ${
                isActive
                  ? 'text-brand-600 dark:text-brand-400 font-bold'
                  : 'text-slate-500 dark:text-[#7E9DB8] hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <div className={`p-1 rounded-lg transition-colors relative ${isActive ? 'bg-teal-50 dark:bg-teal-950/60' : ''}`}>
                <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-brand-600 dark:text-brand-400' : ''}`} />
                {tab.badge > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[15px] h-3.5 px-0.5 rounded-full text-[8px] font-black nordic-gradient text-white flex items-center justify-center shadow-xs">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span className="leading-none mt-0.5">{tab.label}</span>
            </button>
          );
        })()}
      </nav>
    </div>
  );
};
