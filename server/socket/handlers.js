import jwt from 'jsonwebtoken';
import { db } from '../store/db.js';
import { JWT_SECRET } from '../middleware/auth.js';

// Map of userId -> Set of socket IDs
const onlineUsers = new Map();

export const setupSocketHandlers = (io) => {
  // Middleware to authenticate socket connection
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    const directUserId = socket.handshake.auth?.userId;

    if (directUserId) {
      const user = db.getUser(directUserId);
      if (user) {
        socket.user = user;
        return next();
      }
    }

    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        let user = db.getUser(decoded.id);
        if (!user && decoded.id) {
          user = db.restoreUser({
            id: decoded.id,
            email: decoded.email,
            name: decoded.name,
            avatar: decoded.avatar,
            bio: decoded.bio
          });
        }
        if (user) {
          socket.user = user;
          return next();
        }
      } catch (err) {
        // Continue to check fallback or reject
      }
    }

    // Allow connection if demo user
    if (socket.handshake.query?.userId) {
      const user = db.getUser(socket.handshake.query.userId);
      if (user) {
        socket.user = user;
        return next();
      }
    }

    // If unauthenticated, reject
    next(new Error('Socket authentication error'));
  });

  io.on('connection', (socket) => {
    const user = socket.user;
    if (!user) {
      socket.disconnect();
      return;
    }

    // Track online user
    if (!onlineUsers.has(user.id)) {
      onlineUsers.set(user.id, new Set());
    }
    onlineUsers.get(user.id).add(socket.id);

    db.updateUserStatus(user.id, 'online');

    // Join user to their personal room for direct notifications
    socket.join(`user:${user.id}`);

    // Automatically join all conversations the user is in
    const userConvs = db.getConversationsForUser(user.id);
    userConvs.forEach((c) => {
      socket.join(`conv:${c.id}`);
    });

    // Broadcast user presence to everyone
    io.emit('user:presence', {
      userId: user.id,
      status: 'online',
      lastSeen: new Date().toISOString()
    });

    // Send current list of online user IDs to the connected client
    const currentOnlineUserIds = Array.from(onlineUsers.keys());
    socket.emit('users:online', currentOnlineUserIds);

    // --- Events ---

    // Join a specific conversation room (e.g. newly created)
    socket.on('conversation:join', ({ conversationId }) => {
      socket.join(`conv:${conversationId}`);
    });

    // Leave conversation room
    socket.on('conversation:leave', ({ conversationId }) => {
      socket.leave(`conv:${conversationId}`);
    });

    // Typing start
    socket.on('typing:start', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:status', {
        conversationId,
        userId: user.id,
        userName: user.name,
        isTyping: true
      });
    });

    // Typing stop
    socket.on('typing:stop', ({ conversationId }) => {
      socket.to(`conv:${conversationId}`).emit('typing:status', {
        conversationId,
        userId: user.id,
        userName: user.name,
        isTyping: false
      });
    });

    // Send message via WebSocket
    socket.on('message:send', ({ conversationId, content, type = 'text', attachments = [], replyTo = null, tempId }, callback) => {
      try {
        const conv = db.getConversation(conversationId, user.id);
        if (!conv || !conv.participants.includes(user.id)) {
          if (callback) callback({ error: 'Conversation not found or unauthorized' });
          return;
        }

        const message = db.createMessage({
          conversationId,
          senderId: user.id,
          content,
          type,
          attachments,
          replyTo
        });

        // Broadcast to all sockets in conversation room
        io.to(`conv:${conversationId}`).emit('message:new', {
          conversationId,
          message,
          tempId
        });

        // Also notify user personal rooms if any participant hasn't joined the conv room yet
        conv.participants.forEach((pid) => {
          if (pid !== user.id) {
            io.to(`user:${pid}`).emit('notification:new_message', {
              conversationId,
              message,
              senderName: user.name
            });
          }
        });

        if (callback) {
          callback({ success: true, message, tempId });
        }
      } catch (err) {
        if (callback) callback({ error: err.message, tempId });
      }
    });

    // Read status receipt
    socket.on('message:read', ({ conversationId }) => {
      try {
        const result = db.markConversationRead(conversationId, user.id);
        if (result) {
          io.to(`conv:${conversationId}`).emit('message:read_receipt', {
            conversationId,
            userId: user.id,
            readTime: result.readTime,
            updatedMessageIds: result.updatedMessages.map((m) => m.id)
          });
        }
      } catch (err) {
        console.error('Error marking read:', err);
      }
    });

    // Edit message
    socket.on('message:edit', ({ messageId, content }, callback) => {
      try {
        const updated = db.updateMessage(messageId, user.id, content);
        if (updated) {
          io.to(`conv:${updated.conversationId}`).emit('message:updated', {
            message: updated
          });
          if (callback) callback({ success: true, message: updated });
        }
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // Delete message
    socket.on('message:delete', ({ messageId }, callback) => {
      try {
        const deleted = db.deleteMessage(messageId, user.id);
        if (deleted) {
          io.to(`conv:${deleted.conversationId}`).emit('message:deleted', {
            message: deleted
          });
          if (callback) callback({ success: true, message: deleted });
        }
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // React to message
    socket.on('message:react', ({ messageId, emoji }, callback) => {
      try {
        const updated = db.toggleReaction(messageId, user.id, emoji);
        if (updated) {
          io.to(`conv:${updated.conversationId}`).emit('message:reaction_updated', {
            message: updated
          });
          if (callback) callback({ success: true, message: updated });
        }
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // New conversation broadcast
    socket.on('conversation:create', ({ conversation }) => {
      conversation.participants.forEach((pid) => {
        io.to(`user:${pid}`).emit('conversation:new', { conversation });
      });
    });

    // Delete conversation broadcast
    socket.on('conversation:delete', ({ conversationId }, callback) => {
      try {
        const conv = db.getConversation(conversationId, user.id);
        const result = db.deleteConversation(conversationId, user.id);
        if (result && conv) {
          conv.participants.forEach((pid) => {
            io.to(`user:${pid}`).emit('conversation:deleted', { conversationId });
          });
          if (callback) callback({ success: true, conversationId });
        }
      } catch (err) {
        if (callback) callback({ error: err.message });
      }
    });

    // Ping check for latency measurement
    socket.on('ping:check', (timestamp, callback) => {
      if (typeof callback === 'function') callback(timestamp);
    });

    // Disconnect
    socket.on('disconnect', () => {
      const userSockets = onlineUsers.get(user.id);
      if (userSockets) {
        userSockets.delete(socket.id);
        if (userSockets.size === 0) {
          onlineUsers.delete(user.id);
          db.updateUserStatus(user.id, 'offline');
          io.emit('user:presence', {
            userId: user.id,
            status: 'offline',
            lastSeen: new Date().toISOString()
          });
        }
      }
    });
  });
};
