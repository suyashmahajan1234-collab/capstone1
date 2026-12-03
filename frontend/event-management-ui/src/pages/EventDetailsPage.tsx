import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventApi } from '../api/eventApi';
import { bookingApi } from '../api/bookingApi';
import { useAuth } from '../context/AuthContext';
import { EventItem, BookingItem } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Modal } from '../components/common/Modal';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  UserCheck,
} from 'lucide-react';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [userBooking, setUserBooking] = useState<BookingItem | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [bookingResult, setBookingResult] = useState<BookingItem | null>(null);

  const fetchEventData = async () => {
    if (!id) return;
    try {
      setIsLoading(true);
      const data = await eventApi.getEventById(Number(id));
      setEvent(data);

      if (isAuthenticated) {
        const myBookings = await bookingApi.getMyBookings();
        const existing = myBookings.find(
          (b) => b.eventId === Number(id) && b.status !== 'Cancelled'
        );
        setUserBooking(existing || null);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load event details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchEventData();
  }, [id, isAuthenticated]);

  const handleRegister = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }

    if (!event) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const res = await bookingApi.bookEvent(event.id);
      setBookingResult(res);
      setUserBooking(res);
      setIsSuccessModalOpen(true);
      // Refresh event count
      fetchEventData();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to register for event.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner message="Loading event details..." />;
  }

  if (!event) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-4 text-center">
        <h2 className="text-xl font-bold text-slate-800">Event Not Found</h2>
        <p className="text-sm text-slate-500 mt-1">The requested event could not be found or has been removed.</p>
        <Link to="/events" className="mt-4 inline-flex items-center text-sm font-semibold text-indigo-600">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Events
        </Link>
      </div>
    );
  }

  const capacityPercent = Math.min(100, Math.round((event.currentRegistrationCount / event.maxCapacity) * 100));
  const isWaitlist = event.currentRegistrationCount >= event.maxCapacity;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back button */}
      <Link to="/events" className="inline-flex items-center text-sm font-medium text-[#6E6E73] hover:text-[#1D1D1F] transition">
        <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Event Listing
      </Link>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-sm text-rose-700 flex items-start space-x-2">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Hero Banner */}
      <div className="bg-white rounded-[24px] border border-black/[0.06] overflow-hidden shadow-[0_2px_16px_rgba(0,0,0,0.04)]">
        {event.imageUrl ? (
          <img src={event.imageUrl} alt={event.title} className="w-full h-80 object-cover" />
        ) : (
          <div className="w-full h-64 bg-gradient-to-br from-[#1D1D1F] to-[#3A3A3C] flex items-center justify-center text-white/40">
            <Calendar className="w-20 h-20" />
          </div>
        )}

        <div className="p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-3">
              <span className="text-xs font-semibold text-[#0071E3] bg-[#0071E3]/10 px-3.5 py-1 rounded-full">
                {event.categoryName}
              </span>
              <StatusBadge status={event.status} />
            </div>

            {/* Registration state badge */}
            {userBooking && (
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold ${
                userBooking.status === 'Confirmed'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/70'
                  : 'bg-[#0071E3]/10 text-[#0071E3] border border-[#0071E3]/20'
              }`}>
                <CheckCircle2 className="w-4 h-4 mr-1" />
                {userBooking.status === 'Confirmed' ? 'You are Registered' : `Waitlisted (Position #${userBooking.waitlistPosition})`}
              </span>
            )}
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[#1D1D1F] leading-tight">{event.title}</h1>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-b border-black/[0.06] py-6">
            <div className="flex items-start space-x-3">
              <div className="p-2.5 bg-[#0071E3]/10 text-[#0071E3] rounded-xl">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#86868B] font-semibold uppercase tracking-wider">Date</p>
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  {new Date(event.eventDate).toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2.5 bg-[#0071E3]/10 text-[#0071E3] rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#86868B] font-semibold uppercase tracking-wider">Time</p>
                <p className="text-sm font-semibold text-[#1D1D1F]">
                  {event.startTime.slice(0, 5)} – {event.endTime.slice(0, 5)}
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <div className="p-2.5 bg-[#0071E3]/10 text-[#0071E3] rounded-xl">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] text-[#86868B] font-semibold uppercase tracking-wider">Venue</p>
                <p className="text-sm font-semibold text-[#1D1D1F]">{event.venue}</p>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-[#1D1D1F]">About This Event</h3>
            <p className="text-sm text-[#6E6E73] leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Capacity and Booking Box */}
          <div className="p-6 bg-[#F5F5F7] rounded-[20px] border border-black/[0.05] space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] text-[#86868B] font-semibold uppercase tracking-wider">Capacity &amp; Availability</p>
                <p className="text-lg font-semibold text-[#1D1D1F]">
                  {event.currentRegistrationCount} / {event.maxCapacity} seats filled
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-medium text-[#6E6E73]">
                  Deadline: {new Date(event.registrationDeadline).toLocaleDateString()}
                </span>
                {event.waitlistCount > 0 && (
                  <p className="text-xs text-amber-600 font-semibold mt-0.5">
                    {event.waitlistCount} participant(s) on waitlist
                  </p>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-black/[0.08] h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  capacityPercent >= 100 ? 'bg-amber-500' : 'bg-[#0071E3]'
                }`}
                style={{ width: `${capacityPercent}%` }}
              ></div>
            </div>

            {/* Action Button */}
            <div className="pt-2">
              {userBooking ? (
                <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-black/[0.06]">
                  <div className="flex items-center space-x-2 text-[#1D1D1F] text-sm font-medium">
                    <UserCheck className="w-5 h-5 text-emerald-600" />
                    <span>You have an active registration for this event.</span>
                  </div>
                  <Link
                    to="/participant/bookings"
                    className="px-4 py-2 bg-[#0071E3]/10 text-[#0071E3] text-xs font-semibold rounded-full hover:bg-[#0071E3]/15 transition"
                  >
                    View in My Bookings
                  </Link>
                </div>
              ) : event.status !== 'Published' ? (
                <button
                  disabled
                  className="w-full py-3.5 bg-black/[0.08] text-[#86868B] font-semibold rounded-full cursor-not-allowed text-sm"
                >
                  Event Registration Unavailable (Status: {event.status})
                </button>
              ) : new Date(event.registrationDeadline) < new Date() ? (
                <button
                  disabled
                  className="w-full py-3.5 bg-black/[0.08] text-[#86868B] font-semibold rounded-full cursor-not-allowed text-sm"
                >
                  Registration Deadline Passed
                </button>
              ) : (
                <button
                  onClick={handleRegister}
                  disabled={isSubmitting}
                  className={`w-full py-3.5 text-white font-semibold rounded-full shadow-sm transition text-sm flex items-center justify-center space-x-2 ${
                    isWaitlist
                      ? 'bg-amber-600 hover:bg-amber-700'
                      : 'bg-[#0071E3] hover:bg-[#0077ED]'
                  }`}
                >
                  {isSubmitting ? (
                    <span>Processing registration...</span>
                  ) : isWaitlist ? (
                    <span>Join Waitlist (Position #{event.waitlistCount + 1})</span>
                  ) : (
                    <span>Register for Event (Confirmed Seat)</span>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Registration Confirmation Modal */}
      <Modal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        title="Registration Successful!"
      >
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <h4 className="text-xl font-semibold text-[#1D1D1F]">
            {bookingResult?.status === 'Confirmed' ? 'Seat Confirmed!' : 'Added to Waitlist!'}
          </h4>

          <p className="text-sm text-[#6E6E73]">
            {bookingResult?.status === 'Confirmed'
              ? `You are confirmed for '${event.title}'. An in-app alert has been sent to your notifications.`
              : `The event reached capacity. You have been placed on the waitlist at position #${bookingResult?.waitlistPosition}. You will be automatically promoted if a seat opens up.`}
          </p>

          <div className="pt-4 flex space-x-3">
            <button
              onClick={() => setIsSuccessModalOpen(false)}
              className="flex-1 py-2.5 border border-black/10 text-[#1D1D1F] font-semibold text-sm rounded-full hover:bg-[#F5F5F7]"
            >
              Close
            </button>
            <Link
              to="/participant/bookings"
              className="flex-1 py-2.5 bg-[#0071E3] text-white font-semibold text-sm rounded-full hover:bg-[#0077ED] text-center"
            >
              View My Bookings
            </Link>
          </div>
        </div>
      </Modal>
    </div>
  );
};
