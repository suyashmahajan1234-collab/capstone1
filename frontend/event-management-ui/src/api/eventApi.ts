import { apiClient } from './client';
import { EventItem, EventCategory, EventFilter, PagedResult } from '../types';

export const eventApi = {
  getEvents: async (filter?: EventFilter): Promise<PagedResult<EventItem>> => {
    const res = await apiClient.get<PagedResult<EventItem>>('/events', { params: filter });
    return res.data;
  },

  getEventById: async (id: number): Promise<EventItem> => {
    const res = await apiClient.get<EventItem>(`/events/${id}`);
    return res.data;
  },

  getMyEvents: async (): Promise<EventItem[]> => {
    const res = await apiClient.get<EventItem[]>('/events/my-events');
    return res.data;
  },

  createEvent: async (payload: any): Promise<EventItem> => {
    const res = await apiClient.post<EventItem>('/events', payload);
    return res.data;
  },

  updateEvent: async (id: number, payload: any): Promise<EventItem> => {
    const res = await apiClient.put<EventItem>(`/events/${id}`, payload);
    return res.data;
  },

  deleteEvent: async (id: number): Promise<{ message: string }> => {
    const res = await apiClient.delete<{ message: string }>(`/events/${id}`);
    return res.data;
  },

  publishEvent: async (id: number): Promise<EventItem> => {
    const res = await apiClient.post<EventItem>(`/events/${id}/publish`);
    return res.data;
  },

  unpublishEvent: async (id: number): Promise<EventItem> => {
    const res = await apiClient.post<EventItem>(`/events/${id}/unpublish`);
    return res.data;
  },

  cancelEvent: async (id: number, reason?: string): Promise<EventItem> => {
    const res = await apiClient.post<EventItem>(`/events/${id}/cancel`, { reason });
    return res.data;
  },

  // Categories
  getCategories: async (includeInactive = false): Promise<EventCategory[]> => {
    const res = await apiClient.get<EventCategory[]>('/categories', { params: { includeInactive } });
    return res.data;
  },

  createCategory: async (payload: { name: string; description: string }): Promise<EventCategory> => {
    const res = await apiClient.post<EventCategory>('/categories', payload);
    return res.data;
  },

  deleteCategory: async (id: number): Promise<{ message: string }> => {
    const res = await apiClient.delete<{ message: string }>(`/categories/${id}`);
    return res.data;
  },
};
