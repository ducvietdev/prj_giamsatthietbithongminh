export interface Owner {
  id: number;
  fullName: string;
  phone: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

export type DevicePlatform = 'android' | 'ios';
export type DeviceStatus = 'active' | 'inactive';

export interface Device {
  id: number;
  deviceUid: string;
  name: string;
  platform: DevicePlatform;
  owner: Owner | null;
  ownerId: number | null;
  status: DeviceStatus;
  timezone: string;
  lastSeenAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Schedule {
  id: number;
  deviceId: number;
  dayOfWeek: number | null;
  startTime: string;
  endTime: string;
  label: string | null;
  createdAt: string;
}

export interface UsageSession {
  id: number;
  deviceId: number;
  appPackage: string | null;
  appName: string | null;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  source: string;
  createdAt: string;
}

export interface Violation {
  id: number;
  deviceId: number;
  device?: Device;
  ownerId: number | null;
  owner?: Owner | null;
  usageSessionId: number | null;
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  reason: string;
  createdAt: string;
}

export interface PaginatedViolations {
  items: Violation[];
  total: number;
  page: number;
  limit: number;
}

export interface DashboardSummary {
  totalDevices: number;
  activeDevices: number;
  onlineDevices: number;
  totalOwners: number;
  violationsToday: { count: number; durationSeconds: number };
  violationsThisWeek: { count: number; durationSeconds: number };
  topViolatingDevices: {
    deviceId: number;
    deviceName: string;
    ownerName: string | null;
    violationCount: string;
    totalDurationSeconds: string;
  }[];
}
