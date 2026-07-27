/**
 * Phone usage monitoring app
 * Reports device usage to the admin backend and flags out-of-schedule usage.
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { UsageMonitor } from './src/native/UsageMonitor';
import { SetupScreen } from './src/screens/SetupScreen';
import { StatusScreen } from './src/screens/StatusScreen';

function App() {
  const [loading, setLoading] = useState(true);
  const [paired, setPaired] = useState(false);

  useEffect(() => {
    UsageMonitor.getConfig()
      .then((config) => setPaired(!!config))
      .finally(() => setLoading(false));
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0f172a" />
      <View style={styles.container}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator color="#3b82f6" size="large" />
          </View>
        ) : paired ? (
          <StatusScreen onReconfigure={() => setPaired(false)} />
        ) : (
          <SetupScreen onPaired={() => setPaired(true)} />
        )}
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});

export default App;
