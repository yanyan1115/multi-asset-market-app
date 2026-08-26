import axios from 'axios';

const BASE_URL = 'https://api.twelvedata.com';

declare const process: {
  env: {
    EXPO_PUBLIC_TWELVE_DATA_API_KEY?: string;
  };
};

function getApiKey() {
  const apiKey = process.env.EXPO_PUBLIC_TWELVE_DATA_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('Missing EXPO_PUBLIC_TWELVE_DATA_API_KEY');
  }
  return apiKey;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Unknown error';
}

interface TwelveDataTimeSeriesResponse {
  meta: {
    symbol: string;
    interval: string;
    currency: string;
    exchange_timezone: string;
    exchange: string;
    mic_code: string;
    type: string;
  };
  values: Array<{
    datetime: string;
    open: string;
    high: string;
    low: string;
    close: string;
    volume: string;
  }>;
  status: string;
}

/**
 * 获取股票历史数据
 * @param symbol 股票代码 (e.g., 'AAPL')
 * @param days 1=1天(分钟级), 7=1周(小时级), 30=1月(天级)
 */
export async function fetchStockMarketChart(params: {
  symbol: string;
  days: 1 | 7 | 30;
}): Promise<{ prices: [number, number][]; market_caps: any[]; total_volumes: any[] }> {
  const { symbol, days } = params;
  const apiKey = getApiKey();
  
  // 根据时间范围确定参数
  let interval: string, outputSize: number;
  
  if (days === 1) {
    interval = '5min';
    outputSize = 288; // 24h * 60min / 5min = 288 个点
  } else if (days === 7) {
    interval = '1h';
    outputSize = 168; // 7d * 24h = 168 个点
  } else {
    // 30 days
    interval = '1day';
    outputSize = 30;
  }

  try {
    const response = await axios.get<TwelveDataTimeSeriesResponse | any>(`${BASE_URL}/time_series`, {
      params: {
        symbol,
        interval,
        outputsize: outputSize,
        apikey: apiKey,
        order: 'ASC', // 确保时间升序
        // 一些 symbol 可能需要 exchange；先不强制，保持最简
      },
    });

    const data = response.data as any;

    // Twelve Data 出错时一般返回 { status: 'error', code, message }
    if (data?.status === 'error') {
      throw new Error(data?.message || 'Twelve Data error');
    }

    if (!data?.values || !Array.isArray(data.values) || data.values.length === 0) {
      throw new Error('No data returned from Twelve Data API');
    }

    // 转换为 [timestamp, price] 格式，与 CoinGecko 保持一致
    const prices: [number, number][] = data.values.map((item: TwelveDataTimeSeriesResponse['values'][number]) => [
      new Date(item.datetime).getTime(),
      parseFloat(item.close)
    ]);

    // 确保数据按时间升序排列
    prices.sort((a, b) => a[0] - b[0]);

    return {
      prices,
      market_caps: [], // 不需要
      total_volumes: [], // 不需要
    };
  } catch (error) {
    console.error('Error fetching stock market chart:', error);
    throw new Error(`Failed to fetch stock data: ${getErrorMessage(error)}`);
  }
}

// 获取股票实时报价
export async function fetchStockQuote(symbol: string) {
  const apiKey = getApiKey();

  try {
    const response = await axios.get(`${BASE_URL}/quote`, {
      params: {
        symbol,
        apikey: apiKey,
      },
    });

    const data = response.data;
    
    return {
      symbol: data.symbol,
      name: data.name,
      price: parseFloat(data.close),
      change: parseFloat(data.change),
      changePercent: parseFloat(data.percent_change) / 100,
      volume: parseInt(data.volume, 10),
      marketCap: data.market_cap ? parseFloat(data.market_cap) : undefined,
    };
  } catch (error) {
    console.error('Error fetching stock quote:', error);
    throw new Error(`Failed to fetch stock quote: ${getErrorMessage(error)}`);
  }
}
