import { Calendar, CreditCard } from 'lucide-react';
import { FixedExpense } from '../../types';
import { useSettingsContext } from '../../context/SettingsContext';

interface NextPaymentProps {
  expense: FixedExpense | null;
  daysUntil: number;
  budgetUsagePercent?: number;
}

export default function NextPayment({ expense, daysUntil, budgetUsagePercent = 75 }: NextPaymentProps) {
  const { fc } = useSettingsContext();
  return (
    <div className="card p-6 bg-gradient-to-br from-blue-600 to-blue-700 text-white">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm opacity-80">다음 지출 예정</span>
        <CreditCard className="w-5 h-5 opacity-80" />
      </div>

      {expense ? (
        <>
          <div className="mb-4">
            <p className="text-3xl font-bold">
              {daysUntil}일 후
              <span className="text-lg font-normal opacity-80 ml-2">({expense.paymentDay}일)</span>
            </p>
          </div>

          <div className="mb-4">
            <p className="text-sm opacity-80">최대 금액 항목: {expense.name}</p>
            <p className="text-2xl font-bold">{fc(expense.amount)}</p>
          </div>

          <div>
            <div className="flex items-center justify-between text-sm mb-2">
              <span className="opacity-80">예산 사용률</span>
              <span className="font-medium">{budgetUsagePercent}%</span>
            </div>
            <div className="w-full bg-white/20 rounded-full h-2">
              <div
                className="bg-white h-2 rounded-full transition-all duration-500"
                style={{ width: `${budgetUsagePercent}%` }}
              />
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-8 opacity-80">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-60" />
          <p>등록된 고정 지출이 없습니다.</p>
        </div>
      )}
    </div>
  );
}
