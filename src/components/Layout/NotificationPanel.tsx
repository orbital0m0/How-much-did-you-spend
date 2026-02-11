import { useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Bell, Target, AlertTriangle, Check } from 'lucide-react';
import { AppNotification } from '../../hooks/useNotifications';
import { getCategoryInfo } from '../../constants/categories';

interface NotificationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  isRead: (id: string) => boolean;
}

export default function NotificationPanel({
  isOpen,
  onClose,
  anchorRef,
  notifications,
  unreadCount,
  markAsRead,
  markAllAsRead,
  isRead,
}: NotificationPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current && !panelRef.current.contains(target) &&
        anchorRef.current && !anchorRef.current.contains(target)
      ) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [isOpen, onClose, anchorRef]);

  if (!isOpen) return null;

  const rect = anchorRef.current?.getBoundingClientRect();
  if (!rect) return null;

  const getIcon = (n: AppNotification) => {
    if ((n.type === 'payment_today' || n.type === 'payment_due') && n.category) {
      const catInfo = getCategoryInfo(n.category, 'expense');
      const CatIcon = catInfo.icon;
      return <CatIcon className="w-4 h-4" style={{ color: catInfo.color }} />;
    }
    if (n.type === 'savings_complete') return <Target className="w-4 h-4 text-green-500" />;
    if (n.type === 'savings_progress') return <Target className="w-4 h-4 text-blue-500" />;
    if (n.type === 'large_expense') return <AlertTriangle className="w-4 h-4 text-red-500" />;
    return <Bell className="w-4 h-4 text-gray-500" />;
  };

  const getIconBg = (n: AppNotification) => {
    switch (n.type) {
      case 'payment_today': return 'bg-orange-100 dark:bg-orange-900/30';
      case 'payment_due': return 'bg-yellow-100 dark:bg-yellow-900/30';
      case 'savings_complete': return 'bg-green-100 dark:bg-green-900/30';
      case 'savings_progress': return 'bg-blue-100 dark:bg-blue-900/30';
      case 'large_expense': return 'bg-red-100 dark:bg-red-900/30';
      default: return 'bg-gray-100 dark:bg-gray-700';
    }
  };

  return createPortal(
    <div
      ref={panelRef}
      className="fixed w-80 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-[9999] overflow-hidden animate-slideUp"
      style={{ top: rect.bottom + 8, right: window.innerWidth - rect.right }}
    >
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
          알림{unreadCount > 0 && <span className="ml-1.5 text-xs font-normal text-blue-500">({unreadCount})</span>}
        </h3>
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-600 transition-colors"
          >
            <Check className="w-3 h-3" />
            모두 읽음
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="py-10 text-center">
          <Bell className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
          <p className="text-sm text-gray-400 dark:text-gray-500">알림이 없습니다.</p>
        </div>
      ) : (
        <ul className="max-h-80 overflow-auto">
          {notifications.map(n => {
            const read = isRead(n.id);
            return (
              <li key={n.id}>
                <button
                  onClick={() => markAsRead(n.id)}
                  className={`w-full flex items-start gap-3 px-4 py-3 transition-colors text-left hover:bg-gray-50 dark:hover:bg-gray-700/60 ${
                    !read ? 'bg-blue-50/50 dark:bg-blue-900/10' : ''
                  }`}
                >
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${getIconBg(n)}`}>
                    {getIcon(n)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className={`text-sm font-medium ${!read ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>
                        {n.title}
                      </p>
                      {!read && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full shrink-0" />}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">
                      {n.message}
                    </p>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>,
    document.body,
  );
}
