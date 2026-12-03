import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../api/eventApi';
import { EventItem } from '../types';
import { EventCard } from '../components/events/EventCard';
import { Users, ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';

const SAVED_EVENTS_KEY = 'vervehub_saved_events';

export const LandingPage: React.FC = () => {
  const [featuredEvents, setFeaturedEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_EVENTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    eventApi.getEvents({ upcomingOnly: true, pageSize: 3 })
      .then((res) => setFeaturedEvents(res.items))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  const handleToggleSave = (eventId: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      try {
        localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="space-y-20 py-14">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-7">
        <div className="inline-flex items-center space-x-2 px-4 py-1.5 rounded-full bg-white border border-black/[0.06] text-[#0071E3] text-xs font-semibold shadow-sm">
          <Sparkles className="w-3.5 h-3.5" />
          <span>VerveHub • Enterprise Event Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-semibold text-[#1D1D1F] tracking-tight max-w-4xl mx-auto leading-[1.08]">
          Centralized Event Management <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#0071E3] to-[#42A5F5]">
            Engineered for Modern Enterprise
          </span>
        </h1>

        <p className="text-lg text-[#6E6E73] max-w-2xl mx-auto leading-relaxed">
          Streamline conferences, internal training, hackathons, and webinars. Powered by concurrency-safe seat allocation, automatic waitlists, and role-based access control.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
          <Link
            to="/events"
            className="w-full sm:w-auto px-8 py-3.5 bg-[#0071E3] text-white rounded-full font-semibold hover:bg-[#0077ED] shadow-sm transition flex items-center justify-center text-sm"
          >
            Explore Events <ArrowRight className="w-4 h-4 ml-2" />
          </Link>
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-white border border-black/[0.08] text-[#1D1D1F] rounded-full font-semibold hover:bg-black/[0.03] transition text-sm"
          >
            Create an Account
          </Link>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-8 rounded-[22px] border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <div className="w-12 h-12 rounded-2xl bg-[#0071E3]/10 text-[#0071E3] flex items-center justify-center mb-5">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-[#1D1D1F] tracking-tight mb-2">
              Automated Waitlist Promotion
            </h3>
            <p className="text-sm text-[#6E6E73] leading-relaxed">
              When confirmed bookings are cancelled, the first candidate on the waitlist is instantly promoted to confirmed, preventing empty seats.
            </p>
          </div>

          <div className="bg-white p-8 rounded-[22px] border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-5">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-[#1D1D1F] tracking-tight mb-2">
              Concurrency-Safe Bookings
            </h3>
            <p className="text-sm text-[#6E6E73] leading-relaxed">
              Optimistic row-versioning in SQL Server guarantees that simultaneous bookings can never exceed the maximum event capacity.
            </p>
          </div>

          <div className="bg-white p-8 rounded-[22px] border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)]">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center mb-5">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-[#1D1D1F] tracking-tight mb-2">
              Role-Based Operations
            </h3>
            <p className="text-sm text-[#6E6E73] leading-relaxed">
              Tailored portals for Super Administrators, Event Organisers, and Participants with real-time analytics and in-app alerts.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-[#1D1D1F]">Upcoming Corporate Events</h2>
            <p className="text-sm text-[#6E6E73] mt-0.5">
              Discover upcoming training, hackathons, and technical conferences
            </p>
          </div>
          <Link
            to="/events"
            className="text-[#0071E3] hover:text-[#0077ED] text-sm font-semibold flex items-center"
          >
            View all <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-[#86868B] text-sm">Loading upcoming events...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredEvents.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                isSaved={savedIds.includes(e.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
