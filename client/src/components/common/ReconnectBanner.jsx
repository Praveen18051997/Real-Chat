import React, { useState, useEffect } from 'react';
import { useSocket } from '../../context/SocketContext';
import { WifiOff, RefreshCw, X } from 'lucide-react';

export const ReconnectBanner = () => {
  const { connectionState, reconnectCountdown, reconnectNow } = useSocket();
  const [visible, setVisible] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (connectionState === 'connected') {
      setVisible(false);
      setDismissed(false);
      return;
    }

    // Debounce: Only show banner if disconnected for more than 2.5 seconds.
    // This prevents transient reconnections from flashing on screen.
    const timer = setTimeout(() => {
      setVisible(true);
    }, 2500);

    return () => clearTimeout(timer);
  }, [connectionState]);

  if (!visible || dismissed || connectionState === 'connected') return null;

  return (
    <div className="bg-amber-500/95 dark:bg-amber-600/90 backdrop-blur text-white px-4 py-2 flex items-center justify-between text-xs sm:text-sm font-medium z-50 shadow-md transition-all animate-fade-in">
      <div className="flex items-center space-x-2">
        <WifiOff className="w-4 h-4 animate-pulse flex-shrink-0" />
        <span>
          {connectionState === 'reconnecting'
            ? `Real-time connecting${
                reconnectCountdown > 0 ? ` in ${reconnectCountdown}s…` : '…'
              }`
            : 'Real-time offline (REST sync active).'}
        </span>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={reconnectNow}
          className="flex items-center space-x-1.5 bg-white/20 hover:bg-white/30 active:bg-white/40 px-2.5 py-1 rounded transition text-xs font-semibold cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Now</span>
        </button>
        <button
          onClick={() => setDismissed(true)}
          title="Dismiss banner"
          className="p-1 hover:bg-white/20 active:bg-white/30 rounded transition text-white/80 hover:text-white cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
