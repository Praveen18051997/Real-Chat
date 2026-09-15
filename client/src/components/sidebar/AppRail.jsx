import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useAuth, isDemoUser } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useTheme } from '../../context/ThemeContext';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import { ETalkLogo } from '../common/ETalkLogo';
import {
  MessageSquare,
  Users,
  User,
  Sparkles,
  Plus,
  Moon,
  Sun,
  LogOut,
  ArrowRightLeft,
  UserCheck
} from 'lucide-react';

export const AppRail = ({
  activeTab,
  setActiveTab,
  onOpenNewChat,
  onOpenNewGroup
}) => {
  const { user, availableUsers, switchUser, logout } = useAuth();
  const { conversations } = useChat();
  const { theme, toggleTheme } = useTheme();
  const { connectionState, isUserOnline } = useSocket();

  const [showPlusMenu, setShowPlusMenu] = useState(false);
  const [showUserSwitcher, setShowUserSwitcher] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const plusMenuRef = useRef(null);
  const userSwitcherRef = useRef(null);
  const profileMenuRef = useRef(null);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (plusMenuRef.current && !plusMenuRef.current.contains(e.target)) {
        setShowPlusMenu(false);
      }
      if (userSwitcherRef.current && !userSwitcherRef.current.contains(e.target)) {
        setShowUserSwitcher(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalUnread = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  const switcherUsers = useMemo(() => {
    const demo = availableUsers.filter((u) => isDemoUser(u));
    const registered = availableUsers.filter((u) => !isDemoUser(u));
    return [...demo, ...registered];
  }, [availableUsers]);

  const navItems = [
    { id: 'all', label: 'All Chats', icon: MessageSquare, badge: totalUnread },
    { id: 'direct', label: 'Direct Messages', icon: User },
    { id: 'groups', label: 'Channels & Groups', icon: Users },
    { id: 'unread', label: 'Unread Only', icon: Sparkles, badge: totalUnread > 0 ? totalUnread : null }
  ];

  return (
    <aside className="w-[72px] h-full flex flex-col items-center justify-between py-4 bg-[#09131D] text-slate-300 border-r border-[#1B324B] select-none flex-shrink-0 z-30">
      {/* Top: Logo & Navigation Tabs */}
      <div className="flex flex-col items-center space-y-6 w-full">
        {/* Brand Monogram Emblem */}
        <div className="relative group cursor-pointer" title="E-Talk">
          <ETalkLogo size="md" className="transition transform group-hover:scale-105" />
        </div>

        {/* Navigation Rail Items */}
        <nav className="flex flex-col items-center space-y-2 w-full px-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={item.label}
                className={`relative group w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                  isActive
                    ? 'nordic-gradient text-white shadow-teal'
                    : 'text-slate-400 hover:text-white hover:bg-[#142436]'
                }`}
              >
                <Icon className="w-5 h-5 transition-transform group-hover:scale-110" />

                {/* Badge if present */}
                {item.badge > 0 && !isActive && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 nordic-gradient text-white text-[10px] font-extrabold rounded-full flex items-center justify-center border-2 border-[#09131D] shadow-teal">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}

                {/* Left Active Glow Indicator */}
                {isActive && (
                  <span className="absolute -left-2 w-1.5 h-6 bg-brand-400 rounded-r-full shadow-teal" />
                )}
              </button>
            );
          })}

          {/* Divider */}
          <div className="w-8 h-px bg-[#1B324B] my-2" />

          {/* Quick (+) Action Button */}
          <div className="relative" ref={plusMenuRef}>
            <button
              onClick={() => setShowPlusMenu(!showPlusMenu)}
              title="New Conversation or Group"
              className="w-12 h-12 rounded-2xl border border-dashed border-brand-500/50 text-brand-400 hover:text-white hover:border-brand-400 hover:bg-brand-600/20 flex items-center justify-center transition group transform hover:rotate-90 duration-300"
            >
              <Plus className="w-5 h-5" />
            </button>

            {/* Plus Dropdown Menu */}
            {showPlusMenu && (
              <div className="absolute left-14 top-0 w-52 bg-[#0C1824] border border-[#1B324B] rounded-2xl shadow-2xl p-1.5 z-50 animate-slide-up text-xs">
                <button
                  onClick={() => {
                    setShowPlusMenu(false);
                    onOpenNewChat();
                  }}
                  className="w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-xl hover:bg-brand-600/20 text-slate-200 hover:text-white transition text-left"
                >
                  <User className="w-4 h-4 text-brand-400" />
                  <span className="font-semibold">New Direct Chat</span>
                </button>
                <button
                  onClick={() => {
                    setShowPlusMenu(false);
                    onOpenNewGroup();
                  }}
                  className="w-full flex items-center space-x-2.5 px-3 py-2.5 rounded-xl hover:bg-brand-600/20 text-slate-200 hover:text-white transition text-left"
                >
                  <Users className="w-4 h-4 text-brand-400" />
                  <span className="font-semibold">Create Team Group</span>
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>

      {/* Bottom: Tools & Profile Dock */}
      <div className="flex flex-col items-center space-y-3 w-full px-2">
        {/* Fast User Switcher Popover */}
        <div className="relative" ref={userSwitcherRef}>
          <button
            onClick={() => setShowUserSwitcher(!showUserSwitcher)}
            title="Fast Demo Switcher"
            className="w-10 h-10 rounded-xl bg-[#142436] hover:bg-[#1A2E44] text-brand-400 hover:text-brand-300 border border-[#1B324B] flex items-center justify-center transition"
          >
            <ArrowRightLeft className="w-4 h-4" />
          </button>

          {showUserSwitcher && (
            <div className="absolute left-14 bottom-0 w-64 bg-[#0C1824] border border-[#1B324B] rounded-2xl shadow-2xl p-2 z-50 animate-slide-up">
              <div className="px-3 py-1.5 border-b border-[#1B324B] mb-1">
                <p className="text-[11px] uppercase tracking-wider font-extrabold text-transparent bg-clip-text nordic-text-gradient">
                  Demo Fast Switcher
                </p>
                <p className="text-[11px] text-slate-400">
                  Switch persona to test real-time WebSockets
                </p>
              </div>
              <div className="max-h-56 overflow-y-auto space-y-0.5">
                {switcherUsers.map((u) => {
                  const isCurrent = u.id === user?.id || u.email?.toLowerCase() === user?.email?.toLowerCase();
                  const online = isUserOnline(u.id);
                  return (
                    <button
                      key={u.id || u.email}
                      onClick={() => {
                        switchUser(u.id);
                        setShowUserSwitcher(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left transition text-xs ${
                        isCurrent
                          ? 'bg-brand-600/30 text-brand-200 font-bold border border-brand-500/40'
                          : 'hover:bg-[#142436] text-slate-300 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <Avatar src={u.avatar} name={u.name} size="xs" isOnline={online} showStatus={true} />
                        <span className="truncate">{u.name}</span>
                      </div>
                      {isCurrent && <UserCheck className="w-3.5 h-3.5 text-brand-400 flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          className="w-10 h-10 rounded-xl bg-[#142436] hover:bg-[#1A2E44] text-slate-300 hover:text-white border border-[#1B324B] flex items-center justify-center transition"
        >
          {theme === 'dark' ? (
            <Sun className="w-4 h-4 text-amber-400" />
          ) : (
            <Moon className="w-4 h-4 text-brand-400" />
          )}
        </button>

        {/* User Profile Avatar & Menu */}
        <div className="relative pt-1 border-t border-[#1B324B] w-full flex justify-center" ref={profileMenuRef}>
          <button
            onClick={() => setShowProfileMenu(!showProfileMenu)}
            title={`${user?.name || 'Account'} (${connectionState})`}
            className="relative cursor-pointer transition transform hover:scale-105"
          >
            <Avatar
              src={user?.avatar}
              name={user?.name || 'Me'}
              size="sm"
              isOnline={connectionState === 'connected'}
              showStatus={true}
            />
          </button>

          {/* Profile Dropdown */}
          {showProfileMenu && (
            <div className="absolute left-14 bottom-0 w-60 bg-[#0C1824] border border-[#1B324B] rounded-2xl shadow-2xl p-2 z-50 animate-slide-up text-xs">
              <div className="px-3 py-2 border-b border-[#1B324B] mb-1">
                <p className="font-bold text-white truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                <div className="flex items-center space-x-1.5 mt-1 text-[10px] text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Online via WebSocket</span>
                </div>
              </div>
              <button
                onClick={() => {
                  setShowProfileMenu(false);
                  logout();
                }}
                className="w-full flex items-center space-x-2 px-3 py-2 rounded-xl text-rose-400 hover:bg-rose-500/10 transition text-left font-semibold"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
