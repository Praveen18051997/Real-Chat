import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { Avatar } from '../common/Avatar';
import { formatMessageTime } from '../../utils/date';
import { formatFileSize } from '../../utils/helpers';
import { VoicePlayer } from './VoicePlayer';
import {
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  RotateCw,
  X,
  Reply,
  Edit2,
  Copy,
  Trash2,
  Download,
  FileText,
  SmilePlus,
  CornerDownRight,
  Sparkles,
  Wrench
} from 'lucide-react';

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥'];

export const MessageItem = ({
  message,
  isGroup,
  onImageClick,
  onJumpToMessage,
  isHighlighted
}) => {
  const { user } = useAuth();
  const {
    setReplyingTo,
    editMessage,
    deleteMessage,
    reactToMessage,
    retryFailedMessage,
    cancelFailedMessage,
    addToast
  } = useChat();

  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content || '');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const isMe = message.senderId === user?.id;
  const isAI = message.senderId === 'user-ai' || message.metadata?.isAI;
  const isDeleted = message.isDeleted;

  const handleCopy = () => {
    if (message.content) {
      navigator.clipboard.writeText(message.content);
      addToast({ type: 'info', title: 'Copied to clipboard' });
    }
  };

  const handleSaveEdit = () => {
    if (editContent.trim()) {
      editMessage(message.id, editContent.trim());
      setIsEditing(false);
    }
  };

  const renderStatus = () => {
    if (!isMe) return null;

    if (message.status === 'sending') {
      return <Clock className="w-3.5 h-3.5 text-teal-100 animate-spin" />;
    }
    if (message.status === 'failed') {
      return (
        <span className="flex items-center space-x-1 text-rose-300 text-[10px] font-bold">
          <AlertCircle className="w-3.5 h-3.5" />
          <span>Failed</span>
        </span>
      );
    }
    if (message.status === 'read') {
      return <CheckCheck className="w-3.5 h-3.5 text-cyan-200 drop-shadow-xs" title="Read" />;
    }
    if (message.status === 'delivered') {
      return <CheckCheck className="w-3.5 h-3.5 text-teal-100/90" title="Delivered" />;
    }
    return <Check className="w-3.5 h-3.5 text-teal-100/90" title="Sent" />;
  };

  // Convert plain links to clickable anchors
  const renderFormattedText = (text) => {
    if (!text) return null;
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const parts = text.split(urlRegex);
    return parts.map((part, index) => {
      if (part.match(urlRegex)) {
        return (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className={`underline break-all transition ${
              isMe
                ? 'text-brand-100 hover:text-white font-medium'
                : 'text-brand-600 dark:text-brand-400 hover:text-brand-500 font-medium'
            }`}
          >
            {part}
          </a>
        );
      }
      return part;
    });
  };

  return (
    <div
      id={`message-${message.id}`}
      className={`group relative flex flex-col my-1.5 transition-all duration-300 ${
        isMe ? 'items-end' : 'items-start'
      } ${isHighlighted ? 'bg-brand-500/15 dark:bg-brand-500/25 p-2 rounded-2xl ring-2 ring-brand-500/80 shadow-teal' : ''}`}
    >
      <div className={`flex items-end space-x-2 max-w-[85%] sm:max-w-[75%] ${isMe ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
        {/* Sender avatar in groups for others */}
        {!isMe && (
          <div className="flex-shrink-0 mb-1">
            <Avatar
              src={message.sender?.avatar}
              name={message.sender?.name || 'User'}
              size="sm"
            />
          </div>
        )}

        <div className="flex flex-col min-w-0">
          {/* Sender Name in group chats or for AI assistant */}
          {!isMe && (isGroup || isAI) && (
            <span className="inline-flex items-center space-x-1.5 text-[11px] font-semibold text-teal-600 dark:text-teal-400 ml-2 mb-1">
              {isAI && <Sparkles className="w-3 h-3" />}
              <span>{message.sender?.name || 'User'}</span>
              {isAI && (
                <span className="px-1.5 py-0.2 rounded-full bg-teal-500/15 text-teal-700 dark:text-teal-300 text-[9px] font-bold uppercase tracking-wider">
                  AI
                </span>
              )}
            </span>
          )}

          {/* Quoted reply banner */}
          {message.replyToMessage && (
            <div
              onClick={() => onJumpToMessage && onJumpToMessage(message.replyTo)}
              className={`flex items-start space-x-2 p-2 rounded-xl text-xs mb-1 cursor-pointer transition select-none border ${
                isMe
                  ? 'bg-brand-950/40 border-brand-300/30 text-brand-50'
                  : 'bg-slate-100/90 dark:bg-[#0F1D2C] border-slate-200/90 dark:border-[#1B324B] text-slate-900 dark:text-slate-100'
              }`}
            >
              <CornerDownRight className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${isMe ? 'text-brand-200' : 'text-brand-600 dark:text-brand-400'}`} />
              <div className="min-w-0">
                <p className={`font-semibold text-[11px] ${isMe ? 'text-brand-100' : 'text-brand-600 dark:text-brand-400'}`}>
                  {message.replyToMessage.senderName}
                </p>
                <p className="truncate text-[11px] opacity-85">
                  {message.replyToMessage.content || 'Attachment'}
                </p>
              </div>
            </div>
          )}

          {/* Message Bubble Container */}
          <div
            className={`relative rounded-2xl px-4 py-2.5 shadow-xs text-sm break-words transition-all ${
              isDeleted
                ? 'bg-slate-100 dark:bg-[#0F1D2C] text-slate-400 dark:text-slate-400 italic border border-slate-200 dark:border-[#1B324B]'
                : isMe
                ? 'outgoing-bubble rounded-br-xs'
                : 'incoming-bubble bg-white dark:bg-[#142436] text-[#0F2438] dark:text-[#F1F7FB] border border-[#E2EDF3] dark:border-[#1B324B] rounded-bl-xs'
            }`}
          >
            {/* Inline edit mode */}
            {isEditing ? (
              <div className="space-y-2 py-1 min-w-[240px]">
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full bg-black/10 dark:bg-black/30 border border-white/20 rounded-lg p-2 text-xs text-white placeholder-white/50 focus:outline-none focus:ring-1 focus:ring-white"
                  rows={2}
                />
                <div className="flex justify-end space-x-1.5">
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-2.5 py-1 rounded bg-black/20 hover:bg-black/30 text-xs text-white"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="px-2.5 py-1 rounded bg-white text-brand-600 font-semibold text-xs hover:bg-gray-100"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Voice Message Player */}
                {(message.type === 'voice' || message.attachments?.some((a) => a.isAudio || a.type?.startsWith('audio/'))) && (
                  <div className="my-1">
                    <VoicePlayer
                      audioUrl={
                        message.attachments?.find((a) => a.isAudio || a.type?.startsWith('audio/'))?.url ||
                        message.audioUrl
                      }
                      isMe={isMe}
                    />
                  </div>
                )}

                {/* Non-Audio Attachments */}
                {message.attachments &&
                  message.attachments
                    .filter((att) => !att.isAudio && !att.type?.startsWith('audio/'))
                    .map((att, idx) => {
                      const isImg = att.type?.startsWith('image/') || att.isImage;
                      if (isImg) {
                        return (
                          <div key={idx} className="my-1.5 overflow-hidden rounded-xl">
                            <img
                              src={att.url}
                              alt={att.name || 'Image'}
                              onClick={() => onImageClick && onImageClick(att.url, att.name)}
                              className="max-h-60 sm:max-h-72 w-auto object-cover rounded-xl cursor-pointer hover:opacity-95 transition transform hover:scale-[1.01]"
                            />
                          </div>
                        );
                      }
                      return (
                        <div
                          key={idx}
                          className={`flex items-center space-x-3 p-2.5 my-1.5 rounded-xl border ${
                            isMe
                              ? 'bg-white/15 border-white/20 text-white'
                              : 'bg-slate-50 dark:bg-[#0F1D2C] border-slate-200/80 dark:border-[#1B324B] text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          <FileText className={`w-6 h-6 flex-shrink-0 ${isMe ? 'text-brand-100' : 'text-brand-500'}`} />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold truncate">{att.name}</p>
                            <p className="text-[10px] opacity-75">{formatFileSize(att.size)}</p>
                          </div>
                          <a
                            href={att.url}
                            download={att.name}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-lg hover:bg-black/10 transition"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </a>
                        </div>
                      );
                    })}

                {/* Text Content */}
                {message.content && (
                  <p className="leading-relaxed whitespace-pre-wrap">
                    {renderFormattedText(message.content)}
                  </p>
                )}

                {/* AI tool-call trace badges */}
                {isAI && message.metadata?.toolTrace?.length > 0 && (
                  <div className="mt-2 pt-1.5 border-t border-teal-200/50 dark:border-teal-800/40 flex flex-wrap gap-1">
                    {message.metadata.toolTrace.map((t, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 text-[9px] font-mono"
                      >
                        <Wrench className="w-2.5 h-2.5" />
                        <span>{t.tool}</span>
                      </span>
                    ))}
                  </div>
                )}

                {/* Meta info: Time, edited tag, status ticks */}
                <div
                  className={`flex items-center justify-end space-x-1.5 mt-1.5 text-[11px] select-none ${
                    isMe ? 'text-teal-50 font-semibold' : 'text-slate-500 dark:text-[#7E9DB8] font-medium'
                  }`}
                >
                  {message.isEdited && (
                    <span className={`italic mr-0.5 text-[10px] ${isMe ? 'text-teal-200' : 'text-slate-400'}`}>
                      (edited)
                    </span>
                  )}
                  <span className={`tabular-nums ${isMe ? 'outgoing-time-pill px-1.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide' : ''}`}>
                    {formatMessageTime(message.createdAt)}
                  </span>
                  {renderStatus()}
                </div>
              </>
            )}

            {/* Hover Action Bar */}
            {!isDeleted && !isEditing && (
              <div
                className={`absolute -top-3.5 ${
                  isMe ? 'right-2' : 'left-2'
                } hidden group-hover:flex items-center bg-white/95 dark:bg-[#0F1D2C]/95 backdrop-blur-md border border-slate-200 dark:border-[#1B324B] rounded-xl shadow-bento px-1.5 py-1 space-x-1 z-20 text-slate-600 dark:text-slate-300 animate-fade-in`}
              >
                {/* Emoji toggle */}
                <div className="relative">
                  <button
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    title="React with emoji"
                    className="p-1 rounded-lg hover:bg-brand-50 dark:hover:bg-[#1A2E44] transition text-glacier-500"
                  >
                    <SmilePlus className="w-3.5 h-3.5" />
                  </button>
                  {showEmojiPicker && (
                    <div className="absolute bottom-full left-0 mb-1 flex items-center bg-white dark:bg-[#0F1D2C] border border-slate-200 dark:border-[#1B324B] rounded-xl p-1 shadow-bento space-x-1 z-30">
                      {QUICK_EMOJIS.map((emoji) => (
                        <button
                          key={emoji}
                          onClick={() => {
                            reactToMessage(message.id, emoji);
                            setShowEmojiPicker(false);
                          }}
                          className="hover:scale-125 transition p-1 text-sm"
                        >
                          {emoji}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setReplyingTo(message)}
                  title="Reply"
                  className="p-1 rounded-lg hover:bg-brand-50 dark:hover:bg-[#1A2E44] transition text-slate-700 dark:text-slate-200"
                >
                  <Reply className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={handleCopy}
                  title="Copy text"
                  className="p-1 rounded-lg hover:bg-brand-50 dark:hover:bg-[#1A2E44] transition text-slate-700 dark:text-slate-200"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>

                {isMe && (
                  <>
                    <button
                      onClick={() => setIsEditing(true)}
                      title="Edit message"
                      className="p-1 rounded-lg hover:bg-brand-50 dark:hover:bg-[#1A2E44] transition text-slate-700 dark:text-slate-200"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this message?')) {
                          deleteMessage(message.id);
                        }
                      }}
                      title="Delete message"
                      className="p-1 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-500 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Failed Message Actions */}
          {message.status === 'failed' && (
            <div className="flex items-center space-x-2 mt-1 mr-2 text-xs">
              <button
                onClick={() => retryFailedMessage(message.tempId || message.id)}
                className="flex items-center space-x-1 text-brand-600 dark:text-brand-400 font-semibold hover:underline"
              >
                <RotateCw className="w-3 h-3" />
                <span>Retry</span>
              </button>
              <span className="text-slate-300 dark:text-slate-600">•</span>
              <button
                onClick={() => cancelFailedMessage(message.tempId || message.id)}
                className="text-rose-500 hover:underline"
              >
                Cancel
              </button>
            </div>
          )}

          {/* Emoji Reactions List */}
          {message.reactions && Object.keys(message.reactions).length > 0 && (
            <div className={`flex flex-wrap gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
              {Object.entries(message.reactions).map(([emoji, users]) => {
                if (!users || users.length === 0) return null;
                const reactedByMe = users.includes(user?.id);
                return (
                  <button
                    key={emoji}
                    onClick={() => reactToMessage(message.id, emoji)}
                    className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-xs transition border ${
                      reactedByMe
                        ? 'bg-brand-50 dark:bg-brand-950/60 border-brand-300 dark:border-brand-700 text-brand-700 dark:text-brand-300 font-bold shadow-xs'
                        : 'bg-white dark:bg-[#0F1D2C] border-slate-200/80 dark:border-[#1B324B] text-slate-600 dark:text-slate-300 hover:border-brand-300 dark:hover:border-brand-600'
                    }`}
                  >
                    <span>{emoji}</span>
                    <span className="text-[10px]">{users.length}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
