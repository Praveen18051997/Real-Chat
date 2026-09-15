import React from 'react';

export const Badge = ({ count, max = 99, className = '' }) => {
  if (!count || count <= 0) return null;

  const display = count > max ? `${max}+` : count;

  return (
    <span
      className={`inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-black leading-none text-white nordic-gradient rounded-full shadow-teal ${className}`}
    >
      {display}
    </span>
  );
};
