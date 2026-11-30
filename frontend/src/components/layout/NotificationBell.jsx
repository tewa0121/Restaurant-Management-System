import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Bell, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import notificationService, { isNotificationRead } from '../../services/notificationService';
import usePolling from '../../hooks/usePolling';
import { NOTIFICATION_TARGETS } from './portalConfig';

const timeAgo = (value) => {
  const time = new Date(value).getTime();
  if (!Number.isFinite(time)) return '';
  const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (seconds < 60) return 'Just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
};

export function NotificationBell({ role = 'customer' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const wrapRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);

  const targets = NOTIFICATION_TARGETS[role] || NOTIFICATION_TARGETS.customer;
  const unread = items.filter((n) => !isNotificationRead(n)).length;

  // Real notifications from the API. Guests (not signed in) never call it,
  // because a 401 would clear the session and fire "auth:expired".
  const load = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      const list = await notificationService.getNotifications({ page: 1, limit: 20 });
      setItems(list);
    } catch {
      // keep what we already have; the bell must never break the header
    }
  }, [isAuthenticated]);

  useEffect(() => {
    load();
  }, [load]);

  usePolling(load, isAuthenticated ? 30000 : null);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = (e) => {
      if (wrapRef.current && wrapRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside, true);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const markRead = (id) =>
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, isRead: true, is_read: 1, read: true } : x)));

  const markAllRead = async () => {
    setItems((prev) => prev.map((x) => ({ ...x, isRead: true, is_read: 1, read: true })));
    try {
      await notificationService.markAllAsRead();
    } catch {
      load(); // roll back to what the server says
    }
  };

  const removeItem = async (id) => {
    setItems((prev) => prev.filter((n) => n.id !== id));
    try {
      await notificationService.deleteNotification(id);
    } catch {
      load();
    }
  };

  const handleItemClick = async (n) => {
    setOpen(false);
    if (!isNotificationRead(n)) {
      markRead(n.id);
      notificationService.markAsRead(n.id).catch(() => load());
    }
    const target = targets[n.type];
    if (target) navigate(target);
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v);
          if (!open) load();
        }}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : 'Notifications'}
        aria-haspopup="true"
        aria-expanded={open}
        className="relative p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors cursor-pointer"
      >
        <Bell size={18} />
        {unread > 0 && (
          <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 bg-rose-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed top-[66px] right-2 z-50 w-80 max-w-[calc(100vw-1rem)] bg-white dark:bg-[#0B1426] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-2xl overflow-hidden font-sans">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
            <h4 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
              <Bell size={14} className="text-emerald-600" /> Notifications
              {unread > 0 && (
                <span className="bg-emerald-600 text-white text-xs font-black px-1.5 py-0.5 rounded-full">{unread}</span>
              )}
            </h4>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button type="button" onClick={markAllRead} className="text-xs font-bold text-emerald-600 hover:underline cursor-pointer">
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-gray-50 dark:divide-gray-800/60 scrollbar-thin">
            {items.length === 0 ? (
              <p className="text-sm text-gray-400 py-8 text-center">
                {isAuthenticated ? 'No notifications yet.' : 'Sign in to see your notifications.'}
              </p>
            ) : (
              items.slice(0, 8).map((n) => {
                const read = isNotificationRead(n);
                return (
                  <div
                    key={n.id}
                    className={`flex items-start transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/60 ${
                      read ? '' : 'bg-emerald-50/60 dark:bg-emerald-950/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleItemClick(n)}
                      className="flex-1 min-w-0 text-left px-4 py-3 flex items-start gap-2.5 cursor-pointer"
                    >
                      <span className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${read ? 'bg-transparent' : 'bg-emerald-600'}`} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-gray-900 dark:text-white truncate">{n.title || 'Notification'}</span>
                          <span className="text-xs text-gray-400 shrink-0">{timeAgo(n.createdAt || n.created_at)}</span>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-snug break-words line-clamp-3 mt-0.5">
                          {n.message || n.body || ''}
                        </p>
                      </div>
                    </button>

                    {read && (
                      <button
                        type="button"
                        onClick={() => removeItem(n.id)}
                        aria-label="Dismiss notification"
                        className="mt-2.5 mr-2 p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-gray-100 dark:hover:bg-gray-800 cursor-pointer shrink-0"
                      >
                        <X size={14} />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {isAuthenticated && (
            <div className="px-4 py-2.5 border-t border-gray-100 dark:border-gray-800 text-center">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate(targets.page);
                }}
                className="text-xs font-extrabold text-emerald-600 hover:underline cursor-pointer"
              >
                View all notifications
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;