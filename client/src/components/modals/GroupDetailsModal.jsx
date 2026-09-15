import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import { Users, X, Shield, Calendar, Info } from 'lucide-react';
import { formatDateDivider } from '../../utils/date';

export const GroupDetailsModal = ({ isOpen, onClose, conversation }) => {
  const { user } = useAuth();
  const { isUserOnline } = useSocket();

  if (!isOpen || !conversation) return null;

  const isGroup = conversation.type === 'group';
  const participants = conversation.participantsDetails || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 dark:bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-3xl max-w-md w-full shadow-cosmic overflow-hidden animate-slide-up flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-dark-text">
            {isGroup ? 'Group Information' : 'Contact Information'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-700 dark:hover:text-dark-text hover:bg-slate-100 dark:hover:bg-dark-hover transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center border-b border-slate-100 dark:border-dark-border flex flex-col items-center">
          <Avatar
            src={conversation.avatar}
            name={conversation.name}
            size="xl"
            isGroup={isGroup}
            className="mb-3 shadow-sm"
          />
          <h3 className="text-lg font-bold text-slate-900 dark:text-dark-text">{conversation.name}</h3>
          {conversation.description && (
            <p className="text-xs text-slate-500 dark:text-dark-muted mt-1 max-w-xs leading-relaxed">
              {conversation.description}
            </p>
          )}
          <div className="flex items-center space-x-4 mt-3 text-[11px] text-slate-500 dark:text-dark-muted">
            <span className="flex items-center space-x-1">
              <Users className="w-3.5 h-3.5 text-brand-500" />
              <span>{participants.length} members</span>
            </span>
            <span className="flex items-center space-x-1">
              <Calendar className="w-3.5 h-3.5 text-brand-500" />
              <span>Created {formatDateDivider(conversation.createdAt)}</span>
            </span>
          </div>
        </div>

        {/* Members List */}
        <div className="flex-1 overflow-y-auto p-4">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-muted mb-2">
            Members ({participants.length})
          </h4>
          <div className="space-y-1">
            {participants.map((member) => {
              const isAdmin = member.id === conversation.adminId;
              const online = isUserOnline(member.id);
              const isMe = member.id === user?.id;

              return (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 dark:hover:bg-dark-hover transition"
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Avatar
                      src={member.avatar}
                      name={member.name}
                      size="sm"
                      isOnline={online}
                      showStatus={true}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-dark-text truncate">
                        {member.name} {isMe && <span className="text-brand-600 dark:text-brand-400 font-normal">(You)</span>}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-dark-muted truncate">
                        {online ? 'Online' : 'Offline'} • {member.bio || member.email}
                      </p>
                    </div>
                  </div>
                  {isAdmin && (
                    <span className="flex items-center space-x-1 text-[10px] font-semibold text-brand-700 dark:text-brand-300 bg-brand-50 dark:bg-brand-950/60 px-2 py-0.5 rounded-full border border-brand-200/80 dark:border-brand-800/60">
                      <Shield className="w-3 h-3" />
                      <span>Admin</span>
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
