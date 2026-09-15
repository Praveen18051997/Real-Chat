import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import { Search, X, MessageSquarePlus } from 'lucide-react';

export const NewChatModal = ({ isOpen, onClose }) => {
  const { user, availableUsers } = useAuth();
  const { createConversation } = useChat();
  const { isUserOnline } = useSocket();
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const filteredUsers = useMemo(() => {
    return availableUsers
      .filter((u) => u.id !== user?.id && u.email?.toLowerCase() !== user?.email?.toLowerCase())
      .filter(
        (u) =>
          u.name.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase())
      );
  }, [availableUsers, user, search]);

  if (!isOpen) return null;

  const handleStartChat = async (targetUser) => {
    try {
      setLoading(true);
      await createConversation({
        type: 'direct',
        participants: [user.id, targetUser.id]
      });
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-black/75 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-3xl max-w-md w-full shadow-2xl shadow-teal/20 overflow-hidden animate-slide-up flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
              <MessageSquarePlus className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-dark-text">New Direct Message</h2>
              <p className="text-xs text-slate-500 dark:text-dark-muted">Select a contact to start chatting</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-dark-text hover:bg-slate-100 dark:hover:bg-dark-hover transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-slate-100 dark:border-dark-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-dark-muted" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name or email..."
              className="w-full bg-slate-100/80 dark:bg-dark-sidebar border border-slate-200 dark:border-dark-border rounded-xl py-2 pl-9 pr-3 text-xs sm:text-sm text-slate-900 dark:text-dark-text placeholder-slate-400 dark:placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>
        </div>

        {/* User List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredUsers.length === 0 ? (
            <div className="text-center py-10 text-slate-400 dark:text-dark-muted text-xs">
              No contacts found matching "{search}"
            </div>
          ) : (
            filteredUsers.map((target) => {
              const online = isUserOnline(target.id);
              return (
                <button
                  key={target.id}
                  disabled={loading}
                  onClick={() => handleStartChat(target)}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-hover transition text-left group"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Avatar
                      src={target.avatar}
                      name={target.name}
                      size="md"
                      isOnline={online}
                      showStatus={true}
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-dark-text group-hover:text-brand-600 dark:group-hover:text-brand-400 transition truncate">
                        {target.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-dark-muted truncate">
                        {target.bio || target.email}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-brand-600 dark:text-brand-300 opacity-0 group-hover:opacity-100 transition px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800">
                    Chat
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
