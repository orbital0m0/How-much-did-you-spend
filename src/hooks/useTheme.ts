import { useEffect } from 'react';
import { useSettingsContext } from '../context/SettingsContext';

export function useTheme() {
  const { settings, updateSettings } = useSettingsContext();

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const toggleTheme = () => {
    updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' });
  };

  const setTheme = (theme: 'light' | 'dark') => {
    updateSettings({ theme });
  };

  return {
    theme: settings.theme,
    toggleTheme,
    setTheme,
    isDark: settings.theme === 'dark',
  };
}
