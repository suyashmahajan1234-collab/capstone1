import React from 'react';
import { Link } from 'react-router-dom';
import { EventItem } from '../../types';
import { StatusBadge } from '../common/StatusBadge';
import { Calendar, Clock, MapPin, Video, Globe, Bookmark, ArrowUpRight } from 'lucide-react';

interface EventCardProps {
  event: EventItem;
  isSaved: boolean;
  onToggleSave: (eventId: number) => void;
}

const getEventMode = (venue: string): { label: 'Virtual' | 'Hybrid' | 'In-Person'; type: 'virtual' | 'hybrid' | 'inperson' } => {
  const lower = venue.toLowerCase();
  if (lower.includes('hybrid')) {
    return { label: 'Hybrid', type: 'hybrid' };
  }
  if (lower.includes('virtual') || lower.includes('teams') || lower.includes('online') || lower.includes('zoom')) {
    return { label: 'Virtual', type: 'virtual' };
  }
  return { label: 'In-Person', type: 'inperson' };
};

export const EventCard: React.FC<EventCardProps> = ({ event, isSaved, onToggleSave }) => {
  const eventDateObj = new Date(event.eventDate);
  const monthLabel = eventDateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const dayLabel = eventDateObj.toLocaleDateString('en-US', { day: '2-digit' });
  const formattedDate = eventDateObj.toLocaleDateString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const mode = getEventMode(event.venue);
  const bookedRatio = event.maxCapacity > 0
    ? Math.min(100, Math.round((event.currentRegistrationCount / event.maxCapacity) * 100))
    : 0;
  const isNearFull = bookedRatio >= 85 && bookedRatio < 100;
  const isFull = event.availableSeats <= 0;

  return (
    <div className="group bg-white rounded-[22px] border border-black/[0.06] overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.04)] hover:shadow-[0_14px_34px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between">
      <div>
        {/* Image Header with Frosted Date Badge & Bookmark Toggle */}
        <div className="relative h-48 overflow-hidden bg-[#F5F5F7]">
          <Link to={`/events/${event.id}`} className="block w-full h-full">
            {event.imageUrl ? (
              <img
                src={event.imageUrl}
                alt={event.title}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#F5F5F7] to-[#E8E8ED] flex items-center justify-center text-[#86868B]">
                <Calendar className="w-11 h-11" />
              </div>
            )}
          </Link>

          {/* Top-left Frosted Glass Date Badge */}
          <div className="absolute top-3.5 left-3.5 pointer-events-none backdrop-blur-md bg-white/85 border border-white/70 rounded-2xl px-3 py-1.5 text-center shadow-sm min-w-[52px]">
            <span className="block text-[10px] font-bold tracking-wider text-[#0071E3] leading-none">
              {monthLabel}
            </span>
            <span className="block text-base font-bold text-[#1D1D1F] leading-tight mt-0.5">
              {dayLabel}
            </span>
          </div>

          {/* Top-right Bookmark / Save Toggle */}
          <button
            type="button"
            onClick={() => onToggleSave(event.id)}
            aria-label={isSaved ? 'Remove from saved events' : 'Save event'}
            title={isSaved ? 'Saved' : 'Save event'}
            className={`absolute top-3.5 right-3.5 w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition shadow-sm border ${
              isSaved
                ? 'bg-[#0071E3] border-[#0071E3] text-white'
                : 'bg-white/85 border-white/70 text-[#1D1D1F] hover:bg-white'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Card Body */}
        <div className="p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#0071E3] bg-[#0071E3]/10 px-3 py-1 rounded-full truncate">
              {event.categoryName}
            </span>
            <StatusBadge status={event.status} />
          </div>

          <Link to={`/events/${event.id}`} className="block">
            <h3 className="font-semibold text-[#1D1D1F] text-[17px] leading-snug tracking-tight line-clamp-1 group-hover:text-[#0071E3] transition-colors">
              {event.title}
            </h3>
          </Link>

          <p className="text-[13px] text-[#6E6E73] line-clamp-2 leading-relaxed">
            {event.description}
          </p>

          {/* Date, Time & Venue Details */}
          <div className="pt-3 space-y-2 text-xs text-[#6E6E73] border-t border-black/[0.05]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center min-w-0">
                <Calendar className="w-3.5 h-3.5 mr-2 text-[#86868B] flex-shrink-0" />
                <span className="truncate">{formattedDate}</span>
              </div>
              <div className="flex items-center flex-shrink-0 text-[#6E6E73]">
                <Clock className="w-3.5 h-3.5 mr-1 text-[#86868B]" />
                <span>{event.startTime.slice(0, 5)} – {event.endTime.slice(0, 5)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center min-w-0">
                {mode.type === 'virtual' ? (
                  <Video className="w-3.5 h-3.5 mr-2 text-[#0071E3] flex-shrink-0" />
                ) : mode.type === 'hybrid' ? (
                  <Globe className="w-3.5 h-3.5 mr-2 text-[#0071E3] flex-shrink-0" />
                ) : (
                  <MapPin className="w-3.5 h-3.5 mr-2 text-[#86868B] flex-shrink-0" />
                )}
                <span className="truncate">{event.venue}</span>
              </div>
              <span
                className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  mode.type === 'virtual'
                    ? 'bg-sky-50 text-sky-700'
                    : mode.type === 'hybrid'
                    ? 'bg-purple-50 text-purple-700'
                    : 'bg-[#F5F5F7] text-[#6E6E73]'
                }`}
              >
                {mode.label}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Seat Availability Bar + View Details Action */}
      <div className="px-6 pb-6 pt-3 border-t border-black/[0.04] space-y-3.5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-[#1D1D1F]">
              {event.availableSeats} of {event.maxCapacity} seats left
            </span>
            {event.waitlistCount > 0 ? (
              <span className="text-[11px] text-amber-600 font-medium">
                {event.waitlistCount} waitlisted
              </span>
            ) : (
              <span className="text-[11px] text-[#86868B]">
                {bookedRatio}% filled
              </span>
            )}
          </div>
          <div className="w-full h-1.5 bg-[#F5F5F7] rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isFull
                  ? 'bg-amber-500'
                  : isNearFull
                  ? 'bg-amber-500'
                  : 'bg-[#0071E3]'
              }`}
              style={{ width: `${Math.max(bookedRatio, 4)}%` }}
            />
          </div>
        </div>

        <Link
          to={`/events/${event.id}`}
          className="w-full inline-flex items-center justify-center px-4 py-2.5 bg-[#0071E3] hover:bg-[#0077ED] text-white rounded-full text-xs font-semibold transition shadow-sm"
        >
          <span>View Details</span>
          <ArrowUpRight className="w-3.5 h-3.5 ml-1" />
        </Link>
      </div>
    </div>
  );
};
