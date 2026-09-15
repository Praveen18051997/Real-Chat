import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

// Synchronously initialize token and headers to prevent 401 race conditions on page load
const initialAuthToken = localStorage.getItem('chat_token');
const initialAuthUserStr = localStorage.getItem('chat_user');
if (initialAuthToken) {
  axios.defaults.headers.common['Authorization'] = `Bearer ${initialAuthToken}`;
}
if (initialAuthUserStr) {
  try {
    const parsed = JSON.parse(initialAuthUserStr);
    if (parsed?.id) {
      axios.defaults.headers.common['x-user-id'] = parsed.id;
    }
  } catch (e) {}
}

// Request interceptor guarantees all outgoing requests have latest credentials attached
axios.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('chat_token');
    const userStr = localStorage.getItem('chat_user');

    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (userStr && !config.headers['x-user-id']) {
      try {
        const parsed = JSON.parse(userStr);
        if (parsed?.id) {
          config.headers['x-user-id'] = parsed.id;
        }
      } catch (e) {}
    }

    return config;
  },
  (error) => Promise.reject(error)
);

const SEED_DEMO_USERS = [
  {
    id: 'user-admin',
    name: 'Demo Admin',
    email: 'admin@example.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    bio: 'E-Talk System Administrator ⚡',
    status: 'offline'
  },
  {
    id: 'user-1',
    name: 'Suriya Sivakumar',
    email: 'suriya@example.com',
    role: 'Product Designer',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    bio: 'Product Designer & Creative Lead 🎨',
    status: 'offline'
  },
  {
    id: 'user-2',
    name: 'Joseph Vijay',
    email: 'vijay@example.com',
    role: 'Senior Core Systems Engineer',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
    bio: 'Senior Core Systems Engineer ⚛️',
    status: 'offline'
  },
  {
    id: 'user-3',
    name: 'Vikram',
    email: 'vikram@example.com',
    role: 'Operations & Security Lead',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
    bio: 'Operations & Security Lead 🚀',
    status: 'offline'
  },
  {
    id: 'user-4',
    name: 'Aishwarya',
    email: 'aishwarya@example.com',
    role: 'Cloud Architect',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    bio: 'Cloud Architect & Data Strategist 🛠️',
    status: 'offline'
  },
  {
    id: 'user-5',
    name: 'Ramika Sen',
    email: 'ramika@example.com',
    role: 'Strategic Director',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    bio: 'Strategic Director & Policy Lead ⚖️',
    status: 'offline'
  }
];

export const DEMO_USER_EMAILS = new Set([
  'admin@example.com',
  'suriya@example.com',
  'vijay@example.com',
  'vikram@example.com',
  'aishwarya@example.com',
  'ramika@example.com',
  'sarah@example.com',
  'alex@example.com',
  'elena@example.com',
  'marcus@example.com',
  'priya@example.com'
]);

export const DEMO_USER_IDS = new Set([
  'user-admin',
  'user-1',
  'user-2',
  'user-3',
  'user-4',
  'user-5'
]);

export const isDemoUser = (u) => {
  if (!u) return false;
  return (
    DEMO_USER_IDS.has(u.id) ||
    (u.email && DEMO_USER_EMAILS.has(u.email.toLowerCase().trim()))
  );
};

