import React, { createContext, useContext, useEffect, useState, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { soundManager } from '../utils/sound';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user, token } = useAuth();
  const [socket, setSocket] = useState(null);
  const [connectionState, setConnectionState] = useState('offline'); // 'connected' | 'connecting' | 'reconnecting' | 'offline'
  const [reconnectCountdown, setReconnectCountdown] = useState(0);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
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
    if (!user) return;

    if (socketRef.current) {
      socketRef.current.disconnect();
    }

    setConnectionState('connecting');

    const socketUrl =
      import.meta.env.VITE_SOCKET_URL ||
      (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1'
        ? window.location.origin
        : 'http://localhost:5000');

    const newSocket = io(socketUrl, {
      auth: {
        token: token,
        userId: user.id
      },
      query: {
        userId: user.id
      },
      reconnection: true,
      reconnectionAttempts: 20,
      reconnectionDelay: 1500,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      transports: ['polling', 'websocket'],
      upgrade: true
    });

    socketRef.current = newSocket;
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setConnectionState('connected');
      clearCountdown();

      // Measure initial latency
      const start = Date.now();
      newSocket.emit('ping:check', start, (clientStart) => {
        setLatency(Date.now() - clientStart);
      });
    });

    newSocket.on('disconnect', (reason) => {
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

    // Handle presence updates
    newSocket.on('users:online', (userIds) => {
      setOnlineUsers(new Set(userIds));
    });

    newSocket.on('user:presence', ({ userId, status }) => {
      setOnlineUsers((prev) => {
        const next = new Set(prev);
        if (status === 'online') {
          next.add(userId);
        } else {
          next.delete(userId);
        }
        return next;
      });
    });

    // Handle typing status
    newSocket.on('typing:status', ({ conversationId, userId, userName, isTyping }) => {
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
  }, [user, token]);

  // Connect on login, disconnect on logout
  useEffect(() => {
    if (user) {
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
  }, [user, token, connectSocket]);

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
