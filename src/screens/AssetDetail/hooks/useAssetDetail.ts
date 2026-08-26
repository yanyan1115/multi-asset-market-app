import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Asset } from '../../../types/asset';
import { fetchCryptoMarketChart } from '../../../api/clients/coinGeckoClient';
import { fetchStockMarketChart } from '../../../api/clients/twelveDataClient';
import type { TimeRange } from '../components/TimeRangeSelector';

function rangeToDays(range: TimeRange): 1 | 7 | 30 {
  if (range === '1D') return 1;
  if (range === '1W') return 7;
  return 30;
}

export function useAssetDetail(asset: Asset) {
  const [range, setRange] = useState<TimeRange>('1D');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prices, setPrices] = useState<number[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const days = rangeToDays(range);

      if (asset.type === 'crypto') {
        const data = await fetchCryptoMarketChart({
          id: asset.id,
          days,
        });
        const series = (data.prices ?? []).map((p) => p[1]);
        setPrices(series);
        return;
      }

      if (asset.type === 'stock') {
        const data = await fetchStockMarketChart({
          symbol: asset.symbol,
          days,
        });
        const series = (data.prices ?? []).map((p) => p[1]);
        setPrices(series);
        return;
      }

      setPrices([]);
    } catch (e: any) {
      setError(e?.message ?? 'Failed to load chart');
      setPrices([]);
    } finally {
      setLoading(false);
    }
  }, [asset.id, asset.symbol, asset.type, range]);

  useEffect(() => {
    load();
  }, [load]);

  const chartData = useMemo(() => {
    // svg-charts 需要 number[]
    return prices.filter((x) => Number.isFinite(x));
  }, [prices]);

  return {
    range,
    setRange,
    loading,
    error,
    chartData,
    reload: load,
  };
}
