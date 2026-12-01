import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../api/eventApi';
import { EventItem } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { Calendar, MapPin, Users, ArrowRight, ShieldCheck, Zap, Sparkles } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const [featuredEvents, setFeaturedEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    eventApi.getEvents({ upcomingOnly: true, pageSize: 3 })
      .then((res) => setFeaturedEvents(res.items))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="space-y-16 py-12">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
          <Sparkles className="w-4 h-4" />
          <span>XYZ Events Pvt. Ltd. • Enterprise Event Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
          Centralized Event Management <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-indigo-800">
            Engineered for Modern Enterprise
          </span>
        </h1>

        <p className="text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Streamline conferences, internal training, hackathons, and webinars. Powered by concurrency-safe seat allocation, automatic waitlists, and role-based access control.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link
            to="/events"
            className="w-full sm:w-auto px-8 py-3.5 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition flex items-center justify-center"
          >
            Explore Events <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
          <Link
            to="/register"
            className="w-full sm:w-auto px-8 py-3.5 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition"
          >
            Create an Account
          </Link>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-6">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Automated Waitlist Promotion</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              When confirmed bookings are cancelled, the first candidate on the waitlist is instantly promoted to confirmed, preventing empty seats.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-6">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Concurrency-Safe Bookings</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Optimistic row-versioning in SQL Server guarantees that simultaneous bookings can never exceed the maximum event capacity.
            </p>
          </div>

          <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center mb-6">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-2">Role-Based Operations</h3>
            <p className="text-sm text-slate-500 leading-relaxed">
              Tailored portals for Super Administrators, Event Organisers, and Participants with real-time analytics and in-app alerts.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Upcoming Corporate Events</h2>
            <p className="text-sm text-slate-500">Discover upcoming training, hackathons, and technical conferences</p>
          </div>
          <Link
            to="/events"
            className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold flex items-center"
          >
            View all <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-slate-400">Loading upcoming events...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredEvents.map((e) => (
              <div
                key={e.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col"
              >
                {e.imageUrl ? (
                  <img src={e.imageUrl} alt={e.title} className="w-full h-48 object-cover" />
                ) : (
                  <div className="w-full h-48 bg-gradient-to-tr from-indigo-100 to-indigo-50 flex items-center justify-center text-indigo-400">
                    <Calendar className="w-12 h-12" />
                  </div>
                )}
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                        {e.categoryName}
                      </span>
                      <StatusBadge status={e.status} />
                    </div>
                    <h3 className="font-bold text-slate-900 line-clamp-1">{e.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{e.description}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 mt-4 space-y-2 text-xs text-slate-500">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                      <span>{new Date(e.eventDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center">
                      <MapPin className="w-4 h-4 mr-2 text-slate-400" />
                      <span className="truncate">{e.venue}</span>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-semibold text-slate-700">
                        {e.availableSeats} / {e.maxCapacity} seats available
                      </span>
                      <Link
                        to={`/events/${e.id}`}
                        className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 transition"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
