import { useState } from 'react';
import { CloudUpload, Loader2, CheckCircle, X } from 'lucide-react';
import { migrateLocalDataToSupabase, clearLocalData, MigrationResult } from '../../utils/migration';

interface MigrationModalProps {
  userId: string;
  counts: { transactions: number; fixedExpenses: number; savingsGoals: number };
  onComplete: () => void;
  onSkip: () => void;
}

export default function MigrationModal({ userId, counts, onComplete, onSkip }: MigrationModalProps) {
  const [migrating, setMigrating] = useState(false);
  const [result, setResult] = useState<MigrationResult | null>(null);

  const handleMigrate = async () => {
    setMigrating(true);
    try {
      const res = await migrateLocalDataToSupabase(userId);
      setResult(res);
      clearLocalData();
    } finally {
      setMigrating(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && !migrating && onSkip()}>
      <div className="card w-full max-w-md mx-4 p-6 animate-slideUp">
        {result ? (
          <div className="text-center">
            <div className="w-14 h-14 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-7 h-7 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              마이그레이션 완료
            </h3>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1 mb-6">
              {result.transactions > 0 && <p>거래 내역: {result.transactions}건</p>}
              {result.fixedExpenses > 0 && <p>고정 지출: {result.fixedExpenses}건</p>}
              {result.savingsGoals > 0 && <p>저축 목표: {result.savingsGoals}건</p>}
            </div>
            <button onClick={onComplete} className="btn btn-primary w-full py-3">
              확인
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <CloudUpload className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              {!migrating && (
                <button onClick={onSkip} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              )}
            </div>

            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
              기존 데이터가 발견되었습니다
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              이 브라우저에 저장된 데이터를 클라우드로 옮기시겠습니까?
            </p>

            <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4 mb-6 space-y-2">
              {counts.transactions > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">거래 내역</span>
                  <span className="font-medium text-gray-900 dark:text-white">{counts.transactions}건</span>
                </div>
              )}
              {counts.fixedExpenses > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">고정 지출</span>
                  <span className="font-medium text-gray-900 dark:text-white">{counts.fixedExpenses}건</span>
                </div>
              )}
              {counts.savingsGoals > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-300">저축 목표</span>
                  <span className="font-medium text-gray-900 dark:text-white">{counts.savingsGoals}건</span>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={onSkip}
                disabled={migrating}
                className="btn btn-secondary flex-1 py-3"
              >
                건너뛰기
              </button>
              <button
                onClick={handleMigrate}
                disabled={migrating}
                className="btn btn-primary flex-1 py-3 flex items-center justify-center gap-2"
              >
                {migrating ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  '데이터 옮기기'
                )}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
