import { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { Transaction } from '../types';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

interface DbTransaction {
  id: string;
  user_id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  payment_method: 'card' | 'cash';
  installment: number | null;
}

function fromDb(row: DbTransaction): Transaction {
  return {
    id: row.id,
    type: row.type,
    amount: row.amount,
    category: row.category,
    description: row.description,
    date: row.date,
    paymentMethod: row.payment_method,
    installment: row.installment ?? undefined,
  };
}

function toDb(t: Omit<Transaction, 'id'>, userId: string) {
  return {
    user_id: userId,
    type: t.type,
    amount: t.amount,
    category: t.category,
    description: t.description,
    date: t.date,
    payment_method: t.paymentMethod,
    installment: t.installment ?? null,
  };
}

const CACHE_KEY = 'cache_transactions';

function readCache(): Transaction[] {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

function writeCache(data: Transaction[]) {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch {}
}

interface TransactionsContextType {
  transactions: Transaction[];
  loading: boolean;
  addTransaction: (transaction: Omit<Transaction, 'id'>) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  getTransactionById: (id: string) => Transaction | undefined;
}

const TransactionsContext = createContext<TransactionsContextType | undefined>(undefined);

export function TransactionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>(readCache);
  const [loading, setLoading] = useState(true);
  const cacheRef = useRef(transactions);

  // Keep cache in sync
  useEffect(() => {
    cacheRef.current = transactions;
    writeCache(transactions);
  }, [transactions]);

  useEffect(() => {
    if (!user) { setTransactions([]); setLoading(false); return; }

    setLoading(true);
    supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setTransactions(data.map(fromDb));
        setLoading(false);
      });
  }, [user]);

  const addTransaction = useCallback((transaction: Omit<Transaction, 'id'>) => {
    if (!user) return;

    const tempId = crypto.randomUUID();
    const optimistic: Transaction = { id: tempId, ...transaction };
    setTransactions(prev => [optimistic, ...prev]);

    supabase
      .from('transactions')
      .insert(toDb(transaction, user.id))
      .select()
      .single()
      .then(({ data, error }) => {
        if (!error && data) {
          setTransactions(prev => prev.map(t => t.id === tempId ? fromDb(data) : t));
        } else {
          setTransactions(prev => prev.filter(t => t.id !== tempId));
        }
      });
  }, [user]);

  const updateTransaction = useCallback((id: string, updates: Partial<Transaction>) => {
    if (!user) return;

    setTransactions(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));

    const dbUpdates: Record<string, unknown> = {};
    if (updates.type !== undefined) dbUpdates.type = updates.type;
    if (updates.amount !== undefined) dbUpdates.amount = updates.amount;
    if (updates.category !== undefined) dbUpdates.category = updates.category;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.date !== undefined) dbUpdates.date = updates.date;
    if (updates.paymentMethod !== undefined) dbUpdates.payment_method = updates.paymentMethod;
    if (updates.installment !== undefined) dbUpdates.installment = updates.installment;

    supabase
      .from('transactions')
      .update(dbUpdates)
      .eq('id', id)
      .eq('user_id', user.id);
  }, [user]);

  const deleteTransaction = useCallback((id: string) => {
    if (!user) return;

    setTransactions(prev => prev.filter(t => t.id !== id));

    supabase
      .from('transactions')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);
  }, [user]);

  const getTransactionById = useCallback((id: string) => {
    return cacheRef.current.find(t => t.id === id);
  }, []);

  return (
    <TransactionsContext.Provider value={{ transactions, loading, addTransaction, updateTransaction, deleteTransaction, getTransactionById }}>
      {children}
    </TransactionsContext.Provider>
  );
}

export function useTransactions() {
  const context = useContext(TransactionsContext);
  if (!context) {
    throw new Error('useTransactions must be used within a TransactionsProvider');
  }
  return context;
}
