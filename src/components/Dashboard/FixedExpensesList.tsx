import { Plus } from 'lucide-react';
import { FixedExpense } from '../../types';
import { useSettingsContext } from '../../context/SettingsContext';
import { getCategoryInfo } from '../../constants/categories';

interface FixedExpensesListProps {
  expenses: FixedExpense[];
  onAddClick: () => void;
}

export default function FixedExpensesList({ expenses, onAddClick }: FixedExpensesListProps) {
  const { fc } = useSettingsContext();
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">고정 지출</h3>
        <button
          onClick={onAddClick}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Plus className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      {expenses.length === 0 ? (
        <p className="text-gray-500 dark:text-gray-400 text-sm text-center py-8">
          등록된 고정 지출이 없습니다.
        </p>
      ) : (
        <div className="space-y-3">
          {[...expenses].sort((a, b) => a.paymentDay - b.paymentDay).slice(0, 5).map((expense) => {
            const categoryInfo = getCategoryInfo(expense.category, 'expense');
            const Icon = categoryInfo.icon;
            return (
              <div
                key={expense.id}
                className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${categoryInfo.color}20` }}
                  >
                    <Icon className="w-5 h-5" style={{ color: categoryInfo.color }} />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">{expense.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      매월 {expense.paymentDay}일
                    </p>
                  </div>
                </div>
                <p className="font-semibold text-gray-900 dark:text-white">
                  {fc(expense.amount)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
