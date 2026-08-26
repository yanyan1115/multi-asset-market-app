import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  RefreshControl,
  Pressable,
} from 'react-native';
import DraggableFlatList, { type RenderItemParams } from 'react-native-draggable-flatlist';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAppTheme } from '../../theme/ThemeProvider';
import type { Theme } from '../../theme';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { LoadingSkeleton } from '../../components/LoadingSkeleton/LoadingSkeleton';
import { AssetRow } from '../../components/AssetRow/AssetRow';
import type { Asset } from '../../types/asset';
import type { RootStackParamList } from '../../navigation/types';
import { formatTimeHHmm } from '../../utils/time';
import { useWatchlist } from './hooks/useWatchlist';
import { useWatchlistStore } from '../../store/watchlistStore';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AssetDetail'>;

export function WatchlistScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = getStyles(theme, insets.top);
  const navigation = useNavigation<NavigationProp>();
  const { toggle, isInWatchlist, reorder, items } = useWatchlistStore();
  const {
    assets,
    loading,
    error,
    refreshing,
    refresh,
    reload,
    empty,
    lastUpdated,
    marketUpdatedAt,
    sortType,
    setSortType,
  } = useWatchlist();

  const handleAssetPress = useCallback(
    (asset: any) => navigation.navigate('AssetDetail', { asset }),
    [navigation]
  );

  const renderItem = useCallback(
    ({ item, drag, isActive }: RenderItemParams<Asset>) => (
      <AssetRow
        asset={item}
        onPress={handleAssetPress}
        onLongPress={() => {
          console.log('[Watchlist] onLongPress -> drag', `${item.type}:${item.id}`);
          drag();
        }}
        disabled={isActive || sortType !== 'manual'}
        delayLongPress={120}
        showStar
        starred={isInWatchlist(item)}
        onToggleStar={() => toggle({ id: item.id, type: item.type })}
      />
    ),
    [handleAssetPress, isInWatchlist, toggle, sortType]
  );

  if (loading && !refreshing) {
    return (
      <View style={styles.container}>
        <Header
          updatedAt={marketUpdatedAt}
          theme={theme}
          safeTop={insets.top}
          sortType={sortType}
          onChangeSort={setSortType}
        />
        <LoadingSkeleton rows={8} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Header
          updatedAt={marketUpdatedAt}
          theme={theme}
          safeTop={insets.top}
          sortType={sortType}
          onChangeSort={setSortType}
        />
        <View style={{ paddingTop: 12 }}>
          <EmptyState
            title="Failed to load watchlist"
            description="Pull to refresh or try again"
          />
          <Pressable onPress={reload} style={styles.retryButton}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  if (empty) {
    return (
      <View style={styles.container}>
        <Header
          updatedAt={marketUpdatedAt}
          theme={theme}
          safeTop={insets.top}
          sortType={sortType}
          onChangeSort={setSortType}
        />
        <View style={{ paddingTop: 20 }}>
          <EmptyState
            title="你的自选还是空的"
            description="去 Markets 页面点 ☆ 把资产加入自选。\n建议先加 3-5 个常看的币种。"
          />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Header
        updatedAt={marketUpdatedAt}
        theme={theme}
        safeTop={insets.top}
        sortType={sortType}
        onChangeSort={setSortType}
      />
      <DraggableFlatList
        data={assets}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={renderItem}
        onDragEnd={({ data }) => {
          console.log('[Watchlist] onDragEnd', data.map((a) => `${a.type}:${a.id}`));
          if (sortType !== 'manual') return;

          // 只更新顺序，不触发 watchlist 的 lastUpdated（避免 useWatchlist 误判需要重新拉行情，造成拖拽后“空白刷新”）
          const next = data.map((a) => ({ id: a.id, type: a.type }));
          const sameOrder =
            next.length === items.length &&
            next.every((it, idx) => it.id === items[idx]?.id && it.type === items[idx]?.type);
          if (!sameOrder) {
            reorder(next);
          }
        }}
        activationDistance={2}
        dragItemOverflow
        containerStyle={{ flex: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={theme.colors.textSecondary}
          />
        }
      />
    </View>
  );
}

function Header(props: {
  updatedAt: Date | null;
  theme: Theme;
  safeTop: number;
  sortType: 'manual' | 'changePercent';
  onChangeSort: (t: 'manual' | 'changePercent') => void;
}) {
  const styles = getHeaderStyles(props.theme, props.safeTop);
  const isChange = props.sortType === 'changePercent';

  return (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View>
          <Text style={styles.title}>Watchlist</Text>
          {props.updatedAt && (
            <Text style={styles.updatedAt}>Updated at {formatTimeHHmm(props.updatedAt)}</Text>
          )}
        </View>

        <Pressable
          onPress={() => props.onChangeSort(isChange ? 'manual' : 'changePercent')}
          style={[styles.sortButton, isChange && styles.sortButtonActive]}
        >
          <Text style={[styles.sortButtonText, isChange && styles.sortButtonTextActive]}>
            {isChange ? '按手动顺序' : '按涨幅'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const getStyles = (theme: Theme, safeTop: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
    retryButton: {
      alignSelf: 'center',
      marginTop: 8,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 12,
      backgroundColor: theme.colors.backgroundOffset,
      borderWidth: 1,
      borderColor: theme.colors.border,
    },
    retryText: {
      color: theme.colors.text,
      fontWeight: '600',
    },
  });

const getHeaderStyles = (theme: Theme, safeTop: number) =>
  StyleSheet.create({
    header: {
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.border,
    },
    headerTop: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingBottom: 16,
      paddingTop: Math.max(safeTop, 12),
    },
    title: {
      fontSize: 24,
      fontWeight: '700',
      color: theme.colors.text,
    },
    updatedAt: {
      fontSize: 12,
      color: theme.colors.textSecondary,
      marginTop: 2,
    },
    sortButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: theme.colors.border,
      backgroundColor: theme.colors.backgroundOffset,
      justifyContent: 'center',
      alignItems: 'center',
    },
    sortButtonActive: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    sortButtonText: {
      color: theme.colors.text,
      fontSize: 12,
      fontWeight: '600',
    },
    sortButtonTextActive: {
      color: theme.colors.onPrimary,
    },
  });