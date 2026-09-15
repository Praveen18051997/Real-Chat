import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useChat } from '../../context/ChatContext';
import { useSocket } from '../../context/SocketContext';
import { Avatar } from '../common/Avatar';
import { Users, X, Check, ArrowRight } from 'lucide-react';

export const NewGroupModal = ({ isOpen, onClose }) => {
  const { user, availableUsers } = useAuth();
  const { createConversation } = useChat();
  const { isUserOnline } = useSocket();

  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const toggleSelectUser = (id) => {
    setSelectedUserIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setError('Please enter a group name');
      return;
    }
    if (selectedUserIds.length === 0) {
      setError('Please select at least one member');
      return;
    }

    try {
      setLoading(true);
      setError('');
      await createConversation({
        type: 'group',
        name: groupName.trim(),
        description: description.trim(),
        participants: [user.id, ...selectedUserIds]
      });
      onClose();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create group');
    } finally {
      setLoading(false);
    }
  };

  const otherUsers = availableUsers.filter(
    (u) => u.id !== user?.id && u.email?.toLowerCase() !== user?.email?.toLowerCase()
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 dark:bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="bg-white dark:bg-dark-card border border-slate-200 dark:border-dark-border rounded-3xl max-w-md w-full shadow-cosmic overflow-hidden animate-slide-up flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 border-b border-slate-100 dark:border-dark-border flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-brand-50 dark:bg-brand-950/60 text-brand-600 dark:text-brand-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-dark-text">Create Group Chat</h2>
              <p className="text-xs text-slate-500 dark:text-dark-muted">Collaborate with multiple team members</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-brand-700 dark:hover:text-dark-text hover:bg-slate-100 dark:hover:bg-dark-hover transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Content */}
        <form onSubmit={handleCreateGroup} className="flex flex-col flex-1 overflow-hidden">
          <div className="p-4 space-y-3 border-b border-slate-100 dark:border-dark-border flex-shrink-0">
            {error && (
              <div className="p-2.5 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs rounded-xl">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-muted mb-1">
                Group Name
              </label>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g. 🚀 Design & UX Sync"
                className="w-full bg-slate-50 dark:bg-dark-sidebar border border-slate-200 dark:border-dark-border rounded-xl py-2 px-3 text-sm text-slate-900 dark:text-dark-text placeholder-slate-400 dark:placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-dark-muted mb-1">
                Description (optional)
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Project updates and collaboration"
                className="w-full bg-slate-50 dark:bg-dark-sidebar border border-slate-200 dark:border-dark-border rounded-xl py-2 px-3 text-sm text-slate-900 dark:text-dark-text placeholder-slate-400 dark:placeholder-dark-muted focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
              />
            </div>
          </div>

          {/* Members Selector */}
          <div className="p-2.5 border-b border-slate-100 dark:border-dark-border bg-slate-50/60 dark:bg-dark-sidebar/40 flex items-center justify-between text-xs px-4">
            <span className="font-semibold text-slate-900 dark:text-dark-text">
              Select Members ({selectedUserIds.length} selected)
            </span>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {otherUsers.map((target) => {
              const selected = selectedUserIds.includes(target.id);
              const online = isUserOnline(target.id);
              return (
                <div
                  key={target.id}
                  onClick={() => toggleSelectUser(target.id)}
                  className={`flex items-center justify-between p-2 rounded-xl cursor-pointer transition ${
                    selected
                      ? 'bg-brand-50/80 dark:bg-brand-950/50 border border-brand-200 dark:border-brand-800/60'
                      : 'hover:bg-slate-50 dark:hover:bg-dark-hover border border-transparent'
                  }`}
                >
                  <div className="flex items-center space-x-3 min-w-0">
                    <Avatar
                      src={target.avatar}
                      name={target.name}
                      size="sm"
                      isOnline={online}
                      showStatus={true}
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-dark-text truncate">
                        {target.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-dark-muted truncate">
                        {target.bio || target.email}
                      </p>
                    </div>
                  </div>
                  <div
                    className={`w-5 h-5 rounded-lg flex items-center justify-center transition ${
                      selected
                        ? 'nordic-gradient text-white shadow-xs'
                        : 'border border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    {selected && <Check className="w-3.5 h-3.5" />}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-slate-100 dark:border-dark-border flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 dark:text-dark-muted hover:bg-slate-100 dark:hover:bg-dark-hover transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !groupName.trim() || selectedUserIds.length === 0}
              className="nordic-gradient-btn px-4 py-2 rounded-xl text-xs font-semibold shadow-teal flex items-center space-x-1.5 transition disabled:opacity-40 cursor-pointer"
            >
              <span>{loading ? 'Creating…' : 'Create Group'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
