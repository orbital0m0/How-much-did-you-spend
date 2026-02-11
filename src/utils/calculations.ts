import { Transaction, FixedExpense } from '../types';
import { startOfMonth, endOfMonth, parseISO, isWithinInterval, subMonths, addMonths, format, getDaysInMonth } from 'date-fns';

export const calculateMonthlyTotals = (
  transactions: Transaction[],
  month: Date
): { income: number; expense: number; balance: number } => {
  const start = startOfMonth(month);
  const end = endOfMonth(month);

  const monthlyTransactions = transactions.filter(t => {
    const date = parseISO(t.date);
    return isWithinInterval(date, { start, end });
  });

  const income = monthlyTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expense = monthlyTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return {
    income,
    expense,
    balance: income - expense,
  };
};

export const calculateCategoryTotals = (
  transactions: Transaction[],
  month: Date,
  type: 'income' | 'expense'
): { category: string; amount: number; percentage: number }[] => {
  const start = startOfMonth(month);
  const end = endOfMonth(month);

  const monthlyTransactions = transactions.filter(t => {
    const date = parseISO(t.date);
    return t.type === type && isWithinInterval(date, { start, end });
  });

  const categoryMap = new Map<string, number>();
  monthlyTransactions.forEach(t => {
    const current = categoryMap.get(t.category) || 0;
    categoryMap.set(t.category, current + t.amount);
  });

  const total = monthlyTransactions.reduce((sum, t) => sum + t.amount, 0);

  return Array.from(categoryMap.entries())
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: total > 0 ? (amount / total) * 100 : 0,
    }))
    .sort((a, b) => b.amount - a.amount);
};

export const getMonthlyTrend = (
  transactions: Transaction[],
  months: number = 6
): { month: string; income: number; expense: number }[] => {
  const result: { month: string; income: number; expense: number }[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const targetMonth = subMonths(now, i);
    const totals = calculateMonthlyTotals(transactions, targetMonth);
    result.push({
      month: format(targetMonth, 'M월'),
      income: totals.income,
      expense: totals.expense,
    });
  }

  return result;
};

export const getTopCategory = (
  transactions: Transaction[],
  currentMonth: Date
): { category: string; amount: number; change: number } | null => {
  const currentTotals = calculateCategoryTotals(transactions, currentMonth, 'expense');
  const previousMonth = subMonths(currentMonth, 1);
  const previousTotals = calculateCategoryTotals(transactions, previousMonth, 'expense');

  if (currentTotals.length === 0) return null;

  const changes = currentTotals.map(current => {
    const previous = previousTotals.find(p => p.category === current.category);
    const previousAmount = previous?.amount || 0;
    const change = previousAmount > 0
      ? ((current.amount - previousAmount) / previousAmount) * 100
      : current.amount > 0 ? 100 : 0;
    return { ...current, change };
  });

  const topIncrease = changes.reduce((max, current) =>
    current.change > max.change ? current : max
  , changes[0]);

  return topIncrease;
};

export const calculateFixedExpensesTotal = (expenses: FixedExpense[]): number => {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
};

export const getNextPayment = (
  expenses: FixedExpense[],
  today: Date = new Date()
): { expense: FixedExpense; daysUntil: number } | null => {
  if (expenses.length === 0) return null;

  const currentDay = today.getDate();
  const daysInMonth = getDaysInMonth(today);

  const getDaysUntil = (paymentDay: number) => {
    const clampedDay = Math.min(paymentDay, daysInMonth);
    return clampedDay >= currentDay
      ? clampedDay - currentDay
      : daysInMonth - currentDay + clampedDay;
  };

  const sortedExpenses = [...expenses].sort((a, b) =>
    getDaysUntil(a.paymentDay) - getDaysUntil(b.paymentDay)
  );

  const nextExpense = sortedExpenses[0];
  return { expense: nextExpense, daysUntil: getDaysUntil(nextExpense.paymentDay) };
};

export const getTransactionsByDate = (
  transactions: Transaction[],
  date: Date
): Transaction[] => {
  const dateStr = format(date, 'yyyy-MM-dd');
  return transactions.filter(t => t.date === dateStr);
};

export const expandInstallments = (transactions: Transaction[]): Transaction[] => {
  const result: Transaction[] = [];

  for (const t of transactions) {
    if (!t.installment || t.installment <= 1) {
      result.push(t);
      continue;
    }

    const monthlyAmount = Math.round(t.amount / t.installment);
    const purchaseDate = parseISO(t.date);

    for (let i = 0; i < t.installment; i++) {
      const installmentDate = addMonths(purchaseDate, i);
      result.push({
        ...t,
        id: `${t.id}-inst-${i + 1}`,
        amount: monthlyAmount,
        date: format(installmentDate, 'yyyy-MM-dd'),
      });
    }
  }

  return result;
};

export const fixedToTransactions = (fixedExpenses: FixedExpense[], month: Date): Transaction[] => {
  const daysInMonth = getDaysInMonth(month);
  const yyyy = format(month, 'yyyy');
  const mm = format(month, 'MM');

  return fixedExpenses.map(fe => {
    const day = Math.min(fe.paymentDay, daysInMonth);
    const dd = String(day).padStart(2, '0');
    return {
      id: `fixed-${fe.id}-${yyyy}${mm}`,
      type: 'expense' as const,
      amount: fe.amount,
      category: fe.category,
      description: fe.name,
      date: `${yyyy}-${mm}-${dd}`,
      paymentMethod: fe.paymentMethod,
    };
  });
};

export const getDailyTotals = (
  transactions: Transaction[],
  month: Date
): Map<string, { income: number; expense: number }> => {
  const start = startOfMonth(month);
  const end = endOfMonth(month);
  const result = new Map<string, { income: number; expense: number }>();

  transactions.forEach(t => {
    const date = parseISO(t.date);
    if (isWithinInterval(date, { start, end })) {
      const dateKey = t.date;
      const current = result.get(dateKey) || { income: 0, expense: 0 };
      if (t.type === 'income') {
        current.income += t.amount;
      } else {
        current.expense += t.amount;
      }
      result.set(dateKey, current);
    }
  });

  return result;
};
