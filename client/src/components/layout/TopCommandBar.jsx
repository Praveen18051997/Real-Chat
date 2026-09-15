import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAuth, isDemoUser } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { useTheme } from '../../context/ThemeContext';
import { Avatar } from '../common/Avatar';
import { ETalkLogo } from '../common/ETalkLogo';
import {
  MessageSquare,
  Users,
  User,
  BellRing,
  Plus,
  ArrowRightLeft,
  Sun,
  Moon,
  LogOut,
  Radio,
  ChevronDown,
  UserCheck,
  CheckCircle2,
  Sparkles
} from 'lucide-react';

export const TopCommandBar = ({
  activeTab,
  setActiveTab,
  onOpenNewChat,
  onOpenNewGroup
}) => {
  const { user, availableUsers, switchUser, logout } = useAuth();
  const { conversations, selectConversation, createConversation, unreadTotal } = useChat();
  const { connectionState, isUserOnline } = useSocket();
  const { theme, toggleTheme } = useTheme();

  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showDemoMenu, setShowDemoMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const plusMenuRef = useRef(null);
  const demoMenuRef = useRef(null);
  const profileMenuRef = useRef(null);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target)) {
        setShowPlusMenu(false);
      }
      if (demoMenuRef.current && !demoMenuRef.current.contains(e.target)) {
        setShowDemoMenu(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const switcherUsers = useMemo(() => {
    const demo = availableUsers.filter((u) => isDemoUser(u));
    const registered = availableUsers.filter((u) => !isDemoUser(u));
    return [...demo, ...registered];
  }, [availableUsers]);

  const otherUsers = useMemo(() => {
    return availableUsers.filter(
      (u) => u.id !== user?.id && u.email?.toLowerCase() !== user?.email?.toLowerCase()
    );
  }, [availableUsers, user?.id, user?.email]);
  const onlineOtherUsers = otherUsers.filter((u) => isUserOnline(u.id));
  const onlineCount = onlineOtherUsers.length;

  const handleStartDirectChat = async (targetUser) => {
    const existing = conversations.find(
      (c) => c.type === 'direct' && c.participantIds?.includes(targetUser.id)
    );
    if (existing) {
      selectConversation(existing.id);
    } else {
      try {
        const newConv = await createConversation({
          type: 'direct',
          participants: [user.id, targetUser.id]
        });
        if (newConv) selectConversation(newConv.id);
      } catch (err) {
        console.error('Failed to create direct conversation:', err);
      }
    }
  };

  const handleSwitchDemoUser = async (targetId) => {
    if (targetId === user?.id) {
      setShowDemoMenu(false);
      return;
    }
    try {
      await switchUser(targetId);
      setShowDemoMenu(false);
    } catch (err) {
      console.error(err);
    }
  };

  const navTabs = [
    { id: 'all', label: 'All Chats', icon: MessageSquare },
    { id: 'direct', label: 'Direct', icon: User },
    { id: 'groups', label: 'Groups', icon: Users },
    { id: 'unread', label: 'Unread', icon: BellRing, badge: unreadTotal }
  ];

  return (
    <header className="h-14 sm:h-16 px-2.5 sm:px-4 command-deck bg-white/95 dark:bg-[#09131D] backdrop-blur-md rounded-2xl border border-slate-200/80 dark:border-[#1B324B] shadow-bento flex items-center justify-between gap-2 sm:gap-3 select-none flex-shrink-0 z-30 transition-colors">
      {/* Left: Brand Monogram */}
      <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
        <div className="relative group cursor-pointer" title="E-Talk">
          <ETalkLogo size="md" className="transition-transform group-hover:scale-105" />
        </div>

        <div className="block">
          <span className="font-black text-base sm:text-lg tracking-tight nordic-text-gradient block leading-none">
            E-Talk
          </span>
          <p className="hidden sm:block text-[10px] text-slate-500 dark:text-[#7E9DB8] font-medium leading-none mt-1">Connect and Collaborate</p>
        </div>
      </div>

      {/* Center Left: Teammate Live Radar Carousel */}
      <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 radar-pill bg-slate-50/80 dark:bg-[#142436] rounded-xl border border-slate-200/60 dark:border-[#1B324B] max-w-xs lg:max-w-sm overflow-hidden">
        <div className="flex items-center space-x-1.5 text-[10px] font-bold uppercase tracking-wider flex-shrink-0">
          <Radio className={`w-3.5 h-3.5 ${onlineCount > 0 ? 'text-emerald-500 animate-pulse' : 'text-slate-400'}`} />
          <span className={onlineCount > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500 dark:text-slate-400'}>
            Radar
          </span>
          <span className={`px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
            onlineCount > 0
              ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
              : 'bg-slate-200/70 dark:bg-[#1B324B] text-slate-500 dark:text-slate-400'
          }`}>
            {onlineCount}
          </span>
        </div>

        {onlineCount > 0 ? (
          <div className="flex items-center space-x-1.5 overflow-x-auto scrollbar-none py-0.5 pl-1">
            {onlineOtherUsers.map((target) => (
              <button
                key={target.id}
                onClick={() => handleStartDirectChat(target)}
                title={`${target.name} (Online) - Click to chat`}
                className="relative flex-shrink-0 group focus:outline-none"
              >
                <Avatar
                  src={target.avatar}
                  name={target.name}
                  size="xs"
                  className="ring-2 ring-emerald-500 ring-offset-1 ring-offset-white dark:ring-offset-[#09131D] transition-transform duration-150 group-hover:scale-110"
                />
              </button>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium pl-1 truncate">
            No peers online
          </span>
        )}
      </div>

      {/* Center Right: Segmented Filter Switcher (Desktop Only - Mobile moves to bottom nav) */}
      <nav className="hidden md:flex items-center nav-switcher bg-slate-100/90 dark:bg-[#142436] p-1 rounded-xl border border-slate-200/50 dark:border-[#1B324B]">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isActive
                  ? 'nordic-gradient text-white shadow-teal'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/50 dark:hover:bg-[#1A2E44]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : ''}`} />
              <span className="hidden sm:inline">{tab.label}</span>
              {tab.badge > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold nordic-gradient text-white shadow-teal">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Right Controls: New Launcher (Desktop), Demo Switcher, Theme, Profile */}
      <div className="flex items-center space-x-1.5 sm:space-x-2">
        {/* + New Button (Desktop only, mobile has it in BottomNavBar) */}
        <div className="relative hidden md:block" ref={plusMenuRef}>
          <button
            onClick={() => setShowPlusMenu(!showPlusMenu)}
            className="nordic-gradient-btn flex items-center space-x-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold shadow-teal"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">New</span>
          </button>

          {showPlusMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-[#0F1D2C] border border-slate-200 dark:border-[#1B324B] rounded-2xl shadow-bento-dark py-1.5 z-50 animate-slide-up">
              <button
                onClick={() => {
                  setShowPlusMenu(false);
                  onOpenNewChat();
                }}
                className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A2E44] transition text-left"
              >
                <User className="w-4 h-4 text-brand-600 dark:text-brand-400" />
                <span>New Direct Chat</span>
              </button>
              <button
                onClick={() => {
                  setShowPlusMenu(false);
                  onOpenNewGroup();
                }}
                className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A2E44] transition text-left"
              >
                <Users className="w-4 h-4 text-glacier-500" />
                <span>New Group Chat</span>
              </button>
            </div>
          )}
        </div>

        {/* User Switcher */}
        <div className="relative" ref={demoMenuRef}>
          <button
            onClick={() => setShowDemoMenu(!showDemoMenu)}
            title="Switch User Account"
            className="flex items-center space-x-1 p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#142436] dark:hover:bg-[#1A2E44] border border-slate-200/80 dark:border-[#1B324B] text-xs font-medium text-slate-700 dark:text-slate-200 transition cursor-pointer"
          >
            <ArrowRightLeft className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-brand-600 dark:text-brand-400" />
            <span className="hidden lg:inline font-semibold">Switch</span>
            <ChevronDown className="hidden sm:block w-3 h-3 text-slate-400 dark:text-slate-400" />
          </button>

          {showDemoMenu && (
            <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-24px)] bg-white dark:bg-[#0F1D2C] border border-slate-200 dark:border-[#1B324B] rounded-2xl shadow-bento-dark py-2 z-50 animate-slide-up">
              <div className="px-3.5 py-1.5 border-b border-slate-100 dark:border-[#1B324B] mb-1">
                <p className="text-[10px] uppercase font-bold tracking-wider text-brand-600 dark:text-brand-400">
                  DEMO FAST SWITCHER
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-400">
                  Test multi-user live messaging
                </p>
              </div>
              <div className="max-h-72 overflow-y-auto">
                {switcherUsers.map((u) => {
                  const isCurrent = u.id === user?.id || u.email?.toLowerCase() === user?.email?.toLowerCase();
                  const isOnline = isUserOnline(u.id);
                  return (
                    <button
                      key={u.id || u.email}
                      onClick={() => handleSwitchDemoUser(u.id)}
                      className={`w-full flex items-center justify-between px-3 py-2 text-left hover:bg-slate-100 dark:hover:bg-[#1A2E44] text-xs transition ${
                        isCurrent ? 'bg-brand-50 dark:bg-brand-950/60 font-semibold text-brand-700 dark:text-brand-300' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <Avatar src={u.avatar} name={u.name} size="sm" isOnline={isOnline} showStatus={true} />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900 dark:text-slate-100">{u.name}</p>
                          <p className="truncate text-[10px] text-slate-400 dark:text-slate-400">{u.role || u.email}</p>
                        </div>
                      </div>
                      {isCurrent && <UserCheck className="w-4 h-4 text-brand-600 dark:text-brand-400 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Theme Mode Toggle */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-[#142436] dark:hover:bg-[#1A2E44] border border-slate-200/80 dark:border-[#1B324B] text-slate-700 dark:text-slate-200 transition shadow-2xs cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400 animate-fade-in" />
          ) : (
            <Moon className="w-4 h-4 text-brand-600 animate-fade-in" />
          )}
        </button>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileMenuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            className="flex items-center space-x-1.5 p-1 rounded-xl hover:bg-slate-100 dark:hover:bg-[#1A2E44] transition cursor-pointer"
          >
            <Avatar src={user?.avatar} name={user?.name} size="sm" isOnline={true} showStatus={true} />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-24px)] bg-white dark:bg-[#0F1D2C] border border-slate-200 dark:border-[#1B324B] rounded-2xl shadow-bento-dark py-2 z-50 animate-slide-up">
              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-[#1B324B]">
                <p className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-400 dark:text-slate-400 truncate">{user?.email}</p>
              </div>

              <div className="px-3.5 py-2 border-b border-slate-100 dark:border-[#1E293B] text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center justify-between">
                  <span>Status</span>
                  <span className="flex items-center space-x-1 text-brand-600 dark:text-brand-400 font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Active Now</span>
                  </span>
                </div>
              </div>

              <button
                onClick={logout}
                className="w-full flex items-center space-x-2.5 px-3.5 py-2 text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
