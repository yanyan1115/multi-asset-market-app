import React, { useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  RefreshControl,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AssetRow } from '../../components/AssetRow/AssetRow';
import { EmptyState } from '../../components/EmptyState/EmptyState';
import { LoadingSkeleton } from '../../components/LoadingSkeleton/LoadingSkeleton';
import { MarketTabs } from './components/MarketTabs';
import { useMarkets } from './hooks/useMarkets';
import { useAppTheme } from '../../theme/ThemeProvider';
import type { Theme } from '../../theme';
import type { RootStackParamList } from '../../navigation/types';
import { formatTimeHHmm } from '../../utils/time';
import { useWatchlistStore } from '../../store/watchlistStore';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'AssetDetail'>;

export function MarketsScreen() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const styles = getStyles(theme, insets.top);

  const navigation = useNavigation<NavigationProp>();
  const {
    type,
    setType,
    sort,
    setSort,
    assets,
    updatedAt,
    loading,
    error,
    refreshing,
    refresh,
    reload,
    canShowEmpty,
  } = useMarkets();

  const { isInWatchlist, toggle } = useWatchlistStore();

  const handleAssetPress = useCallback(
    (asset: any) => {
      navigation.navigate('AssetDetail', { asset });
    },
    [navigation]
  );

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.title}>Markets</Text>
        {updatedAt && (
          <Text style={styles.updatedAt}>Updated at {formatTimeHHmm(updatedAt)}</Text>
        )}
      </View>
      <MarketTabs value={type} onChange={setType} />
      <View style={styles.sortContainer}>
        <SortButton
          label="Gainers"
          active={sort === 'gainers'}
          onPress={() => setSort(sort === 'gainers' ? 'default' : 'gainers')}
          theme={theme}
        />
        <SortButton
          label="Losers"
          active={sort === 'losers'}
          onPress={() => setSort(sort === 'losers' ? 'default' : 'losers')}
          theme={theme}
        />
      </View>
    </View>
  );

  const renderContent = () => {
    if (loading && !refreshing) {
      return <LoadingSkeleton rows={10} />;
    }

    if (error) {
      return (
        <View style={styles.errorWrap}>
          <EmptyState
            title="Failed to load data"
            description="Please check your connection and try again"
          />
          <Pressable onPress={reload} style={styles.retryButton}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      );
    }

    if (canShowEmpty) {
      return <EmptyState title="No assets found" />;
    }

    return (
      <FlatList
        data={assets}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        renderItem={({ item }) => (
          <AssetRow
            asset={item}
            onPress={handleAssetPress}
            showStar
            starred={isInWatchlist(item)}
            onToggleStar={() => toggle({ id: item.id, type: item.type })}
          />
        )}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={theme.colors.textSecondary}
          />
        }
      />
    );
  };

  return (
    <View style={styles.container}>
      {renderHeader()}
      {renderContent()}
    </View>
  );
}

function SortButton(props: { label: string; active: boolean; onPress: () => void; theme: Theme }) {
  const { label, active, onPress, theme } = props;
  const styles = getSortButtonStyles(theme);
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.sortButton, active && styles.sortButtonActive]}
    >
      <Text style={[styles.sortButtonText, active && styles.sortButtonTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const getStyles = (theme: Theme, safeTop: number) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.colors.background,
    },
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
    },
    sortContainer: {
      flexDirection: 'row',
      paddingHorizontal: 16,
      marginTop: 8,
      gap: 8,
    },
    errorWrap: {
      paddingTop: 12,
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

const getSortButtonStyles = (theme: Theme) =>
  StyleSheet.create({
    sortButton: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 12,
      backgroundColor: theme.colors.card,
    },
    sortButtonActive: {
      backgroundColor: theme.colors.backgroundOffset,
    },
    sortButtonText: {
      color: theme.colors.textSecondary,
      fontSize: 12,
      fontWeight: '500',
    },
    sortButtonTextActive: {
      color: theme.colors.text,
    },
  });