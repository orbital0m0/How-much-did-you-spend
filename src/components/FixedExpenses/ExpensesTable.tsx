import { useState } from 'react';
import { Edit2, Trash2, Search, CreditCard, Banknote } from 'lucide-react';
import { FixedExpense } from '../../types';
import { useSettingsContext } from '../../context/SettingsContext';
import { getCategoryInfo } from '../../constants/categories';
import { useFixedExpenses } from '../../hooks/useFixedExpenses';

interface ExpensesTableProps {
  expenses: FixedExpense[];
  onEdit: (expense: FixedExpense) => void;
}

type FilterType = 'all' | 'card' | 'cash';

export default function ExpensesTable({ expenses, onEdit }: ExpensesTableProps) {
  const { fc } = useSettingsContext();
  const { deleteFixedExpense } = useFixedExpenses();
  const [filter, setFilter] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAll, setShowAll] = useState(false);

  const PAGE_SIZE = 5;

  const filteredExpenses = expenses
    .filter((expense) => {
      const matchesFilter = filter === 'all' || expense.paymentMethod === filter;
      const matchesSearch =
        expense.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        expense.category.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesFilter && matchesSearch;
    })
    .sort((a, b) => a.paymentDay - b.paymentDay);

  const visibleExpenses = showAll ? filteredExpenses : filteredExpenses.slice(0, PAGE_SIZE);
  const hasMore = filteredExpenses.length > PAGE_SIZE;

  const handleDelete = (id: string) => {
    if (confirm('정말 삭제하시겠습니까?')) {
      deleteFixedExpense(id);
    }
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'all'
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            전체
          </button>
          <button
            onClick={() => setFilter('card')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'card'
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            카드
          </button>
          <button
            onClick={() => setFilter('cash')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              filter === 'cash'
                ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            현금
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="지출 항목 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 pr-4 py-2 w-64 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
              <th className="pb-3 font-medium">카테고리</th>
              <th className="pb-3 font-medium">항목 명칭</th>
              <th className="pb-3 font-medium">결제 금액</th>
              <th className="pb-3 font-medium">정기 결제일</th>
              <th className="pb-3 font-medium">결제 수단</th>
              <th className="pb-3 font-medium text-right">관리</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {visibleExpenses.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500 dark:text-gray-400">
                  등록된 고정 지출이 없습니다.
                </td>
              </tr>
            ) : (
              visibleExpenses.map((expense) => {
                const categoryInfo = getCategoryInfo(expense.category, 'expense');
                const Icon = categoryInfo.icon;
                return (
                  <tr key={expense.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-4">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: `${categoryInfo.color}20` }}
                        >
                          <Icon className="w-5 h-5" style={{ color: categoryInfo.color }} />
                        </div>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {expense.category}
                        </span>
                      </div>
                    </td>
                    <td className="py-4 text-gray-700 dark:text-gray-300">{expense.name}</td>
                    <td className="py-4 font-semibold text-gray-900 dark:text-white">
                      {fc(expense.amount)}
                    </td>
                    <td className="py-4 text-gray-600 dark:text-gray-400">
                      매달 {expense.paymentDay}일
                    </td>
                    <td className="py-4">
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                          expense.paymentMethod === 'card'
                            ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400'
                            : 'bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400'
                        }`}
                      >
                        {expense.paymentMethod === 'card' ? (
                          <CreditCard className="w-3 h-3" />
                        ) : (
                          <Banknote className="w-3 h-3" />
                        )}
                        {expense.paymentMethod === 'card' ? '카드' : '현금'}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => onEdit(expense)}
                          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                        >
                          <Edit2 className="w-4 h-4 text-gray-500" />
                        </button>
                        <button
                          onClick={() => handleDelete(expense.id)}
                          className="p-2 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="mt-6 text-center">
          <button
            onClick={() => setShowAll(prev => !prev)}
            className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
          >
            {showAll
              ? '접기 ↑'
              : `전체 고정 지출 보기 (${filteredExpenses.length - PAGE_SIZE}건 더) →`
            }
          </button>
        </div>
      )}
    </div>
  );
}
