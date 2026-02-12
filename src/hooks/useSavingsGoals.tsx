import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { SavingsGoal } from '../types';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface DbSavingsGoal {
  id: string;
  user_id: string;
  name: string;
  target_amount: number;
  current_amount: number;
  image_url: string | null;
}

function fromDb(row: DbSavingsGoal): SavingsGoal {
  return {
    id: row.id,
    name: row.name,
    targetAmount: row.target_amount,
    currentAmount: row.current_amount,
    imageUrl: row.image_url ?? undefined,
  };
}

function toDb(g: Omit<SavingsGoal, 'id'>, userId: string) {
  return {
    user_id: userId,
    name: g.name,
    target_amount: g.targetAmount,
    current_amount: g.currentAmount,
    image_url: g.imageUrl ?? null,
  };
}

const CACHE_KEY = 'cache_savings_goals';

function readCache(): SavingsGoal[] {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function writeCache(data: SavingsGoal[]) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch {}
}

interface SavingsGoalsContextType {
  savingsGoals: SavingsGoal[];
  loading: boolean;
  addSavingsGoal: (goal: Omit<SavingsGoal, 'id'>) => void;
  updateSavingsGoal: (id: string, updates: Partial<SavingsGoal>) => void;
  deleteSavingsGoal: (id: string) => void;
}

const SavingsGoalsContext = createContext<SavingsGoalsContextType | undefined>(undefined);

export function SavingsGoalsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(readCache);
  const [loading, setLoading] = useState(true);

  useEffect(() => { writeCache(savingsGoals); }, [savingsGoals]);

  useEffect(() => {
    if (!user) { setSavingsGoals([]); setLoading(false); return; }

    setLoading(true);
    supabase
      .from('savings_goals')
      .select('*')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (!error && data) setSavingsGoals(data.map(fromDb));
        setLoading(false);
      });
  }, [user]);

  const addSavingsGoal = useCallback((goal: Omit<SavingsGoal, 'id'>) => {
    if (!user) return;

    const tempId = crypto.randomUUID();
    const optimistic: SavingsGoal = { id: tempId, ...goal };
    setSavingsGoals(prev => [...prev, optimistic]);

    supabase
      .from('savings_goals')
      .insert(toDb(goal, user.id))
      .select()
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setSavingsGoals(prev => prev.map(g => g.id === tempId ? fromDb(data) : g));
        } else {
          setSavingsGoals(prev => prev.filter(g => g.id !== tempId));
        }
      });
  }, [user]);

  const updateSavingsGoal = useCallback((id: string, updates: Partial<SavingsGoal>) => {
    if (!user) return;

    setSavingsGoals(prev => prev.map(g => g.id === id ? { ...g, ...updates } : g));

    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.targetAmount !== undefined) dbUpdates.target_amount = updates.targetAmount;
    if (updates.currentAmount !== undefined) dbUpdates.current_amount = updates.currentAmount;
    if (updates.imageUrl !== undefined) dbUpdates.image_url = updates.imageUrl;

    supabase
      .from('savings_goals')
      .update(dbUpdates)
      .eq('id', id)
      .eq('user_id', user.id);
  }, [user]);

  const deleteSavingsGoal = useCallback((id: string) => {
    if (!user) return;

    setSavingsGoals(prev => prev.filter(g => g.id !== id));

    supabase
      .from('savings_goals')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
  }, [user]);

  return (
    <SavingsGoalsContext.Provider value={{ savingsGoals, loading, addSavingsGoal, updateSavingsGoal, deleteSavingsGoal }}>
      {children}
    </SavingsGoalsContext.Provider>
  );
}

export function useSavingsGoals() {
  const context = useContext(SavingsGoalsContext);
  if (!context) {
    throw new Error('useSavingsGoals must be used within a SavingsGoalsProvider');
  }
  return context;
}
