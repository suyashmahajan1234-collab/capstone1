import React, { useEffect, useState } from 'react';
import { eventApi } from '../api/eventApi';
import { EventItem, EventCategory, EventFilter } from '../types';
import { EventCard } from '../components/events/EventCard';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Search, SlidersHorizontal, ArrowUpDown, X, ChevronLeft, ChevronRight } from 'lucide-react';

const SAVED_EVENTS_KEY = 'vervehub_saved_events';

export const EventListingPage: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [categories, setCategories] = useState<EventCategory[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalCount, setTotalCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(SAVED_EVENTS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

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

  const handleToggleSave = (eventId: number) => {
    setSavedIds((prev) => {
      const next = prev.includes(eventId)
        ? prev.filter((id) => id !== eventId)
        : [...prev, eventId];
      try {
        localStorage.setItem(SAVED_EVENTS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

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

  const handleClearFilters = () => {
    setFilter({
      searchTerm: '',
      categoryId: undefined,
      sortBy: 'date_asc',
      pageNumber: 1,
      pageSize: 6,
    });
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setFilter({ ...filter, pageNumber: newPage });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const hasActiveFilters = Boolean(
    filter.searchTerm?.trim() ||
    filter.categoryId ||
    (filter.sortBy && filter.sortBy !== 'date_asc')
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#1D1D1F]">
            Explore Events
          </h1>
          <p className="text-[15px] text-[#6E6E73] mt-1.5">
            Browse conferences, internal training sessions, workshops, and technical webinars.
          </p>
        </div>

        {/* Live Result Count */}
        {!isLoading && (
          <div className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-white border border-black/[0.06] text-xs font-medium text-[#6E6E73] shadow-sm self-start sm:self-auto">
            Showing <span className="font-semibold text-[#1D1D1F] mx-1">{totalCount}</span> upcoming{' '}
            {totalCount === 1 ? 'event' : 'events'}
          </div>
        )}
      </div>

      {/* Apple-Style Segmented / Pill Filter Bar */}
      <div className="bg-white p-3.5 rounded-[22px] border border-black/[0.06] shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-[#86868B] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filter.searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by title, venue or description..."
              className="w-full pl-11 pr-9 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-sm text-[#1D1D1F] placeholder-[#86868B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition"
            />
            {filter.searchTerm && (
              <button
                type="button"
                onClick={() => setFilter({ ...filter, searchTerm: '', pageNumber: 1 })}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#86868B] hover:text-[#1D1D1F] hover:bg-black/5 transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Dropdowns + Clear */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex items-center">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#6E6E73] absolute left-3.5 pointer-events-none" />
              <select
                aria-label="Filter by category"
                value={filter.categoryId || ''}
                onChange={handleCategoryChange}
                className="pl-9 pr-8 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-[13px] font-medium text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition cursor-pointer"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative flex items-center">
              <ArrowUpDown className="w-3.5 h-3.5 text-[#6E6E73] absolute left-3.5 pointer-events-none" />
              <select
                aria-label="Sort events"
                value={filter.sortBy}
                onChange={handleSortChange}
                className="pl-9 pr-8 py-2.5 rounded-full bg-[#F5F5F7] border border-transparent text-[13px] font-medium text-[#1D1D1F] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0071E3]/25 focus:border-[#0071E3] transition cursor-pointer"
              >
                <option value="date_asc">Date (Earliest First)</option>
                <option value="date_desc">Date (Latest First)</option>
                <option value="title_asc">Title (A-Z)</option>
                <option value="capacity_desc">Capacity (High to Low)</option>
              </select>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center px-3.5 py-2.5 rounded-full bg-[#0071E3]/10 text-[#0071E3] hover:bg-[#0071E3]/15 text-[13px] font-semibold transition"
              >
                <X className="w-3.5 h-3.5 mr-1" />
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Quick Pills */}
        {categories.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5">
            <button
              type="button"
              onClick={() => setFilter({ ...filter, categoryId: undefined, pageNumber: 1 })}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                !filter.categoryId
                  ? 'bg-[#1D1D1F] text-white shadow-sm'
                  : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.06]'
              }`}
            >
              All Categories
            </button>
            {categories.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setFilter({ ...filter, categoryId: c.id, pageNumber: 1 })}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
                  filter.categoryId === c.id
                    ? 'bg-[#0071E3] text-white shadow-sm'
                    : 'bg-[#F5F5F7] text-[#6E6E73] hover:text-[#1D1D1F] hover:bg-black/[0.06]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Events Grid */}
      {isLoading ? (
        <LoadingSpinner message="Loading events..." />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Try modifying your search criteria or filter options to discover other events."
          actionText={hasActiveFilters ? 'Clear Filters' : undefined}
          onAction={hasActiveFilters ? handleClearFilters : undefined}
        />
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((e) => (
              <EventCard
                key={e.id}
                event={e}
                isSaved={savedIds.includes(e.id)}
                onToggleSave={handleToggleSave}
              />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-black/[0.06] pt-6">
              <p className="text-xs text-[#6E6E73]">
                Showing {events.length} of {totalCount} events
              </p>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handlePageChange(filter.pageNumber! - 1)}
                  disabled={filter.pageNumber === 1}
                  className="p-2 bg-white border border-black/[0.08] rounded-full text-[#1D1D1F] disabled:opacity-30 hover:bg-[#F5F5F7] transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-semibold text-[#1D1D1F] px-2">
                  Page {filter.pageNumber} of {totalPages}
                </span>
                <button
                  onClick={() => handlePageChange(filter.pageNumber! + 1)}
                  disabled={filter.pageNumber === totalPages}
                  className="p-2 bg-white border border-black/[0.08] rounded-full text-[#1D1D1F] disabled:opacity-30 hover:bg-[#F5F5F7] transition"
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
