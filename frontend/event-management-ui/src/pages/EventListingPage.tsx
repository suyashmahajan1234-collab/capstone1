import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eventApi } from '../api/eventApi';
import { EventItem, EventCategory, EventFilter } from '../types';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Search, Calendar, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';

export const EventListingPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [filter, setFilter] = useState<EventFilter>({
    searchTerm: '',
    categoryId: undefined,
    sortBy: 'date_asc',
    pageNumber: 1,
    pageSize: 6,
  });

  // Fetch categories once
  useEffect(() => {
    eventApi.getCategories().then(setCategories).catch(() => {});
  }, []);

  // Fetch events when filter changes
  useEffect(() => {
    setIsLoading(true);
    eventApi.getEvents(filter)
      .then((res) => {
        setEvents(res.items);
        setTotalPages(res.totalPages);
        setTotalCount(res.totalCount);
      })
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, [filter]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilter({ ...filter, searchTerm: e.target.value, pageNumber: 1 });
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value ? Number(e.target.value) : undefined;
    setFilter({ ...filter, categoryId: val, pageNumber: 1 });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setFilter({ ...filter, sortBy: e.target.value, pageNumber: 1 });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setFilter({ ...filter, pageNumber: newPage });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-black text-slate-900">Explore Events</h1>
        <p className="text-sm text-slate-500 mt-1">
          Browse conferences, internal training sessions, workshops, and technical webinars.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full md:w-96">
          <Search className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filter.searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by title, venue or description..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Category */}
          <select
            value={filter.categoryId || ''}
            onChange={handleCategoryChange}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          {/* Sort By */}
          <select
            value={filter.sortBy}
            onChange={handleSortChange}
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="date_asc">Date (Earliest First)</option>
            <option value="date_desc">Date (Latest First)</option>
            <option value="title_asc">Title (A-Z)</option>
            <option value="capacity_desc">Capacity (High to Low)</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <LoadingSpinner message="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Try modifying your search criteria or filter options to discover other events."
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((e) => (
              <div
                key={e.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  {e.imageUrl ? (
                    <img src={e.imageUrl} alt={e.title} className="w-full h-48 object-cover" />
                  ) : (
                    <div className="w-full h-48 bg-gradient-to-tr from-indigo-100 to-indigo-50 flex items-center justify-center text-indigo-400">
                      <Calendar className="w-12 h-12" />
                    </div>
                  )}

                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full">
                        {e.categoryName}
                      </span>
                      <StatusBadge status={e.status} />
                    </div>

                    <h3 className="font-bold text-slate-900 text-base line-clamp-1">{e.title}</h3>
                    <p className="text-xs text-slate-500 line-clamp-2">{e.description}</p>

                    <div className="pt-3 space-y-2 text-xs text-slate-500 border-t border-slate-100">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" />
                        <span>
                          {new Date(e.eventDate).toLocaleDateString(undefined, {
                            weekday: 'short',
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-2 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{e.venue}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-2 border-t border-slate-50 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-800">
                      {e.availableSeats} of {e.maxCapacity} seats left
                    </p>
                    {e.waitlistCount > 0 && (
                      <p className="text-[10px] text-amber-600 font-medium">
                        {e.waitlistCount} participant(s) waitlisted
                      </p>
                    )}
                  </div>
                  <Link
                    to={`/events/${e.id}`}
                    className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 transition shadow-sm"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-6">
              <p className="text-xs text-slate-500">
                Showing {events.length} of {totalCount} events
              </p>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(filter.pageNumber! - 1)}
                  disabled={filter.pageNumber === 1}
                  className="p-2 border border-slate-200 rounded-lg text-slate-600 disabled:opacity-30 hover:bg-slate-50 transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-slate-700">
                  Page {filter.pageNumber} of {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(filter.pageNumber! + 1)}
                  disabled={filter.pageNumber === totalPages}
                  className="p-2 border border-slate-200 rounded-lg text-slate-600 disabled:opacity-30 hover:bg-slate-50 transition"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
