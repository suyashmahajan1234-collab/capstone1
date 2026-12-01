import { apiClient } from './client';
import { AuthResponse, User } from '../types';

export const authApi = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/login', { email, password });
    return res.data;
  },

  register: async (payload: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role?: string;
  }): Promise<AuthResponse> => {
    const res = await apiClient.post<AuthResponse>('/auth/register', payload);
    return res.data;
  },

  getProfile: async (): Promise<User> => {
    const res = await apiClient.get<User>('/auth/profile');
    return res.data;
  },

  updateProfile: async (payload: { fullName: string; phoneNumber?: string }): Promise<User> => {
    const res = await apiClient.put<User>('/auth/profile', payload);
    return res.data;
  },

  changePassword: async (payload: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }): Promise<{ message: string }> => {
    const res = await apiClient.post<{ message: string }>('/auth/change-password', payload);
    return res.data;
  },

  // Admin user management
  getAllUsers: async (): Promise<User[]> => {
    const res = await apiClient.get<User[]>('/users');
    return res.data;
  },

  assignRole: async (userId: string, role: string): Promise<{ message: string }> => {
    const res = await apiClient.put<{ message: string }>(`/users/${userId}/role`, { role });
    return res.data;
  },

  toggleUserStatus: async (userId: string, isActive: boolean): Promise<{ message: string }> => {
    const res = await apiClient.put<{ message: string }>(`/users/${userId}/status`, { isActive });
    return res.data;
  },
};
