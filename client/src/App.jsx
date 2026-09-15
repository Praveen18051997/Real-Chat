import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { useChat } from './context/ChatContext';
import { Login } from './components/auth/Login';
import { Register } from './components/auth/Register';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { PublicRoute } from './components/auth/PublicRoute';
import { TopCommandBar } from './components/layout/TopCommandBar';
import { BottomNavBar } from './components/layout/BottomNavBar';
import { Sidebar } from './components/sidebar/Sidebar';
import { ChatArea } from './components/chat/ChatArea';
import { ChatInspector } from './components/chat/ChatInspector';
import { ReconnectBanner } from './components/common/ReconnectBanner';
import { ToastContainer } from './components/common/Toast';

const MainLayout = () => {
  const { isMobileChatOpen, activeConversation, unreadTotal } = useChat();
  const [activeTab, setActiveTab] = useState('all');
  const [isNewChatOpen, setIsNewChatOpen] = useState(false);
  const [isNewGroupOpen, setIsNewGroupOpen] = useState(false);
  const [isInspectorOpen, setIsInspectorOpen] = useState(false);

  return (
    <div className="flex flex-col h-full h-[100dvh] max-h-[100dvh] w-full max-w-full overflow-hidden bg-[#F0F5F9] dark:bg-[#060D14] text-[#0F2438] dark:text-[#F1F7FB] p-1.5 sm:p-3 md:p-3.5 gap-1.5 sm:gap-3 transition-colors">
      {/* Real-time connection reconnecting/offline banner */}
      <ReconnectBanner />

      {/* Top Floating Command Deck */}
      <TopCommandBar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewChat={() => setIsNewChatOpen(true)}
        onOpenNewGroup={() => setIsNewGroupOpen(true)}
      />

      {/* Bento Workspace Canvas (Floating Islands) */}
      <div className="flex flex-1 gap-2 sm:gap-3 overflow-hidden min-h-0">
        {/* Floating Feed Island */}
        <div className={`h-full min-h-0 ${isMobileChatOpen ? 'hidden md:flex' : 'flex flex-1 md:flex-initial'}`}>
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isNewChatOpen={isNewChatOpen}
            setIsNewChatOpen={setIsNewChatOpen}
            isNewGroupOpen={isNewGroupOpen}
            setIsNewGroupOpen={setIsNewGroupOpen}
          />
        </div>

        {/* Floating Chat Stage Island */}
        <div className={`h-full min-h-0 flex-1 ${!isMobileChatOpen ? 'hidden md:flex' : 'flex w-full'}`}>
          <ChatArea
            isInspectorOpen={isInspectorOpen}
            onToggleInspector={() => setIsInspectorOpen(!isInspectorOpen)}
            onOpenNewChat={() => setIsNewChatOpen(true)}
            onOpenNewGroup={() => setIsNewGroupOpen(true)}
          />
        </div>

        {/* Collapsible Right Context Inspector Island (Desktop >= xl) */}
        {isInspectorOpen && activeConversation && (
          <div className="h-full hidden xl:flex">
            <ChatInspector
              conversation={activeConversation}
              onClose={() => setIsInspectorOpen(false)}
            />
          </div>
        )}
      </div>

      {/* Mobile / Tablet Slide-Over Drawer for Inspector (< xl) */}
      {isInspectorOpen && activeConversation && (
        <div className="xl:hidden fixed inset-0 z-50 flex justify-end bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs animate-fade-in">
          {/* Backdrop dismiss */}
          <div
            className="absolute inset-0"
            onClick={() => setIsInspectorOpen(false)}
          />
          {/* Slide-over panel */}
          <div className="relative z-10 w-[88vw] max-w-sm h-full p-2.5 animate-slide-up sm:animate-fade-in flex flex-col">
            <ChatInspector
              conversation={activeConversation}
              onClose={() => setIsInspectorOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (Hidden when inside chat or on desktop) */}
      {!isMobileChatOpen && (
        <div className="md:hidden flex-shrink-0 z-30">
          <BottomNavBar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            unreadTotal={unreadTotal}
            onOpenNewChat={() => setIsNewChatOpen(true)}
            onOpenNewGroup={() => setIsNewGroupOpen(true)}
          />
        </div>
      )}

      {/* Floating Notifications & Toasts */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Authentication Routes */}
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />

            {/* Protected Chat Application Route */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            />
            <Route path="/chat" element={<Navigate to="/" replace />} />

            {/* Catch-all fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
