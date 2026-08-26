import React from 'react';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { useAppTheme } from '../theme/ThemeProvider';
import type { RootStackParamList, RootTabParamList } from './types';

import { MarketsScreen } from '../screens/Markets/MarketsScreen';
import { WatchlistScreen } from '../screens/Watchlist/WatchlistScreen';
import { ComparisonScreen } from '../screens/Comparison/ComparisonScreen';
import { SettingsScreen } from '../screens/Settings/SettingsScreen';
import { AssetDetailScreen } from '../screens/AssetDetail/AssetDetailScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

function RootTabs() {
  const appTheme = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: appTheme.colors.text,
        tabBarInactiveTintColor: appTheme.colors.textSecondary,
        tabBarStyle: {
          backgroundColor: appTheme.colors.card,
          borderTopColor: appTheme.colors.border,
        },
        tabBarIcon: ({ color, size, focused }) => {
          const iconName = (() => {
            switch (route.name) {
              case 'Markets':
                return focused ? 'stats-chart' : 'stats-chart-outline';
              case 'Watchlist':
                return focused ? 'star' : 'star-outline';
              case 'Comparison':
                return focused ? 'git-compare' : 'git-compare-outline';
              case 'Settings':
                return focused ? 'settings' : 'settings-outline';
              default:
                return focused ? 'ellipse' : 'ellipse-outline';
            }
          })();

          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Markets" component={MarketsScreen} options={{ title: 'Markets' }} />
      <Tab.Screen name="Watchlist" component={WatchlistScreen} options={{ title: 'Watchlist' }} />
      <Tab.Screen name="Comparison" component={ComparisonScreen} options={{ title: 'Compare' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const appTheme = useAppTheme();

  const navigationTheme =
    appTheme.mode === 'dark'
      ? {
          ...DarkTheme,
          colors: {
            ...DarkTheme.colors,
            background: appTheme.colors.background,
            card: appTheme.colors.card,
            text: appTheme.colors.text,
            border: appTheme.colors.border,
            primary: appTheme.colors.text,
          },
        }
      : {
          ...DefaultTheme,
          colors: {
            ...DefaultTheme.colors,
            background: appTheme.colors.background,
            card: appTheme.colors.card,
            text: appTheme.colors.text,
            border: appTheme.colors.border,
            primary: appTheme.colors.text,
          },
        };

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator>
        <Stack.Screen name="RootTabs" component={RootTabs} options={{ headerShown: false }} />
        <Stack.Screen
          name="AssetDetail"
          component={AssetDetailScreen}
          options={({ route }) => ({
            title: route.params?.asset?.name ?? 'Detail',
          })}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
