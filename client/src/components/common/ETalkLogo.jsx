import React from 'react';

export const ETalkLogo = ({ size = 'md', className = '', withGlow = true, alt = 'E-Talk Logo' }) => {
  const sizeMap = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-11 h-11',
    lg: 'w-16 h-16',
    xl: 'w-24 h-24'
  };

  const currentSize = sizeMap[size] || sizeMap.md;

  return (
    <div
      className={`relative inline-flex items-center justify-center flex-shrink-0 ${currentSize} ${className}`}
    >
      <img
        src="/logo.png"
        alt={alt}
        className={`w-full h-full object-contain select-none transition-all duration-300 ${
          withGlow ? 'filter drop-shadow-[0_4px_14px_rgba(13,148,136,0.45)]' : ''
        }`}
        loading="eager"
        decoding="sync"
      />
    </div>
  );
};
