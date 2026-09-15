import React, { useState } from 'react';
import { getInitials, getRandomGradient } from '../../utils/helpers';
import { Users } from 'lucide-react';

export const Avatar = ({
  src,
  name = 'User',
  size = 'md',
  isOnline = false,
  showStatus = false,
  isGroup = false,
  className = ''
}) => {
  const [imgError, setImgError] = useState(false);

  const sizeClasses = {
    xs: 'w-6 h-6 text-xs',
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg'
  };

  const statusSizeClasses = {
    xs: 'w-2 h-2 ring-1',
    sm: 'w-2.5 h-2.5 ring-2',
    md: 'w-3 h-3 ring-2',
    lg: 'w-3.5 h-3.5 ring-2',
    xl: 'w-4 h-4 ring-2'
  };

  const gradient = getRandomGradient(name);

  return (
    <div className={`relative inline-block flex-shrink-0 ${className}`}>
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          onError={() => setImgError(true)}
          className={`${sizeClasses[size] || sizeClasses.md} rounded-full object-cover shadow-sm bg-gray-200 dark:bg-gray-700`}
        />
      ) : isGroup ? (
        <div
          className={`${sizeClasses[size] || sizeClasses.md} rounded-full nordic-gradient text-white flex items-center justify-center font-medium shadow-sm`}
        >
          <Users className={size === 'xs' || size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5'} />
        </div>
      ) : (
        <div
          className={`${sizeClasses[size] || sizeClasses.md} rounded-full bg-gradient-to-tr ${gradient} text-white flex items-center justify-center font-semibold shadow-sm`}
        >
          {getInitials(name)}
        </div>
      )}

      {showStatus && !isGroup && (
        <span
          className={`absolute bottom-0 right-0 block rounded-full ring-white dark:ring-[#0C1824] ${
            statusSizeClasses[size] || statusSizeClasses.md
          } ${isOnline ? 'bg-emerald-500 shadow-xs' : 'bg-gray-400 dark:bg-gray-600'}`}
          title={isOnline ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
};
