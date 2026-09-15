import React from 'react';
import { useChat } from '../../context/ChatContext';
import { CheckCircle2, AlertCircle, Info, MessageSquare, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useChat();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col space-y-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => {
            if (toast.onClick) toast.onClick();
            removeToast(toast.id);
          }}
          className={`pointer-events-auto p-3.5 rounded-xl shadow-xl border backdrop-blur-md transition-all transform animate-slide-up flex items-start space-x-3 cursor-pointer ${
            toast.type === 'error'
              ? 'bg-rose-50/95 dark:bg-rose-950/90 border-rose-200 dark:border-rose-900/50 text-rose-900 dark:text-rose-200 shadow-lg'
              : toast.type === 'success'
              ? 'bg-emerald-50/95 dark:bg-emerald-950/90 border-emerald-200 dark:border-emerald-900/50 text-emerald-900 dark:text-emerald-200 shadow-cosmic'
              : toast.type === 'message'
              ? 'bg-white/95 dark:bg-dark-card/95 border-brand-200/80 dark:border-dark-border text-slate-900 dark:text-dark-text shadow-cosmic'
              : 'bg-white/95 dark:bg-dark-card/95 border-slate-200 dark:border-dark-border text-slate-900 dark:text-dark-text shadow-cosmic'
          }`}
        >
          <div className="flex-shrink-0 mt-0.5">
            {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-rose-500" />}
            {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
            {toast.type === 'message' && <MessageSquare className="w-5 h-5 text-brand-600 dark:text-brand-400" />}
            {(!toast.type || toast.type === 'info') && <Info className="w-5 h-5 text-brand-600 dark:text-brand-400" />}
          </div>
          <div className="flex-1 min-w-0">
            {toast.title && <p className="text-sm font-semibold leading-snug">{toast.title}</p>}
            {toast.description && (
              <p className="text-xs opacity-90 truncate mt-0.5 leading-relaxed">
                {toast.description}
              </p>
            )}
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              removeToast(toast.id);
            }}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-0.5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
