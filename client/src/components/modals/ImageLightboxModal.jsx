import React, { useEffect } from 'react';
import { X, Download, ExternalLink } from 'lucide-react';

export const ImageLightboxModal = ({ isOpen, onClose, src, alt }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !src) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in"
    >
      <div className="absolute top-4 right-4 flex items-center space-x-2 z-10">
        <a
          href={src}
          download
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition"
          title="Download full size"
        >
          <Download className="w-5 h-5" />
        </a>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur transition"
          title="Close (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl max-h-[90vh] flex items-center justify-center"
      >
        <img
          src={src}
          alt={alt || 'Full preview'}
          className="max-w-full max-h-[85vh] object-contain rounded-xl shadow-2xl animate-slide-up"
        />
      </div>
    </div>
  );
};
