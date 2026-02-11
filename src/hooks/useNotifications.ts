import { useMemo, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { useTransactions } from './useTransactions';
import { useFixedExpenses } from './useFixedExpenses';
import { useSavingsGoals } from './useSavingsGoals';
import { useSettingsContext } from '../context/SettingsContext';

export interface AppNotification {
  id: string;
  type: 'payment_today' | 'payment_due' | 'savings_complete' | 'savings_progress' | 'large_expense';
  title: string;
  message: string;
  category?: string;
}

const READ_IDS_KEY = 'elmassuni_notification_read_ids';

export function useNotifications() {
  const { transactions } = useTransactions();
  const { fixedExpenses } = useFixedExpenses();
  const { savingsGoals } = useSavingsGoals();
  const { fc } = useSettingsContext();
  const [readIds, setReadIds] = useLocalStorage<string[]>(READ_IDS_KEY, []);

  const notifications = useMemo(() => {
    const now = new Date();
    const today = now.getDate();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const todayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(today).padStart(2, '0')}`;

    const items: AppNotification[] = [];

    // Fixed expense payment reminders
    fixedExpenses.forEach(fe => {
      let daysUntil = fe.paymentDay - today;
      if (daysUntil < 0) daysUntil += daysInMonth;

      if (daysUntil === 0) {
        items.push({
          id: `payment-today-${fe.id}-${todayStr}`,
          type: 'payment_today',
          title: '오늘 결제 예정',
          message: `${fe.name} ${fc(fe.amount)} 결제일입니다.`,
          category: fe.category,
        });
      } else if (daysUntil <= 3) {
        items.push({
          id: `payment-due-${fe.id}-${todayStr}`,
          type: 'payment_due',
          title: `${daysUntil}일 후 결제 예정`,
          message: `${fe.name} ${fc(fe.amount)} 결제가 ${daysUntil}일 남았습니다.`,
          category: fe.category,
        });
      }
    });

    // Savings goal milestones
    savingsGoals.forEach(goal => {
      if (goal.targetAmount <= 0) return;
      const pct = (goal.currentAmount / goal.targetAmount) * 100;

      if (pct >= 100) {
        items.push({
          id: `savings-complete-${goal.id}`,
          type: 'savings_complete',
          title: '목표 달성!',
          message: `'${goal.name}' 저축 목표를 달성했습니다!`,
        });
      } else if (pct >= 80) {
        items.push({
          id: `savings-80-${goal.id}`,
          type: 'savings_progress',
          title: '목표 달성 임박',
          message: `'${goal.name}' 목표의 ${Math.round(pct)}%를 달성했습니다.`,
        });
      } else if (pct >= 50) {
        items.push({
          id: `savings-50-${goal.id}`,
          type: 'savings_progress',
          title: '절반 달성',
          message: `'${goal.name}' 목표의 ${Math.round(pct)}%를 달성했습니다.`,
        });
      }
    });

    // Large expenses today
    transactions
      .filter(t => t.date === todayStr && t.type === 'expense' && t.amount >= 100000)
      .forEach(t => {
        items.push({
          id: `large-expense-${t.id}`,
          type: 'large_expense',
          title: '큰 지출 발생',
          message: `${t.description || t.category}에서 ${fc(t.amount)} 지출이 기록되었습니다.`,
          category: t.category,
        });
      });

    return items;
  }, [transactions, fixedExpenses, savingsGoals, fc]);

  const unreadCount = useMemo(() => {
    return notifications.filter(n => !readIds.includes(n.id)).length;
  }, [notifications, readIds]);

  const markAsRead = useCallback((id: string) => {
    setReadIds(prev => prev.includes(id) ? prev : [...prev, id]);
  }, [setReadIds]);

  const markAllAsRead = useCallback(() => {
    setReadIds(notifications.map(n => n.id));
  }, [notifications, setReadIds]);

  const isRead = useCallback((id: string) => {
    return readIds.includes(id);
  }, [readIds]);

  return { notifications, unreadCount, markAsRead, markAllAsRead, isRead };
}
