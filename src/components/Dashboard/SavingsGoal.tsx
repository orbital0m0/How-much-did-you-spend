import { Plus, Target } from 'lucide-react';
import { SavingsGoal as SavingsGoalType } from '../../types';
import { useSettingsContext } from '../../context/SettingsContext';

interface SavingsGoalProps {
  goals: SavingsGoalType[];
  onAddClick: () => void;
  onGoalClick: (goal: SavingsGoalType) => void;
}

export default function SavingsGoal({ goals, onAddClick, onGoalClick }: SavingsGoalProps) {
  const { fc } = useSettingsContext();
  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">저축 목표</h3>
        <button
          onClick={onAddClick}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <Plus className="w-5 h-5 text-gray-500 dark:text-gray-400" />
        </button>
      </div>

      {goals.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center">
            <Target className="w-8 h-8 text-gray-400" />
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-2">
            저축 목표를 설정해보세요
          </p>
          <button
            onClick={onAddClick}
            className="text-blue-500 text-sm font-medium hover:text-blue-600"
          >
            목표 추가하기
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map((goal) => {
            const percentage = Math.min((goal.currentAmount / goal.targetAmount) * 100, 100);
            return (
              <div
                key={goal.id}
                className="space-y-2 p-3 -m-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                onClick={() => onGoalClick(goal)}
              >
                <div className="flex items-center gap-3">
                  {goal.imageUrl ? (
                    <img
                      src={goal.imageUrl}
                      alt={goal.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">{goal.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {fc(goal.currentAmount)} / {fc(goal.targetAmount)}
                    </p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-500 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>
                <p className="text-xs text-right text-gray-500 dark:text-gray-400">
                  {percentage.toFixed(1)}% 달성
                </p>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
        <p className="text-sm text-gray-600 dark:text-gray-300 italic">
          "목표를 정하면서도 오늘의 작은 기쁨을 잃지 않는 것이
          현명한 소비입니다."
        </p>
      </div>
    </div>
  );
}
