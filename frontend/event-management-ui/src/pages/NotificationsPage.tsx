import React, { useEffect, useState } from 'react';
import { notificationApi } from '../api/notificationApi';
import { NotificationItem, NotificationType } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';
import {
  Bell,
  CheckCircle2,
  Clock,
  Ban,
  Sparkles,
  Info,
  CheckCheck,
} from 'lucide-react';

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchNotifications = () => {
    setIsLoading(true);
    notificationApi.getMyNotifications()
      .then(setNotifications)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: number) => {
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {}
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case 'BookingConfirmed':
        return <CheckCircle2 className="w-5 h-5 text-emerald-600" />;
      case 'WaitlistPromoted':
        return <Sparkles className="w-5 h-5 text-indigo-600" />;
      case 'WaitlistJoined':
        return <Clock className="w-5 h-5 text-blue-600" />;
      case 'BookingCancelled':
      case 'EventCancelled':
        return <Ban className="w-5 h-5 text-rose-600" />;
      default:
        return <Info className="w-5 h-5 text-slate-500" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Notifications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Real-time updates regarding registrations, waitlist promotions, and event reminders.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="inline-flex items-center px-3 py-1.5 bg-white border border-slate-200 text-xs font-bold text-indigo-600 hover:bg-indigo-50 rounded-xl transition"
          >
            <CheckCheck className="w-4 h-4 mr-1.5" /> Mark All as Read
          </button>
        )}
      </div>

      {isLoading ? (
        <LoadingSpinner message="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          title="No notifications"
          description="You're all caught up! Updates about your registered events will appear here."
          icon={Bell}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex items-start justify-between gap-4 transition ${
                n.isRead ? 'bg-white' : 'bg-indigo-50/40'
              }`}
            >
              <div className="flex items-start space-x-4">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex-shrink-0">
                  {getNotificationIcon(n.type)}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-bold text-slate-900">{n.title}</h4>
                    {!n.isRead && (
                      <span className="w-2 h-2 rounded-full bg-indigo-600"></span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                  <p className="text-[10px] text-slate-400">
                    {new Date(n.createdAt).toLocaleDateString()} at{' '}
                    {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {!n.isRead && (
                <button
                  onClick={() => handleMarkAsRead(n.id)}
                  className="text-xs font-semibold text-slate-400 hover:text-indigo-600 flex-shrink-0"
                >
                  Mark read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
