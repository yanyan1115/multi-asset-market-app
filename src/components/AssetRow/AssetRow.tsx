import React, { useMemo, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import type { Asset } from '../../types/asset';
import { formatCompactCurrency, formatCurrency } from '../../utils/format';
import { PriceChange } from '../PriceChange/PriceChange';
import { styles as makeStyles } from './styles';
import { useAppTheme } from '../../theme/ThemeProvider';

function getFallbackText(asset: Asset) {
  const raw = asset.symbol || asset.name || '';
  return raw.slice(0, 1).toUpperCase();
}

export function AssetRow(props: {
  asset: Asset;
  onPress?: (asset: Asset) => void;
  onLongPress?: () => void;
  delayLongPress?: number;
  disabled?: boolean;
  showStar?: boolean;
  starred?: boolean;
  onToggleStar?: (asset: Asset) => void;
}) {
  const {
    asset,
    onPress,
    onLongPress,
    delayLongPress,
    disabled,
    showStar = false,
    starred = false,
    onToggleStar,
  } = props;
  const { colors } = useAppTheme();
  const [imageError, setImageError] = useState(false);
  const styles = useMemo(
    () =>
      makeStyles({
        border: colors.border,
        backgroundOffset: colors.backgroundOffset,
        textSecondary: colors.textSecondary,
        text: colors.text,
        star: colors.star,
      }),
    [colors]
  );

  return (
    <Pressable
      onPress={() => onPress?.(asset)}
      onLongPress={onLongPress}
      delayLongPress={delayLongPress}
      disabled={disabled}
      style={({ pressed }) => [styles.container, pressed && styles.pressed]}
    >
      <View style={styles.left}>
        {asset.iconUrl && !imageError ? (
          <Image
            source={{ uri: asset.iconUrl }}
            style={styles.icon}
            onError={() => setImageError(true)}
          />
        ) : (
          <View style={styles.iconFallback}>
            <Text style={styles.iconFallbackText}>{getFallbackText(asset)}</Text>
          </View>
        )}

        <View style={styles.leftText}>
          <Text style={styles.name} numberOfLines={1}>
            {asset.name}
          </Text>
          <View style={styles.metaRow}>
            <Text style={styles.metaText} numberOfLines={1} ellipsizeMode="tail">
              {asset.symbol}
            </Text>
          </View>

          {typeof asset.rank === 'number' ? (
            <Text style={styles.metaText} numberOfLines={1} ellipsizeMode="tail">
              #{asset.rank}
            </Text>
          ) : typeof asset.marketCap === 'number' ? (
            <Text style={styles.metaText} numberOfLines={1} ellipsizeMode="tail">
              MC {formatCompactCurrency(asset.marketCap)}
            </Text>
          ) : null}
        </View>
      </View>

      <View style={styles.right}>
        <View style={styles.priceCol}>
          <Text style={styles.price}>{formatCurrency(asset.price)}</Text>
          <PriceChange changePercent={asset.changePercent} />
        </View>
        {showStar && (
          <Pressable hitSlop={10} onPress={() => onToggleStar?.(asset)} style={styles.starButton}>
            <Text style={[styles.star, starred && styles.starActive]}>{starred ? '★' : '☆'}</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}
