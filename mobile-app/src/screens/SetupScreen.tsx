import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { UsageMonitor } from '../native/UsageMonitor';

interface Props {
  onPaired: () => void;
}

export function SetupScreen({ onPaired }: Props) {
  const [baseUrl, setBaseUrl] = useState('http://10.0.2.2:3000');
  const [deviceUid, setDeviceUid] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!baseUrl.trim() || !deviceUid.trim() || !apiKey.trim()) {
      Alert.alert('Thieu thong tin', 'Vui long nhap day du dia chi may chu, Device UID va API key.');
      return;
    }
    setSaving(true);
    try {
      await UsageMonitor.saveConfig(baseUrl.trim(), deviceUid.trim(), apiKey.trim());
      onPaired();
    } catch {
      Alert.alert('Loi', 'Khong the luu cau hinh. Vui long thu lai.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container}>
        <Text style={styles.title}>Ket noi thiet bi</Text>
        <Text style={styles.subtitle}>
          Nhap thong tin duoc cap boi quan tri vien (xem trong trang Admin, muc Thiet bi).
        </Text>

        <Text style={styles.label}>Dia chi may chu (API URL)</Text>
        <TextInput
          style={styles.input}
          value={baseUrl}
          onChangeText={setBaseUrl}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="http://192.168.1.10:3000"
          placeholderTextColor="#6b7280"
        />

        <Text style={styles.label}>Device UID</Text>
        <TextInput
          style={styles.input}
          value={deviceUid}
          onChangeText={setDeviceUid}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="vd: a1cac34d-2042-4c8f-80fb-..."
          placeholderTextColor="#6b7280"
        />

        <Text style={styles.label}>API Key</Text>
        <TextInput
          style={styles.input}
          value={apiKey}
          onChangeText={setApiKey}
          autoCapitalize="none"
          autoCorrect={false}
          secureTextEntry
          placeholder="API key"
          placeholderTextColor="#6b7280"
        />

        <TouchableOpacity style={styles.button} onPress={handleSave} disabled={saving}>
          <Text style={styles.buttonText}>{saving ? 'Dang luu...' : 'Luu va tiep tuc'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#0f172a' },
  container: { padding: 24, paddingTop: 64 },
  title: { color: '#e5e7eb', fontSize: 22, fontWeight: '700', marginBottom: 8 },
  subtitle: { color: '#94a3b8', fontSize: 14, marginBottom: 24, lineHeight: 20 },
  label: { color: '#94a3b8', fontSize: 12, marginBottom: 6, marginTop: 14 },
  input: {
    backgroundColor: '#1e293b',
    borderColor: '#2d3b52',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    color: '#e5e7eb',
    fontSize: 14,
  },
  button: {
    backgroundColor: '#3b82f6',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 28,
  },
  buttonText: { color: 'white', fontWeight: '600', fontSize: 15 },
});
