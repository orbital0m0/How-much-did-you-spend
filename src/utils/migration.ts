import { supabase } from '../lib/supabase';

export interface MigrationResult {
  transactions: number;
  fixedExpenses: number;
  savingsGoals: number;
}

const KEYS = {
  transactions: 'elmassuni_transactions',
  fixedExpenses: 'elmassuni_fixed_expenses',
  savingsGoals: 'elmassuni_savings_goals',
  settings: 'elmassuni_settings',
  profile: 'elmassuni_profile',
};

export function hasLocalData(): { transactions: number; fixedExpenses: number; savingsGoals: number } | null {
  try {
    const txRaw = localStorage.getItem(KEYS.transactions);
    const feRaw = localStorage.getItem(KEYS.fixedExpenses);
    const sgRaw = localStorage.getItem(KEYS.savingsGoals);

    const tx = txRaw ? JSON.parse(txRaw) : [];
    const fe = feRaw ? JSON.parse(feRaw) : [];
    const sg = sgRaw ? JSON.parse(sgRaw) : [];

    if (tx.length === 0 && fe.length === 0 && sg.length === 0) return null;

    return { transactions: tx.length, fixedExpenses: fe.length, savingsGoals: sg.length };
  } catch {
    return null;
  }
}

export async function migrateLocalDataToSupabase(userId: string): Promise<MigrationResult> {
  const result: MigrationResult = { transactions: 0, fixedExpenses: 0, savingsGoals: 0 };

  // Transactions
  const txRaw = localStorage.getItem(KEYS.transactions);
  if (txRaw) {
    const txList = JSON.parse(txRaw);
    if (txList.length > 0) {
      const rows = txList.map((t: Record<string, unknown>) => ({
        user_id: userId,
        type: t.type,
        amount: t.amount,
        category: t.category,
        description: t.description || '',
        date: t.date,
        payment_method: t.paymentMethod,
        installment: t.installment ?? null,
      }));
      const { data } = await supabase.from('transactions').insert(rows).select();
      result.transactions = data?.length ?? 0;
    }
  }

  // Fixed expenses
  const feRaw = localStorage.getItem(KEYS.fixedExpenses);
  if (feRaw) {
    const feList = JSON.parse(feRaw);
    if (feList.length > 0) {
      const rows = feList.map((e: Record<string, unknown>) => ({
        user_id: userId,
        category: e.category,
        name: e.name,
        amount: e.amount,
        payment_day: e.paymentDay,
        payment_method: e.paymentMethod,
      }));
      const { data } = await supabase.from('fixed_expenses').insert(rows).select();
      result.fixedExpenses = data?.length ?? 0;
    }
  }

  // Savings goals
  const sgRaw = localStorage.getItem(KEYS.savingsGoals);
  if (sgRaw) {
    const sgList = JSON.parse(sgRaw);
    if (sgList.length > 0) {
      const rows = sgList.map((g: Record<string, unknown>) => ({
        user_id: userId,
        name: g.name,
        target_amount: g.targetAmount,
        current_amount: g.currentAmount ?? 0,
        image_url: g.imageUrl ?? null,
      }));
      const { data } = await supabase.from('savings_goals').insert(rows).select();
      result.savingsGoals = data?.length ?? 0;
    }
  }

  // Settings
  const settingsRaw = localStorage.getItem(KEYS.settings);
  if (settingsRaw) {
    const s = JSON.parse(settingsRaw);
    await supabase.from('settings').update({
      currency: s.currency ?? 'KRW',
      display_unit: s.displayUnit ?? 'unit',
      theme: s.theme ?? 'light',
    }).eq('user_id', userId);
  }

  return result;
}

export function clearLocalData() {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key));
}
