import { NativeModules, Platform } from 'react-native';

export interface DeviceConfig {
  baseUrl: string;
  deviceUid: string;
  apiKey: string;
}

export interface MonitorStatus {
  lastSyncAt: number;
  lastSyncStatus: string | null;
}

interface UsageMonitorNativeModule {
  saveConfig(baseUrl: string, deviceUid: string, apiKey: string): Promise<void>;
  getConfig(): Promise<DeviceConfig | null>;
  hasUsageAccessPermission(): Promise<boolean>;
  openUsageAccessSettings(): void;
  hasNotificationPermission(): Promise<boolean>;
  requestNotificationPermission(): void;
  openAppSettings(): void;
  startMonitoring(): Promise<void>;
  stopMonitoring(): Promise<void>;
  isMonitoring(): Promise<boolean>;
  getStatus(): Promise<MonitorStatus>;
}

const isAndroid = Platform.OS === 'android';
const native = NativeModules.UsageMonitor as UsageMonitorNativeModule | undefined;

function unsupported(): never {
  throw new Error(
    'Tinh nang giam sat thoi gian su dung hien chi ho tro Android (Android UsageStatsManager).',
  );
}

export const UsageMonitor = {
  isSupported: isAndroid && !!native,

  saveConfig: (baseUrl: string, deviceUid: string, apiKey: string) =>
    isAndroid && native ? native.saveConfig(baseUrl, deviceUid, apiKey) : unsupported(),

  getConfig: (): Promise<DeviceConfig | null> =>
    isAndroid && native ? native.getConfig() : Promise.resolve(null),

  hasUsageAccessPermission: (): Promise<boolean> =>
    isAndroid && native ? native.hasUsageAccessPermission() : Promise.resolve(false),

  openUsageAccessSettings: () => {
    if (isAndroid && native) native.openUsageAccessSettings();
  },

  hasNotificationPermission: (): Promise<boolean> =>
    isAndroid && native ? native.hasNotificationPermission() : Promise.resolve(true),

  requestNotificationPermission: () => {
    if (isAndroid && native) native.requestNotificationPermission();
  },

  openAppSettings: () => {
    if (isAndroid && native) native.openAppSettings();
  },

  startMonitoring: () => (isAndroid && native ? native.startMonitoring() : unsupported()),

  stopMonitoring: () => (isAndroid && native ? native.stopMonitoring() : Promise.resolve()),

  isMonitoring: (): Promise<boolean> =>
    isAndroid && native ? native.isMonitoring() : Promise.resolve(false),

  getStatus: (): Promise<MonitorStatus> =>
    isAndroid && native
      ? native.getStatus()
      : Promise.resolve({ lastSyncAt: 0, lastSyncStatus: null }),
};
