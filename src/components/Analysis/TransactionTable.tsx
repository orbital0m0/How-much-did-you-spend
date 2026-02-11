import { useState, useMemo } from 'react';
import { Filter, X } from 'lucide-react';
import { Transaction } from '../../types';
import { formatShortDate } from '../../utils/format';
import { useSettingsContext } from '../../context/SettingsContext';
import { getCategoryInfo, expenseCategories, incomeCategories } from '../../constants/categories';

interface TransactionTableProps {
  transactions: Transaction[];
}

const PAGE_SIZE = 10;

export default function TransactionTable({ transactions }: TransactionTableProps) {
  const { fc } = useSettingsContext();
  const [showAll, setShowAll] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const activeFilterCount = (typeFilter !== 'all' ? 1 : 0) + (categoryFilter !== 'all' ? 1 : 0);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (typeFilter !== 'all' && t.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && t.category !== categoryFilter) return false;
      return true;
    });
  }, [transactions, typeFilter, categoryFilter]);

  const sortedTransactions = useMemo(() => {
    return [...filteredTransactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [filteredTransactions]);

  const visibleTransactions = showAll ? sortedTransactions : sortedTransactions.slice(0, PAGE_SIZE);
  const hasMore = sortedTransactions.length > PAGE_SIZE;

  const categories = typeFilter === 'income' ? incomeCategories : typeFilter === 'expense' ? expenseCategories : [...expenseCategories, ...incomeCategories];
  const uniqueCategories = [...new Map(categories.map(c => [c.id, c])).values()];

  const clearFilters = () => {
    setTypeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          이번 달 주요 지출 내역
          <span className="ml-2 text-sm font-normal text-gray-400 dark:text-gray-500">
            {sortedTransactions.length}건
          </span>
        </h3>
        <button
          onClick={() => setFilterOpen(prev => !prev)}
          className={`flex items-center gap-2 px-3 py-1.5 text-sm border rounded-lg transition-colors ${
            filterOpen || activeFilterCount > 0
              ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-500'
              : 'border-gray-200 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'
          }`}
        >
          <Filter className="w-4 h-4" />
          <span>필터{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
        </button>
      </div>

      {filterOpen && (
        <div className="mb-5 p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50 space-y-4">
          {/* Type filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">유형</label>
            <div className="flex gap-2">
              {([['all', '전체'], ['income', '수입'], ['expense', '지출']] as const).map(([value, label]) => (
                <button
                  key={value}
                  onClick={() => {
                    setTypeFilter(value);
                    setCategoryFilter('all');
                    setShowAll(false);
                  }}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    typeFilter === value
                      ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Category filter */}
          <div>
            <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">카테고리</label>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => { setCategoryFilter('all'); setShowAll(false); }}
                className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                  categoryFilter === 'all'
                    ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                    : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600'
                }`}
              >
                전체
              </button>
              {uniqueCategories.map(cat => (
                <button
                  key={cat.id}
                  onClick={() => { setCategoryFilter(cat.id); setShowAll(false); }}
                  className={`px-3 py-1.5 text-sm rounded-lg border transition-colors ${
                    categoryFilter === cat.id
                      ? 'border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                      : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-gray-600'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {activeFilterCount > 0 && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
            >
              <X className="w-3 h-3" />
              필터 초기화
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="text-left text-sm text-gray-500 dark:text-gray-400 border-b border-gray-100 dark:border-gray-700">
              <th className="pb-3 font-medium">날짜</th>
              <th className="pb-3 font-medium">거래명</th>
              <th className="pb-3 font-medium">카테고리</th>
              <th className="pb-3 font-medium text-right">금액</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
            {visibleTransactions.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500 dark:text-gray-400">
                  {activeFilterCount > 0 ? '필터에 맞는 거래 내역이 없습니다.' : '이번 달 거래 내역이 없습니다.'}
                </td>
              </tr>
            ) : (
              visibleTransactions.map((transaction) => {
                const categoryInfo = getCategoryInfo(transaction.category, transaction.type);
                return (
                  <tr key={transaction.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-4 text-sm text-gray-600 dark:text-gray-400">
                      {formatShortDate(transaction.date)}
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-1.5">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {transaction.description || categoryInfo.name}
                        </p>
                        {transaction.installment && transaction.installment > 1 && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300 shrink-0">
                            {transaction.installment}개월
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-4">
                      <span
                        className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium"
                        style={{
                          backgroundColor: `${categoryInfo.color}20`,
                          color: categoryInfo.color,
                        }}
                      >
                        {transaction.category}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <span
                        className={`font-semibold ${
                          transaction.type === 'income'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}
                      >
                        {transaction.type === 'income' ? '+' : '-'}
                        {fc(transaction.amount)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {hasMore && (
        <div className="mt-4 text-center">
          <button
            onClick={() => setShowAll(prev => !prev)}
            className="text-sm text-blue-500 hover:text-blue-600 transition-colors"
          >
            {showAll
              ? '접기 ↑'
              : `전체 소비 내역 보기 (${sortedTransactions.length - PAGE_SIZE}건 더) →`
            }
          </button>
        </div>
      )}
    </div>
  );
}
