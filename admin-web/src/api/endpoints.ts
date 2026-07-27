import { apiClient } from './client';
import type {
  DashboardSummary,
  Device,
  Owner,
  PaginatedViolations,
  Schedule,
  UsageSession,
} from './types';

export const authApi = {
  login: (email: string, password: string) =>
    apiClient
      .post<{ accessToken: string; user: { id: number; email: string; fullName: string } }>(
        '/auth/login',
        { email, password },
      )
      .then((r) => r.data),
  me: () => apiClient.get('/auth/me').then((r) => r.data),
};

export const ownersApi = {
  list: () => apiClient.get<Owner[]>('/owners').then((r) => r.data),
  create: (data: { fullName: string; phone?: string; note?: string }) =>
    apiClient.post<Owner>('/owners', data).then((r) => r.data),
  update: (id: number, data: Partial<{ fullName: string; phone: string; note: string }>) =>
    apiClient.patch<Owner>(`/owners/${id}`, data).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/owners/${id}`).then((r) => r.data),
};

export const devicesApi = {
  list: () => apiClient.get<Device[]>('/devices').then((r) => r.data),
  get: (id: number) => apiClient.get<Device>(`/devices/${id}`).then((r) => r.data),
  create: (data: { name: string; ownerId?: number; platform?: string }) =>
    apiClient
      .post<{ device: Device; apiKey: string }>('/devices', data)
      .then((r) => r.data),
  update: (id: number, data: Partial<{ name: string; ownerId: number; status: string }>) =>
    apiClient.patch<Device>(`/devices/${id}`, data).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/devices/${id}`).then((r) => r.data),
  regenerateKey: (id: number) =>
    apiClient
      .post<{ device: Device; apiKey: string }>(`/devices/${id}/regenerate-key`)
      .then((r) => r.data),
  usageSessions: (id: number, from?: string, to?: string) =>
    apiClient
      .get<UsageSession[]>(`/devices/${id}/usage-sessions`, { params: { from, to } })
      .then((r) => r.data),
};

export const schedulesApi = {
  listForDevice: (deviceId: number) =>
    apiClient.get<Schedule[]>(`/devices/${deviceId}/schedules`).then((r) => r.data),
  create: (
    deviceId: number,
    data: { dayOfWeek?: number | null; startTime: string; endTime: string; label?: string },
  ) => apiClient.post<Schedule>(`/devices/${deviceId}/schedules`, data).then((r) => r.data),
  update: (id: number, data: Partial<{ dayOfWeek: number | null; startTime: string; endTime: string; label: string }>) =>
    apiClient.patch<Schedule>(`/schedules/${id}`, data).then((r) => r.data),
  remove: (id: number) => apiClient.delete(`/schedules/${id}`).then((r) => r.data),
};

export const violationsApi = {
  list: (params: { deviceId?: number; ownerId?: number; from?: string; to?: string; page?: number; limit?: number }) =>
    apiClient.get<PaginatedViolations>('/violations', { params }).then((r) => r.data),
};

export const dashboardApi = {
  summary: () => apiClient.get<DashboardSummary>('/dashboard/summary').then((r) => r.data),
};
