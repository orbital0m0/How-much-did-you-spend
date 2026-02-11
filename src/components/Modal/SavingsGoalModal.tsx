import { useState } from 'react';
import { X } from 'lucide-react';
import { SavingsGoal } from '../../types';
import { useSavingsGoals } from '../../hooks/useSavingsGoals';

interface SavingsGoalModalProps {
  onClose: () => void;
  goal?: SavingsGoal;
}

export default function SavingsGoalModal({ onClose, goal }: SavingsGoalModalProps) {
  const { addSavingsGoal, updateSavingsGoal } = useSavingsGoals();
  const isEditing = !!goal;

  const [name, setName] = useState(goal?.name || '');
  const [targetAmount, setTargetAmount] = useState(goal?.targetAmount?.toString() || '');
  const [currentAmount, setCurrentAmount] = useState(goal?.currentAmount?.toString() || '0');
  const [imageUrl, setImageUrl] = useState(goal?.imageUrl || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !targetAmount) return;

    const goalData = {
      name,
      targetAmount: parseInt(targetAmount, 10),
      currentAmount: parseInt(currentAmount, 10) || 0,
      imageUrl: imageUrl || undefined,
    };

    if (isEditing && goal) {
      updateSavingsGoal(goal.id, goalData);
    } else {
      addSavingsGoal(goalData);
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
            {isEditing ? '저축 목표 수정' : '저축 목표 추가'}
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
              목표 이름
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 해외여행, 새 노트북"
              className="input"
            />
          </div>

          {/* Target Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              목표 금액
            </label>
            <div className="relative">
              <input
                type="number"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                placeholder="0"
                className="input text-right"
                style={{ paddingRight: '3.5rem' }}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 text-sm pointer-events-none">
                원
              </span>
            </div>
          </div>

          {/* Current Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              현재 모은 금액
            </label>
            <div className="relative">
              <input
                type="number"
                value={currentAmount}
                onChange={(e) => setCurrentAmount(e.target.value)}
                placeholder="0"
                className="input text-right"
                style={{ paddingRight: '3.5rem' }}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 text-sm pointer-events-none">
                원
              </span>
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              이미지 URL (선택)
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="input"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-4 bg-blue-500 text-white rounded-xl font-medium hover:bg-blue-600 transition-colors"
          >
            {isEditing ? '수정하기' : '추가하기'}
          </button>
        </form>
      </div>
    </div>
  );
}