const getMergedUsers = (serverUsers = []) => {
  const byEmail = new Map();

  // 1. Seed demo users first
  SEED_DEMO_USERS.forEach((u) => {
    const key = u.email.toLowerCase().trim();
    byEmail.set(key, { ...u, isDemo: true });
  });

  // 2. Local registered users (clean up and deduplicate by email)
  try {
    const rawLocal = JSON.parse(localStorage.getItem('etalk_registered_users') || '[]');
    const sanitizedLocal = [];
    const seenEmails = new Set();

    rawLocal.forEach((u) => {
      if (u && u.email) {
        const key = u.email.toLowerCase().trim();
        if (!DEMO_USER_EMAILS.has(key)) {
          if (!seenEmails.has(key)) {
            seenEmails.add(key);
            sanitizedLocal.push(u);
          }
          const existing = byEmail.get(key) || {};
          byEmail.set(key, {
            ...existing,
            ...u,
            role: u.role || key,
            isDemo: false
          });
        }
      }
    });

    // Write back sanitized list to prevent duplicates in user's browser localStorage
    if (sanitizedLocal.length !== rawLocal.length) {
      localStorage.setItem('etalk_registered_users', JSON.stringify(sanitizedLocal));
    }
  } catch (e) {}

  // 3. Server users (authoritative for IDs, presence, and live data)
  serverUsers.forEach((u) => {
    if (u && u.email) {
      const key = u.email.toLowerCase().trim();
      const existing = byEmail.get(key) || {};
      const isDemo = DEMO_USER_EMAILS.has(key) || DEMO_USER_IDS.has(u.id);
      byEmail.set(key, {
        ...existing,
        ...u,
        isDemo
      });
    }
  });

  return Array.from(byEmail.values());
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    // Only restore user if session is explicitly active in this browser session
    const sessionActive = sessionStorage.getItem('chat_session_active');
    if (!sessionActive) {
      // Clear any leftover dev session so authentication page comes first
      localStorage.removeItem('chat_user');
      localStorage.removeItem('chat_token');
      return null;
    }
    const saved = localStorage.getItem('chat_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => {
    const sessionActive = sessionStorage.getItem('chat_session_active');
    if (!sessionActive) return null;
    return localStorage.getItem('chat_token') || null;
  });
  const [loading, setLoading] = useState(false);
  const [availableUsers, setAvailableUsers] = useState(() => getMergedUsers());

  // Configure axios authorization header
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('chat_token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('chat_token');
    }

    if (user) {
      localStorage.setItem('chat_user', JSON.stringify(user));
      axios.defaults.headers.common['x-user-id'] = user.id;
    } else {
      localStorage.removeItem('chat_user');
      delete axios.defaults.headers.common['x-user-id'];
    }
  }, [token, user]);

  // Check auth and fetch directory of users
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (token) {
          const res = await axios.get('/api/auth/me');
          setUser(res.data.user);
        }
      } catch (err) {
        console.warn('Session expired or invalid, logging out');
        logout();
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      initAuth();
    } else {
      setLoading(false);
    }
  }, [token]);

  // Fetch directory of users whenever user is logged in
  useEffect(() => {
    if (user) {
      // Sync user profile with latest seed profile if user is a seed demo user
      const seedMatch = SEED_DEMO_USERS.find((s) => s.id === user.id);
      if (seedMatch && (user.name !== seedMatch.name || user.email !== seedMatch.email)) {
        setUser((prev) => ({
          ...prev,
          name: seedMatch.name,
          email: seedMatch.email,
          avatar: seedMatch.avatar,
          bio: seedMatch.bio
        }));
      }

      axios.get('/api/auth/users')
        .then((res) => {
          setAvailableUsers(getMergedUsers([...(res.data.users || []), user]));
        })
        .catch(() => {});
    }
  }, [user?.id]);

  const login = async (email, password) => {
    try {
      localStorage.removeItem('etalk_active_conversation_id');
      sessionStorage.removeItem('etalk_connection_banner_notified');
      const res = await axios.post('/api/auth/login', { email, password });
      sessionStorage.setItem('chat_session_active', 'true');
      if (res.data.token) {
        localStorage.setItem('chat_token', res.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      }
      if (res.data.user) {
        localStorage.setItem('chat_user', JSON.stringify(res.data.user));
        axios.defaults.headers.common['x-user-id'] = res.data.user.id;
      }
      setUser(res.data.user);
      setToken(res.data.token);
      setAvailableUsers((prev) => getMergedUsers([...prev, res.data.user]));
      return res.data.user;
    } catch (err) {
      // In case in-memory server was restarted, re-register from localStorage
      try {
        const storedUsers = JSON.parse(localStorage.getItem('etalk_registered_users') || '[]');
        const localMatch = storedUsers.find(
          (u) => u.email?.toLowerCase().trim() === email.toLowerCase().trim()
        );
        if (localMatch && localMatch.password === password) {
          localStorage.removeItem('etalk_active_conversation_id');
          const regRes = await axios.post('/api/auth/register', {
            name: localMatch.name,
            email: localMatch.email,
            password: localMatch.password,
            bio: localMatch.bio,
            avatar: localMatch.avatar
          });
          sessionStorage.setItem('chat_session_active', 'true');
          if (regRes.data.token) {
            localStorage.setItem('chat_token', regRes.data.token);
            axios.defaults.headers.common['Authorization'] = `Bearer ${regRes.data.token}`;
          }
          if (regRes.data.user) {
            localStorage.setItem('chat_user', JSON.stringify(regRes.data.user));
            axios.defaults.headers.common['x-user-id'] = regRes.data.user.id;
          }
          setUser(regRes.data.user);
          setToken(regRes.data.token);
          return regRes.data.user;
        }
      } catch (syncErr) {
        // Continue to throw original error
      }
      throw err;
    }
  };

  const register = async (formData) => {
    localStorage.removeItem('etalk_active_conversation_id');
    const res = await axios.post('/api/auth/register', formData);
    sessionStorage.setItem('chat_session_active', 'true');
    if (res.data.token) {
      localStorage.setItem('chat_token', res.data.token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
    }
    if (res.data.user) {
      localStorage.setItem('chat_user', JSON.stringify(res.data.user));
      axios.defaults.headers.common['x-user-id'] = res.data.user.id;
    }
    setUser(res.data.user);
    setToken(res.data.token);
    // Refresh available users
    setAvailableUsers((prev) => getMergedUsers([...prev, res.data.user]));
    return res.data.user;
  };

  // Fast 1-click switch for demo testing (e.g. switch between Sarah and Alex)
  const switchUser = async (userId) => {
    try {
      localStorage.removeItem('etalk_active_conversation_id');
      const targetUser = availableUsers.find((u) => u.id === userId);
      const res = await axios.post('/api/auth/switch', {
        userId,
        userProfile: targetUser
          ? {
              id: targetUser.id,
              name: targetUser.name,
              email: targetUser.email,
              avatar: targetUser.avatar,
              bio: targetUser.bio
            }
          : undefined
      });
      sessionStorage.setItem('chat_session_active', 'true');
      if (res.data.token) {
        localStorage.setItem('chat_token', res.data.token);
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      }
      if (res.data.user) {
        localStorage.setItem('chat_user', JSON.stringify(res.data.user));
        axios.defaults.headers.common['x-user-id'] = res.data.user.id;
      }
      setUser(res.data.user);
      setToken(res.data.token);
      return res.data.user;
    } catch (err) {
      console.error('Failed to switch user:', err);
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    sessionStorage.removeItem('chat_session_active');
    sessionStorage.removeItem('etalk_connection_banner_notified');
    localStorage.removeItem('chat_user');
    localStorage.removeItem('chat_token');
    localStorage.removeItem('etalk_active_conversation_id');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        availableUsers,
        login,
        register,
        switchUser,
        logout,
        isAuthenticated: !!user
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
