import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  Ticket,
  Users,
  BarChart3,
  Bell,
  UserCheck,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user, isSuperAdmin, isOrganiser } = useAuth();

  const getNavLinks = () => {
    if (isSuperAdmin) {
      return [
        { to: '/admin', label: 'Admin Dashboard', icon: LayoutDashboard },
        { to: '/admin/users', label: 'User Management', icon: Users },
        { to: '/organiser/events', label: 'All Events', icon: CalendarDays },
        { to: '/events/create', label: 'Create New Event', icon: PlusCircle },
        { to: '/reports', label: 'System Reports', icon: BarChart3 },
        { to: '/notifications', label: 'Notifications', icon: Bell },
        { to: '/profile', label: 'Profile Settings', icon: UserCheck },
      ];
    }

    if (isOrganiser) {
      return [
        { to: '/organiser', label: 'Organiser Overview', icon: LayoutDashboard },
        { to: '/organiser/events', label: 'Event Management', icon: CalendarDays },
        { to: '/events/create', label: 'Create Event', icon: PlusCircle },
        { to: '/reports', label: 'Event Analytics', icon: BarChart3 },
        { to: '/notifications', label: 'Notifications', icon: Bell },
        { to: '/profile', label: 'Profile Settings', icon: UserCheck },
      ];
    }

    // Default: Participant
    return [
      { to: '/participant', label: 'My Portal', icon: LayoutDashboard },
      { to: '/participant/bookings', label: 'My Bookings', icon: Ticket },
      { to: '/events', label: 'Browse Events', icon: CalendarDays },
      { to: '/notifications', label: 'Notifications', icon: Bell },
      { to: '/profile', label: 'Profile Settings', icon: UserCheck },
    ];
  };

  const navLinks = getNavLinks();

  return (
    <aside className="w-64 bg-white border-r border-slate-200 hidden md:flex flex-col flex-shrink-0 min-h-[calc(100vh-4rem)]">
      {/* User Card */}
      <div className="p-4 border-b border-slate-100 bg-slate-50/50">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-sm shadow-sm shadow-indigo-200">
            {user?.fullName.charAt(0).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-sm font-bold text-slate-900 truncate">{user?.fullName}</h4>
            <span className="inline-block px-2 py-0.5 text-[10px] font-semibold bg-indigo-100 text-indigo-700 rounded-md">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Nav List */}
      <div className="p-4 flex-1 space-y-1.5">
        <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Navigation</p>
        {navLinks.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/admin' || link.to === '/organiser' || link.to === '/participant'}
              className={({ isActive }) =>
                `flex items-center px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`
              }
            >
              <Icon className="w-4 h-4 mr-3 opacity-80" />
              {link.label}
            </NavLink>
          );
        })}
      </div>

      {/* Bottom Info */}
      <div className="p-4 border-t border-slate-100 text-center">
        <p className="text-xs text-slate-400">XYZ Events Management</p>
        <p className="text-[10px] text-slate-400">v1.0.0 Enterprise</p>
      </div>
    </aside>
  );
};
