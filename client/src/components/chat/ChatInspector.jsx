import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import {
  X,
  Users,
  Shield,
  Calendar,
  Search,
  Bell,
  CheckCircle2,
  Sparkles,
  Zap,
  Lock,
  Mail,
  Trash2
} from 'lucide-react';
import { formatDateDivider } from '../../utils/date';

export const ChatInspector = ({ conversation, onClose, onSearchTrigger }) => {
  const { user } = useAuth();
  const { isUserOnline } = useSocket();
  const { deleteConversation } = useChat();

  if (!conversation) return null;

  const isGroup = conversation.type === 'group';
  const participants = conversation.participantsDetails || [];
  const otherParticipant = !isGroup
    ? participants.find((p) => p.id !== user?.id)
    : null;
  const isOnline = otherParticipant ? isUserOnline(otherParticipant.id) : false;

  return (
    <aside className="w-full xl:w-72 2xl:w-80 h-full bg-white dark:bg-[#0C1824] rounded-2xl border border-[#E2EDF3] dark:border-[#1B324B] shadow-bento flex flex-col overflow-hidden animate-slide-up flex-shrink-0 transition-all">
      {/* Header */}
      <div className="p-3.5 border-b border-[#E2EDF3] dark:border-[#1B324B] flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-[#7E9DB8]">
            {isGroup ? 'Group Inspector' : 'Contact Details'}
          </span>
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-lg text-slate-400 hover:text-[#0F2438] dark:hover:text-[#F1F7FB] hover:bg-[#F4F8FB] dark:hover:bg-[#1A2E44] transition"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Main Info Hero */}
      <div className="p-4 border-b border-[#E2EDF3] dark:border-[#1B324B] flex flex-col items-center text-center">
        <div className="relative mb-2">
          <Avatar
            src={conversation.avatar}
            name={conversation.name}
            size="lg"
            isGroup={isGroup}
            isOnline={isOnline}
            showStatus={!isGroup}
          />
        </div>
        <h3 className="text-sm font-bold text-[#0F2438] dark:text-[#F1F7FB] truncate max-w-[220px]">
          {conversation.name}
        </h3>
        {isGroup ? (
          <p className="text-[11px] text-brand-600 dark:text-brand-400 font-medium mt-0.5">
            {participants.length} team members
          </p>
        ) : (
          <p className="text-[11px] text-slate-400 dark:text-[#7E9DB8] mt-0.5">
            {isOnline ? 'Active on E-Talk' : 'Offline'}
          </p>
        )}

        {conversation.description && (
          <p className="text-xs text-slate-500 dark:text-[#7E9DB8] mt-2 px-2 leading-relaxed">
            {conversation.description}
          </p>
        )}

        {/* Quick Inspector Actions */}
        <div className="grid grid-cols-2 gap-2 w-full mt-3">
          <button
            onClick={onSearchTrigger}
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] hover:bg-brand-50 dark:hover:bg-[#1A2E44] hover:text-brand-600 dark:hover:text-brand-400 text-xs font-semibold text-[#0F2438] dark:text-[#F1F7FB] transition"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
          <button
            className="flex items-center justify-center space-x-1.5 py-2 px-3 rounded-xl bg-[#F4F8FB] dark:bg-[#142436] hover:bg-brand-50 dark:hover:bg-[#1A2E44] hover:text-brand-600 dark:hover:text-brand-400 text-xs font-semibold text-[#0F2438] dark:text-[#F1F7FB] transition"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Mute</span>
          </button>
        </div>
      </div>

      {/* Details & Member List */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {/* Meta details */}
        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-[#7E9DB8]">
            <span className="flex items-center space-x-1.5">
              <Calendar className="w-3.5 h-3.5 text-brand-500" />
              <span>Created</span>
            </span>
            <span className="font-medium text-[#0F2438] dark:text-[#F1F7FB]">
              {formatDateDivider(conversation.createdAt)}
            </span>
          </div>

          <div className="flex items-center justify-between text-slate-500 dark:text-[#7E9DB8]">
            <span className="flex items-center space-x-1.5">
              <Lock className="w-3.5 h-3.5 text-brand-500" />
              <span>Encryption</span>
            </span>
            <span className="font-medium text-brand-600 dark:text-brand-400">
              WebSocket End-to-End
            </span>
          </div>
        </div>

        {/* Member list for groups */}
        {isGroup && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#7E9DB8]">
                Participants ({participants.length})
              </span>
            </div>

            <div className="space-y-1">
              {participants.map((member) => {
                const isAdmin = member.id === conversation.adminId;
                const memberOnline = isUserOnline(member.id);
                const isMe = member.id === user?.id;

                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between p-2 rounded-xl hover:bg-[#F4F8FB] dark:hover:bg-[#142436] transition"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <Avatar
                        src={member.avatar}
                        name={member.name}
                        size="xs"
                        isOnline={memberOnline}
                        showStatus={true}
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F2438] dark:text-[#F1F7FB] truncate">
                          {member.name} {isMe && <span className="text-brand-600 font-normal">(You)</span>}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-[#7E9DB8] truncate">
                          {memberOnline ? 'Online' : 'Offline'}
                        </p>
                      </div>
                    </div>
                    {isAdmin && (
                      <span className="flex items-center space-x-1 text-[9px] font-bold text-brand-600 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded-full border border-brand-200/80 dark:border-brand-800/60">
                        <Shield className="w-2.5 h-2.5" />
                        <span>Admin</span>
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Direct Contact Info */}
        {!isGroup && otherParticipant && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-[#7E9DB8] block">
              Direct Profile
            </span>
            <div className="p-2.5 rounded-xl bg-[#F4F8FB] dark:bg-[#0F1D2C] border border-[#E2EDF3] dark:border-[#1B324B] text-xs space-y-1.5">
              <div className="flex items-center space-x-2 text-slate-600 dark:text-[#F1F7FB]">
                <Mail className="w-3.5 h-3.5 text-brand-500" />
                <span className="truncate">{otherParticipant.email}</span>
              </div>
              {otherParticipant.bio && (
                <p className="text-[11px] text-slate-500 dark:text-[#7E9DB8] italic">
                  "{otherParticipant.bio}"
                </p>
              )}
            </div>
          </div>
        )}

        {/* Feature Highlights */}
        <div className="p-3 rounded-xl bg-gradient-to-br from-brand-50/70 to-glacier-50/50 dark:from-[#142436] dark:to-[#0F1D2C] border border-brand-100/60 dark:border-[#1B324B]">
          <div className="flex items-center space-x-1.5 text-brand-700 dark:text-brand-300 text-xs font-bold mb-1">
            <Zap className="w-3.5 h-3.5" />
            <span>Instant Sync Active</span>
          </div>
          <p className="text-[10px] text-slate-500 dark:text-[#7E9DB8] leading-relaxed">
            Real-time typing indicators, double read receipts, and live emoji reactions enabled.
          </p>
        </div>

        {/* Danger Zone: Delete Conversation */}
        <div className="pt-2 border-t border-slate-100 dark:border-[#1B324B]">
          <button
            onClick={() => {
              if (window.confirm(`Are you sure you want to delete this chat with "${conversation.name}"? All message history will be removed.`)) {
                deleteConversation(conversation.id);
                if (onClose) onClose();
              }
            }}
            className="w-full flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-950/60 text-rose-600 dark:text-rose-400 font-bold text-xs transition cursor-pointer border border-rose-200 dark:border-rose-900/50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Conversation</span>
          </button>
        </div>
      </div>
    </aside>
  );
};
