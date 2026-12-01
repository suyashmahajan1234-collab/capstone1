import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../../api/eventApi';
import { EventItem } from '../../types';
import { StatusBadge } from '../../components/common/StatusBadge';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import {
  PlusCircle,
  AlertCircle,
  Eye,
  Edit,
  Trash2,
  CheckCircle2,
  Ban,
  Users,
} from 'lucide-react';

export const EventManagementPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Cancellation Modal
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [cancelReason, setCancelReason] = useState<string>('');
  const [isCancelModalOpen, setIsCancelModalOpen] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const fetchEvents = () => {
    setIsLoading(true);
    eventApi.getMyEvents()
      .then(setEvents)
      .catch((err) => setError(err.response?.data?.message || 'Failed to fetch events.'))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handlePublish = async (id: number) => {
    try {
      await eventApi.publishEvent(id);
      fetchEvents();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to publish event.');
    }
  };

  const handleUnpublish = async (id: number) => {
    try {
      await eventApi.unpublishEvent(id);
      fetchEvents();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to unpublish event.');
    }
  };

  const openCancelModal = (event: EventItem) => {
    setSelectedEvent(event);
    setCancelReason('');
    setIsCancelModalOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedEvent) return;
    setIsProcessing(true);
    try {
      await eventApi.cancelEvent(selectedEvent.id, cancelReason);
      setIsCancelModalOpen(false);
      fetchEvents();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to cancel event.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this event? This cannot be undone.')) {
      return;
    }

    try {
      await eventApi.deleteEvent(id);
      fetchEvents();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to delete event.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Event Operations Hub</h1>
          <p className="text-sm text-slate-500 mt-1">
            Publish, unpublish, modify, and track participant capacity across all your events.
          </p>
        </div>
        <Link
          to="/events/create"
          className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white font-bold text-sm rounded-xl hover:bg-indigo-700 shadow-sm transition"
        >
          <PlusCircle className="w-4 h-4 mr-2" /> Create New Event
        </Link>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isLoading ? (
        <LoadingSpinner message="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events created yet"
          description="Create your first corporate conference, training session, or webinar."
          actionText="Create an Event"
          onAction={() => (window.location.href = '/events/create')}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4">Event Details</th>
                  <th className="px-6 py-4">Date &amp; Schedule</th>
                  <th className="px-6 py-4">Capacity / Booked</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((e) => (
                  <tr key={e.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4">
                      <Link to={`/events/${e.id}`} className="font-bold text-slate-900 hover:text-indigo-600 line-clamp-1">
                        {e.title}
                      </Link>
                      <div className="flex items-center space-x-2 mt-0.5">
                        <span className="text-xs font-semibold text-indigo-600">{e.categoryName}</span>
                        <span className="text-slate-300">•</span>
                        <span className="text-xs text-slate-400 truncate max-w-xs">{e.venue}</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                      <div className="font-semibold">{new Date(e.eventDate).toLocaleDateString()}</div>
                      <div className="text-slate-400">
                        {e.startTime.slice(0, 5)} - {e.endTime.slice(0, 5)}
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-xs font-bold text-slate-800">
                        {e.currentRegistrationCount} / {e.maxCapacity} Seats
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {e.waitlistCount} Waitlisted
                      </div>
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={e.status} />
                    </td>

                    <td className="px-6 py-4 whitespace-nowrap text-right space-x-1.5">
                      {/* Attendees */}
                      <Link
                        to={`/organiser/events/${e.id}/attendees`}
                        className="p-1.5 inline-block text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                        title="View Registered Attendees"
                      >
                        <Users className="w-4 h-4" />
                      </Link>

                      {/* Publish / Unpublish */}
                      {e.status === 'Draft' && (
                        <button
                          onClick={() => handlePublish(e.id)}
                          className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold transition inline-flex items-center"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> Publish
                        </button>
                      )}

                      {e.status === 'Published' && (
                        <button
                          onClick={() => handleUnpublish(e.id)}
                          className="px-2.5 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg text-xs font-bold transition"
                        >
                          Draft
                        </button>
                      )}

                      {/* Cancel */}
                      {e.status !== 'Cancelled' && (
                        <button
                          onClick={() => openCancelModal(e)}
                          className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg text-xs font-bold transition"
                        >
                          Cancel
                        </button>
                      )}

                      {/* Edit */}
                      <Link
                        to={`/organiser/events/${e.id}/edit`}
                        className="p-1.5 inline-block text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition"
                        title="Edit Event"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>

                      {/* Delete */}
                      <button
                        onClick={() => handleDelete(e.id)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Cancel Event Modal */}
      <Modal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        title="Cancel Corporate Event"
      >
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs flex items-start space-x-2">
            <Ban className="w-5 h-5 flex-shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="font-bold">Important Notice</p>
              <p className="mt-0.5">
                Cancelling '{selectedEvent?.title}' will automatically mark all participant registrations as cancelled and dispatch immediate in-app notifications.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
              Reason for Cancellation
            </label>
            <textarea
              rows={3}
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              placeholder="e.g. Unforeseen venue renovation, speaker unavailability..."
              className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-2">
            <button
              onClick={() => setIsCancelModalOpen(false)}
              className="px-4 py-2 border border-slate-200 text-slate-700 rounded-xl text-sm font-semibold hover:bg-slate-50"
            >
              Keep Event
            </button>
            <button
              onClick={handleConfirmCancel}
              disabled={isProcessing}
              className="px-4 py-2 bg-rose-600 text-white rounded-xl text-sm font-semibold hover:bg-rose-700 disabled:opacity-50"
            >
              {isProcessing ? 'Cancelling...' : 'Confirm Cancellation'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
