import { useState } from 'react';
import { X, CreditCard, Banknote } from 'lucide-react';
import { FixedExpense } from '../../types';
import { useFixedExpenses } from '../../hooks/useFixedExpenses';
import { expenseCategories } from '../../constants/categories';

interface FixedExpenseModalProps {
  onClose: () => void;
  expense?: FixedExpense;
}

export default function FixedExpenseModal({ onClose, expense }: FixedExpenseModalProps) {
  const { addFixedExpense, updateFixedExpense } = useFixedExpenses();
  const isEditing = !!expense;

  const [name, setName] = useState(expense?.name || '');
  const [amount, setAmount] = useState(expense?.amount?.toString() || '');
  const [category, setCategory] = useState(expense?.category || '주거');
  const [paymentDay, setPaymentDay] = useState(expense?.paymentDay || 1);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>(expense?.paymentMethod || 'card');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !amount) return;

    const expenseData = {
      name,
      amount: parseInt(amount, 10),
      category,
      paymentDay,
      paymentMethod,
    };

    if (isEditing && expense) {
      updateFixedExpense(expense.id, expenseData);
    } else {
      addFixedExpense(expenseData);
    }

    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-xl animate-slideUp"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            {isEditing ? '고정 지출 수정' : '고정 지출 등록'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              항목명
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 월세, 통신비"
              className="input"
            />
          </div>

          {/* Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              금액
            </label>
            <div className="relative">
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0"
                className="input text-right"
                style={{ paddingRight: '3.5rem' }}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 text-sm pointer-events-none">
                원
              </span>
            </div>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              카테고리
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input"
            >
              {expenseCategories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Payment Day */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              결제일
            </label>
            <select
              value={paymentDay}
              onChange={(e) => setPaymentDay(parseInt(e.target.value, 10))}
              className="input"
            >
              {Array.from({ length: 31 }, (_, i) => i + 1).map((day) => (
                <option key={day} value={day}>
                  매달 {day}일
                </option>
              ))}
            </select>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              결제 수단
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border transition-all ${
                  paymentMethod === 'card'
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                    : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300'
                }`}
              >
                <CreditCard className="w-5 h-5" />
                <span>카드</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('cash')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border transition-all ${
                  paymentMethod === 'cash'
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                    : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:border-gray-300'
                }`}
              >
                <Banknote className="w-5 h-5" />
                <span>현금</span>
              </button>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            등록하기
          </button>

          <p className="text-xs text-center text-gray-500 dark:text-gray-400">
            등록된 항목은 매달 정해진 날짜에 지출로 자동 기록됩니다.
          </p>
        </form>
      </div>
    </div>
  );
}
