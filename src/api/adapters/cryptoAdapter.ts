import { Asset } from '../../types/asset';
import { CoinGeckoMarketCoin } from '../clients/coinGeckoClient';

export function adaptCoinGeckoMarketCoinToAsset(coin: CoinGeckoMarketCoin): Asset {
  return {
    id: coin.id,
    name: coin.name,
    symbol: coin.symbol.toUpperCase(),
    type: 'crypto',
    price: coin.current_price ?? 0,
    change: coin.price_change_24h ?? 0,
    changePercent: coin.price_change_percentage_24h ?? 0,
    marketCap: coin.market_cap,
    rank: coin.market_cap_rank,
    volume24h: coin.total_volume,
    lastUpdated: coin.last_updated,
    iconUrl: coin.image,
  };
}

export function adaptCoinGeckoMarketListToAssetList(coins: CoinGeckoMarketCoin[]): Asset[] {
  return coins.map(adaptCoinGeckoMarketCoinToAsset);
}
