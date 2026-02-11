import { useState, useMemo } from 'react';
import { X, ChevronDown, ChevronUp, TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { Transaction } from '../../types';
import { formatShortDate } from '../../utils/format';
import { useSettingsContext } from '../../context/SettingsContext';
import { getCategoryInfo } from '../../constants/categories';

interface CategoryData {
  category: string;
  amount: number;
  percentage: number;
}

interface CategoryDetailModalProps {
  onClose: () => void;
  categoryTotals: CategoryData[];
  previousCategoryTotals: CategoryData[];
  transactions: Transaction[];
  monthLabel: string;
}

export default function CategoryDetailModal({
  onClose,
  categoryTotals,
  previousCategoryTotals,
  transactions,
  monthLabel,
}: CategoryDetailModalProps) {
  const { fc } = useSettingsContext();
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const categoryDetails = useMemo(() => {
    return categoryTotals.map(cat => {
      const prev = previousCategoryTotals.find(p => p.category === cat.category);
      const prevAmount = prev?.amount || 0;
      const diff = cat.amount - prevAmount;
      const catTransactions = transactions
        .filter(t => t.category === cat.category && t.type === 'expense')
        .sort((a, b) => b.amount - a.amount);

      return { ...cat, prevAmount, diff, transactions: catTransactions };
    });
  }, [categoryTotals, previousCategoryTotals, transactions]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="w-full max-w-lg max-h-[85vh] bg-white dark:bg-gray-800 rounded-2xl shadow-xl animate-slideUp flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">카테고리별 상세 분석</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{monthLabel}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-3">
          {categoryDetails.length === 0 ? (
            <p className="text-center text-gray-400 dark:text-gray-500 py-8">지출 데이터가 없습니다.</p>
          ) : (
            categoryDetails.map(cat => {
              const catInfo = getCategoryInfo(cat.category, 'expense');
              const Icon = catInfo.icon;
              const isExpanded = expandedCategory === cat.category;

              return (
                <div key={cat.category} className="rounded-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                  <button
                    onClick={() => setExpandedCategory(isExpanded ? null : cat.category)}
                    className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${catInfo.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: catInfo.color }} />
                    </div>
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-gray-900 dark:text-white">{cat.category}</p>
                        <span className="text-xs text-gray-400 dark:text-gray-500">{cat.transactions.length}건</span>
                      </div>
                      <div className="flex items-center gap-2 mt-0.5">
                        {cat.diff !== 0 ? (
                          <span className={`flex items-center gap-0.5 text-xs ${cat.diff > 0 ? 'text-red-500' : 'text-blue-500'}`}>
                            {cat.diff > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            전월 대비 {cat.diff > 0 ? '+' : ''}{fc(cat.diff)}
                          </span>
                        ) : (
                          <span className="flex items-center gap-0.5 text-xs text-gray-400">
                            <Minus className="w-3 h-3" />
                            전월과 동일
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-gray-900 dark:text-white">{fc(cat.amount)}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">{cat.percentage.toFixed(1)}%</p>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-gray-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30">
                      <div className="px-4 pt-3 pb-2">
                        <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${cat.percentage}%`, backgroundColor: catInfo.color }}
                          />
                        </div>
                        <div className="flex justify-between mt-1 text-[10px] text-gray-400 dark:text-gray-500">
                          <span>전체 지출의 {cat.percentage.toFixed(1)}%</span>
                          <span>전월: {fc(cat.prevAmount)}</span>
                        </div>
                      </div>
                      <ul className="px-4 pb-3 space-y-1.5">
                        {cat.transactions.map(t => (
                          <li key={t.id} className="flex items-center gap-2 py-2 px-3 rounded-lg bg-white dark:bg-gray-800">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm text-gray-900 dark:text-white truncate">
                                {t.description || catInfo.name}
                              </p>
                              <p className="text-xs text-gray-400 dark:text-gray-500">
                                {formatShortDate(t.date)} · {t.paymentMethod === 'card' ? '카드' : '현금'}
                                {t.installment && t.installment > 1 && ` · ${t.installment}개월 할부`}
                              </p>
                            </div>
                            <span className="text-sm font-semibold text-red-500 shrink-0">
                              -{fc(t.amount)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
