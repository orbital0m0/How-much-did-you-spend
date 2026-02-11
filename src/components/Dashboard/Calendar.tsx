import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Trash2, Pin, CreditCard, Banknote, Wallet } from 'lucide-react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  isSameMonth,
  isSameDay,
  isToday,
} from 'date-fns';
import { ko } from 'date-fns/locale';
import { Transaction, FixedExpense } from '../../types';
import { useSettingsContext } from '../../context/SettingsContext';
import { getCategoryInfo } from '../../constants/categories';
import { fixedToTransactions } from '../../utils/calculations';

interface CalendarEntry {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date: string;
  paymentMethod: 'card' | 'cash';
  isFixed: boolean;
  installment?: number;
}

interface CalendarProps {
  transactions: Transaction[];
  fixedExpenses: FixedExpense[];
  selectedDate: Date;
  onSelectDate: (date: Date) => void;
  onEditTransaction: (transaction: Transaction) => void;
  onDeleteTransaction: (id: string) => void;
}

const weekDays = ['일', '월', '화', '수', '목', '금', '토'];

export default function Calendar({ transactions, fixedExpenses, selectedDate, onSelectDate, onEditTransaction, onDeleteTransaction }: CalendarProps) {
  const { fc } = useSettingsContext();
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const allEntries = useMemo(() => {
    const txEntries: CalendarEntry[] = transactions.map(t => ({ ...t, isFixed: false }));
    const fxEntries: CalendarEntry[] = fixedToTransactions(fixedExpenses, currentMonth).map(t => ({ ...t, isFixed: true }));
    return [...txEntries, ...fxEntries];
  }, [transactions, fixedExpenses, currentMonth]);

  const dailyEntries = useMemo(() => {
    const start = format(startOfMonth(currentMonth), 'yyyy-MM-dd');
    const end = format(endOfMonth(currentMonth), 'yyyy-MM-dd');
    const result = new Map<string, CalendarEntry[]>();

    allEntries.forEach(e => {
      if (e.date >= start && e.date <= end) {
        const list = result.get(e.date) || [];
        list.push(e);
        result.set(e.date, list);
      }
    });

    return result;
  }, [allEntries, currentMonth]);

  const renderHeader = () => (
    <div className="flex items-center justify-between mb-4">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
        {format(currentMonth, 'yyyy년 M월', { locale: ko })}
      </h3>
      <div className="flex items-center gap-2">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronLeft className="w-5 h-5 text-gray-500" />
        </button>
        <button
          onClick={() => setCurrentMonth(new Date())}
          className="px-3 py-1 text-sm text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-colors"
        >
          오늘
        </button>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <ChevronRight className="w-5 h-5 text-gray-500" />
        </button>
      </div>
    </div>
  );

  const renderDays = () => (
    <div className="grid grid-cols-7 mb-2">
      {weekDays.map((day, index) => (
        <div
          key={day}
          className={`text-center text-sm font-medium py-2 ${
            index === 0
              ? 'text-red-500'
              : index === 6
              ? 'text-blue-500'
              : 'text-gray-500 dark:text-gray-400'
          }`}
        >
          {day}
        </div>
      ))}
    </div>
  );

  const MAX_VISIBLE = 2;

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const currentDay = day;
        const dateKey = format(currentDay, 'yyyy-MM-dd');
        const entries = dailyEntries.get(dateKey) || [];
        const isCurrentMonth = isSameMonth(currentDay, monthStart);
        const isSelected = isSameDay(currentDay, selectedDate);
        const isTodayDate = isToday(currentDay);
        const visible = entries.slice(0, MAX_VISIBLE);
        const remaining = entries.length - MAX_VISIBLE;

        days.push(
          <div
            key={dateKey}
            onClick={() => isCurrentMonth && onSelectDate(currentDay)}
            className={`calendar-cell ${!isCurrentMonth ? 'opacity-30' : ''} ${
              isTodayDate ? 'today' : ''
            } ${isSelected ? 'selected' : ''}`}
          >
            <span
              className={`text-sm ${
                i === 0
                  ? 'text-red-500'
                  : i === 6
                  ? 'text-blue-500'
                  : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              {format(currentDay, 'd')}
            </span>
            {isCurrentMonth && visible.length > 0 && (
              <div className="mt-1 space-y-0.5">
                {visible.map(entry => (
                  <div
                    key={entry.id}
                    className={`flex items-center gap-0.5 px-1 py-0.5 rounded text-[10px] leading-tight truncate ${
                      entry.type === 'income'
                        ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400'
                        : 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                    }`}
                  >
                    {entry.type === 'expense' ? (
                      entry.paymentMethod === 'card'
                        ? <CreditCard className="w-2.5 h-2.5 shrink-0" />
                        : <Banknote className="w-2.5 h-2.5 shrink-0" />
                    ) : (
                      <Wallet className="w-2.5 h-2.5 shrink-0" />
                    )}
                    <span className="truncate">
                      {fc(entry.amount)}
                    </span>
                  </div>
                ))}
                {remaining > 0 && (
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 text-center">
                    +{remaining}건
                  </p>
                )}
              </div>
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div key={day.toString()} className="grid grid-cols-7">
          {days}
        </div>
      );
      days = [];
    }

    return <div className="border-t border-l border-gray-100 dark:border-gray-700">{rows}</div>;
  };

  const selectedDateStr = format(selectedDate, 'yyyy-MM-dd');
  const selectedEntries = allEntries.filter(e => e.date === selectedDateStr);

  return (
    <div className="card p-6">
      {renderHeader()}
      {renderDays()}
      {renderCells()}

      {/* Selected date transaction list */}
      <div className="mt-5 pt-5 border-t border-gray-100 dark:border-gray-700">
        <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          {format(selectedDate, 'M월 d일 (EEE)', { locale: ko })} 내역
        </h4>
        {selectedEntries.length === 0 ? (
          <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-4">
            등록된 내역이 없습니다.
          </p>
        ) : (
          <ul className="space-y-2">
            {selectedEntries.map(entry => {
              const catInfo = getCategoryInfo(entry.category, entry.type);
              const Icon = catInfo.icon;
              return (
                <li
                  key={entry.id}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-700/50 group"
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${catInfo.color}20` }}
                  >
                    <Icon className="w-4 h-4" style={{ color: catInfo.color }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                        {entry.description || catInfo.name}
                      </p>
                      {entry.isFixed && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 shrink-0">
                          <Pin className="w-2.5 h-2.5" />
                          고정
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {catInfo.name} · {entry.paymentMethod === 'card' ? '카드' : '현금'}
                      {entry.installment && entry.installment > 1 && ` · ${entry.installment}개월 할부`}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-semibold whitespace-nowrap ${
                      entry.type === 'income' ? 'text-blue-500' : 'text-red-500'
                    }`}
                  >
                    {entry.type === 'income' ? '+' : '-'}{fc(entry.amount)}
                  </span>
                  {!entry.isFixed && (
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => {
                          const { isFixed, ...tx } = entry;
                          onEditTransaction(tx);
                        }}
                        className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                        title="수정"
                      >
                        <Pencil className="w-3.5 h-3.5 text-gray-500 dark:text-gray-400" />
                      </button>
                      <button
                        onClick={() => onDeleteTransaction(entry.id)}
                        className="p-1.5 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                        title="삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5 text-red-500" />
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
