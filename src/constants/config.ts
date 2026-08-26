export const APP_CONFIG = {
  dataSources: {
    crypto: {
      name: 'CoinGecko',
      baseUrl: 'https://api.coingecko.com/api/v3',
    },
    stocks: {
      name: 'Mock (MVP)',
    },
  },
} as const;
