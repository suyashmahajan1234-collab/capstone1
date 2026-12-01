import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingApi } from '../../api/bookingApi';
import { BookingItem, BookingStatus } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { Calendar, AlertCircle, CheckCircle, Ban } from 'lucide-react';

export const MyBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Cancellation Modal state
  const [selectedBooking, setSelectedBooking] = useState<BookingItem | null>(null);
  const [cancellationReason, setCancellationReason] = useState<string>('');
  const [isCancelling, setIsCancelling] = useState<boolean>(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState<boolean>(false);

  const fetchBookings = () => {
    setIsLoading(true);
    bookingApi.getMyBookings()
      .then(setBookings)
      .catch((err) => setError(err.response?.data?.message || 'Failed to load bookings.'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const openCancelModal = (booking: BookingItem) => {
    setSelectedBooking(booking);
    setCancellationReason('');
    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBooking) return;
    setIsCancelling(true);
    try {
      await bookingApi.cancelBooking(selectedBooking.id, cancellationReason);
      setIsCancelModalOpen(false);
      fetchBookings();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel registration.');
    } finally {
      setIsCancelling(false);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter === 'All') return true;
    return b.status === statusFilter;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">My Registration History</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review all confirmed seats, waitlist positions, and past events.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center space-x-2 bg-white p-1 rounded-xl border border-slate-200">
          {(['All', 'Confirmed', 'Waitlisted', 'Cancelled'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                statusFilter === s
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Bookings Table / List */}
      {isLoading ? (
        <LoadingSpinner message="Loading registration records..." />
      ) : filteredBookings.length === 0 ? (
        <EmptyState
          title="No registrations found"
          description={
            statusFilter === 'All'
              ? "You haven't registered for any events yet."
              : `No registrations matching '${statusFilter}' status.`
          }
          actionText="Browse Events"
          onAction={() => (window.location.href = '/events')}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Event Details</th>
                  <th className="px-6 py-4">Date &amp; Time</th>
                  <th className="px-6 py-4">Status / Position</th>
                  <th className="px-6 py-4">Attendance</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <Link
                        to={`/events/${b.eventId}`}
                        className="font-bold text-slate-900 hover:text-indigo-600 line-clamp-1"
                      >
                        {b.eventTitle}
                      </Link>
                      <p className="text-xs text-slate-400 mt-0.5">{b.venue}</p>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                      <div className="font-semibold">{new Date(b.eventDate).toLocaleDateString()}</div>
                      <div className="text-slate-400">
                        {b.startTime.slice(0, 5)} - {b.endTime.slice(0, 5)}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        <StatusBadge status={b.status} />
                        {b.status === 'Waitlisted' && b.waitlistPosition && (
                          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                            Queue #{b.waitlistPosition}
                          </span>
                        )}
                      </div>
                      {b.cancellationReason && (
                        <p className="text-[10px] text-slate-400 mt-1 max-w-xs truncate">
                          Reason: {b.cancellationReason}
                        </p>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs">
                      {b.attended ? (
                        <span className="inline-flex items-center text-emerald-700 font-bold">
                          <CheckCircle className="w-3.5 h-3.5 mr-1" /> Attended
                        </span>
                      ) : (
                        <span className="text-slate-400">Not Recorded</span>
                      )}
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      {b.status !== 'Cancelled' ? (
                        <button
                          onClick={() => openCancelModal(b)}
                          className="px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 rounded-lg text-xs font-bold transition"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Cancelled</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancellation Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Event Registration"
      >
        <div className="space-y-4">
          <div className="flex items-start space-x-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
            <Ban className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-600" />
            <div>
              <p className="font-bold">Are you sure you want to cancel?</p>
              <p className="mt-0.5">
                If you hold a confirmed seat, it will automatically be awarded to the next participant in the waitlist.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Cancellation Reason (Optional)
            </label>
            <textarea
              rows={3}
              value={cancellationReason}
              onChange={(e) => setCancellationReason(e.target.value)}
              placeholder="e.g. Schedule conflict, personal reasons..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              onClick={() => setIsCancelModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50"
            >
              Keep Registration
            </button>
            <button
              onClick={handleConfirmCancel}
              disabled={isCancelling}
              className="px-4 py-2 bg-rose-600 text-white rounded-xl text-sm font-semibold hover:bg-rose-700 disabled:opacity-50"
            >
              {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
