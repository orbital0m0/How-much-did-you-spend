import { Sun, Moon } from 'lucide-react';
import { useThemeContext } from '../../context/ThemeContext';

export default function ThemeToggle() {
  const { theme, setTheme } = useThemeContext();

  return (
    <div className="card p-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
          {theme === 'dark' ? (
            <Moon className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          ) : (
            <Sun className="w-5 h-5 text-purple-600 dark:text-purple-400" />
          )}
        </div>
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">화면 설정</h3>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          다크 모드
        </label>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          시스템 설정에 따라 자동으로 변경하거나 직접 설정할 수 있습니다.
        </p>

        <div className="flex gap-2">
          <button
            onClick={() => setTheme('light')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
              theme === 'light'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Sun className="w-4 h-4" />
            <span className="text-sm font-medium">라이트</span>
          </button>

          <button
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border transition-colors ${
              theme === 'dark'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            <Moon className="w-4 h-4" />
            <span className="text-sm font-medium">다크</span>
          </button>
        </div>
      </div>
    </div>
  );
}
