import { useState, useEffect } from 'react';
import { notificationsService } from '../services/notifications.service';
import { Notification } from '../lib/types';
import { Link } from 'react-router-dom';

export function Notifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await notificationsService.getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationsService.markAsRead(id);
      setNotifications(notifications.map(n =>
        n.id === id ? { ...n, is_read: true } : n
      ));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsService.markAllAsRead();
      setNotifications(notifications.map(n => ({ ...n, is_read: true })));
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading notifications...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="bg-gradient-to-r from-orange-500 to-pink-500 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-xl sm:text-3xl font-bold text-white mb-1">
                Notifications {unreadCount > 0 && (
                  <span className="ml-2 text-xs sm:text-sm bg-white text-orange-600 px-2 sm:px-3 py-1 rounded-full font-bold">
                    {unreadCount} new
                  </span>
                )}
              </h1>
              <p className="text-orange-100 text-sm">Stay updated with new quotes</p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                className="w-full sm:w-auto text-center bg-white text-orange-600 px-5 py-2.5 rounded-xl font-bold hover:scale-105 active:scale-95 transition transform shadow-lg"
              >
                Mark all as read
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {notifications.length === 0 ? (
          <div className="text-center py-12 bg-white/80 backdrop-blur rounded-3xl shadow-xl border-2 border-orange-100 p-8">
            <p className="text-gray-600 text-lg mb-4 font-semibold">No notifications yet</p>
            <Link
              to="/groups"
              className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-xl font-bold hover:scale-105 transition transform shadow-lg inline-block"
            >
              Browse your groups
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {notifications.map(notification => (
              <div
                key={notification.id}
                className={`bg-white/80 backdrop-blur rounded-3xl shadow-xl hover:shadow-2xl p-6 transition-all transform hover:scale-[1.02] border-2 ${
                  !notification.is_read ? 'border-orange-300 border-l-8' : 'border-orange-100'
                }`}
              >
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="flex-1 w-full">
                    <p className="text-gray-800 mb-2 text-sm sm:text-base font-semibold">
                      A new quote was shared in{' '}
                      <Link
                        to={`/groups/${notification.group_id}`}
                        className="bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent hover:from-orange-700 hover:to-pink-700 font-bold"
                      >
                        {notification.groups?.name}
                      </Link>
                    </p>
                    {notification.quotes && (
                      <div className="bg-gradient-to-r from-orange-50 to-pink-50 rounded-2xl p-4 sm:p-5 mb-3 border-2 border-orange-100">
                        <blockquote className="text-gray-800 mb-2 text-sm sm:text-base font-medium">
                          "{notification.quotes.text}"
                        </blockquote>
                        <p className="text-gray-600 text-xs sm:text-sm font-semibold">
                          — {notification.quotes.author}
                        </p>
                      </div>
                    )}
                    <p className="text-gray-500 text-xs sm:text-sm">
                      {new Date(notification.created_at).toLocaleString()}
                    </p>
                  </div>
                  {!notification.is_read && (
                    <button
                      onClick={() => handleMarkAsRead(notification.id)}
                      className="w-full sm:w-auto px-4 py-2.5 text-sm bg-gradient-to-r from-orange-500 to-pink-500 text-white rounded-xl hover:scale-105 active:scale-95 transition transform whitespace-nowrap font-bold shadow-lg"
                    >
                      Mark as read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
