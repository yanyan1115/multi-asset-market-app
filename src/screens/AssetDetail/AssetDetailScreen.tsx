import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Pressable, useWindowDimensions } from 'react-native';
import { useRoute } from '@react-navigation/native';
import type { RouteProp } from '@react-navigation/native';

import { useAppTheme } from '../../theme/ThemeProvider';
import type { Theme } from '../../theme';
import type { RootStackParamList } from '../../navigation/types';
import { formatCurrency, formatPercent } from '../../utils/format';
import { TimeRangeSelector } from './components/TimeRangeSelector';
import { useAssetDetail } from './hooks/useAssetDetail';
import { LineChart } from '../../components/LineChart/LineChart';

type R = RouteProp<RootStackParamList, 'AssetDetail'>;

export function AssetDetailScreen() {
  const route = useRoute<R>();
  const { asset } = route.params;
  const theme = useAppTheme();
  const styles = getStyles(theme);
  const { width: windowWidth } = useWindowDimensions();

  const isUp = asset.changePercent >= 0;

  const { range, setRange, loading, error, chartData, reload } = useAssetDetail(asset);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.name}>{asset.name}</Text>
      <Text style={styles.symbol}>
        {asset.symbol} · {asset.type.toUpperCase()}
      </Text>

      <View style={styles.priceRow}>
        <Text style={styles.price}>{formatCurrency(asset.price)}</Text>
        <Text style={[styles.change, isUp ? styles.up : styles.down]}>
          {formatPercent(asset.changePercent)}
        </Text>
      </View>

      <View style={{ marginTop: 16 }}>
        <TimeRangeSelector value={range} onChange={setRange} />
      </View>

      <View style={styles.chartCard}>
        {loading ? (
          <View style={styles.chartCenter}>
            <ActivityIndicator color={theme.colors.textSecondary} />
            <Text style={[styles.muted, { marginTop: 8 }]}>Loading chart…</Text>
          </View>
        ) : error ? (
          <View style={styles.chartCenter}>
            <Text style={styles.muted}>Chart failed to load</Text>
            <Pressable onPress={reload} style={styles.retryButton}>
              <Text style={styles.retryText}>Retry</Text>
            </Pressable>
          </View>
        ) : chartData.length < 2 ? (
          <View style={styles.chartCenter}>
            <Text style={styles.muted}>Not enough data</Text>
          </View>
        ) : (
          <View style={styles.chartWrapper}>
            <LineChart
              data={chartData}
              width={Math.max(0, windowWidth - 16 * 2 - 12 * 2)}
              height={180}
              trend={isUp ? 'up' : 'down'}
              theme={{
                // 这里的“背景”建议用 card 色的轻微偏移，避免和 chartCard 完全同色导致层次不清
                background: theme.colors.backgroundOffset,
                grid: theme.colors.border,
                midline: theme.colors.textSecondary,
                text: theme.colors.textSecondary,
                lineUp: theme.colors.success,
                lineDown: theme.colors.danger,
              }}
              strokeWidth={2}
              fillOpacity={0.14}
              // 左右稍微更大一点，避免 marker/标签贴边
              paddingLeft={14}
              paddingRight={14}
              paddingTop={12}
              paddingBottom={12}
              showGrid
              gridLines={4}
              showMidline
              midlineMode="baselineFirst"
              valueFormatter={formatCurrency}
              showExtrema
              showExtremaLabel
              showLastPoint
              showLastPointLabel
              showBaselineLabel
              baselineLabelPrefix="Base: "
              markerRadius={3.5}
              markerStrokeWidth={2}
              fontSize={11}
            />
          </View>
        )}
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.cardTitle}>基础信息</Text>
        {asset.type === 'crypto' ? (
          <>
            <InfoRow label="Market Cap" value={asset.marketCap ? formatCurrency(asset.marketCap) : '--'} />
            <InfoRow label="24h Volume" value={asset.volume24h ? formatCurrency(asset.volume24h) : '--'} />
          </>
        ) : (
          <>
            <InfoRow label="Market Cap" value={asset.marketCap ? formatCurrency(asset.marketCap) : '--'} />
            <InfoRow label="Volume" value={asset.volume24h ? formatCurrency(asset.volume24h) : '--'} />
          </>
        )}
      </View>
    </ScrollView>
  );
}

function InfoRow(props: { label: string; value: string }) {
  const theme = useAppTheme();
  const styles = getStyles(theme);
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{props.label}</Text>
      <Text style={styles.infoValue}>{props.value}</Text>
    </View>
  );
}

const getStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    content: {
      padding: 16,
    },
    name: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.colors.text,
    },
    symbol: {
      marginTop: 4,
      fontSize: 13,
      color: theme.colors.textSecondary,
    },
    priceRow: {
      marginTop: 12,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
    },
    price: {
      fontSize: 26,
      fontWeight: '700',
      color: theme.colors.text,
    },
    change: {
      fontSize: 16,
      fontWeight: '600',
    },
    up: {
      color: theme.colors.success,
    },
    down: {
      color: theme.colors.danger,
    },
    chartCard: {
      marginTop: 12,
      backgroundColor: theme.colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 12,
    },
    chartWrapper: {
      height: 180,
      alignItems: 'center',
      justifyContent: 'center',
    },
    chartCenter: {
      height: 180,
      alignItems: 'center',
      justifyContent: 'center',
    },
    muted: {
      color: theme.colors.textSecondary,
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 18,
    },
    mutedSmall: {
      marginTop: 6,
      color: theme.colors.textSecondary,
      fontSize: 11,
      textAlign: 'right',
    },
    retryButton: {
      marginTop: 10,
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: theme.colors.backgroundOffset,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    retryText: {
      color: theme.colors.text,
      fontWeight: '600',
    },
    infoCard: {
      marginTop: 12,
      backgroundColor: theme.colors.card,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: theme.colors.border,
      padding: 14,
    },
    cardTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: 10,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
      borderTopWidth: 1,
      borderTopColor: theme.colors.border,
    },
    infoLabel: {
      color: theme.colors.textSecondary,
      fontSize: 13,
    },
    infoValue: {
      color: theme.colors.text,
      fontSize: 13,
      fontWeight: '600',
    },
  });
