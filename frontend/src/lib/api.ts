import axios from 'axios';
import { ScheduleEmailRequest, ScheduleEmailResponse, Email } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const googleLogin = async (token: string) => {
  const response = await api.post('/api/auth/google', { token });
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/api/auth/me');
  return response.data;
};

// Email APIs
export const scheduleEmails = async (
  data: ScheduleEmailRequest
): Promise<ScheduleEmailResponse> => {
  const response = await api.post('/api/emails/schedule', data);
  return response.data;
};

export const getScheduledEmails = async (): Promise<{ emails: Email[] }> => {
  const response = await api.get('/api/emails/scheduled');
  return response.data;
};

export const getSentEmails = async (): Promise<{ emails: Email[] }> => {
  const response = await api.get('/api/emails/sent');
  return response.data;
};

export default api;