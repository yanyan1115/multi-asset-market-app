import axios from 'axios';
import { APP_CONFIG } from '../../constants/config';

export const coinGeckoHttp = axios.create({
  baseURL: APP_CONFIG.dataSources.crypto.baseUrl,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

export type CoinGeckoMarketCoin = {
  id: string;
  symbol: string;
  name: string;
  image?: string;
  /** CoinGecko: market_cap_rank（数字越小排名越高） */
  market_cap_rank?: number;
  current_price: number;
  market_cap?: number;
  total_volume?: number;
  price_change_24h?: number;
  price_change_percentage_24h?: number;
  last_updated?: string;
};

export async function fetchCryptoMarkets(params?: {
  vsCurrency?: string;
  perPage?: number;
  page?: number;
  /**
   * CoinGecko 支持用 ids 逗号分隔来精确查询指定币种。
   * 这能避免 Watchlist 场景下“只拉前 N 个市值币，收藏币不在返回列表里”的问题。
   */
  ids?: string[];
  order?:
    | 'market_cap_desc'
    | 'market_cap_asc'
    | 'volume_desc'
    | 'volume_asc'
    | 'id_asc'
    | 'id_desc';
}) {
  const {
    vsCurrency = 'usd',
    perPage = 50,
    page = 1,
    order = 'market_cap_desc',
    ids,
  } = params ?? {};

  const res = await coinGeckoHttp.get<CoinGeckoMarketCoin[]>('/coins/markets', {
    params: {
      vs_currency: vsCurrency,
      order,
      per_page: perPage,
      page,
      sparkline: false,
      price_change_percentage: '24h',
      ...(ids && ids.length > 0 ? { ids: ids.join(',') } : null),
    },
  });

  return res.data;
}

export type CoinGeckoMarketChartResponse = {
  prices: [number, number][]; // [timestamp, price]
  market_caps: [number, number][];
  total_volumes: [number, number][];
};

export async function fetchCryptoMarketChart(params: {
  id: string;
  vsCurrency?: string;
  days: 1 | 7 | 30;
}) {
  const { id, vsCurrency = 'usd', days } = params;
  const res = await coinGeckoHttp.get<CoinGeckoMarketChartResponse>(
    `/coins/${id}/market_chart`,
    {
      params: {
        vs_currency: vsCurrency,
        days,
      },
    }
  );
  return res.data;
}
