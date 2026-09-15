import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { soundManager } from '../utils/sound';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const isVercelServerless =
    typeof window !== 'undefined' &&
    window.location.hostname.includes('vercel.app') &&
    !import.meta.env.VITE_SOCKET_URL;

  const userId = user?.id;

  const [socket, setSocket] = useState(null);
  const [connectionState, setConnectionState] = useState(() => (isVercelServerless ? 'connected' : 'offline'));
  const [reconnectCountdown, setReconnectCountdown] = useState(0);
  // Only the currently authenticated logged-in user is online by default
  const [onlineUsers, setOnlineUsers] = useState(() => (userId ? new Set([userId]) : new Set()));
  const [typingMap, setTypingMap] = useState({}); // { [convId]: Set of userNames }
  const [latency, setLatency] = useState(null);

  const countdownIntervalRef = useRef(null);
  const reconnectDelayRef = useRef(3000);
  const socketRef = useRef(null);

  const clearCountdown = () => {
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    setReconnectCountdown(0);
  };

  const startReconnectCountdown = (seconds) => {
    clearCountdown();
    setReconnectCountdown(seconds);
    countdownIntervalRef.current = setInterval(() => {
      setReconnectCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const connectSocket = useCallback(() => {
    if (!userId) return null;

    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    // On Vercel serverless without an external WebSocket server (e.g. Render/Railway),
    // persistent WebSockets are not supported by serverless lambdas.
    // In this mode, only the logged-in user is online.
    if (isVercelServerless) {
      setConnectionState('connected');
      setOnlineUsers(new Set([userId]));
      return null;
    }

    setConnectionState('connecting');

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

    const newSocket = io(socketUrl, {
      auth: {
        token: token,
        userId: userId
      },
      query: {
        userId: userId
      },
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
      reconnectionDelayMax: 6000,
      timeout: 10000,
      transports: ['polling', 'websocket'],
      upgrade: true
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    let connectTimestamp = 0;
    let quickDisconnectCount = 0;

    newSocket.on('connect', () => {
      connectTimestamp = Date.now();
      if (quickDisconnectCount < 2) {
        setConnectionState('connected');
        clearCountdown();
      }

      // Measure initial latency
      const start = Date.now();
      newSocket.emit('ping:check', start, (clientStart) => {
        setLatency(Date.now() - clientStart);
      });
    });

    newSocket.on('disconnect', (reason) => {
      const aliveTime = Date.now() - connectTimestamp;
      if (aliveTime < 4000 && connectTimestamp > 0) {
        quickDisconnectCount += 1;
      } else {
        quickDisconnectCount = 0;
      }

      // If connection drops immediately (e.g. serverless function instance recycled / Session ID unknown)
      if (quickDisconnectCount >= 2) {
        console.warn('Persistent WebSocket connection unavailable (serverless environment). Halting socket loop; operating in REST sync mode.');
        newSocket.disconnect();
        setConnectionState('offline');
        clearCountdown();
        return;
      }

      if (reason === 'io client disconnect') {
        setConnectionState('offline');
      } else {
        setConnectionState('reconnecting');
        startReconnectCountdown(3);
      }
    });

    newSocket.on('connect_error', (error) => {
      console.warn('Socket connect error:', error.message);
      setConnectionState('reconnecting');
      startReconnectCountdown(3);
    });

    newSocket.on('reconnect_attempt', () => {
      setConnectionState('reconnecting');
    });

    newSocket.on('reconnect', () => {
      setConnectionState('connected');
      clearCountdown();
    });

    newSocket.on('reconnect_failed', () => {
      setConnectionState('offline');
      clearCountdown();
    });

    // Handle presence updates
    newSocket.on('users:online', (userIds) => {
      setOnlineUsers(new Set(userId ? [...userIds, userId] : userIds));
    });

    newSocket.on('user:presence', ({ userId: presenceUserId, status }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (status === 'online') {
          next.add(presenceUserId);
        } else {
          // Never mark currently logged in user as offline in their own session
          if (presenceUserId !== userId) {
            next.delete(presenceUserId);
          }
        }
        return next;
      });
    });

    // Handle typing status
    newSocket.on('typing:status', ({ conversationId, userId: typingUserId, userName, isTyping }) => {
      setTypingMap((prev) => {
        const currentSet = new Set(prev[conversationId] || []);
        if (isTyping) {
          currentSet.add(userName || 'Someone');
        } else {
          currentSet.delete(userName || 'Someone');
        }
        return {
          ...prev,
          [conversationId]: Array.from(currentSet)
        };
      });
    });

    return newSocket;
  }, [userId, token, isVercelServerless]);

  // Connect on login, disconnect on logout
  useEffect(() => {
    if (userId) {
      setOnlineUsers(new Set([userId]));
      const sock = connectSocket();
      return () => {
        clearCountdown();
        if (sock) sock.disconnect();
      };
    } else {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
      setConnectionState('offline');
      setOnlineUsers(new Set());
      setTypingMap({});
    }
  }, [userId, token, connectSocket]);

  // Manual reconnect trigger
  const reconnectNow = () => {
    clearCountdown();
    if (socketRef.current) {
      socketRef.current.connect();
    } else {
      connectSocket();
    }
  };

  // Typing helper triggers
  const startTyping = (conversationId) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('typing:start', { conversationId });
    }
  };

  const stopTyping = (conversationId) => {
    if (socketRef.current && socketRef.current.connected) {
      socketRef.current.emit('typing:stop', { conversationId });
    }
  };

  // Check if a user is currently online
  const isUserOnline = (userId) => {
    return onlineUsers.has(userId);
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        connectionState,
        reconnectCountdown,
        reconnectNow,
        onlineUsers,
        isUserOnline,
        typingMap,
        startTyping,
        stopTyping,
        latency
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
