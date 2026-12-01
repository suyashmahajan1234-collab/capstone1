import { apiClient } from './client';
import { EventReportItem } from '../types';

export const reportApi = {
  getSystemReports: async (): Promise<EventReportItem[]> => {
    const res = await apiClient.get<EventReportItem[]>('/reports/system');
    return res.data;
  },

  getOrganiserReports: async (): Promise<EventReportItem[]> => {
    const res = await apiClient.get<EventReportItem[]>('/reports/organiser');
    return res.data;
  },

  getEventReport: async (eventId: number): Promise<EventReportItem> => {
    const res = await apiClient.get<EventReportItem>(`/reports/event/${eventId}`);
    return res.data;
  },
};
