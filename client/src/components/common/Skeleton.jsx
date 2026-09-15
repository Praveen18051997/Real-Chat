import React from 'react';

export const ConversationSkeleton = () => (
  <div className="flex items-center space-x-3 p-3 animate-pulse">
    <div className="w-12 h-12 rounded-full bg-gray-200 dark:bg-gray-800 flex-shrink-0" />
    <div className="flex-1 space-y-2 py-1">
      <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-3/4" />
      <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-1/2" />
    </div>
  </div>
);

export const MessageSkeleton = ({ incoming = true }) => (
  <div className={`flex items-end space-x-2 my-4 ${incoming ? 'justify-start' : 'justify-end'} animate-pulse`}>
    {incoming && <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-800 flex-shrink-0" />}
    <div className={`space-y-2 ${incoming ? 'items-start' : 'items-end'} max-w-xs w-64`}>
      <div className={`h-10 rounded-2xl ${incoming ? 'bg-gray-200 dark:bg-gray-800 rounded-bl-sm' : 'bg-brand-200 dark:bg-brand-900/40 rounded-br-sm'}`} />
    </div>
  </div>
);
