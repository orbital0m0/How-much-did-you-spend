import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import { useSettingsContext } from '../../context/SettingsContext';

interface SummaryCardsProps {
  income: number;
  expense: number;
  balance: number;
  previousIncome?: number;
  previousExpense?: number;
}

export default function SummaryCards({
  income,
  expense,
  balance,
  previousIncome = 0,
  previousExpense = 0,
}: SummaryCardsProps) {
  const { fc } = useSettingsContext();
  const incomeChange = previousIncome > 0 ? ((income - previousIncome) / previousIncome) * 100 : 0;
  const expenseChange = previousExpense > 0 ? ((expense - previousExpense) / previousExpense) * 100 : 0;

  const cards = [
    {
      title: '이번 달 수입',
      amount: income,
      change: incomeChange,
      increaseIsPositive: true,
      icon: TrendingUp,
      color: 'blue',
      textColor: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-900/30',
    },
    {
      title: '이번 달 지출',
      amount: expense,
      change: expenseChange,
      increaseIsPositive: false,
      icon: TrendingDown,
      color: 'red',
      textColor: 'text-red-600 dark:text-red-400',
      bgColor: 'bg-red-50 dark:bg-red-900/30',
    },
    {
      title: '잔액',
      amount: balance,
      change: null,
      increaseIsPositive: true,
      icon: Wallet,
      color: 'green',
      textColor: balance >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
      bgColor: 'bg-green-50 dark:bg-green-900/30',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="card p-6"
          >
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-500 dark:text-gray-400">{card.title}</span>
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <Icon className={`w-5 h-5 ${card.textColor}`} />
              </div>
            </div>
            <p className={`text-2xl font-bold ${card.textColor}`}>
              {fc(card.amount)}
            </p>
            {card.change !== null && (
              <p className={`text-sm mt-2 ${
                (card.change >= 0) === card.increaseIsPositive ? 'text-green-500' : 'text-red-500'
              }`}>
                {card.change >= 0 ? '↑' : '↓'} {Math.abs(card.change).toFixed(1)}% 전월 대비
              </p>
            )}
            {card.change === null && (
              <p className="text-sm text-gray-400 mt-2">
                예상잔액: {fc(balance)}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
