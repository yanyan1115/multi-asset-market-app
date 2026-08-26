import { useCallback, useEffect, useState } from 'react';
import { getJson, setJson } from '../services/storageService';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'theme:mode:v1';

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>('dark');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    (async () => {
      const saved = await getJson<ThemeMode>(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light') setMode(saved);
      setHydrated(true);
    })();
  }, []);

  const setThemeMode = useCallback((next: ThemeMode) => {
    setMode(next);
    setJson(STORAGE_KEY, next).catch(() => {
      // ignore
    });
  }, []);

  return {
    hydrated,
    mode,
    setThemeMode,
    toggle: () => setThemeMode(mode === 'dark' ? 'light' : 'dark'),
  };
}
