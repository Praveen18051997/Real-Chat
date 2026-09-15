export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
};

export const getInitials = (name) => {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export const getRandomGradient = (seed = '') => {
  const gradients = [
    'from-brand-600 to-glacier-600',
    'from-teal-600 to-cyan-600',
    'from-glacier-600 to-brand-500',
    'from-teal-700 to-emerald-600',
    'from-sky-600 to-teal-600',
    'from-teal-600 to-glacier-500',
  ];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % gradients.length;
  return gradients[index];
};

export const truncateText = (text, maxLength = 36) => {
  if (!text) return '';
  return text.length > maxLength ? text.slice(0, maxLength) + '…' : text;
};

export const sortConversationsByRecent = (convList) => {
  if (!Array.isArray(convList)) return [];
  return [...convList].sort((a, b) => {
    const getTime = (c) => {
      if (!c) return 0;
      if (c.lastMessage?.createdAt) {
        const t = new Date(c.lastMessage.createdAt).getTime();
        if (!isNaN(t)) return t;
      }
      if (c.updatedAt) {
        const t = new Date(c.updatedAt).getTime();
        if (!isNaN(t)) return t;
      }
      if (c.createdAt) {
        const t = new Date(c.createdAt).getTime();
        if (!isNaN(t)) return t;
      }
      return 0;
    };
    return getTime(b) - getTime(a);
  });
};

