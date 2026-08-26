export type MockStockQuote = {
  id: string;
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  marketCap?: number;
  volume?: number;
};

const MOCK_STOCKS: MockStockQuote[] = [
  {
    id: 'aapl',
    symbol: 'AAPL',
    name: 'Apple',
    price: 195.12,
    change: 1.02,
    changePercent: 0.53,
    marketCap: 3000000000000,
    volume: 52000000,
  },
  {
    id: 'msft',
    symbol: 'MSFT',
    name: 'Microsoft',
    price: 425.3,
    change: -2.1,
    changePercent: -0.49,
    marketCap: 3200000000000,
    volume: 28000000,
  },
  {
    id: 'tsla',
    symbol: 'TSLA',
    name: 'Tesla',
    price: 245.8,
    change: 6.2,
    changePercent: 2.59,
    marketCap: 780000000000,
    volume: 105000000,
  },
];

export async function fetchMockStocks() {
  // 模拟网络延迟
  await new Promise((r) => setTimeout(r, 600));
  return MOCK_STOCKS;
}

/**
 * Generates a mock historical price series for a stock.
 * @param basePrice The last price in the series.
 * @param days The number of days to generate data for.
 * @returns An array of [timestamp, price] tuples.
 */
function generateMockPriceSeries(basePrice: number, days: 1 | 7 | 30): [number, number][] {
  const now = Date.now();
  const prices: [number, number][] = [];

  // 确定数据粒度
  const points = days === 1 ? 24 : days * 12; // 1D-每小时, 7/30D-每2小时
  const interval = (days * 24 * 60 * 60 * 1000) / points;

  let currentPrice = basePrice;
  prices.push([now, currentPrice]);

  // 向前回溯生成历史数据点
  for (let i = 1; i < points; i++) {
    const timestamp = now - i * interval;
    // 引入一些随机波动，让走势看起来更真实
    const volatility = (Math.random() - 0.49) * (basePrice * 0.02); // 每次最多2%的波动
    currentPrice -= volatility;
    prices.push([timestamp, currentPrice]);
  }

  // 反转数组，使其按时间顺序排列
  return prices.reverse();
}

export async function fetchMockStockMarketChart(params: {
  id: string;
  days: 1 | 7 | 30;
}) {
  const { id, days } = params;
  const stock = MOCK_STOCKS.find((s) => s.id === id);

  if (!stock) {
    throw new Error(`未找到ID为 ${id} 的模拟股票`);
  }

  // 模拟网络延迟
  await new Promise((r) => setTimeout(r, 300));

  const prices = generateMockPriceSeries(stock.price, days);

  return {
    prices,
    market_caps: [], // 模拟数据不需要这些
    total_volumes: [],
  };
}
