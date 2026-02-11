import { useCallback } from 'react';
import { SavingsGoal } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { generateId } from '../utils/format';

const STORAGE_KEY = 'elmassuni_savings_goals';

export function useSavingsGoals() {
  const [savingsGoals, setSavingsGoals] = useLocalStorage<SavingsGoal[]>(STORAGE_KEY, []);

  const addSavingsGoal = useCallback((goal: Omit<SavingsGoal, 'id'>) => {
    const newGoal: SavingsGoal = {
      ...goal,
      id: generateId(),
    };
    setSavingsGoals(prev => [...prev, newGoal]);
    return newGoal;
  }, [setSavingsGoals]);

  const updateSavingsGoal = useCallback((id: string, updates: Partial<SavingsGoal>) => {
    setSavingsGoals(prev =>
      prev.map(g => (g.id === id ? { ...g, ...updates } : g))
    );
  }, [setSavingsGoals]);

  const deleteSavingsGoal = useCallback((id: string) => {
    setSavingsGoals(prev => prev.filter(g => g.id !== id));
  }, [setSavingsGoals]);

  return {
    savingsGoals,
    addSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
  };
}
