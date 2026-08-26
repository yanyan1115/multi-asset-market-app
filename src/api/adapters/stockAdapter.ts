import { Asset } from '../../types/asset';
import { MockStockQuote } from '../clients/mockStocksClient';

export function adaptMockStockToAsset(stock: MockStockQuote): Asset {
  return {
    id: stock.id,
    name: stock.name,
    symbol: stock.symbol,
    type: 'stock',
    price: stock.price,
    change: stock.change,
    changePercent: stock.changePercent,
    marketCap: stock.marketCap,
    volume24h: stock.volume,
    // Stocks MVP 先用本地占位（也可以后续接品牌 logo 或用首字母圆形头像）
    iconUrl: undefined,
  };
}

export function adaptMockStockListToAssetList(stocks: MockStockQuote[]): Asset[] {
  return stocks.map(adaptMockStockToAsset);
}
