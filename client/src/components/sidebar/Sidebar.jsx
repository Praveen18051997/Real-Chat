import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { sortConversationsByRecent } from '../../utils/helpers';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import { ConversationItem } from './ConversationItem';
import { ConversationSkeleton } from '../common/Skeleton';
import { NewChatModal } from '../modals/NewChatModal';
import { NewGroupModal } from '../modals/NewGroupModal';
import { useDebounce } from '../../hooks/useDebounce';
import {
  Search,
  MessageSquarePlus,
  Users,
  X,
  SlidersHorizontal,
  Sparkles,
  Radio,
  Plus
} from 'lucide-react';

export const Sidebar = ({
  activeTab = 'all',
  setActiveTab,
  isNewChatOpen,
  setIsNewChatOpen,
  isNewGroupOpen,
  setIsNewGroupOpen
}) => {
  const { user, availableUsers } = useAuth();
  const {
    conversations,
    activeConversationId,
    selectConversation,
    createConversation,
    loadingConversations
  } = useChat();
  const { isUserOnline } = useSocket();

  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 250);

  // Filter conversations based on tab and debounced search, sorted with most recent chat first
  const filteredConversations = useMemo(() => {
    const list = conversations.filter((c) => {
      // Tab filter
      if (activeTab === 'direct' && c.type !== 'direct') return false;
      if ((activeTab === 'groups' || activeTab === 'group') && c.type !== 'group') return false;
      if (activeTab === 'unread' && (!c.unreadCount || c.unreadCount === 0)) return false;

      // Search filter
      if (debouncedSearch.trim()) {
        const query = debouncedSearch.toLowerCase().trim();
        const nameMatch = c.name?.toLowerCase().includes(query);
        const snippetMatch = c.lastMessage?.content?.toLowerCase().includes(query);
        return nameMatch || snippetMatch;
      }

      return true;
    });

    // Recent chat should always come first
    return sortConversationsByRecent(list);
  }, [conversations, activeTab, debouncedSearch]);

  const otherUsers = useMemo(() => {
    return availableUsers.filter(
      (u) => u.id !== user?.id && u.email?.toLowerCase() !== user?.email?.toLowerCase()
    );
  }, [availableUsers, user?.id, user?.email]);

  const onlineTeammates = useMemo(() => {
    return otherUsers.filter((u) => isUserOnline(u.id));
  }, [otherUsers, isUserOnline]);

  const handleStartTeammateChat = async (targetUser) => {
    try {
      const conv = await createConversation({
        type: 'direct',
        participants: [user.id, targetUser.id]
      });
      if (conv?.id) {
        selectConversation(conv.id);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getSectionTitle = () => {
    switch (activeTab) {
      case 'direct':
        return 'Direct Messages';
      case 'group':
      case 'groups':
        return 'Team Channels';
      case 'unread':
        return 'Unread Messages';
      default:
        return 'All Discussions';
    }
  };

  return (
    <aside className="w-full md:w-80 lg:w-[320px] xl:w-[340px] h-full min-h-0 flex flex-col bg-white dark:bg-[#0C1824] rounded-2xl border border-slate-200/80 dark:border-[#1B324B] shadow-bento transition-colors select-none md:flex-shrink-0 overflow-hidden">
      {/* Top Feed Header */}
      <div className="p-3.5 pb-2 flex items-center justify-between border-b border-slate-100 dark:border-[#1B324B]">
        <div className="flex items-center space-x-2 min-w-0">
          <h2 className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">
            {getSectionTitle()}
          </h2>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 dark:bg-brand-950/70 text-brand-700 dark:text-brand-300 border border-brand-200/60 dark:border-brand-800/50">
            {filteredConversations.length}
          </span>
        </div>

        {/* Quick actions */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => setIsNewChatOpen(true)}
            title="Start New Chat"
            className="p-1.5 rounded-xl text-slate-500 hover:text-brand-600 hover:bg-brand-50/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#1A2E44] transition"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setIsNewGroupOpen(true)}
            title="Create Team Group"
            className="p-1.5 rounded-xl text-slate-500 hover:text-brand-600 hover:bg-brand-50/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-[#1A2E44] transition"
          >
            <Users className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="px-3.5 py-2.5">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 dark:text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter discussions or keywords…"
            className="w-full bg-slate-100/80 dark:bg-[#0F1D2C] border border-slate-200/70 dark:border-[#1B324B] rounded-xl py-2 pl-8 pr-12 text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 focus:bg-white dark:focus:bg-[#0F1D2C] transition shadow-2xs"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[9px] font-bold text-slate-400 dark:text-slate-400 border border-slate-200 dark:border-[#1B324B] px-1.5 py-0.5 rounded-md">
              ⌘K
            </span>
          )}
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto px-2.5 py-1 space-y-1">
        {loadingConversations && conversations.length === 0 ? (
          <>
            <ConversationSkeleton />
            <ConversationSkeleton />
            <ConversationSkeleton />
            <ConversationSkeleton />
          </>
        ) : filteredConversations.length === 0 ? (
          <div className="text-center py-14 px-4 text-slate-400 dark:text-dark-muted">
            <div className="w-12 h-12 rounded-2xl bg-brand-50 dark:bg-dark-card mx-auto flex items-center justify-center text-brand-600 dark:text-brand-400 mb-3 border border-brand-100 dark:border-dark-border">
              <Sparkles className="w-5 h-5" />
            </div>
            <p className="text-xs font-semibold text-slate-700 dark:text-dark-text">No conversations found</p>
            {debouncedSearch ? (
              <p className="text-[11px] mt-1 text-slate-500 dark:text-dark-muted">
                No discussions matching "{debouncedSearch}"
              </p>
            ) : (
              <button
                onClick={() => setIsNewChatOpen(true)}
                className="mt-3 inline-flex items-center space-x-1.5 text-xs text-brand-600 dark:text-brand-400 font-bold hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Start first chat</span>
              </button>
            )}
          </div>
        ) : (
          filteredConversations.map((conv) => (
            <ConversationItem
              key={conv.id}
              conversation={conv}
              isSelected={conv.id === activeConversationId}
              onClick={() => selectConversation(conv.id)}
            />
          ))
        )}
      </div>

      {/* Modals */}
      <NewChatModal isOpen={isNewChatOpen} onClose={() => setIsNewChatOpen(false)} />
      <NewGroupModal isOpen={isNewGroupOpen} onClose={() => setIsNewGroupOpen(false)} />
    </aside>
  );
};
