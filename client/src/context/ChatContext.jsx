import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';
import { soundManager } from '../utils/sound';
import { sortConversationsByRecent } from '../utils/helpers';

const ChatContext = createContext();

export const ChatProvider = ({ children }) => {
  const { user } = useAuth();
  const { socket, connectionState } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(() => {
    try {
      return localStorage.getItem('etalk_active_conversation_id') || null;
    } catch (e) {
      return null;
    }
  });
  const [messagesByConv, setMessagesByConv] = useState({});
  const [hasMoreByConv, setHasMoreByConv] = useState({});
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingConversations, setLoadingConversations] = useState(true);

  const [replyingTo, setReplyingTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [isMobileChatOpen, setIsMobileChatOpenState] = useState(() => {
    try {
      return localStorage.getItem('etalk_mobile_chat_open') === 'true';
    } catch (e) {
      return false;
    }
  });

  const setIsMobileChatOpen = useCallback((isOpen) => {
    setIsMobileChatOpenState(isOpen);
    try {
      if (isOpen) {
        localStorage.setItem('etalk_mobile_chat_open', 'true');
      } else {
        localStorage.setItem('etalk_mobile_chat_open', 'false');
        localStorage.removeItem('etalk_active_conversation_id');
        setActiveConversationId(null);
      }
    } catch (e) {}
  }, []);

  const activeConvRef = useRef(activeConversationId);
  useEffect(() => {
    activeConvRef.current = activeConversationId;
  }, [activeConversationId]);

  // Toast notifications
  const addToast = useCallback((toast) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, ...toast }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, toast.duration || 3500);
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (conversationId, before = null, silent = false) => {
    if (!conversationId) return;
    try {
      if (!silent) {
        setLoadingMessages(true);
      }
      const res = await axios.get(`/api/conversations/${conversationId}/messages`, {
        params: { limit: 25, before }
      });

      const { messages, hasMore } = res.data;

      setMessagesByConv((prev) => {
        const existing = prev[conversationId] || [];
        if (before) {
          // Prepend older messages
          const existingIds = new Set(existing.map((m) => m.id));
          const uniqueNew = messages.filter((m) => !existingIds.has(m.id));
          return {
            ...prev,
            [conversationId]: [...uniqueNew, ...existing]
          };
        } else {
          return {
            ...prev,
            [conversationId]: messages
          };
        }
      });

      setHasMoreByConv((prev) => ({
        ...prev,
        [conversationId]: hasMore
      }));
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      if (!silent) {
        setLoadingMessages(false);
      }
    }
  }, []);

  // Fetch all conversations
  const fetchConversations = useCallback(async (silent = false) => {
    if (!user) return;
    try {
      if (!silent) {
        setLoadingConversations(true);
      }
      const token = localStorage.getItem('chat_token');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;
      if (user?.id) headers['x-user-id'] = user.id;

      const res = await axios.get('/api/conversations', { headers });
      const sorted = sortConversationsByRecent(res.data.conversations || []);
      setConversations(sorted);

      // Restore active conversation if user refreshed page while in a chat
      const savedConvId = localStorage.getItem('etalk_active_conversation_id');
      const wasMobileChatOpen = localStorage.getItem('etalk_mobile_chat_open') === 'true';
      const isDesktop = typeof window !== 'undefined' && window.innerWidth >= 768;

      if (savedConvId) {
        const found = sorted.some((c) => c.id === savedConvId);
        if (found) {
          if (isDesktop || wasMobileChatOpen) {
            setActiveConversationId(savedConvId);
            setIsMobileChatOpenState(wasMobileChatOpen);
            fetchMessages(savedConvId, null, true);
          } else {
            // User was on the main chats page on mobile, stay on the main list
            setActiveConversationId(null);
            setIsMobileChatOpenState(false);
            localStorage.removeItem('etalk_active_conversation_id');
            localStorage.setItem('etalk_mobile_chat_open', 'false');
          }
        } else {
          localStorage.removeItem('etalk_active_conversation_id');
          localStorage.setItem('etalk_mobile_chat_open', 'false');
          setActiveConversationId(null);
          setIsMobileChatOpenState(false);
        }
      } else {
        setIsMobileChatOpenState(false);
        localStorage.setItem('etalk_mobile_chat_open', 'false');
      }
    } catch (err) {
      if (err.response?.status === 401) {
        console.warn('Conversations fetch unauthorized (session refreshing)');
      } else {
        console.error('Failed to load conversations:', err);
      }
    } finally {
      if (!silent) {
        setLoadingConversations(false);
      }
    }
  }, [user, fetchMessages]);

  useEffect(() => {
    if (user) {
      fetchConversations();
    } else {
      setConversations([]);
      setActiveConversationId(null);
      setIsMobileChatOpenState(false);
      setMessagesByConv({});
      try {
        localStorage.removeItem('etalk_active_conversation_id');
        localStorage.setItem('etalk_mobile_chat_open', 'false');
      } catch (e) {}
    }
  }, [user, fetchConversations]);

  // Select active conversation
  const selectConversation = useCallback((id) => {
    setActiveConversationId(id);
    try {
      if (id) {
        localStorage.setItem('etalk_active_conversation_id', id);
        localStorage.setItem('etalk_mobile_chat_open', 'true');
      } else {
        localStorage.removeItem('etalk_active_conversation_id');
        localStorage.setItem('etalk_mobile_chat_open', 'false');
      }
    } catch (e) {}
    setIsMobileChatOpenState(true);
    setReplyingTo(null);
    setEditingMessage(null);

    // If messages not loaded yet, fetch them
    if (id && !messagesByConv[id]) {
      fetchMessages(id);
    }

    // Mark as read locally and on server
    if (id) {
      markConversationAsRead(id);
    }
  }, [messagesByConv, fetchMessages]);

  // Mark conversation as read
  const markConversationAsRead = useCallback(async (conversationId) => {
    if (!conversationId || !user) return;

    // Reset unread count locally
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
    );

    // Notify server via REST and socket
    try {
      await axios.post(`/api/conversations/${conversationId}/read`);
      if (socket && socket.connected) {
        socket.emit('message:read', { conversationId });
      }
    } catch (err) {
      // Ignore
    }
  }, [user, socket]);

  // Load older messages (infinite scroll up)
  const loadMoreMessages = useCallback(async () => {
    if (!activeConversationId || loadingMessages) return;
    const convMessages = messagesByConv[activeConversationId] || [];
    if (convMessages.length === 0) return;

    const oldest = convMessages[0];
    if (oldest && hasMoreByConv[activeConversationId]) {
      await fetchMessages(activeConversationId, oldest.createdAt);
    }
  }, [activeConversationId, loadingMessages, messagesByConv, hasMoreByConv, fetchMessages]);

  // Send message with Optimistic Update
  const sendMessage = useCallback(async ({ content, type = 'text', attachments = [] }) => {
    if (!activeConversationId || !user) return;

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const currentReply = replyingTo;
    setReplyingTo(null);

    // 1. Optimistic Message Object
    const optimisticMessage = {
      id: tempId,
      tempId,
      conversationId: activeConversationId,
      senderId: user.id,
      sender: user,
      content,
      type,
      attachments: attachments || [],
      replyTo: currentReply ? currentReply.id : null,
      replyToMessage: currentReply
        ? {
            id: currentReply.id,
            content: currentReply.content,
            senderName: currentReply.sender?.name || 'User',
            type: currentReply.type
          }
        : null,
      reactions: {},
      status: 'sending', // 'sending' -> 'delivered' / 'failed'
      createdAt: new Date().toISOString(),
      isEdited: false,
      isDeleted: false
    };

    // 2. Immediately append to message list
    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversationId]: [...(prev[activeConversationId] || []), optimisticMessage]
    }));

    // Update conversation's last message snippet and bring to top
    setConversations((prev) =>
      sortConversationsByRecent(
        prev.map((c) =>
          c.id === activeConversationId
            ? {
                ...c,
                lastMessage: optimisticMessage,
                updatedAt: optimisticMessage.createdAt
              }
            : c
        )
      )
    );

    // Play subtle audio pop
    soundManager.playSend();

    // 3. Send over Socket or REST fallback
    const payload = {
      conversationId: activeConversationId,
      content,
      type,
      attachments,
      replyTo: currentReply ? currentReply.id : null,
      tempId
    };

    if (socket && socket.connected) {
      socket.emit('message:send', payload, (response) => {
        if (response?.error) {
          // Mark optimistic message as failed
          markMessageFailed(activeConversationId, tempId);
        } else if (response?.success && response.message) {
          // Reconcile optimistic message
          reconcileMessage(activeConversationId, tempId, response.message);
        }
      });
    } else {
      // Fallback to REST API
      try {
        const res = await axios.post(`/api/conversations/${activeConversationId}/messages`, payload);
        reconcileMessage(activeConversationId, tempId, res.data.message);
      } catch (err) {
        markMessageFailed(activeConversationId, tempId);
      }
    }
  }, [activeConversationId, user, replyingTo, socket]);

  // Reconcile optimistic message
  const reconcileMessage = (convId, tempId, confirmedMessage) => {
    setMessagesByConv((prev) => {
      const list = prev[convId] || [];
      return {
        ...prev,
        [convId]: list.map((m) => (m.tempId === tempId || m.id === tempId ? confirmedMessage : m))
      };
    });

    setConversations((prev) =>
      sortConversationsByRecent(
        prev.map((c) => {
          if (c.id === convId) {
            if (!c.lastMessage || c.lastMessage.tempId === tempId || c.lastMessage.id === tempId || c.lastMessage.id === confirmedMessage.id) {
              return {
                ...c,
                lastMessage: confirmedMessage,
                updatedAt: confirmedMessage.createdAt || c.updatedAt
              };
            }
          }
          return c;
        })
      )
    );
  };

  // Mark message as failed
  const markMessageFailed = (convId, tempId) => {
    setMessagesByConv((prev) => {
      const list = prev[convId] || [];
      return {
        ...prev,
        [convId]: list.map((m) =>
          m.tempId === tempId || m.id === tempId ? { ...m, status: 'failed' } : m
        )
      };
    });

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === convId && (c.lastMessage?.tempId === tempId || c.lastMessage?.id === tempId)) {
          return {
            ...c,
            lastMessage: { ...c.lastMessage, status: 'failed' }
          };
        }
        return c;
      })
    );

    addToast({
      type: 'error',
      title: 'Message failed to send',
      description: 'Check your connection or click retry.'
    });
  };

  // Retry failed message
  const retryFailedMessage = useCallback(async (tempId) => {
    if (!activeConversationId) return;
    const msg = (messagesByConv[activeConversationId] || []).find(
      (m) => m.tempId === tempId || m.id === tempId
    );
    if (!msg) return;

    // Set status back to sending
    setMessagesByConv((prev) => ({
      ...prev,
      [activeConversationId]: prev[activeConversationId].map((m) =>
        m.id === tempId ? { ...m, status: 'sending' } : m
      )
    }));

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === activeConversationId && (c.lastMessage?.tempId === tempId || c.lastMessage?.id === tempId)) {
          return {
            ...c,
            lastMessage: { ...c.lastMessage, status: 'sending' }
          };
        }
        return c;
      })
    );

    const payload = {
      conversationId: activeConversationId,
      content: msg.content,
      type: msg.type,
      attachments: msg.attachments,
      replyTo: msg.replyTo,
      tempId
    };

    if (socket && socket.connected) {
      socket.emit('message:send', payload, (response) => {
        if (response?.error) {
          markMessageFailed(activeConversationId, tempId);
        } else if (response?.success && response.message) {
          reconcileMessage(activeConversationId, tempId, response.message);
        }
      });
    } else {
      try {
        const res = await axios.post(`/api/conversations/${activeConversationId}/messages`, payload);
        reconcileMessage(activeConversationId, tempId, res.data.message);
      } catch (err) {
        markMessageFailed(activeConversationId, tempId);
      }
    }
  }, [activeConversationId, messagesByConv, socket, addToast]);

  // Cancel failed message
  const cancelFailedMessage = useCallback((tempId) => {
    if (!activeConversationId) return;
    setMessagesByConv((prev) => {
      const updated = (prev[activeConversationId] || []).filter(
        (m) => m.tempId !== tempId && m.id !== tempId
      );
      return {
        ...prev,
        [activeConversationId]: updated
      };
    });

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id === activeConversationId && (c.lastMessage?.tempId === tempId || c.lastMessage?.id === tempId)) {
          const list = (messagesByConv[activeConversationId] || []).filter(
            (m) => m.tempId !== tempId && m.id !== tempId
          );
          const newLast = list[list.length - 1] || null;
          return {
            ...c,
            lastMessage: newLast,
            updatedAt: newLast ? newLast.createdAt : c.updatedAt
          };
        }
        return c;
      })
    );
  }, [activeConversationId, messagesByConv]);

  // Edit message
  const editMessage = useCallback(async (messageId, newContent) => {
    if (!newContent || !newContent.trim()) return;

    try {
      if (socket && socket.connected) {
        socket.emit('message:edit', { messageId, content: newContent.trim() });
      } else {
        const res = await axios.patch(`/api/messages/${messageId}`, { content: newContent.trim() });
        handleMessageUpdated(res.data.message);
      }
      setEditingMessage(null);
      addToast({ type: 'success', title: 'Message edited' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to edit message', description: err.message });
    }
  }, [socket, addToast]);

  // Delete message (soft delete)
  const deleteMessage = useCallback(async (messageId) => {
    try {
      if (socket && socket.connected) {
        socket.emit('message:delete', { messageId });
      } else {
        const res = await axios.delete(`/api/messages/${messageId}`);
        handleMessageDeleted(res.data.message);
      }
      addToast({ type: 'info', title: 'Message deleted' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to delete message' });
    }
  }, [socket, addToast]);

  // Delete conversation
  const deleteConversation = useCallback(async (conversationId) => {
    if (!conversationId) return;
    try {
      if (socket && socket.connected) {
        socket.emit('conversation:delete', { conversationId });
      } else {
        await axios.delete(`/api/conversations/${conversationId}`);
      }
      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setIsMobileChatOpenState(false);
        localStorage.removeItem('etalk_active_conversation_id');
        localStorage.setItem('etalk_mobile_chat_open', 'false');
      }
      addToast({ type: 'info', title: 'Conversation deleted' });
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to delete conversation' });
    }
  }, [socket, activeConversationId, addToast]);

  // React to message
  const reactToMessage = useCallback(async (messageId, emoji) => {
    if (!messageId || !emoji) return;

    // Optimistic reaction toggle
    setMessagesByConv((prev) => {
      const next = { ...prev };
      for (const convId in next) {
        next[convId] = next[convId].map((m) => {
          if (m.id === messageId) {
            const reactions = { ...(m.reactions || {}) };
            const users = [...(reactions[emoji] || [])];
            const idx = users.indexOf(user.id);
            if (idx > -1) {
              users.splice(idx, 1);
              if (users.length === 0) delete reactions[emoji];
              else reactions[emoji] = users;
            } else {
              users.push(user.id);
              reactions[emoji] = users;
            }
            return { ...m, reactions };
          }
          return m;
        });
      }
      return next;
    });

    try {
      if (socket && socket.connected) {
        socket.emit('message:react', { messageId, emoji });
      } else {
        const res = await axios.post(`/api/messages/${messageId}/reactions`, { emoji });
        handleMessageReactionUpdated(res.data.message);
      }
    } catch (err) {
      console.error('Failed to toggle reaction:', err);
    }
  }, [user, socket]);

  // Create conversation
  const createConversation = useCallback(async (data) => {
    try {
      const res = await axios.post('/api/conversations', data);
      const newConv = res.data.conversation;

      setConversations((prev) => {
        const exists = prev.find((c) => c.id === newConv.id);
        if (exists) return prev;
        return [newConv, ...prev];
      });

      if (socket && socket.connected) {
        socket.emit('conversation:create', { conversation: newConv });
        socket.emit('conversation:join', { conversationId: newConv.id });
      }

      selectConversation(newConv.id);
      addToast({ type: 'success', title: 'Conversation started' });
      return newConv;
    } catch (err) {
      addToast({ type: 'error', title: 'Failed to create conversation', description: err.response?.data?.error || err.message });
      throw err;
    }
  }, [socket, selectConversation, addToast]);

  // Handle incoming real-time socket events
  const handleMessageUpdated = useCallback((updatedMsg) => {
    setMessagesByConv((prev) => {
      const list = prev[updatedMsg.conversationId];
      if (!list) return prev;
      return {
        ...prev,
        [updatedMsg.conversationId]: list.map((m) => (m.id === updatedMsg.id ? updatedMsg : m))
      };
    });
  }, []);

  const handleMessageDeleted = useCallback((deletedMsg) => {
    setMessagesByConv((prev) => {
      const list = prev[deletedMsg.conversationId];
      if (!list) return prev;
      return {
        ...prev,
        [deletedMsg.conversationId]: list.map((m) => (m.id === deletedMsg.id ? deletedMsg : m))
      };
    });
  }, []);

  const handleMessageReactionUpdated = useCallback((reactionMsg) => {
    setMessagesByConv((prev) => {
      const list = prev[reactionMsg.conversationId];
      if (!list) return prev;
      return {
        ...prev,
        [reactionMsg.conversationId]: list.map((m) => (m.id === reactionMsg.id ? reactionMsg : m))
      };
    });
  }, []);

  // Listen to socket events
  useEffect(() => {
    if (!socket) return;

    // Incoming new message
    const onNewMessage = ({ conversationId, message, tempId }) => {
      // Reconcile if own message
      if (message.senderId === user?.id) {
        if (tempId) {
          reconcileMessage(conversationId, tempId, message);
        } else {
          setConversations((prev) => {
            const exists = prev.some((c) => c.id === conversationId);
            if (!exists) {
              fetchConversations();
              return prev;
            }
            return sortConversationsByRecent(
              prev.map((c) => {
                if (c.id === conversationId) {
                  return {
                    ...c,
                    lastMessage: message,
                    updatedAt: message.createdAt
                  };
                }
                return c;
              })
            );
          });
        }
        return;
      }

      // Received from someone else
      soundManager.playReceive();

      // Append to message list
      setMessagesByConv((prev) => {
        const list = prev[conversationId] || [];
        // Avoid duplicates
        if (list.some((m) => m.id === message.id)) return prev;
        return {
          ...prev,
          [conversationId]: [...list, message]
        };
      });

      // Update conversation in sidebar
      const isCurrentlyActive = activeConvRef.current === conversationId;
      setConversations((prev) => {
        const exists = prev.some((c) => c.id === conversationId);
        if (!exists) {
          fetchConversations();
          return prev;
        }
        return sortConversationsByRecent(
          prev.map((c) => {
            if (c.id === conversationId) {
              return {
                ...c,
                lastMessage: message,
                updatedAt: message.createdAt,
                unreadCount: isCurrentlyActive ? 0 : (c.unreadCount || 0) + 1
              };
            }
            return c;
          })
        );
      });

      // If viewing this conversation, mark as read immediately
      if (isCurrentlyActive) {
        socket.emit('message:read', { conversationId });
      } else {
        // Show banner toast
        addToast({
          type: 'message',
          title: message.sender?.name || 'New Message',
          description: message.type === 'image' ? 'Sent an image' : message.content,
          onClick: () => selectConversation(conversationId)
        });
      }
    };

    // Read receipt updates (ticks turn blue)
    const onReadReceipt = ({ conversationId, userId, updatedMessageIds }) => {
      setMessagesByConv((prev) => {
        const list = prev[conversationId];
        if (!list) return prev;
        return {
          ...prev,
          [conversationId]: list.map((m) => {
            if (m.senderId === user?.id) {
              return { ...m, status: 'read' };
            }
            return m;
          })
        };
      });

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id === conversationId && c.lastMessage && (c.lastMessage.senderId === user?.id || c.lastMessage.sender?.id === user?.id)) {
            return {
              ...c,
              lastMessage: { ...c.lastMessage, status: 'read' }
            };
          }
          return c;
        })
      );
    };

    // New conversation broadcasted
    const onNewConversation = ({ conversation }) => {
      setConversations((prev) => {
        if (prev.some((c) => c.id === conversation.id)) return prev;
        return [conversation, ...prev];
      });
      socket.emit('conversation:join', { conversationId: conversation.id });
    };

    // Conversation deleted broadcast
    const onConversationDeleted = ({ conversationId }) => {
      setConversations((prev) => prev.filter((c) => c.id !== conversationId));
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        localStorage.removeItem('etalk_active_conversation_id');
      }
    };

    socket.on('message:new', onNewMessage);
    socket.on('message:read_receipt', onReadReceipt);
    socket.on('message:updated', handleMessageUpdated);
    socket.on('message:deleted', handleMessageDeleted);
    socket.on('message:reaction_updated', handleMessageReactionUpdated);
    socket.on('conversation:new', onNewConversation);
    socket.on('conversation:deleted', onConversationDeleted);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('message:read_receipt', onReadReceipt);
      socket.off('message:updated', handleMessageUpdated);
      socket.off('message:deleted', handleMessageDeleted);
      socket.off('message:reaction_updated', handleMessageReactionUpdated);
      socket.off('conversation:new', onNewConversation);
      socket.off('conversation:deleted', onConversationDeleted);
    };
  }, [socket, user, activeConversationId, handleMessageUpdated, handleMessageDeleted, handleMessageReactionUpdated, addToast, selectConversation]);

  // REST polling fallback when real-time WebSocket is disconnected (e.g. serverless environments)
  useEffect(() => {
    if (connectionState === 'connected' || !user) return;

    const pollInterval = setInterval(() => {
      fetchConversations(true);
      if (activeConversationId) {
        fetchMessages(activeConversationId, null, true);
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [connectionState, user, activeConversationId, fetchConversations, fetchMessages]);

  // Currently active conversation object
  const activeConversation = conversations.find((c) => c.id === activeConversationId) || null;
  const currentMessages = messagesByConv[activeConversationId] || [];
  const hasMore = hasMoreByConv[activeConversationId] || false;

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        activeConversationId,
        currentMessages,
        hasMore,
        loadingMessages,
        loadingConversations,
        replyingTo,
        setReplyingTo,
        editingMessage,
        setEditingMessage,
        toasts,
        addToast,
        removeToast,
        selectConversation,
        loadMoreMessages,
        sendMessage,
        retryFailedMessage,
        cancelFailedMessage,
        editMessage,
        deleteMessage,
        deleteConversation,
        reactToMessage,
        createConversation,
        isMobileChatOpen,
        setIsMobileChatOpen,
        refreshConversations: fetchConversations
      }}
    >
      {children}
    </ChatContext.Provider>
  );
};

export const useChat = () => useContext(ChatContext);
