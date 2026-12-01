import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { eventApi } from '../../api/eventApi';
import { BookingItem, EventItem } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { ArrowLeft, Check, X, AlertCircle, Users } from 'lucide-react';

export const EventAttendeesPage: React.FC = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    if (!eventId) return;
    try {
      setIsLoading(true);
      const [eventData, attendees] = await Promise.all([
        eventApi.getEventById(Number(eventId)),
        bookingApi.getEventBookings(Number(eventId)),
      ]);
      setEvent(eventData);
      setBookings(attendees);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load attendees.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [eventId]);

  const handleToggleAttendance = async (bookingId: number, currentAttended: boolean) => {
    try {
      await bookingApi.updateAttendance(bookingId, !currentAttended);
      // Update local state
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, attended: !currentAttended } : b))
      );
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update attendance status.');
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading participant roster..." />;
  }

  const confirmedBookings = bookings.filter((b) => b.status === 'Confirmed');
  const waitlistBookings = bookings.filter((b) => b.status === 'Waitlisted');
  const attendedCount = confirmedBookings.filter((b) => b.attended).length;

  return (
    <div className="space-y-6">
      <Link to="/organiser/events" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-slate-800">
        <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Event Management
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Participant Roster &amp; Attendance</h1>
          <p className="text-sm text-slate-500 mt-1">
            {event?.title} • {event?.venue}
          </p>
        </div>

        {/* Attendance Summary Pill */}
        <div className="flex items-center space-x-3 bg-white px-4 py-2 rounded-xl border border-slate-200">
          <div className="text-xs">
            <span className="text-slate-400 font-medium">Attended: </span>
            <span className="font-bold text-emerald-700">{attendedCount}</span>
            <span className="text-slate-300 mx-1.5">/</span>
            <span className="font-bold text-slate-800">{confirmedBookings.length} Confirmed</span>
          </div>
          <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-md">
            {confirmedBookings.length > 0 ? Math.round((attendedCount / confirmedBookings.length) * 100) : 0}% Present
          </span>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {bookings.length === 0 ? (
        <EmptyState
          title="No registered participants yet"
          description="Participants who register or join the waitlist for this event will appear here."
          icon={Users}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Participant</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Booking Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-center">Mark Present</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <div className="font-bold text-slate-900">{b.userName}</div>
                    </td>
                    <td className="px-6 py-4 text-xs text-slate-600">{b.userEmail}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                      {new Date(b.bookingDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <StatusBadge status={b.status} />
                        {b.status === 'Waitlisted' && (
                          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                            Queue #{b.waitlistPosition}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      {b.status === 'Confirmed' ? (
                        <button
                          onClick={() => handleToggleAttendance(b.id, b.attended)}
                          className={`inline-flex items-center px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                            b.attended
                              ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {b.attended ? (
                            <>
                              <Check className="w-3.5 h-3.5 mr-1" /> Present
                            </>
                          ) : (
                            <>
                              <X className="w-3.5 h-3.5 mr-1" /> Absent
                            </>
                          )}
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Waitlisted</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
