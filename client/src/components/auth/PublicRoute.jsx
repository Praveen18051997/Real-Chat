import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loader2 } from 'lucide-react';

export const PublicRoute = ({ children }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] dark:bg-dark-bg text-slate-900 dark:text-dark-text space-y-4">
        <div className="w-12 h-12 rounded-2xl nordic-gradient flex items-center justify-center shadow-teal">
          <Loader2 className="w-6 h-6 animate-spin text-white" />
        </div>
        <p className="text-sm font-medium text-slate-500 dark:text-dark-muted">Loading…</p>
      </div>
    );
  }

  // If already logged in, redirect away from public auth pages into the protected chat app
  if (isAuthenticated && user) {
    return <Navigate to="/" replace />;
  }

  return children;
};
