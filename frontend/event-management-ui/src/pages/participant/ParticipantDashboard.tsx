import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../../api/dashboardApi';
import { ParticipantDashboardData } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import {
  Calendar,
  Ticket,
  Clock,
  XCircle,
  Bell,
  ArrowRight,
  MapPin,
} from 'lucide-react';

export const ParticipantDashboard: React.FC = () => {
  const [data, setData] = useState<ParticipantDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    dashboardApi.getParticipantDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <LoadingSpinner message="Loading participant dashboard..." />;
  }

  if (!data) {
    return <EmptyState title="Dashboard Unavailable" description="Unable to load dashboard data." />;
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F]">Participant Dashboard</h1>
        <p className="text-sm text-[#6E6E73] mt-1">
          Track your registered events, waitlist status, and recent activity notifications.
        </p>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Upcoming Events"
          value={data.upcomingEventsCount}
          subtitle="Confirmed seats"
          icon={Calendar}
          color="indigo"
        />
        <StatCard
          title="Total Bookings"
          value={data.totalBookingsCount}
          subtitle="All-time history"
          icon={Ticket}
          color="emerald"
        />
        <StatCard
          title="Waitlisted Events"
          value={data.waitlistedCount}
          subtitle="In queue for promotion"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Cancelled Registrations"
          value={data.cancelledCount}
          subtitle="Previous cancellations"
          icon={XCircle}
          color="rose"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Upcoming Confirmed Events */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Your Upcoming Events</h3>
            <Link
              to="/participant/bookings"
              className="text-indigo-600 hover:text-indigo-700 text-xs font-bold flex items-center"
            >
              View Full History <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          {data.upcomingBookings.length === 0 ? (
            <EmptyState
              title="No upcoming events"
              description="You have not registered for any upcoming events yet."
              actionText="Browse Available Events"
              onAction={() => (window.location.href = '/events')}
            />
          ) : (
            <div className="space-y-3">
              {data.upcomingBookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2">
                      <StatusBadge status={b.status} />
                      <span className="text-xs text-slate-400">
                        {new Date(b.eventDate).toLocaleDateString()}
                      </span>
                    </div>
                    <h4 className="font-bold text-slate-900 text-base">{b.eventTitle}</h4>
                    <div className="flex items-center text-xs text-slate-500 space-x-3">
                      <span className="flex items-center">
                        <MapPin className="w-3.5 h-3.5 mr-1 text-slate-400" />
                        {b.venue}
                      </span>
                      <span>•</span>
                      <span>{b.startTime.slice(0, 5)} - {b.endTime.slice(0, 5)}</span>
                    </div>
                  </div>

                  <Link
                    to={`/events/${b.eventId}`}
                    className="px-4 py-2 bg-slate-50 border border-slate-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 text-slate-700 rounded-xl text-xs font-bold transition flex-shrink-0"
                  >
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Recent Activity & Notifications */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-900">Recent Notifications</h3>
            <Link
              to="/notifications"
              className="text-indigo-600 hover:text-indigo-700 text-xs font-bold"
            >
              See all
            </Link>
          </div>

          {data.recentNotifications.length === 0 ? (
            <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-400">
              No recent alerts
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
              {data.recentNotifications.map((n) => (
                <div key={n.id} className="p-4 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{n.title}</span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 line-clamp-2">{n.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
