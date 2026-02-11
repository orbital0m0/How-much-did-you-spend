import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, subMonths, addMonths } from 'date-fns';
import { ko } from 'date-fns/locale';
import TopCategory from '../components/Analysis/TopCategory';
import MonthlyChart from '../components/Analysis/MonthlyChart';
import CategoryPieChart from '../components/Analysis/CategoryPieChart';
import TransactionTable from '../components/Analysis/TransactionTable';
import CategoryDetailModal from '../components/Modal/CategoryDetailModal';
import { useTransactions } from '../hooks/useTransactions';
import { useFixedExpenses } from '../hooks/useFixedExpenses';
import {
  calculateMonthlyTotals,
  calculateCategoryTotals,
  getMonthlyTrend,
  getTopCategory,
  calculateFixedExpensesTotal,
  expandInstallments,
  fixedToTransactions,
} from '../utils/calculations';
import { startOfMonth, endOfMonth, parseISO, isWithinInterval } from 'date-fns';

export default function Analysis() {
  const { transactions } = useTransactions();
  const { fixedExpenses } = useFixedExpenses();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isCategoryDetailOpen, setIsCategoryDetailOpen] = useState(false);

  const fixedTotal = calculateFixedExpensesTotal(fixedExpenses);

  const expanded = useMemo(() => expandInstallments(transactions), [transactions]);

  // Merge fixed expenses into transactions for the viewed month
  const fixedTx = useMemo(() => fixedToTransactions(fixedExpenses, currentMonth), [fixedExpenses, currentMonth]);
  const mergedTransactions = useMemo(() => [...expanded, ...fixedTx], [expanded, fixedTx]);

  const monthlyTotals = calculateMonthlyTotals(mergedTransactions, currentMonth);
  const categoryTotals = calculateCategoryTotals(mergedTransactions, currentMonth, 'expense');
  const previousMonth = subMonths(currentMonth, 1);
  const prevFixedTx = fixedToTransactions(fixedExpenses, previousMonth);
  const prevMerged = [...expanded, ...prevFixedTx];
  const previousCategoryTotals = calculateCategoryTotals(prevMerged, previousMonth, 'expense');
  const topCategory = getTopCategory(mergedTransactions, currentMonth);

  // Monthly trend: add fixed total to each month's expense
  const baseTrend = getMonthlyTrend(expanded, 6);
  const monthlyTrend = baseTrend.map(m => ({
    ...m,
    expense: m.expense + fixedTotal,
  }));

  const start = startOfMonth(currentMonth);
  const end = endOfMonth(currentMonth);
  const monthlyTransactions = mergedTransactions.filter((t) => {
    const date = parseISO(t.date);
    return isWithinInterval(date, { start, end });
  });

  const biggestExpense = useMemo(() => {
    const expenses = monthlyTransactions.filter(t => t.type === 'expense');
    if (expenses.length === 0) return null;
    return expenses.reduce((max, t) => t.amount > max.amount ? t : max, expenses[0]);
  }, [monthlyTransactions]);

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">내역 분석</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            지출 패턴을 분석하여 스마트한 소비를 도와드립니다.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronLeft className="w-5 h-5 text-gray-500" />
          </button>
          <span className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white font-medium">
            {format(currentMonth, 'yyyy년 M월', { locale: ko })}
          </span>
          <button
            onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <ChevronRight className="w-5 h-5 text-gray-500" />
          </button>
        </div>
      </div>

      <TopCategory
        category={topCategory?.category || null}
        amount={topCategory?.amount || 0}
        change={topCategory?.change || 0}
        totalExpense={monthlyTotals.expense}
        biggestExpense={biggestExpense}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MonthlyChart data={monthlyTrend} />
        <CategoryPieChart
          data={categoryTotals}
          totalAmount={monthlyTotals.expense}
          onDetailClick={() => setIsCategoryDetailOpen(true)}
        />
      </div>

      <TransactionTable transactions={monthlyTransactions} />

      {isCategoryDetailOpen && (
        <CategoryDetailModal
          onClose={() => setIsCategoryDetailOpen(false)}
          categoryTotals={categoryTotals}
          previousCategoryTotals={previousCategoryTotals}
          transactions={monthlyTransactions}
          monthLabel={format(currentMonth, 'yyyy년 M월', { locale: ko })}
        />
      )}
    </div>
  );
}
