export type AssetType = 'stock' | 'crypto';

export interface Asset {
  id: string;
  name: string;
  symbol: string;
  type: AssetType;
  price: number;
  change: number;
  changePercent: number;
  marketCap?: number;
  /** CoinGecko market_cap_rank（数字越小排名越高） */
  rank?: number;
  volume24h?: number;
  lastUpdated?: string;
  /** 用于列表展示的小图标（币种 logo / 股票占位） */
  iconUrl?: string;
}

export type SortOption = 'default' | 'gainers' | 'losers';
