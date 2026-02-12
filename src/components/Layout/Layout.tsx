import { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import TransactionModal from '../Modal/TransactionModal';
import MigrationModal from '../Auth/MigrationModal';
import { Transaction } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useTransactions } from '../../hooks/useTransactions';
import { hasLocalData } from '../../utils/migration';

export default function Layout() {
  const { user } = useAuth();
  const { addTransaction, updateTransaction } = useTransactions();
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>();
  const [migrationCounts, setMigrationCounts] = useState<{
    transactions: number; fixedExpenses: number; savingsGoals: number;
  } | null>(null);

  useEffect(() => {
    if (user) {
      const counts = hasLocalData();
      if (counts) setMigrationCounts(counts);
    }
  }, [user]);

  const handleCloseModal = () => {
    setIsTransactionModalOpen(false);
    setEditingTransaction(undefined);
  };

  const handleMigrationDone = () => {
    setMigrationCounts(null);
    window.location.reload();
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header
          onAddTransaction={() => setIsTransactionModalOpen(true)}
          onEditTransaction={(tx) => setEditingTransaction(tx)}
        />
        <main className="flex-1 overflow-auto bg-gray-50 dark:bg-gray-900 p-6">
          <Outlet />
        </main>
      </div>

      {(isTransactionModalOpen || editingTransaction) && (
        <TransactionModal
          transaction={editingTransaction}
          onSave={(data) =>
            editingTransaction
              ? updateTransaction(editingTransaction.id, data)
              : addTransaction(data)
          }
          onClose={handleCloseModal}
        />
      )}

      {migrationCounts && user && (
        <MigrationModal
          userId={user.id}
          counts={migrationCounts}
          onComplete={handleMigrationDone}
          onSkip={() => setMigrationCounts(null)}
        />
      )}
    </div>
  );
}
