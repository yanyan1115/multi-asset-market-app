import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Linking } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import pkg from '../../../package.json';

import { APP_CONFIG } from '../../constants/config';
import { useAppTheme, useAppThemeDispatch } from '../../theme/ThemeProvider';

export function SettingsScreen() {
  const { mode, colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { setThemeMode } = useAppThemeDispatch();
  const styles = useMemo(() => makeStyles(colors, insets.top), [colors, insets.top]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Settings</Text>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Theme</Text>
        <View style={styles.row}>
          <Text style={styles.rowLabel}>Appearance</Text>
          <View style={styles.segment}>
            <Pressable
              onPress={() => setThemeMode('light')}
              style={[styles.segmentBtn, mode === 'light' && styles.segmentBtnActive]}
            >
              <Text
                style={[styles.segmentText, mode === 'light' && styles.segmentTextActive]}
              >
                Light
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setThemeMode('dark')}
              style={[styles.segmentBtn, mode === 'dark' && styles.segmentBtnActive]}
            >
              <Text
                style={[styles.segmentText, mode === 'dark' && styles.segmentTextActive]}
              >
                Dark
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Data sources</Text>
        <Text style={styles.value}>Crypto: {APP_CONFIG.dataSources.crypto.name}</Text>
        <Text style={styles.value}>Stocks: {APP_CONFIG.dataSources.stocks.name}</Text>
        <Text style={[styles.value, { marginTop: 8 }]}>Data for informational purposes only.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>About</Text>
        <Text style={styles.value}>Version: {pkg.version}</Text>
        <Text style={styles.value}>Author: Zhou_Yanjun</Text>
        <Pressable onPress={() => Linking.openURL('https://github.com/yanyan1115/multi-asset-market-app')}>
          <Text style={[styles.value, { color: colors.primary, textDecorationLine: 'underline' }]}>
            GitHub Repository
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function makeStyles(
  c: {
    background: string;
    text: string;
    card: string;
    border: string;
    textSecondary: string;
    backgroundOffset: string;
  },
  safeTop: number
) {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.background,
      paddingHorizontal: 16,
      paddingBottom: 16,
      paddingTop: Math.max(safeTop, 12),
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: c.text,
      marginBottom: 12,
    },
    card: {
      backgroundColor: c.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: c.border,
      padding: 14,
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: c.text,
      marginBottom: 10,
    },
    value: {
      fontSize: 13,
      color: c.textSecondary,
      lineHeight: 18,
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    rowLabel: {
      fontSize: 13,
      color: c.textSecondary,
      fontWeight: '600',
    },
    segment: {
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: c.border,
      borderRadius: 10,
      overflow: 'hidden',
    },
    segmentBtn: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: c.card,
    },
    segmentBtnActive: {
      backgroundColor: c.backgroundOffset,
    },
    segmentText: {
      fontSize: 12,
      fontWeight: '700',
      color: c.textSecondary,
    },
    segmentTextActive: {
      color: c.text,
    },
  });
}
