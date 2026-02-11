import { TrendingUp, Crown, CreditCard, Banknote } from 'lucide-react';
import { formatShortDate } from '../../utils/format';
import { useSettingsContext } from '../../context/SettingsContext';
import { getCategoryInfo } from '../../constants/categories';
import { Transaction } from '../../types';

interface TopCategoryProps {
  category: string | null;
  amount: number;
  change: number;
  totalExpense: number;
  biggestExpense: Transaction | null;
}

export default function TopCategory({
  category,
  amount,
  change,
  totalExpense,
  biggestExpense,
}: TopCategoryProps) {
  const { fc } = useSettingsContext();
  const categoryInfo = category ? getCategoryInfo(category, 'expense') : null;
  const Icon = categoryInfo?.icon;

  const bigCatInfo = biggestExpense ? getCategoryInfo(biggestExpense.category, 'expense') : null;
  const BigIcon = bigCatInfo?.icon;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {/* Top Increase Category */}
      <div className="card p-6">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-3">
          <TrendingUp className="w-4 h-4" />
          <span>지난달 대비 증가 1위</span>
        </div>
        {category && categoryInfo && Icon ? (
          <>
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${categoryInfo.color}20` }}
              >
                <Icon className="w-5 h-5" style={{ color: categoryInfo.color }} />
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{category}</p>
                <p className="text-sm text-red-500">↑{change.toFixed(1)}% 증가</p>
              </div>
            </div>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {fc(amount)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              전월 대비 +{fc(Math.round(amount * change / 100))}
            </p>
          </>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">데이터가 없습니다</p>
        )}
      </div>

      {/* Total Expense */}
      <div className="card p-6">
        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 mb-3">
          <span className="w-2 h-2 rounded-full bg-yellow-500" />
          <span>이번 달 총 지출</span>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">전체 소비</p>
        <p className="text-3xl font-bold text-gray-900 dark:text-white">
          {fc(totalExpense)}
        </p>
      </div>

      {/* Biggest Single Expense */}
      <div className="card p-6 bg-gradient-to-br from-red-50 to-white dark:from-red-900/20 dark:to-gray-800">
        <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 mb-3">
          <Crown className="w-4 h-4" />
          <span>이번 달 최대 지출</span>
        </div>
        {biggestExpense && bigCatInfo && BigIcon ? (
          <>
            <div className="flex items-center gap-3 mb-2">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: `${bigCatInfo.color}20` }}
              >
                <BigIcon className="w-5 h-5" style={{ color: bigCatInfo.color }} />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-gray-900 dark:text-white truncate">
                  {biggestExpense.description || bigCatInfo.name}
                </p>
                <div className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                  {biggestExpense.paymentMethod === 'card'
                    ? <CreditCard className="w-3.5 h-3.5" />
                    : <Banknote className="w-3.5 h-3.5" />
                  }
                  <span>{biggestExpense.paymentMethod === 'card' ? '카드' : '현금'}</span>
                  <span>·</span>
                  <span>{formatShortDate(biggestExpense.date)}</span>
                </div>
              </div>
            </div>
            <p className="text-2xl font-bold text-red-600 dark:text-red-400">
              {fc(biggestExpense.amount)}
            </p>
            {totalExpense > 0 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                전체 지출의 {((biggestExpense.amount / totalExpense) * 100).toFixed(1)}%
              </p>
            )}
          </>
        ) : (
          <p className="text-gray-500 dark:text-gray-400">데이터가 없습니다</p>
        )}
      </div>
    </div>
  );
}
