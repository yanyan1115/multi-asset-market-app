import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Asset } from '../../../types/asset';
import { fetchMarketAssets } from '../../../services/assetService';

export function useComparisonAssets() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [crypto, setCrypto] = useState<Asset[]>([]);
  const [stocks, setStocks] = useState<Asset[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, s] = await Promise.all([
        fetchMarketAssets({ type: 'crypto', sort: 'default' }),
        fetchMarketAssets({ type: 'stock', sort: 'default' }),
      ]);
      setCrypto(c.assets);
      setStocks(s.assets);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load assets');
      setCrypto([]);
      setStocks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const all = useMemo(() => {
    // crypto放前面；也可后续加搜索/过滤
    return [...crypto, ...stocks];
  }, [crypto, stocks]);

  return {
    loading,
    error,
    crypto,
    stocks,
    all,
    reload: load,
  };
}
