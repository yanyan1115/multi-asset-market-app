import type { Asset } from '../types/asset';

export type RootTabParamList = {
  Markets: undefined;
  Watchlist: undefined;
  Comparison: undefined;
  Settings: undefined;
};

export type RootStackParamList = {
  RootTabs: undefined;
  AssetDetail: { asset: Asset };
};
