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
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F]">Super Administrator Portal</h1>
          <p className="text-sm text-[#6E6E73] mt-1">
            System-wide user distribution, event lifecycle tracking, and capacity utilization.
          </p>
        </div>
        <div className="flex space-x-2.5">
          <Link
            to="/admin/users"
            className="px-4 py-2 bg-white border border-black/[0.08] text-[#1D1D1F] font-semibold text-xs rounded-full hover:bg-[#F5F5F7] transition"
          >
            Manage Users
          </Link>
          <Link
            to="/reports"
            className="px-4 py-2 bg-[#0071E3] text-white font-semibold text-xs rounded-full hover:bg-[#0077ED] shadow-sm transition"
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
        <div className="bg-white p-6 rounded-[22px] border border-black/[0.06] flex items-center space-x-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="p-3 bg-amber-500/10 text-amber-600 rounded-2xl">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">Active Waitlists</p>
            <p className="text-xl font-semibold text-[#1D1D1F]">{data.totalWaitlistedBookings} Queued</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[22px] border border-black/[0.06] flex items-center space-x-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="p-3 bg-rose-500/10 text-rose-600 rounded-2xl">
            <XCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">Cancellations</p>
            <p className="text-xl font-semibold text-[#1D1D1F]">{data.totalCancelledBookings} Cancelled</p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-[22px] border border-black/[0.06] flex items-center space-x-4 shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="p-3 bg-[#0071E3]/10 text-[#0071E3] rounded-2xl">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[11px] font-semibold text-[#86868B] uppercase tracking-wider">Role Access Control</p>
            <p className="text-xl font-semibold text-[#1D1D1F]">RBAC Active</p>
          </div>
        </div>
      </div>

      {/* Recent Events Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-[#1D1D1F]">Recent System Events</h3>
          <Link
            to="/organiser/events"
            className="text-[#0071E3] hover:text-[#0077ED] text-xs font-semibold flex items-center"
          >
            View all <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        <div className="bg-white rounded-[22px] border border-black/[0.06] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#F5F5F7]/70 border-b border-black/[0.06] text-[11px] font-semibold text-[#6E6E73] uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Title</th>
                  <th className="px-6 py-4">Organiser</th>
                  <th className="px-6 py-4">Event Date</th>
                  <th className="px-6 py-4">Registration Stats</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/[0.05]">
                {data.recentEvents.map((e) => (
                  <tr key={e.id} className="hover:bg-[#F5F5F7]/40 transition">
                    <td className="px-6 py-4">
                      <Link to={`/events/${e.id}`} className="font-semibold text-[#1D1D1F] hover:text-[#0071E3]">
                        {e.title}
                      </Link>
                      <p className="text-xs text-[#0071E3] font-medium mt-0.5">{e.categoryName}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-[#6E6E73] font-medium">
                      {e.organiserName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-[#6E6E73]">
                      {new Date(e.eventDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      <span className="font-semibold text-[#1D1D1F]">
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
