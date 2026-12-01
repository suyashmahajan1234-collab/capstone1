import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../../api/dashboardApi';
import { AdminDashboardData } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import {
  Users,
  Shield,
  Calendar,
  Ticket,
  Clock,
  XCircle,
  Percent,
  BarChart3,
  ArrowRight,
} from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    dashboardApi.getAdminDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <LoadingSpinner message="Loading system dashboard..." />;
  }

  if (!data) {
    return <EmptyState title="Dashboard Unavailable" description="Could not load system metrics." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Super Administrator Portal</h1>
          <p className="text-sm text-slate-500 mt-1">
            System-wide user distribution, event lifecycle tracking, and capacity utilization.
          </p>
        </div>
        <div className="flex space-x-3">
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-50 transition"
          >
            Manage Users
          </Link>
          <Link
            to="/reports"
            className="px-4 py-2 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 shadow-sm transition"
          >
            System Reports
          </Link>
        </div>
      </div>

      {/* Row 1: Users & System Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Platform Users"
          value={data.totalUsers}
          subtitle={`${data.totalOrganisers} Organisers • ${data.totalParticipants} Participants`}
          icon={Users}
          color="indigo"
        />
        <StatCard
          title="Total Events"
          value={data.totalEvents}
          subtitle={`${data.upcomingEvents} Upcoming • ${data.cancelledEvents} Cancelled`}
          icon={Calendar}
          color="emerald"
        />
        <StatCard
          title="Total Bookings"
          value={data.totalBookings}
          subtitle={`${data.totalConfirmedBookings} Confirmed • ${data.totalWaitlistedBookings} Waitlisted`}
          icon={Ticket}
          color="blue"
        />
        <StatCard
          title="Capacity Utilization"
          value={`${data.overallCapacityUtilization}%`}
          subtitle="Across published events"
          icon={Percent}
          color="purple"
        />
      </div>

      {/* Row 2: Secondary Highlights */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Active Waitlists</p>
            <p className="text-xl font-bold text-slate-800">{data.totalWaitlistedBookings} Queued</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-rose-50 text-rose-600 rounded-xl">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Cancellations</p>
            <p className="text-xl font-bold text-slate-800">{data.totalCancelledBookings} Cancelled</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 flex items-center space-x-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-400 uppercase">Role Access Control</p>
            <p className="text-xl font-bold text-slate-800">RBAC Active</p>
          </div>
        </div>
      </div>

      {/* Recent Events Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Recent System Events</h3>
          <Link
            to="/organiser/events"
            className="text-indigo-600 hover:text-indigo-700 text-xs font-bold flex items-center"
          >
            View all <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Organiser</th>
                  <th className="px-6 py-4">Event Date</th>
                  <th className="px-6 py-4">Registration Stats</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recentEvents.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <Link to={`/events/${e.id}`} className="font-bold text-slate-900 hover:text-indigo-600">
                        {e.title}
                      </Link>
                      <p className="text-xs text-indigo-600 font-semibold">{e.categoryName}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600 font-medium">
                      {e.organiserName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                      {new Date(e.eventDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      <span className="font-bold text-slate-800">
                        {e.currentRegistrationCount} / {e.maxCapacity} Confirmed
                      </span>
                      {e.waitlistCount > 0 && (
                        <span className="text-[10px] text-amber-600 ml-1.5 font-semibold">
                          (+{e.waitlistCount} WL)
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={e.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
