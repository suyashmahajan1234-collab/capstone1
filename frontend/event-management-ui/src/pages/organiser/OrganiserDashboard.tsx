import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { dashboardApi } from '../../api/dashboardApi';
import { OrganiserDashboardData } from '../../types';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import {
  CalendarDays,
  Users,
  CheckCircle,
  Clock,
  Percent,
  PlusCircle,
  ArrowRight,
} from 'lucide-react';

export const OrganiserDashboard: React.FC = () => {
  const [data, setData] = useState<OrganiserDashboardData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    dashboardApi.getOrganiserDashboard()
      .then(setData)
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <LoadingSpinner message="Loading organiser overview..." />;
  }

  if (!data) {
    return <EmptyState title="Dashboard Unavailable" description="Could not load organiser metrics." />;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1D1D1F]">Event Organiser Dashboard</h1>
          <p className="text-sm text-[#6E6E73] mt-1">
            Real-time analytics across your conferences, workshops, and webinar registrations.
          </p>
        </div>
        <Link
          to="/events/create"
          className="inline-flex items-center px-5 py-2.5 bg-[#0071E3] text-white font-semibold text-xs rounded-full hover:bg-[#0077ED] shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4 mr-2" /> Create New Event
        </Link>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Events"
          value={data.totalEventsCreated}
          subtitle={`${data.upcomingEvents} upcoming`}
          icon={CalendarDays}
          color="indigo"
        />
        <StatCard
          title="Registrations"
          value={data.totalRegistrations}
          subtitle="Confirmed attendees"
          icon={Users}
          color="emerald"
        />
        <StatCard
          title="Waitlist Count"
          value={data.totalWaitlistedParticipants}
          subtitle="Awaiting seats"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Avg. Attendance Rate"
          value={`${data.averageAttendanceRate}%`}
          subtitle="Completed sessions"
          icon={Percent}
          color="purple"
        />
      </div>

      {/* Managed Events Overview */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900">Your Recent Events</h3>
          <Link
            to="/organiser/events"
            className="text-indigo-600 hover:text-indigo-700 text-xs font-bold flex items-center"
          >
            Manage All Events <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Link>
        </div>

        {data.myEvents.length === 0 ? (
          <EmptyState
            title="No events yet"
            description="You haven't created any events yet. Start by publishing your first conference or workshop."
            actionText="Create an Event"
            onAction={() => (window.location.href = '/events/create')}
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4">Title &amp; Category</th>
                    <th className="px-6 py-4">Event Date</th>
                    <th className="px-6 py-4">Capacity Status</th>
                    <th className="px-6 py-4">Lifecycle</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.myEvents.map((e) => (
                    <tr key={e.id} className="hover:bg-slate-50/50 transition">
                      <td className="px-6 py-4">
                        <Link to={`/events/${e.id}`} className="font-bold text-slate-900 hover:text-indigo-600">
                          {e.title}
                        </Link>
                        <p className="text-xs text-indigo-600 font-semibold">{e.categoryName}</p>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                        {new Date(e.eventDate).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-xs font-bold text-slate-800">
                          {e.currentRegistrationCount} / {e.maxCapacity} Confirmed
                        </div>
                        {e.waitlistCount > 0 && (
                          <div className="text-[10px] text-amber-600 font-semibold">
                            +{e.waitlistCount} Waitlisted
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={e.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right space-x-2">
                        <Link
                          to={`/organiser/events/${e.id}/attendees`}
                          className="px-3 py-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-semibold"
                        >
                          Attendees
                        </Link>
                        <Link
                          to={`/organiser/events/${e.id}/edit`}
                          className="px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold"
                        >
                          Edit
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
