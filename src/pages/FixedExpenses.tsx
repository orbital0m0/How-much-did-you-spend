import { useState } from 'react';
import { Plus } from 'lucide-react';
import ExpensesSummary from '../components/FixedExpenses/ExpensesSummary';
import NextPayment from '../components/FixedExpenses/NextPayment';
import ExpensesTable from '../components/FixedExpenses/ExpensesTable';
import FixedExpenseModal from '../components/Modal/FixedExpenseModal';
import { useFixedExpenses } from '../hooks/useFixedExpenses';
import { calculateFixedExpensesTotal, getNextPayment } from '../utils/calculations';
import { FixedExpense } from '../types';

export default function FixedExpensesPage() {
  const { fixedExpenses } = useFixedExpenses();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<FixedExpense | undefined>();

  const totalAmount = calculateFixedExpensesTotal(fixedExpenses);
  const nextPayment = getNextPayment(fixedExpenses);

  const handleEdit = (expense: FixedExpense) => {
    setEditingExpense(expense);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingExpense(undefined);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">고정 지출 관리</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            매달 반복되는 고정 지출을 체계적으로 관리하세요.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">고정 지출 추가</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ExpensesSummary totalAmount={totalAmount} />
        </div>
        <NextPayment
          expense={nextPayment?.expense || null}
          daysUntil={nextPayment?.daysUntil || 0}
        />
      </div>

      <ExpensesTable expenses={fixedExpenses} onEdit={handleEdit} />

      {isModalOpen && (
        <FixedExpenseModal onClose={handleCloseModal} expense={editingExpense} />
      )}
    </div>
  );
}
