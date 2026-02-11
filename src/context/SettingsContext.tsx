import { createContext, useContext, ReactNode, useCallback } from 'react';
import { Settings } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { formatCurrency } from '../utils/format';

interface SettingsContextType {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  resetSettings: () => void;
  fc: (amount: number) => string;
}

const defaultSettings: Settings = {
  currency: 'KRW',
  displayUnit: 'unit',
  theme: 'light',
};

const STORAGE_KEY = 'elmassuni_settings';

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useLocalStorage<Settings>(STORAGE_KEY, defaultSettings);

  const updateSettings = useCallback((updates: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, [setSettings]);

  const resetSettings = useCallback(() => {
    setSettings(defaultSettings);
  }, [setSettings]);

  const fc = useCallback((amount: number) => {
    return formatCurrency(amount, settings.currency, settings.displayUnit);
  }, [settings.currency, settings.displayUnit]);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings, fc }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettingsContext() {
  const context = useContext(SettingsContext);
  if (!context) {
    throw new Error('useSettingsContext must be used within a SettingsProvider');
  }
  return context;
}
