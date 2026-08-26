import { useEffect, useMemo, useState } from 'react';
import { getJson, setJson } from '../services/storageService';
import type { Asset, AssetType } from '../types/asset';

export type WatchlistItem = {
  id: string;
  type: AssetType;
};

const STORAGE_KEY = 'watchlist:v1';

/**
 * 简单的全局 store（无第三方状态库）：
 * - useWatchlistStore() 在任意页面调用时，都会共享同一份 items
 * - 这样 Markets/Watchlist 两个页面的星标状态才能实时同步
 */
let globalState: {
  items: WatchlistItem[];
  hydrated: boolean;
  lastUpdated: Date | null;
} = {
  items: [],
  hydrated: false,
  lastUpdated: null,
};

const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // ignore
    }
  });
}

async function hydrateOnce() {
  if (globalState.hydrated) return;
  const saved = await getJson<WatchlistItem[]>(STORAGE_KEY);
  globalState = {
    ...globalState,
    items: saved ?? [],
    hydrated: true,
    lastUpdated: globalState.lastUpdated,
  };
  emit();
}

function persistAsync() {
  if (!globalState.hydrated) return;
  setJson(STORAGE_KEY, globalState.items).catch(() => {
    // ignore
  });
}

export function useWatchlistStore() {
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const onChange = () => setVersion((v) => v + 1);
    listeners.add(onChange);
    hydrateOnce().catch(() => {
      // ignore
    });

    return () => {
      listeners.delete(onChange);
    };
  }, []);

  const items = globalState.items;
  const hydrated = globalState.hydrated;
  const lastUpdated = globalState.lastUpdated;

  const keySet = useMemo(() => {
    // 依赖 version，确保 items 变化后 memo 重新计算
    void version;
    return new Set(items.map((x) => `${x.type}:${x.id}`));
  }, [items, version]);

  function isInWatchlist(assetOrItem: Pick<Asset, 'id' | 'type'>) {
    return keySet.has(`${assetOrItem.type}:${assetOrItem.id}`);
  }

  function setItems(next: WatchlistItem[], opts?: { touchLastUpdated?: boolean }) {
    const touchLastUpdated = opts?.touchLastUpdated ?? true;
    globalState = {
      ...globalState,
      items: next,
      lastUpdated: touchLastUpdated ? new Date() : globalState.lastUpdated,
    };
    persistAsync();
    emit();
  }

  function add(item: WatchlistItem) {
    const key = `${item.type}:${item.id}`;
    if (items.some((x) => `${x.type}:${x.id}` === key)) return;
    setItems([item, ...items], { touchLastUpdated: true });
  }

  function remove(item: WatchlistItem) {
    setItems(items.filter((x) => !(x.id === item.id && x.type === item.type)), { touchLastUpdated: true });
  }

  function toggle(assetOrItem: WatchlistItem) {
    if (isInWatchlist(assetOrItem)) remove(assetOrItem);
    else add(assetOrItem);
  }

  function reorder(next: WatchlistItem[]) {
    // 用于拖拽排序：直接用 next 覆盖当前 items
    // 拖拽排序只改变顺序，不应视为“自选变更”，否则 Watchlist 会误触发重新拉行情/闪白
    setItems(next, { touchLastUpdated: false });
  }

  return {
    hydrated,
    items,
    lastUpdated,
    isInWatchlist,
    add,
    remove,
    toggle,
    reorder,
  };
}
