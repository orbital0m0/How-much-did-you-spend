import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { FixedExpense } from '../types';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface DbFixedExpense {
  id: string;
  user_id: string;
  category: string;
  name: string;
  amount: number;
  payment_day: number;
  payment_method: 'card' | 'cash';
}

function fromDb(row: DbFixedExpense): FixedExpense {
  return {
    id: row.id,
    category: row.category,
    name: row.name,
    amount: row.amount,
    paymentDay: row.payment_day,
    paymentMethod: row.payment_method,
  };
}

function toDb(e: Omit<FixedExpense, 'id'>, userId: string) {
  return {
    user_id: userId,
    category: e.category,
    name: e.name,
    amount: e.amount,
    payment_day: e.paymentDay,
    payment_method: e.paymentMethod,
  };
}

const CACHE_KEY = 'cache_fixed_expenses';

function readCache(): FixedExpense[] {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function writeCache(data: FixedExpense[]) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch {}
}

interface FixedExpensesContextType {
  fixedExpenses: FixedExpense[];
  loading: boolean;
  addFixedExpense: (expense: Omit<FixedExpense, 'id'>) => void;
  updateFixedExpense: (id: string, updates: Partial<FixedExpense>) => void;
  deleteFixedExpense: (id: string) => void;
}

const FixedExpensesContext = createContext<FixedExpensesContextType | undefined>(undefined);

export function FixedExpensesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [fixedExpenses, setFixedExpenses] = useState<FixedExpense[]>(readCache);
  const [loading, setLoading] = useState(true);

  useEffect(() => { writeCache(fixedExpenses); }, [fixedExpenses]);

  useEffect(() => {
    if (!user) { setFixedExpenses([]); setLoading(false); return; }

    setLoading(true);
    supabase
      .from('fixed_expenses')
      .select('*')
      .eq('user_id', user.id)
      .then(({ data, error }) => {
        if (!error && data) setFixedExpenses(data.map(fromDb));
        setLoading(false);
      });
  }, [user]);

  const addFixedExpense = useCallback((expense: Omit<FixedExpense, 'id'>) => {
    if (!user) return;

    const tempId = crypto.randomUUID();
    const optimistic: FixedExpense = { id: tempId, ...expense };
    setFixedExpenses(prev => [...prev, optimistic]);

    supabase
      .from('fixed_expenses')
      .insert(toDb(expense, user.id))
      .select()
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setFixedExpenses(prev => prev.map(e => e.id === tempId ? fromDb(data) : e));
        } else {
          setFixedExpenses(prev => prev.filter(e => e.id !== tempId));
        }
      });
  }, [user]);

  const updateFixedExpense = useCallback((id: string, updates: Partial<FixedExpense>) => {
    if (!user) return;

    setFixedExpenses(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));

    const dbUpdates: Record<string, unknown> = {};
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
    if (updates.paymentDay !== undefined) dbUpdates.payment_day = updates.paymentDay;
    if (updates.paymentMethod !== undefined) dbUpdates.payment_method = updates.paymentMethod;

    supabase
      .from('fixed_expenses')
      .update(dbUpdates)
      .eq('id', id)
      .eq('user_id', user.id);
  }, [user]);

  const deleteFixedExpense = useCallback((id: string) => {
    if (!user) return;

    setFixedExpenses(prev => prev.filter(e => e.id !== id));

    supabase
      .from('fixed_expenses')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
  }, [user]);

  return (
    <FixedExpensesContext.Provider value={{ fixedExpenses, loading, addFixedExpense, updateFixedExpense, deleteFixedExpense }}>
      {children}
    </FixedExpensesContext.Provider>
  );
}

export function useFixedExpenses() {
  const context = useContext(FixedExpensesContext);
  if (!context) {
    throw new Error('useFixedExpenses must be used within a FixedExpensesProvider');
  }
  return context;
}
