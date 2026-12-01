import { apiClient } from './client';
import { AdminDashboardData, OrganiserDashboardData, ParticipantDashboardData } from '../types';

export const dashboardApi = {
  getAdminDashboard: async (): Promise<AdminDashboardData> => {
    const res = await apiClient.get<AdminDashboardData>('/dashboard/admin');
    return res.data;
  },

  getOrganiserDashboard: async (): Promise<OrganiserDashboardData> => {
    const res = await apiClient.get<OrganiserDashboardData>('/dashboard/organiser');
    return res.data;
  },

  getParticipantDashboard: async (): Promise<ParticipantDashboardData> => {
    const res = await apiClient.get<ParticipantDashboardData>('/dashboard/participant');
    return res.data;
  },
};
