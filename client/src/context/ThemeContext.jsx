import React, { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const userSet = localStorage.getItem('chat_theme_user_set');
    if (userSet === 'true') {
      const saved = localStorage.getItem('chat_theme');
      if (saved === 'dark' || saved === 'light') {
        return saved;
      }
    }
    // Clean up any stale auto-saved dark theme so default is strictly light
    localStorage.removeItem('chat_theme');
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => {
      const nextTheme = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('chat_theme', nextTheme);
      localStorage.setItem('chat_theme_user_set', 'true');
      return nextTheme;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
