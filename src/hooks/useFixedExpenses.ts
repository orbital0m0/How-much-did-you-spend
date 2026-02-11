import { useCallback } from 'react';
import { FixedExpense } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { generateId } from '../utils/format';

const STORAGE_KEY = 'elmassuni_fixed_expenses';

export function useFixedExpenses() {
  const [fixedExpenses, setFixedExpenses] = useLocalStorage<FixedExpense[]>(STORAGE_KEY, []);

  const addFixedExpense = useCallback((expense: Omit<FixedExpense, 'id'>) => {
    const newExpense: FixedExpense = {
      ...expense,
      id: generateId(),
    };
    setFixedExpenses(prev => [...prev, newExpense]);
    return newExpense;
  }, [setFixedExpenses]);

  const updateFixedExpense = useCallback((id: string, updates: Partial<FixedExpense>) => {
    setFixedExpenses(prev =>
      prev.map(e => (e.id === id ? { ...e, ...updates } : e))
    );
  }, [setFixedExpenses]);

  const deleteFixedExpense = useCallback((id: string) => {
    setFixedExpenses(prev => prev.filter(e => e.id !== id));
  }, [setFixedExpenses]);

  return {
    fixedExpenses,
    addFixedExpense,
    updateFixedExpense,
    deleteFixedExpense,
  };
}
