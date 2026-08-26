import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { AssetType } from '../../../types/asset';
import { useAppTheme } from '../../../theme/ThemeProvider';
import { styles as makeStyles } from './styles';

export function MarketTabs(props: {
  value: AssetType;
  onChange: (value: AssetType) => void;
}) {
  const { value, onChange } = props;
  const theme = useAppTheme();
  const styles = makeStyles(theme);

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => onChange('stock')}
        style={[styles.tab, value === 'stock' && styles.tabActive]}
      >
        <Text style={[styles.tabText, value === 'stock' && styles.tabTextActive]}>
          Stocks
        </Text>
      </Pressable>
      <Pressable
        onPress={() => onChange('crypto')}
        style={[styles.tab, value === 'crypto' && styles.tabActive]}
      >
        <Text style={[styles.tabText, value === 'crypto' && styles.tabTextActive]}>
          Crypto
        </Text>
      </Pressable>
    </View>
  );
}
