import React from 'react';
import { useSocket } from '../../context/SocketContext';
import { WifiOff, RefreshCw } from 'lucide-react';

export const ReconnectBanner = () => {
  const { connectionState, reconnectCountdown, reconnectNow } = useSocket();

  if (connectionState === 'connected') return null;

  return (
    <div className="bg-amber-500/95 dark:bg-amber-600/90 backdrop-blur text-white px-4 py-2 flex items-center justify-between text-xs sm:text-sm font-medium z-50 shadow-md transition-all">
      <div className="flex items-center space-x-2">
        <WifiOff className="w-4 h-4 animate-pulse flex-shrink-0" />
        <span>
          {connectionState === 'reconnecting'
            ? `Connection lost. Reconnecting${
                reconnectCountdown > 0 ? ` in ${reconnectCountdown}s…` : '…'
              }`
            : 'You are currently offline.'}
        </span>
      </div>
      <button
        onClick={reconnectNow}
        className="flex items-center space-x-1.5 bg-white/20 hover:bg-white/30 active:bg-white/40 px-2.5 py-1 rounded transition text-xs font-semibold"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>Retry Now</span>
      </button>
    </div>
  );
};
