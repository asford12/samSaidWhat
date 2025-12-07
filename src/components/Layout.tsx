import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { notificationsService } from '../services/notifications.service';

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { signOut } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname.startsWith(path);

  useEffect(() => {
    loadUnreadCount();
    const interval = setInterval(loadUnreadCount, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadUnreadCount = async () => {
    try {
      const count = await notificationsService.getUnreadCount();
      setUnreadCount(count);
    } catch (error) {
      console.error('Error loading unread count:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50">
      <nav className="bg-white/80 backdrop-blur-lg shadow-sm border-b border-orange-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center gap-2">
              <span className="text-2xl">💭</span>
              <h1 className="text-lg font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent">Sam Said What</h1>
            </div>

            <div className="hidden md:flex md:gap-8">
              <Link
                to="/quotes"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-semibold transition ${
                  isActive('/quotes')
                    ? 'border-orange-500 text-orange-600'
                    : 'border-transparent text-gray-600 hover:text-orange-600 hover:border-orange-200'
                }`}
              >
                My Quotes
              </Link>
              <Link
                to="/groups"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-semibold transition ${
                  isActive('/groups')
                    ? 'border-pink-500 text-pink-600'
                    : 'border-transparent text-gray-600 hover:text-pink-600 hover:border-pink-200'
                }`}
              >
                Groups
              </Link>
              <Link
                to="/notifications"
                className={`inline-flex items-center px-1 pt-1 border-b-2 text-sm font-semibold transition relative ${
                  isActive('/notifications')
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-600 hover:text-purple-600 hover:border-purple-200'
                }`}
              >
                Notifications
                {unreadCount > 0 && (
                  <span className="ml-2 bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </Link>
            </div>

            <div className="hidden md:flex md:items-center">
              <button
                onClick={signOut}
                className="text-gray-600 hover:text-pink-600 text-sm font-semibold transition"
              >
                Sign Out
              </button>
            </div>

            <div className="flex items-center md:hidden">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-orange-600 hover:text-pink-600 p-2 transition"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-orange-100 bg-white/95 backdrop-blur-lg">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <Link
                to="/quotes"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-base font-semibold transition ${
                  isActive('/quotes')
                    ? 'bg-gradient-to-r from-orange-100 to-pink-100 text-orange-600'
                    : 'text-gray-600 hover:bg-orange-50 hover:text-orange-600'
                }`}
              >
                My Quotes
              </Link>
              <Link
                to="/groups"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-base font-semibold transition ${
                  isActive('/groups')
                    ? 'bg-gradient-to-r from-pink-100 to-purple-100 text-pink-600'
                    : 'text-gray-600 hover:bg-pink-50 hover:text-pink-600'
                }`}
              >
                Groups
              </Link>
              <Link
                to="/notifications"
                onClick={() => setMobileMenuOpen(false)}
                className={`block px-3 py-2 rounded-lg text-base font-semibold transition ${
                  isActive('/notifications')
                    ? 'bg-gradient-to-r from-purple-100 to-indigo-100 text-purple-600'
                    : 'text-gray-600 hover:bg-purple-50 hover:text-purple-600'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>Notifications</span>
                  {unreadCount > 0 && (
                    <span className="bg-gradient-to-r from-orange-500 to-pink-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </div>
              </Link>
              <button
                onClick={() => {
                  signOut();
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-2 rounded-lg text-base font-semibold text-gray-600 hover:bg-pink-50 hover:text-pink-600 transition"
              >
                Sign Out
              </button>
            </div>
          </div>
        )}
      </nav>
      <main>{children}</main>
    </div>
  );
}
