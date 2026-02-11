import { BarChart3 } from 'lucide-react';
import { useSettingsContext } from '../../context/SettingsContext';

interface ExpensesSummaryProps {
  totalAmount: number;
  previousAmount?: number;
}

export default function ExpensesSummary({ totalAmount, previousAmount = 0 }: ExpensesSummaryProps) {
  const { fc } = useSettingsContext();
  const change = previousAmount > 0 ? ((totalAmount - previousAmount) / previousAmount) * 100 : 0;
  const isDecrease = change < 0;

  return (
    <div className="card p-6">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">이번 달 총 고정 지출</span>
            <span className="px-2 py-0.5 text-xs bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full font-medium">
              MONTHLY
            </span>
          </div>
          <p className="text-4xl font-bold text-gray-900 dark:text-white">
            {fc(totalAmount)}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className={`text-sm ${isDecrease ? 'text-green-500' : 'text-red-500'}`}>
              {isDecrease ? '↓' : '↑'} {Math.abs(change).toFixed(1)}% {isDecrease ? '감소' : '증가'}
            </span>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              지난달 대비 {fc(Math.abs(totalAmount - previousAmount))} 절약 중
            </span>
          </div>
        </div>
        <div className="p-4 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
          <BarChart3 className="w-10 h-10 text-blue-500" />
        </div>
      </div>
    </div>
  );
}
