import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { ChatHeader } from './ChatHeader';
import { MessageSearch } from './MessageSearch';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { AIAssistantDrawer } from './AIAssistantDrawer';
import { ImageLightboxModal } from '../modals/ImageLightboxModal';
import { GroupDetailsModal } from '../modals/GroupDetailsModal';
import { ETalkLogo } from '../common/ETalkLogo';
import { ChatWallpaper } from './ChatWallpaper';
import {
  MessageSquare,
  MessageSquarePlus,
  Users,
  Sparkles,
  Shield,
  Zap,
  Radio,
  ArrowRight,
  Send,
  Compass
} from 'lucide-react';

export const ChatArea = ({
  isInspectorOpen,
  onToggleInspector,
  onOpenNewChat,
  onOpenNewGroup
}) => {
  const { user, availableUsers } = useAuth();
  const { isUserOnline } = useSocket();
  const {
    activeConversation,
    currentMessages,
    conversations,
    selectConversation,
    createConversation
  } = useChat();

  const [wallpaperVariant, setWallpaperVariant] = useState(() => {
    return localStorage.getItem('etalk_chat_wallpaper') || 'dots';
  });

  const handleWallpaperChange = (variant) => {
    setWallpaperVariant(variant);
    try {
      localStorage.setItem('etalk_chat_wallpaper', variant);
    } catch (e) {
      // ignore
    }
  };

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);

  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [lightboxImg, setLightboxImg] = useState(null);
  const [isAIOpen, setIsAIOpen] = useState(false);
  const [aiDraftReply, setAiDraftReply] = useState(null);

  // Available teammates to start quick conversation with
  const otherUsers = useMemo(() => {
    return (availableUsers || []).filter(
      (u) => u.id !== user?.id && u.email?.toLowerCase().trim() !== user?.email?.toLowerCase().trim()
    );
  }, [availableUsers, user?.id, user?.email]);

  const handleStartTeammateChat = async (targetUser) => {
    try {
      const existing = (conversations || []).find(
        (c) => c.type === 'direct' && c.participants?.includes(targetUser.id)
      );
      if (existing) {
        selectConversation(existing.id);
        return;
      }
      const newConv = await createConversation({
        type: 'direct',
        participants: [user.id, targetUser.id]
      });
      if (newConv?.id) {
        selectConversation(newConv.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Search matches within active conversation
  const searchMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = searchQuery.toLowerCase().trim();
    return currentMessages.filter(
      (m) => !m.isDeleted && m.content && m.content.toLowerCase().includes(q)
    );
  }, [currentMessages, searchQuery]);

  const handlePrevMatch = () => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex((prev) => (prev > 0 ? prev - 1 : searchMatches.length - 1));
  };

  const handleNextMatch = () => {
    if (searchMatches.length === 0) return;
    setCurrentMatchIndex((prev) => (prev < searchMatches.length - 1 ? prev + 1 : 0));
  };

  const highlightedMsgId =
    searchMatches.length > 0 && searchMatches[currentMatchIndex]
      ? searchMatches[currentMatchIndex].id
      : null;

  if (!activeConversation) {
    return (
      <div className="flex-1 flex flex-col items-center p-4 sm:p-6 md:p-8 bg-white/95 dark:bg-[#0C1927] rounded-3xl border border-[#E2EDF3] dark:border-[#172D45] shadow-bento text-center select-none bento-bg-mesh transition-colors h-full overflow-y-auto overflow-x-hidden relative">
        {/* Glowing ambient background orbs */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-teal-500/10 dark:bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-cyan-500/10 dark:bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-xl w-full space-y-5 sm:space-y-6 z-10 my-auto py-4 sm:py-6">
          {/* Logo with Glow Ring */}
          <div className="relative mx-auto flex items-center justify-center transform hover:scale-105 transition duration-300">
            <div className="p-3 rounded-2xl bg-teal-500/10 dark:bg-teal-500/15 border border-teal-500/30 shadow-teal">
              <ETalkLogo size="md" />
            </div>
          </div>

          {/* Welcome Titles */}
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/10 dark:bg-teal-500/20 border border-teal-500/30 text-teal-700 dark:text-teal-300 text-xs font-bold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Welcome to E-Talk</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#0F2438] dark:text-[#F1F7FB]">
              Hello, <span className="nordic-text-gradient">{user?.name || 'Explorer'}</span>! 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-[#8BA7C2] leading-relaxed max-w-md mx-auto font-medium">
              No chat is selected yet. Pick a conversation from the sidebar to view messages, or start a new conversation below.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            {onOpenNewChat && (
              <button
                type="button"
                onClick={onOpenNewChat}
                className="py-2.5 px-4 rounded-2xl nordic-gradient-btn text-white text-xs font-bold shadow-teal flex items-center space-x-2 transition transform hover:-translate-y-0.5 cursor-pointer"
              >
                <MessageSquarePlus className="w-4 h-4" />
                <span>Start New Chat</span>
              </button>
            )}
            {onOpenNewGroup && (
              <button
                type="button"
                onClick={onOpenNewGroup}
                className="py-2.5 px-4 rounded-2xl bg-white dark:bg-[#132538] border border-slate-200 dark:border-[#1E3B5A] text-slate-700 dark:text-slate-200 hover:border-teal-500 text-xs font-bold flex items-center space-x-2 transition transform hover:-translate-y-0.5 cursor-pointer shadow-2xs"
              >
                <Users className="w-4 h-4 text-teal-500" />
                <span>Create Group</span>
              </button>
            )}
          </div>

          {/* Feature Highlights Bento Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left pt-2">
            <div className="p-4 rounded-2xl bg-[#F6F9FC] dark:bg-[#102235] border border-[#E2EDF3] dark:border-[#183452] shadow-2xs hover:border-teal-500/50 transition group">
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400 w-fit mb-2 group-hover:scale-110 transition">
                <Zap className="w-4 h-4" />
              </div>
              <p className="text-xs font-bold text-[#0F2438] dark:text-[#F1F7FB]">Instant Delivery</p>
              <p className="text-[11px] text-slate-500 dark:text-[#7E9DB8] font-medium mt-0.5 leading-snug">
                Sub-millisecond WebSocket delivery with zero-lag optimistic sync.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F9FC] dark:bg-[#102235] border border-[#E2EDF3] dark:border-[#183452] shadow-2xs hover:border-cyan-500/50 transition group">
              <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 w-fit mb-2 group-hover:scale-110 transition">
                <Radio className="w-4 h-4" />
              </div>
              <p className="text-xs font-bold text-[#0F2438] dark:text-[#F1F7FB]">Presence Radar</p>
              <p className="text-[11px] text-slate-500 dark:text-[#7E9DB8] font-medium mt-0.5 leading-snug">
                Live teammate online indicators and real-time typing events.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-[#F6F9FC] dark:bg-[#102235] border border-[#E2EDF3] dark:border-[#183452] shadow-2xs hover:border-emerald-500/50 transition group">
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 w-fit mb-2 group-hover:scale-110 transition">
                <Shield className="w-4 h-4" />
              </div>
              <p className="text-xs font-bold text-[#0F2438] dark:text-[#F1F7FB]">Secure & Private</p>
              <p className="text-[11px] text-slate-500 dark:text-[#7E9DB8] font-medium mt-0.5 leading-snug">
                Multi-account switching and verified token session security.
              </p>
            </div>
          </div>

          {/* Quick Connect Teammates */}
          {otherUsers.length > 0 && (
            <div className="pt-2 border-t border-slate-200/80 dark:border-[#162F4A]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-3">
                Quick Start With Teammates
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {otherUsers.slice(0, 5).map((teammate) => {
                  const online = isUserOnline(teammate.id);
                  return (
                    <button
                      key={teammate.id}
                      type="button"
                      onClick={() => handleStartTeammateChat(teammate)}
                      className="flex items-center space-x-2 py-1.5 px-3 rounded-2xl bg-white dark:bg-[#112336] border border-slate-200 dark:border-[#1D3855] hover:border-teal-500 hover:bg-teal-50/50 dark:hover:bg-[#162D44] transition cursor-pointer text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-2xs group"
                    >
                      <div className="relative">
                        <img
                          src={teammate.avatar}
                          alt={teammate.name}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        {online && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-1 ring-white dark:ring-[#112336]" />
                        )}
                      </div>
                      <span>{teammate.name.split(' ')[0]}</span>
                      <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-teal-500 transition-transform group-hover:translate-x-0.5" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Real-time status badge */}
          <div className="flex items-center justify-center space-x-2 text-[11px] text-slate-600 dark:text-slate-400 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>WebSocket Engine Online • Sub-millisecond latency ready</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex h-full gap-3 min-w-0 overflow-hidden">
      <div className="flex-1 flex flex-col h-full min-w-0 bg-white dark:bg-[#0F1D2C] rounded-2xl border border-[#E2EDF3] dark:border-[#1B324B] shadow-bento overflow-hidden transition-colors relative">
        {/* Header */}
        <ChatHeader
          isSearchOpen={isSearchOpen}
          onToggleSearch={() => {
            setIsSearchOpen(!isSearchOpen);
            if (isSearchOpen) setSearchQuery('');
          }}
          onOpenDetails={() => setIsDetailsOpen(true)}
          isInspectorOpen={isInspectorOpen}
          onToggleInspector={onToggleInspector}
          isAIOpen={isAIOpen}
          onToggleAI={() => setIsAIOpen((prev) => !prev)}
          wallpaperVariant={wallpaperVariant}
          onChangeWallpaper={handleWallpaperChange}
        />

        {/* In-Chat Message Search */}
        {isSearchOpen && (
          <MessageSearch
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              setCurrentMatchIndex(0);
            }}
            matchCount={searchMatches.length}
            currentIndex={currentMatchIndex}
            onPrevMatch={handlePrevMatch}
            onNextMatch={handleNextMatch}
            onClose={() => {
              setIsSearchOpen(false);
              setSearchQuery('');
            }}
          />
        )}

        {/* Messages Canvas Stage with Custom Wallpaper */}
        <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
          <ChatWallpaper variant={wallpaperVariant} />
          <MessageList
            messages={currentMessages}
            searchHighlightId={highlightedMsgId}
            onImageClick={(url, name) => setLightboxImg({ url, name })}
          />
        </div>

        {/* Message Input Box */}
        <MessageInput
          draftText={aiDraftReply}
          onDraftConsumed={() => setAiDraftReply(null)}
        />

        {/* Modals */}
        <ImageLightboxModal
          isOpen={!!lightboxImg}
          src={lightboxImg?.url}
          alt={lightboxImg?.name}
          onClose={() => setLightboxImg(null)}
        />

        <GroupDetailsModal
          isOpen={isDetailsOpen}
          conversation={activeConversation}
          onClose={() => setIsDetailsOpen(false)}
        />
      </div>

      {/* AI Assistant Drawer */}
      {isAIOpen && (
        <AIAssistantDrawer
          conversation={activeConversation}
          onClose={() => setIsAIOpen(false)}
          onInsertReply={(text) => setAiDraftReply(text)}
        />
      )}
    </div>
  );
};
