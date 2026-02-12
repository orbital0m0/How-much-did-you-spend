import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Sun, Moon, Plus, User, X, Pin, LogOut, Settings } from 'lucide-react';
import { useThemeContext } from '../../context/ThemeContext';
import { useTransactions } from '../../hooks/useTransactions';
import { useFixedExpenses } from '../../hooks/useFixedExpenses';
import { useNotifications } from '../../hooks/useNotifications';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useProfile';
import { getCategoryInfo } from '../../constants/categories';
import { formatShortDate } from '../../utils/format';
import { useSettingsContext } from '../../context/SettingsContext';
import { Transaction } from '../../types';
import NotificationPanel from './NotificationPanel';

interface SearchResult {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  description: string;
  date?: string;
  paymentMethod: 'card' | 'cash';
  isFixed: boolean;
  original?: Transaction;
}

interface HeaderProps {
  onAddTransaction: () => void;
  onEditTransaction: (transaction: Transaction) => void;
}

export default function Header({ onAddTransaction, onEditTransaction }: HeaderProps) {
  const { fc } = useSettingsContext();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useThemeContext();
  const { transactions } = useTransactions();
  const { fixedExpenses } = useFixedExpenses();
  const { signOut } = useAuth();
  const { profile } = useProfile();

  const { notifications, unreadCount, markAsRead, markAllAsRead, isRead } = useNotifications();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0 });
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const bellRef = useRef<HTMLButtonElement>(null);

  const results = useMemo((): SearchResult[] => {
    const q = query.trim();
    if (!q) return [];
    const lower = q.toLowerCase();
    const num = Number(q);
    const isNum = !isNaN(num) && q !== '';

    const matchTx: SearchResult[] = transactions.filter(t => {
      if (t.description.toLowerCase().includes(lower)) return true;
      if (t.category.toLowerCase().includes(lower)) return true;
      if (t.type === 'income' && '수입'.includes(lower)) return true;
      if (t.type === 'expense' && '지출'.includes(lower)) return true;
      if (isNum && t.amount === num) return true;
      if (isNum && String(t.amount).includes(q)) return true;
      return false;
    }).map(t => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      category: t.category,
      description: t.description,
      date: t.date,
      paymentMethod: t.paymentMethod,
      isFixed: false,
      original: t,
    }));

    const matchFixed: SearchResult[] = fixedExpenses.filter(fe => {
      if (fe.name.toLowerCase().includes(lower)) return true;
      if (fe.category.toLowerCase().includes(lower)) return true;
      if (isNum && fe.amount === num) return true;
      if (isNum && String(fe.amount).includes(q)) return true;
      return false;
    }).map(fe => ({
      id: `fixed-${fe.id}`,
      type: 'expense',
      amount: fe.amount,
      category: fe.category,
      description: fe.name,
      paymentMethod: fe.paymentMethod,
      isFixed: true,
    }));

    return [...matchTx, ...matchFixed].slice(0, 10);
  }, [query, transactions, fixedExpenses]);

  const showDropdown = isFocused && query.trim().length > 0;

  const updatePosition = useCallback(() => {
    if (inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setDropdownPos({ top: rect.bottom + 4, left: rect.left });
    }
  }, []);

  useEffect(() => {
    if (showDropdown) updatePosition();
  }, [showDropdown, updatePosition]);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        inputRef.current && !inputRef.current.contains(target) &&
        dropdownRef.current && !dropdownRef.current.contains(target)
      ) {
        setIsFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSelect = (item: SearchResult) => {
    if (item.isFixed || !item.original) return;
    setQuery('');
    setIsFocused(false);
    onEditTransaction(item.original);
  };

  return (
    <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            placeholder="금액 또는 항목명 검색..."
            className="pl-10 pr-9 py-2 w-72 rounded-lg border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>
      </div>

      {showDropdown && createPortal(
        <div
          ref={dropdownRef}
          className="fixed w-96 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-[9999] overflow-hidden"
          style={{ top: dropdownPos.top, left: dropdownPos.left }}
        >
          {results.length === 0 ? (
            <p className="text-sm text-gray-400 dark:text-gray-500 text-center py-6">
              검색 결과가 없습니다.
            </p>
          ) : (
            <ul className="max-h-80 overflow-auto py-1">
              {results.map(item => {
                const catInfo = getCategoryInfo(item.category, item.type);
                const Icon = catInfo.icon;
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => handleSelect(item)}
                      className={`w-full flex items-center gap-3 px-4 py-3 transition-colors text-left ${
                        item.isFixed
                          ? 'cursor-default'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-700/60'
                      }`}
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
                            {item.description || catInfo.name}
                          </p>
                          {item.isFixed && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 shrink-0">
                              <Pin className="w-2.5 h-2.5" />
                              고정
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {item.date ? `${formatShortDate(item.date)} · ` : ''}{catInfo.name} · {item.paymentMethod === 'card' ? '카드' : '현금'}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-semibold whitespace-nowrap ${
                          item.type === 'income' ? 'text-blue-500' : 'text-red-500'
                        }`}
                      >
                        {item.type === 'income' ? '+' : '-'}{fc(item.amount)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>,
        document.body
      )}

      <div className="flex items-center gap-3">
        <button
          onClick={onAddTransaction}
          className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span className="font-medium">내역 추가</span>
        </button>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          aria-label="테마 변경"
        >
          {theme === 'light' ? (
            <Moon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          ) : (
            <Sun className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          )}
        </button>

        <button
          ref={bellRef}
          onClick={() => setIsNotifOpen(prev => !prev)}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors relative"
          aria-label="알림"
        >
          <Bell className="w-5 h-5 text-gray-600 dark:text-gray-300" />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full leading-none">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        <NotificationPanel
          isOpen={isNotifOpen}
          onClose={() => setIsNotifOpen(false)}
          anchorRef={bellRef}
          notifications={notifications}
          unreadCount={unreadCount}
          markAsRead={markAsRead}
          markAllAsRead={markAllAsRead}
          isRead={isRead}
        />

        <div className="relative pl-3 border-l border-gray-200 dark:border-gray-600" ref={userMenuRef}>
          <button
            onClick={() => setIsUserMenuOpen(prev => !prev)}
            className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer"
          >
            <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{profile.name}님</span>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 top-full mt-2 w-44 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-1 z-50">
              <button
                onClick={() => { navigate('/settings'); setIsUserMenuOpen(false); }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <Settings className="w-4 h-4" />
                설정
              </button>
              <div className="border-t border-gray-100 dark:border-gray-700 my-1" />
              <button
                onClick={async () => { await signOut(); setIsUserMenuOpen(false); }}
                className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                로그아웃
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
