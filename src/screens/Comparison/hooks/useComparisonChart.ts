import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Asset } from '../../../types/asset';
import { fetchAssetMarketChart } from '../../../services/assetService';
import { alignSeriesToMinLength, normalizeToBase100 } from '../../../utils/normalize';

export type TimeRange = '1D' | '1W' | '1M';

function rangeToDays(range: TimeRange): 1 | 7 | 30 {
  if (range === '1D') return 1;
  if (range === '1W') return 7;
  return 30;
}

export type ComparisonSeries = {
  key: string;
  asset: Asset;
  raw: number[];
  normalized: number[];
};

export function useComparisonChart(params: { selected: Asset[]; range: TimeRange }) {
  const { selected, range } = params;

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [series, setSeries] = useState<ComparisonSeries[]>([]);

  const canCompare = selected.length >= 2;

  const load = useCallback(async () => {
    if (!canCompare) {
      setSeries([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const days = rangeToDays(range);

      const results = await Promise.all(
        selected.map(async (asset) => {
          const data = await fetchAssetMarketChart({
            assetType: asset.type,
            assetId: asset.id,
            days,
          });
          const raw = (data.prices ?? []).map((p) => p[1]).filter((x) => Number.isFinite(x));
          return {
            key: `${asset.type}-${asset.id}`,
            asset,
            raw,
          };
        })
      );

      // 归一化（各自首点=100）
      const normalizedList = results.map((r) => normalizeToBase100(r.raw));

      // 对齐（用“最短长度”策略：避免不同资产采样点数不同导致错位）
      const aligned = alignSeriesToMinLength(normalizedList);

      const merged: ComparisonSeries[] = results.map((r, idx) => ({
        key: r.key,
        asset: r.asset,
        raw: r.raw,
        normalized: aligned[idx],
      }));

      setSeries(merged);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load comparison chart');
      setSeries([]);
    } finally {
      setLoading(false);
    }
  }, [canCompare, range, selected]);

  useEffect(() => {
    load();
  }, [load]);

  const insight = useMemo(() => {
    // 体现“不同资产如何比较”的思考：
    // 1) 归一化解决量纲差异
    // 2) 采用相同时间区间与相同采样点数（截断到最短）避免对齐偏差
    // 3) 如果用户需要更严谨，可升级为按时间戳插值对齐
    return {
      normalization: '以选定区间首个价格点为100进行归一化，比较相对涨跌幅而非绝对价格。',
      alignment: '对齐策略采用“截断到所有资产序列的最短长度”，确保同一相对时间位置的点可比较。',
    };
  }, []);

  return {
    loading,
    error,
    canCompare,
    series,
    reload: load,
    insight,
  };
}
