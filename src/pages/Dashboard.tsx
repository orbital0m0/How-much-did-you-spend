import { useState, useMemo } from 'react';
import SummaryCards from '../components/Dashboard/SummaryCards';
import FixedExpensesList from '../components/Dashboard/FixedExpensesList';
import SavingsGoalComponent from '../components/Dashboard/SavingsGoal';
import Calendar from '../components/Dashboard/Calendar';
import FixedExpenseModal from '../components/Modal/FixedExpenseModal';
import SavingsGoalModal from '../components/Modal/SavingsGoalModal';
import TransactionModal from '../components/Modal/TransactionModal';
import { useTransactions } from '../hooks/useTransactions';
import { useFixedExpenses } from '../hooks/useFixedExpenses';
import { useSavingsGoals } from '../hooks/useSavingsGoals';
import { calculateMonthlyTotals, calculateFixedExpensesTotal, expandInstallments } from '../utils/calculations';
import { subMonths } from 'date-fns';
import { Transaction, SavingsGoal } from '../types';

export default function Dashboard() {
  const { transactions, deleteTransaction, updateTransaction } = useTransactions();
  const { fixedExpenses } = useFixedExpenses();
  const { savingsGoals } = useSavingsGoals();

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isFixedExpenseModalOpen, setIsFixedExpenseModalOpen] = useState(false);
  const [editingSavingsGoal, setEditingSavingsGoal] = useState<SavingsGoal | undefined>();
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();

  const currentMonth = new Date();
  const previousMonth = subMonths(currentMonth, 1);

  const expanded = useMemo(() => expandInstallments(transactions), [transactions]);

  const fixedTotal = calculateFixedExpensesTotal(fixedExpenses);
  const currentTotals = calculateMonthlyTotals(expanded, currentMonth);
  const previousTotals = calculateMonthlyTotals(expanded, previousMonth);

  const currentExpense = currentTotals.expense + fixedTotal;
  const previousExpense = previousTotals.expense + fixedTotal;

  return (
    <div className="space-y-6 animate-fadeIn">
      <SummaryCards
        income={currentTotals.income}
        expense={currentExpense}
        balance={currentTotals.income - currentExpense}
        previousIncome={previousTotals.income}
        previousExpense={previousExpense}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-6">
          <FixedExpensesList
            expenses={fixedExpenses}
            onAddClick={() => setIsFixedExpenseModalOpen(true)}
          />
          <SavingsGoalComponent
            goals={savingsGoals}
            onAddClick={() => setEditingSavingsGoal({} as SavingsGoal)}
            onGoalClick={(goal) => setEditingSavingsGoal(goal)}
          />
        </div>

        <div className="lg:col-span-2">
          <Calendar
            transactions={transactions}
            fixedExpenses={fixedExpenses}
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            onEditTransaction={(tx) => setEditingTransaction(tx)}
            onDeleteTransaction={(id) => deleteTransaction(id)}
          />
        </div>
      </div>

      {isFixedExpenseModalOpen && (
        <FixedExpenseModal onClose={() => setIsFixedExpenseModalOpen(false)} />
      )}

      {editingSavingsGoal && (
        <SavingsGoalModal
          goal={editingSavingsGoal.id ? editingSavingsGoal : undefined}
          onClose={() => setEditingSavingsGoal(undefined)}
        />
      )}

      {editingTransaction && (
        <TransactionModal
          transaction={editingTransaction}
          onSave={(data) => updateTransaction(editingTransaction.id, data)}
          onClose={() => setEditingTransaction(undefined)}
        />
      )}
    </div>
  );
}
