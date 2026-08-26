import {
  adaptCoinGeckoMarketListToAssetList,
  adaptMockStockListToAssetList,
  fetchCryptoMarketChart,
  fetchCryptoMarkets,
  fetchMockStockMarketChart,
  fetchMockStocks,
} from '../api';
import { Asset, AssetType, SortOption } from '../types/asset';

function sortAssets(list: Asset[], sort: SortOption): Asset[] {
  const arr = [...list];
  if (sort === 'gainers') {
    arr.sort((a, b) => (b.changePercent ?? 0) - (a.changePercent ?? 0));
  } else if (sort === 'losers') {
    arr.sort((a, b) => (a.changePercent ?? 0) - (b.changePercent ?? 0));
  }
  return arr;
}

export async function fetchMarketAssets(params: {
  type: AssetType;
  sort?: SortOption;
}): Promise<{ assets: Asset[]; updatedAt: Date }>
{
  const { type, sort = 'default' } = params;

  try {
    if (type === 'crypto') {
      const coins = await fetchCryptoMarkets({ perPage: 50, page: 1 });
      const assets = adaptCoinGeckoMarketListToAssetList(coins);
      return { assets: sortAssets(assets, sort), updatedAt: new Date() };
    }

    const stocks = await fetchMockStocks();
    const assets = adaptMockStockListToAssetList(stocks);
    return { assets: sortAssets(assets, sort), updatedAt: new Date() };
  } catch (error) {
    console.error(`Failed to fetch ${type} market data:`, error);
    throw new Error(`Failed to load ${type} data. Please try again later.`);
  }
}

export type MarketChartResponse = {
  prices: [number, number][]; // [timestamp, price]
  market_caps: [number, number][];
  total_volumes: [number, number][];
};

export async function fetchAssetMarketChart(params: {
  assetType: AssetType;
  assetId: string;
  days: 1 | 7 | 30;
  vsCurrency?: string;
}): Promise<MarketChartResponse> {
  const { assetType, assetId, days, vsCurrency = 'usd' } = params;

  try {
    if (assetType === 'crypto') {
      return await fetchCryptoMarketChart({
        id: assetId,
        vsCurrency,
        days,
      });
    } else {
      // For stocks, use our mock data generator
      return await fetchMockStockMarketChart({
        id: assetId,
        days,
      });
    }
  } catch (error) {
    console.error(`Failed to fetch ${assetType} chart data:`, error);
    throw new Error(`Failed to load ${assetType} chart data. Please try again later.`);
  }
}
