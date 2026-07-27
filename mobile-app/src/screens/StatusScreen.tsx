import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Switch, Text, TouchableOpacity, View } from 'react-native';
import { DeviceConfig, MonitorStatus, UsageMonitor } from '../native/UsageMonitor';

interface Props {
  onReconfigure: () => void;
}

function formatSyncTime(ms: number) {
  if (!ms) return 'Chua dong bo lan nao';
  return new Date(ms).toLocaleString('vi-VN');
}

function syncStatusLabel(status: string | null) {
  switch (status) {
    case 'success':
      return 'Thanh cong';
    case 'error':
      return 'Loi ket noi';
    case 'missing_permission':
      return 'Thieu quyen truy cap du lieu su dung';
    default:
      return 'Chua co du lieu';
  }
}

export function StatusScreen({ onReconfigure }: Props) {
  const [config, setConfig] = useState<DeviceConfig | null>(null);
  const [hasUsageAccess, setHasUsageAccess] = useState(false);
  const [hasNotifPermission, setHasNotifPermission] = useState(true);
  const [monitoring, setMonitoring] = useState(false);
  const [status, setStatus] = useState<MonitorStatus>({ lastSyncAt: 0, lastSyncStatus: null });
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    const [cfg, usageAccess, notifAccess, isMonitoring, syncStatus] = await Promise.all([
      UsageMonitor.getConfig(),
      UsageMonitor.hasUsageAccessPermission(),
      UsageMonitor.hasNotificationPermission(),
      UsageMonitor.isMonitoring(),
      UsageMonitor.getStatus(),
    ]);
    setConfig(cfg);
    setHasUsageAccess(usageAccess);
    setHasNotifPermission(notifAccess);
    setMonitoring(isMonitoring);
    setStatus(syncStatus);
  }, []);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 10000);
    return () => clearInterval(interval);
  }, [refresh]);

  const handlePullRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const toggleMonitoring = async (value: boolean) => {
    if (value) {
      if (!hasUsageAccess) {
        UsageMonitor.openUsageAccessSettings();
        return;
      }
      await UsageMonitor.startMonitoring();
    } else {
      await UsageMonitor.stopMonitoring();
    }
    refresh();
  };

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handlePullRefresh} tintColor="#e5e7eb" />}>
      <Text style={styles.title}>Trang thai giam sat</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Thiet bi</Text>
        <Text style={styles.value}>{config?.deviceUid ?? '-'}</Text>
        <Text style={styles.cardLabel}>May chu</Text>
        <Text style={styles.value}>{config?.baseUrl ?? '-'}</Text>
        <TouchableOpacity onPress={onReconfigure} style={styles.linkButton}>
          <Text style={styles.linkText}>Doi cau hinh</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Bat giam sat</Text>
          <Switch value={monitoring} onValueChange={toggleMonitoring} />
        </View>

        {!hasUsageAccess && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Ung dung can quyen "Truy cap du lieu su dung" de ghi nhan thoi gian dung dien thoai.
            </Text>
            <TouchableOpacity style={styles.smallButton} onPress={() => UsageMonitor.openUsageAccessSettings()}>
              <Text style={styles.smallButtonText}>Cap quyen ngay</Text>
            </TouchableOpacity>
          </View>
        )}

        {!hasNotifPermission && (
          <View style={styles.warningBox}>
            <Text style={styles.warningText}>
              Can quyen thong bao de duy tri dich vu giam sat chay nen on dinh.
            </Text>
            <TouchableOpacity
              style={styles.smallButton}
              onPress={() => UsageMonitor.requestNotificationPermission()}>
              <Text style={styles.smallButtonText}>Cap quyen thong bao</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Dong bo lan cuoi</Text>
        <Text style={styles.value}>{formatSyncTime(status.lastSyncAt)}</Text>
        <Text style={styles.cardLabel}>Trang thai</Text>
        <Text style={styles.value}>{syncStatusLabel(status.lastSyncStatus)}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0f172a' },
  container: { padding: 20, paddingTop: 56 },
  title: { color: '#e5e7eb', fontSize: 22, fontWeight: '700', marginBottom: 20 },
  card: {
    backgroundColor: '#1e293b',
    borderColor: '#2d3b52',
    borderWidth: 1,
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
  },
  cardLabel: { color: '#94a3b8', fontSize: 11, textTransform: 'uppercase', marginTop: 8 },
  value: { color: '#e5e7eb', fontSize: 14, marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { color: '#e5e7eb', fontSize: 15, fontWeight: '600' },
  warningBox: {
    marginTop: 14,
    backgroundColor: 'rgba(245, 158, 11, 0.12)',
    borderColor: '#f59e0b',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  warningText: { color: '#fbbf24', fontSize: 13, lineHeight: 18 },
  smallButton: {
    marginTop: 10,
    backgroundColor: '#3b82f6',
    borderRadius: 6,
    paddingVertical: 8,
    alignItems: 'center',
  },
  smallButtonText: { color: 'white', fontSize: 13, fontWeight: '600' },
  linkButton: { marginTop: 12 },
  linkText: { color: '#3b82f6', fontSize: 13 },
});
