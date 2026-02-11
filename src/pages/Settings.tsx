import { useState } from 'react';
import { User } from 'lucide-react';
import CurrencySettings from '../components/Settings/CurrencySettings';
import DataExport from '../components/Settings/DataExport';
import ThemeToggle from '../components/Settings/ThemeToggle';
import ProfileModal from '../components/Modal/ProfileModal';
import { useSettingsContext } from '../context/SettingsContext';
import { useTransactions } from '../hooks/useTransactions';
import { useFixedExpenses } from '../hooks/useFixedExpenses';
import { useProfile } from '../hooks/useProfile';

export default function SettingsPage() {
  const { settings, updateSettings } = useSettingsContext();
  const { transactions } = useTransactions();
  const { fixedExpenses } = useFixedExpenses();
  const { profile, updateProfile } = useProfile();
  const [showProfileModal, setShowProfileModal] = useState(false);

  return (
    <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">설정</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          계정 관리 및 서비스 이용 환경을 맞춤 설정하세요.
        </p>
      </div>

      {/* Profile */}
      <div className="card p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
              <User className="w-5 h-5 text-orange-600 dark:text-orange-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">내 프로필</h3>
          </div>
          <button
            onClick={() => setShowProfileModal(true)}
            className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            프로필 수정
          </button>
        </div>

        <div className="flex items-center gap-4 mt-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
            <User className="w-8 h-8 text-white" />
          </div>
          <div>
            <p className="text-xl font-semibold text-gray-900 dark:text-white">{profile.name}</p>
            <p className="text-gray-500 dark:text-gray-400">{profile.email}</p>
          </div>
        </div>
      </div>

      <CurrencySettings settings={settings} onUpdate={updateSettings} />

      <DataExport transactions={transactions} fixedExpenses={fixedExpenses} />

      <ThemeToggle />

      <footer className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
        <p>얼마썼니 © 2024</p>
        <div className="flex items-center justify-center gap-4 mt-2">
          <button className="hover:text-gray-700 dark:hover:text-gray-200">이용약관</button>
          <button className="text-blue-500 hover:text-blue-600">개인정보처리방침</button>
          <button className="hover:text-gray-700 dark:hover:text-gray-200">고객센터</button>
        </div>
      </footer>

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onSave={updateProfile}
          onClose={() => setShowProfileModal(false)}
        />
      )}
    </div>
  );
}
