import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Asset } from '../../../types/asset';
import { useWatchlistStore } from '../../../store/watchlistStore';
import { adaptMockStockListToAssetList, fetchMockStocks } from '../../../api';
import { adaptCoinGeckoMarketListToAssetList, fetchCryptoMarkets } from '../../../api';

type SortType = 'manual' | 'changePercent';

export function useWatchlist() {
  const { hydrated, items, lastUpdated } = useWatchlistStore();

  const [sortType, setSortType] = useState<SortType>('manual');
  const [assets, setAssets] = useState<Asset[]>([]);
  const [marketUpdatedAt, setMarketUpdatedAt] = useState<Date | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async (opts?: { refreshing?: boolean }) => {
      const isRefreshing = opts?.refreshing ?? false;
      if (isRefreshing) {
        setRefreshing(true);
      } else if (!assets.length) {
        // 仅在首次加载（列表为空）时显示骨架屏
        setLoading(true);
      }

      setError(null);

      try {
        if (items.length === 0) {
          setAssets([]);
          return;
        }

        const cryptoIds = items.filter((x) => x.type === 'crypto').map((x) => x.id);
        const stockIds = items.filter((x) => x.type === 'stock').map((x) => x.id);

        const [cryptoAssets, stockAssets] = await Promise.all([
          cryptoIds.length > 0
            ? fetchCryptoMarkets({ ids: cryptoIds, perPage: cryptoIds.length }).then(
                adaptCoinGeckoMarketListToAssetList
              )
            : Promise.resolve([]),
          stockIds.length > 0
            ? fetchMockStocks()
                .then(adaptMockStockListToAssetList)
                .then((list) => list.filter((s) => stockIds.includes(s.id)))
            : Promise.resolve([]),
        ]);

        const merged = [...cryptoAssets, ...stockAssets];

        const map = new Map(merged.map((a) => [`${a.type}:${a.id}`, a] as const));
        const manualOrdered = items
          .map((it) => map.get(`${it.type}:${it.id}`))
          .filter(Boolean) as Asset[];

        const ordered =
          sortType === 'changePercent'
            ? [...manualOrdered].sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0))
            : manualOrdered;

        setAssets(ordered);
        // “最近行情更新时间”：仅在拉取行情成功后更新
        setMarketUpdatedAt(new Date());
      } catch (e: any) {
        setError(e?.message ?? 'Network error');
      } finally {
        if (isRefreshing) setRefreshing(false);
        else setLoading(false);
      }
    },
    [items, sortType]
  );

  useEffect(() => {
    if (!hydrated) return;
    load();
    // 注意：不要依赖 lastUpdated。lastUpdated 代表“自选增删”的变更时间；
    // 拖拽排序只改变顺序，不应触发重新拉行情。
  }, [hydrated, load]);

  const empty = useMemo(() => hydrated && items.length === 0, [hydrated, items.length]);

  return {
    hydrated,
    items,
    assets,
    loading,
    error,
    refreshing,
    sortType,
    setSortType,
    // 自选变更时间（watchlistStore 维护）
    lastUpdated,
    // 行情更新时间（本 hook 维护：仅在刷新成功后变更）
    marketUpdatedAt,
    empty,
    reload: () => load(),
    refresh: () => load({ refreshing: true }),
  };
}
