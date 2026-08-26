import { useCallback, useMemo, useState } from 'react';
import type { Asset } from '../../../types/asset';

const MAX_SELECTED = 3;

export function useComparisonSelection() {
  const [selected, setSelected] = useState<Asset[]>([]);

  const isSelected = useCallback(
    (asset: Asset) => selected.some((a) => a.id === asset.id && a.type === asset.type),
    [selected]
  );

  const canSelectMore = useMemo(() => selected.length < MAX_SELECTED, [selected.length]);

  const toggleSelect = useCallback(
    (asset: Asset) => {
      setSelected((prev) => {
        const exists = prev.some((a) => a.id === asset.id && a.type === asset.type);
        if (exists) return prev.filter((a) => !(a.id === asset.id && a.type === asset.type));
        if (prev.length >= MAX_SELECTED) return prev;
        return [...prev, asset];
      });
    },
    [setSelected]
  );

  const remove = useCallback(
    (asset: Asset) => setSelected((prev) => prev.filter((a) => !(a.id === asset.id && a.type === asset.type))),
    []
  );

  const clear = useCallback(() => setSelected([]), []);

  return {
    selected,
    isSelected,
    canSelectMore,
    toggleSelect,
    remove,
    clear,
    maxSelected: MAX_SELECTED,
  };
}
