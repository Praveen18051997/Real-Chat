import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { SocketProvider } from '../../context/SocketContext';
import { ChatProvider } from '../../context/ChatContext';
import { Loader2 } from 'lucide-react';

export const ProtectedRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-dark-bg text-slate-900 dark:text-dark-text space-y-4">
        <div className="w-12 h-12 rounded-2xl nordic-gradient flex items-center justify-center shadow-teal">
          <Loader2 className="w-6 h-6 animate-spin text-white" />
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-dark-muted">Checking authentication…</p>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    // Redirect unauthenticated visitors to /login, retaining previous location in state
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return (
    <SocketProvider>
      <ChatProvider>
        {children}
      </ChatProvider>
    </SocketProvider>
  );
};
