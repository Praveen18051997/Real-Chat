import React, { useState, useEffect } from 'react';
import { useSocket } from '../../context/SocketContext';
import { WifiOff, RefreshCw, X } from 'lucide-react';

export const ReconnectBanner = () => {
  const { connectionState, reconnectNow } = useSocket();
  const [show, setShow] = useState(false);

  useEffect(() => {
    // If connected, never show
    if (connectionState === 'connected') {
      setShow(false);
      return;
    }

    // Check if user has already been notified in this session (shows only once on login)
    const alreadyNotified = sessionStorage.getItem('etalk_connection_banner_notified');
    if (alreadyNotified) {
      return;
    }

    // Show only once while logging in if real-time connection is unavailable
    const timer = setTimeout(() => {
      if (connectionState !== 'connected') {
        setShow(true);
        sessionStorage.setItem('etalk_connection_banner_notified', 'true');

        // Automatically dismiss after 4.5 seconds so it slides away cleanly
        const autoDismiss = setTimeout(() => {
          setShow(false);
        }, 4500);

        return () => clearTimeout(autoDismiss);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [connectionState]);

  if (!show || connectionState === 'connected') return null;

  return (
    <div className="bg-amber-500/95 dark:bg-amber-600/90 backdrop-blur text-white px-4 py-2 flex items-center justify-between text-xs sm:text-sm font-medium z-50 shadow-md transition-all animate-fade-in">
      <div className="flex items-center space-x-2">
        <WifiOff className="w-4 h-4 animate-pulse flex-shrink-0" />
        <span>Real-time offline — REST sync active.</span>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => {
            sessionStorage.removeItem('etalk_connection_banner_notified');
            reconnectNow();
          }}
          className="flex items-center space-x-1.5 bg-white/20 hover:bg-white/30 active:bg-white/40 px-2.5 py-1 rounded transition text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Now</span>
        </button>
        <button
          onClick={() => setShow(false)}
          title="Dismiss banner"
          className="p-1 hover:bg-white/20 active:bg-white/30 rounded transition text-white/80 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
