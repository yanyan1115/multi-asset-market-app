import React, { createContext, useContext } from 'react';
import { useTheme as useThemeState, type ThemeMode } from '../hooks/useTheme';
import { getTheme, type Theme } from './index';

const AppThemeContext = createContext<Theme | null>(null);
const AppThemeDispatchContext = createContext<{
  setThemeMode: (mode: ThemeMode) => void;
  toggle: () => void;
} | null>(null);

export function AppThemeProvider(props: { children: React.ReactNode }) {
  const { mode, setThemeMode, toggle, hydrated } = useThemeState();
  const theme = getTheme(mode);

  // hydrated 之前也渲染一个默认主题，避免 React Navigation / 组件在上下文未就绪时读取 theme 导致崩溃
  // （需要的话可以在 UI 层做 skeleton/占位，而不是直接 return null）
  const resolvedTheme = hydrated ? theme : getTheme('light');

  return (
    <AppThemeContext.Provider value={resolvedTheme}>
      <AppThemeDispatchContext.Provider value={{ setThemeMode, toggle }}>
        {props.children}
      </AppThemeDispatchContext.Provider>
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const theme = useContext(AppThemeContext);
  if (!theme) throw new Error('useAppTheme must be used within an AppThemeProvider');
  return theme;
}

export function useAppThemeDispatch() {
  const dispatch = useContext(AppThemeDispatchContext);
  if (!dispatch) throw new Error('useAppThemeDispatch must be used within an AppThemeProvider');
  return dispatch;
}
