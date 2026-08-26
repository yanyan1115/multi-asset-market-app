import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Asset, AssetType, SortOption } from '../../../types/asset';
import { fetchMarketAssets } from '../../../services/assetService';

export function useMarkets() {
  const [type, setType] = useState<AssetType>('crypto');
  const [sort, setSort] = useState<SortOption>('default');

  const [assets, setAssets] = useState<Asset[]>([]);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const load = useCallback(
    async (opts?: { refreshing?: boolean }) => {
      const isRefreshing = opts?.refreshing ?? false;
      if (isRefreshing) setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        const res = await fetchMarketAssets({ type, sort });
        setAssets(res.assets);
        setUpdatedAt(res.updatedAt);
      } catch (e: any) {
        setError(e?.message ?? 'Network error');
      } finally {
        if (isRefreshing) setRefreshing(false);
        else setLoading(false);
      }
    },
    [type, sort]
  );

  useEffect(() => {
    load();
  }, [load]);

  const canShowEmpty = useMemo(() => !loading && !error && assets.length === 0, [
    loading,
    error,
    assets.length,
  ]);

  return {
    type,
    setType,
    sort,
    setSort,
    assets,
    updatedAt,
    loading,
    error,
    refreshing,
    reload: () => load(),
    refresh: () => load({ refreshing: true }),
    canShowEmpty,
  };
}
