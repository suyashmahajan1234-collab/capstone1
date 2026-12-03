import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { notificationApi } from '../../api/notificationApi';
import { Calendar, Bell, User, LogOut, Menu, X, Shield, Award } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, logout, isSuperAdmin, isOrganiser } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState<boolean>(false);

  useEffect(() => {
    if (isAuthenticated) {
      notificationApi.getUnreadCount()
        .then(count => setUnreadCount(count))
        .catch(() => {});

      const interval = setInterval(() => {
        notificationApi.getUnreadCount()
          .then(count => setUnreadCount(count))
          .catch(() => {});
      }, 30000); // Poll every 30 seconds
      return () => clearInterval(interval);
    }
  }, [isAuthenticated]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardLink = () => {
    if (isSuperAdmin) return '/admin';
    if (isOrganiser) return '/organiser';
    return '/participant';
  };

  return (
    <nav className="sticky top-0 z-40 backdrop-blur-md bg-white/80 border-b border-black/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Left Brand */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#1D1D1F] to-[#3A3A3C] flex items-center justify-center text-white shadow-sm group-hover:from-[#0071E3] group-hover:to-[#0077ED] transition-all duration-200">
                <Calendar className="w-4 h-4" />
              </div>
              <div className="flex items-center">
                <span className="text-[17px] font-semibold tracking-tight text-[#1D1D1F]">VerveHub</span>
                <span className="hidden sm:inline-block ml-2.5 px-2.5 py-0.5 text-[10px] font-semibold bg-[#F5F5F7] text-[#6E6E73] rounded-full border border-black/[0.06]">
                  Wipro Capstone
                </span>
              </div>
            </Link>

            {/* Main Links */}
            <div className="hidden md:flex items-center space-x-1 pl-6">
              <NavLink
                to="/events"
                className={({ isActive }) =>
                  `px-3.5 py-1.5 rounded-full text-[13px] font-medium transition ${
                    isActive
                      ? 'bg-[#0071E3]/10 text-[#0071E3] font-semibold'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
                  }`
                }
              >
                Browse Events
              </NavLink>
              {isAuthenticated && (
                <NavLink
                  to={getDashboardLink()}
                  className={({ isActive }) =>
                    `px-3.5 py-1.5 rounded-full text-[13px] font-medium transition ${
                      isActive
                        ? 'bg-[#0071E3]/10 text-[#0071E3] font-semibold'
                        : 'text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
                    }`
                  }
                >
                  Dashboard
                </NavLink>
              )}
            </div>
          </div>

          {/* Right Side Controls */}
          <div className="hidden md:flex items-center space-x-3">
            {isAuthenticated ? (
              <>
                {/* Notifications Bell */}
                <Link
                  to="/notifications"
                  className="relative p-2 text-[#6E6E73] hover:text-[#0071E3] hover:bg-black/[0.04] rounded-full transition"
                  title="Notifications"
                >
                  <Bell className="w-[18px] h-[18px]" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[10px] font-bold text-white bg-rose-500 rounded-full">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </Link>

                {/* User Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                    className="flex items-center space-x-2.5 p-1 pr-3 rounded-full bg-[#F5F5F7]/80 border border-black/[0.06] hover:bg-[#F5F5F7] transition"
                  >
                    <div className="w-7 h-7 rounded-full bg-[#0071E3] text-white flex items-center justify-center font-semibold text-xs">
                      {user?.fullName.charAt(0).toUpperCase()}
                    </div>
                    <div className="text-left">
                      <p className="text-xs font-semibold text-[#1D1D1F] leading-none">{user?.fullName}</p>
                      <p className="text-[10px] font-medium text-[#0071E3] mt-0.5">{user?.role}</p>
                    </div>
                  </button>

                  {/* Dropdown Menu */}
                  {isUserDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-56 bg-white/95 backdrop-blur-xl rounded-2xl shadow-xl border border-black/[0.08] py-1.5 z-50 animate-in fade-in"
                      onMouseLeave={() => setIsUserDropdownOpen(false)}
                    >
                      <div className="px-4 py-2.5 border-b border-black/[0.06]">
                        <p className="text-[11px] text-[#86868B]">Signed in as</p>
                        <p className="text-xs font-semibold text-[#1D1D1F] truncate mt-0.5">{user?.email}</p>
                      </div>

                      <Link
                        to="/profile"
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-[13px] text-[#1D1D1F] hover:bg-[#F5F5F7] hover:text-[#0071E3] transition"
                      >
                        <User className="w-4 h-4 mr-2.5 text-[#6E6E73]" />
                        My Profile
                      </Link>

                      <Link
                        to={getDashboardLink()}
                        onClick={() => setIsUserDropdownOpen(false)}
                        className="flex items-center px-4 py-2 text-[13px] text-[#1D1D1F] hover:bg-[#F5F5F7] hover:text-[#0071E3] transition"
                      >
                        {isSuperAdmin ? (
                          <Shield className="w-4 h-4 mr-2.5 text-[#6E6E73]" />
                        ) : (
                          <Award className="w-4 h-4 mr-2.5 text-[#6E6E73]" />
                        )}
                        Role Dashboard
                      </Link>

                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-2 text-[13px] text-rose-600 hover:bg-rose-50 border-t border-black/[0.06] mt-1 transition"
                      >
                        <LogOut className="w-4 h-4 mr-2.5" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-1.5 text-[13px] font-medium text-[#1D1D1F] hover:text-[#0071E3] rounded-full hover:bg-black/[0.04] transition"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-1.5 text-[13px] font-medium text-white bg-[#0071E3] hover:bg-[#0077ED] rounded-full shadow-sm transition"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2 rounded-full text-[#6E6E73] hover:bg-black/[0.04]"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {isMenuOpen && (
        <div className="md:hidden border-t border-black/5 bg-white/95 backdrop-blur-md px-4 pt-2 pb-4 space-y-1.5">
          <Link
            to="/events"
            onClick={() => setIsMenuOpen(false)}
            className="block px-3.5 py-2 rounded-xl text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
          >
            Browse Events
          </Link>
          {isAuthenticated ? (
            <>
              <Link
                to={getDashboardLink()}
                onClick={() => setIsMenuOpen(false)}
                className="block px-3.5 py-2 rounded-xl text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
              >
                Dashboard
              </Link>
              <Link
                to="/notifications"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3.5 py-2 rounded-xl text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
              >
                Notifications {unreadCount > 0 && `(${unreadCount})`}
              </Link>
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="block px-3.5 py-2 rounded-xl text-sm font-medium text-[#1D1D1F] hover:bg-[#F5F5F7]"
              >
                My Profile
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setIsMenuOpen(false);
                }}
                className="w-full text-left px-3.5 py-2 rounded-xl text-sm font-medium text-rose-600 hover:bg-rose-50"
              >
                Sign Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col space-y-2">
              <Link
                to="/login"
                onClick={() => setIsMenuOpen(false)}
                className="text-center px-4 py-2 border border-black/10 rounded-full text-sm font-medium text-[#1D1D1F]"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setIsMenuOpen(false)}
                className="text-center px-4 py-2 bg-[#0071E3] text-white rounded-full text-sm font-medium"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
