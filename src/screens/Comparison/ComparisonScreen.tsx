import React, { useMemo, useState } from 'react';
import { View, Text, FlatList, Pressable } from 'react-native';

import { styles } from './styles';
import { useAppTheme } from '../../theme/ThemeProvider';
import { useComparisonAssets } from './hooks/useComparisonAssets';
import { useComparisonSelection } from './hooks/useComparisonSelection';
import { useComparisonChart } from './hooks/useComparisonChart';
import { AssetRow } from '../../components/AssetRow/AssetRow';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { SelectedChips } from './components/SelectedChips';
import { TimeRangeSelector, type TimeRange } from '../AssetDetail/components/TimeRangeSelector';
import { LineChart } from '../../components/LineChart/LineChart';

export function ComparisonScreen() {
  const theme = useAppTheme();
  const { loading, error, all, reload } = useComparisonAssets();
  const { selected, toggleSelect, isSelected, canSelectMore, remove, maxSelected } =
    useComparisonSelection();

  const [range, setRange] = useState<TimeRange>('1D');
  const {
    loading: chartLoading,
    error: chartError,
    canCompare,
    series,
    reload: reloadChart,
    insight,
  } = useComparisonChart({ selected, range });

  const headerHint = useMemo(() => {
    if (selected.length === 0) return `请选择 2–${maxSelected} 个资产进行对比`;
    if (selected.length === 1) return '再选择 1–2 个资产开始对比';
    return '已满足对比条件（下一步将加载同区间并归一化绘图）';
  }, [maxSelected, selected.length]);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={[styles.title, { color: theme.colors.text }]}>跨资产对比</Text>
        <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>{headerHint}</Text>
      </View>

      <SelectedChips selected={selected} onRemove={remove} />

      <View style={{ marginTop: 2 }}>
        <TimeRangeSelector value={range} onChange={setRange} />
      </View>

      {!canSelectMore && (
        <Text style={[styles.limitHint, { color: theme.colors.textSecondary }]}>
          最多选择 {maxSelected} 个资产
        </Text>
      )}

      {/* Chart area */}
      {canCompare ? (
        <View style={styles.chartCard}>
          {chartLoading ? (
            <Text style={{ color: theme.colors.textSecondary }}>加载对比曲线中…</Text>
          ) : chartError ? (
            <View style={{ gap: 8 }}>
              <Text style={{ color: theme.colors.textSecondary }}>图表加载失败：{chartError}</Text>
              <Pressable onPress={reloadChart} style={styles.retryBtnSmall}>
                <Text style={{ color: theme.colors.text, fontWeight: '700' }}>重试图表</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <LineChart
                width={340}
                height={180}
                series={series.map((s) => ({
                  key: s.key,
                  data: s.normalized,
                  label: s.asset.symbol,
                }))}
                theme={{
                  grid: theme.colors.border,
                  midline: theme.colors.border,
                  text: theme.colors.textSecondary,
                }}
                showExtrema={false}
                showLastPoint={false}
                showExtremaLabel={false}
                showLastPointLabel={false}
                showBaselineLabel={false}
                valueFormatter={(v) => `${v.toFixed(1)}`}
              />

              <View style={{ marginTop: 8, gap: 6 }}>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12, lineHeight: 16 }}>
                  归一化：{insight.normalization}
                </Text>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12, lineHeight: 16 }}>
                  对齐：{insight.alignment}
                </Text>
                <Text style={{ color: theme.colors.textSecondary, fontSize: 12, lineHeight: 16 }}>
                  读图建议：当两条曲线同向且幅度接近，说明在该时间窗内“风险/交易情绪”更一致；若分化明显，则可能反映资产属性（宏观敏感度、流动性、监管、交易时段）差异。
                </Text>
              </View>
            </>
          )}
        </View>
      ) : null}
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {renderHeader()}
        <Text style={{ color: theme.colors.textSecondary, padding: 16 }}>加载资产列表中…</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        {renderHeader()}
        <EmptyState title="加载失败" description={error} />
        <Pressable onPress={reload} style={styles.retryBtn}>
          <Text style={{ color: theme.colors.text, fontWeight: '700' }}>重试</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      {renderHeader()}

      <FlatList
        data={all}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={({ item }) => (
          <AssetRow
            asset={item}
            onPress={() => {
              if (!isSelected(item) && !canSelectMore) return;
              toggleSelect(item);
            }}
            showStar={false}
          />
        )}
        contentContainerStyle={{ paddingBottom: 16 }}
      />
    </View>
  );
}
