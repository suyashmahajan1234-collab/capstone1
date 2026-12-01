import { apiClient } from './client';
import { BookingItem } from '../types';

export const bookingApi = {
  bookEvent: async (eventId: number): Promise<BookingItem> => {
    const res = await apiClient.post<BookingItem>('/bookings', { eventId });
    return res.data;
  },

  getMyBookings: async (): Promise<BookingItem[]> => {
    const res = await apiClient.get<BookingItem[]>('/bookings/my-bookings');
    return res.data;
  },

  getEventBookings: async (eventId: number): Promise<BookingItem[]> => {
    const res = await apiClient.get<BookingItem[]>(`/bookings/event/${eventId}`);
    return res.data;
  },

  cancelBooking: async (id: number, reason?: string): Promise<BookingItem> => {
    const res = await apiClient.post<BookingItem>(`/bookings/${id}/cancel`, { reason });
    return res.data;
  },

  updateAttendance: async (id: number, attended: boolean): Promise<BookingItem> => {
    const res = await apiClient.put<BookingItem>(`/bookings/${id}/attendance`, { attended });
    return res.data;
  },
};
