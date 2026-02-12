import { createContext, useContext, ReactNode, useCallback, useState, useEffect } from 'react';
import { Settings } from '../types';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';
import { formatCurrency } from '../utils/format';

interface SettingsContextType {
  settings: Settings;
  updateSettings: (updates: Partial<Settings>) => void;
  resetSettings: () => void;
  fc: (amount: number) => string;
  loading: boolean;
}

const defaultSettings: Settings = {
  currency: 'KRW',
  displayUnit: 'unit',
  theme: 'light',
};

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setSettings(defaultSettings); setLoading(false); return; }

    setLoading(true);
    supabase
      .from('settings')
      .select('*')
      .eq('user_id', user.id)
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setSettings({
            currency: data.currency,
            displayUnit: data.display_unit,
            theme: data.theme,
          });
        }
        setLoading(false);
      });
  }, [user]);

  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);

    if (!user) return;

    const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (updates.currency !== undefined) dbUpdates.currency = updates.currency;
    if (updates.displayUnit !== undefined) dbUpdates.display_unit = updates.displayUnit;
    if (updates.theme !== undefined) dbUpdates.theme = updates.theme;

    await supabase
      .from('settings')
      .update(dbUpdates)
      .eq('user_id', user.id);
  }, [user, settings]);

  const resetSettings = useCallback(async () => {
    setSettings(defaultSettings);
    if (!user) return;
    await supabase
      .from('settings')
      .update({
        currency: defaultSettings.currency,
        display_unit: defaultSettings.displayUnit,
        theme: defaultSettings.theme,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id);
  }, [user]);

  const fc = useCallback((amount: number) => {
    return formatCurrency(amount, settings.currency, settings.displayUnit);
  }, [settings.currency, settings.displayUnit]);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings, fc, loading }}>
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
