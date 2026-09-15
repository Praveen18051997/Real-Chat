import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import { Badge } from '../common/Badge';
import { formatConversationTime } from '../../utils/date';
import { Check, CheckCheck, Clock, AlertCircle, Image, FileText, Trash2 } from 'lucide-react';

export const ConversationItem = ({ conversation, isSelected, onClick }) => {
  const { user } = useAuth();
  const { deleteConversation } = useChat();
  const { isUserOnline, typingMap } = useSocket();

  const isGroup = conversation.type === 'group';
  const otherUser = conversation.otherUser;
  const isOnline = !isGroup && otherUser ? isUserOnline(otherUser.id) : false;

  // Typing status in this conversation
  const typers = typingMap[conversation.id] || [];
  const isSomeoneTyping = typers.length > 0;
  const typingText = isSomeoneTyping
    ? typers.length === 1
      ? `${typers[0].split(' ')[0]} is typing…`
      : `${typers.length} people are typing…`
    : null;

  const lastMsg = conversation.lastMessage;
  const isOwnLastMessage = Boolean(
    lastMsg && user && (lastMsg.senderId === user.id || lastMsg.sender?.id === user.id)
  );

  // Status icon for own last message
  const renderStatusIcon = () => {
    if (!lastMsg || !isOwnLastMessage) return null;

    if (lastMsg.status === 'sending') {
      return <Clock className="w-3.5 h-3.5 text-slate-400 animate-pulse flex-shrink-0" />;
    }
    if (lastMsg.status === 'failed') {
      return <AlertCircle className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />;
    }
    if (lastMsg.status === 'read') {
      return <CheckCheck className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 flex-shrink-0" />;
    }
    if (lastMsg.status === 'delivered') {
      return <CheckCheck className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />;
    }
    return <Check className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />;
  };

  const renderLastMessageSnippet = () => {
    if (isSomeoneTyping) {
      return (
        <span className="text-teal-600 dark:text-teal-400 font-bold animate-pulse flex items-center space-x-1">
          <span>{typingText}</span>
        </span>
      );
    }

    if (!lastMsg) {
      return <span className="italic text-slate-400 dark:text-slate-500">No messages yet</span>;
    }

    if (lastMsg.isDeleted) {
      return <span className="italic text-slate-400 dark:text-slate-500">Message was deleted</span>;
    }

    if (lastMsg.type === 'image' || (lastMsg.attachments && lastMsg.attachments[0]?.type?.startsWith('image/'))) {
      return (
        <span className="flex items-center space-x-1 text-slate-600 dark:text-slate-300">
          <Image className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
          <span>Photo</span>
        </span>
      );
    }

    if (lastMsg.type === 'file' || (lastMsg.attachments && lastMsg.attachments.length > 0)) {
      return (
        <span className="flex items-center space-x-1 text-slate-600 dark:text-slate-300">
          <FileText className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
          <span>{lastMsg.attachments[0]?.name || 'Attachment'}</span>
        </span>
      );
    }

    return <span>{lastMsg.content}</span>;
  };

  return (
    <div
      onClick={onClick}
      className={`group relative flex items-center space-x-3 p-3 rounded-2xl cursor-pointer transition-all duration-200 ${
        isSelected
          ? 'bg-brand-50/80 dark:bg-[#142436] border border-brand-200/90 dark:border-brand-500/40 shadow-xs'
          : 'hover:bg-slate-100/70 dark:hover:bg-[#1A2E44] border border-transparent'
      }`}
    >
      {/* Active Left Indicator Accent */}
      {isSelected && (
        <span className="absolute left-0 top-3 bottom-3 w-1 nordic-gradient rounded-r-full shadow-teal" />
      )}

      <Avatar
        src={conversation.avatar}
        name={conversation.name}
        size="md"
        isGroup={isGroup}
        isOnline={isOnline}
        showStatus={!isGroup}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between mb-0.5">
          <h3
            className={`text-xs font-bold truncate ${
              isSelected
                ? 'text-brand-950 dark:text-brand-200'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {conversation.name}
          </h3>
          <span className={`text-[11px] flex-shrink-0 ml-1 font-semibold tabular-nums ${
            isSelected ? 'text-teal-700 dark:text-teal-300 font-bold' : 'text-slate-600 dark:text-slate-400'
          }`}>
            {formatConversationTime(lastMsg?.createdAt || conversation.updatedAt)}
          </span>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400">
          <div className="truncate flex items-center space-x-1 max-w-[170px] text-[11px]">
            {renderStatusIcon()}
            {renderLastMessageSnippet()}
          </div>
          <div className="flex items-center space-x-1 flex-shrink-0 ml-2">
            {conversation.unreadCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold nordic-gradient text-white shadow-teal">
                {conversation.unreadCount}
              </span>
            )}
            {/* Delete conversation icon on hover */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                if (window.confirm(`Are you sure you want to delete the chat "${conversation.name}"?`)) {
                  deleteConversation(conversation.id);
                }
              }}
              title="Delete conversation"
              className="p-1 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-500 transition cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
