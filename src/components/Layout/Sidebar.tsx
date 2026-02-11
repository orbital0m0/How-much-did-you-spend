import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PieChart,
  Repeat,
  Settings,
  Wallet
} from 'lucide-react';
import { useTransactions } from '../../hooks/useTransactions';
import { calculateMonthlyTotals } from '../../utils/calculations';
import { useSettingsContext } from '../../context/SettingsContext';
import { subMonths } from 'date-fns';

const navItems = [
  { path: '/', icon: LayoutDashboard, label: '대시보드' },
  { path: '/analysis', icon: PieChart, label: '내역 분석' },
  { path: '/fixed-expenses', icon: Repeat, label: '고정 지출' },
  { path: '/settings', icon: Settings, label: '설정' },
];

export default function Sidebar() {
  const { fc } = useSettingsContext();
  const { transactions } = useTransactions();
  const currentMonth = new Date();
  const previousMonth = subMonths(currentMonth, 1);

  const currentTotals = calculateMonthlyTotals(transactions, currentMonth);
  const previousTotals = calculateMonthlyTotals(transactions, previousMonth);

  const changePercent = previousTotals.expense > 0
    ? ((currentTotals.expense - previousTotals.expense) / previousTotals.expense) * 100
    : 0;

  return (
    <aside className="w-64 h-screen bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col">
      <div className="h-16 px-6 flex items-center border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900 dark:text-white">얼마썼니</span>
        </div>
      </div>

      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 font-medium'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`
                }
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl text-white">
          <p className="text-sm font-medium opacity-90">이번 달 지출</p>
          <p className="text-2xl font-bold mt-1">{fc(currentTotals.expense)}</p>
          <p className="text-xs opacity-75 mt-2">
            지난달 대비 {changePercent >= 0 ? `${changePercent.toFixed(1)}% 증가` : `${Math.abs(changePercent).toFixed(1)}% 감소`}
          </p>
        </div>
      </div>
    </aside>
  );
}
