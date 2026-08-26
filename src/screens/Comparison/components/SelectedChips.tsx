import React from 'react';
import { View, Text, Pressable } from 'react-native';
import type { Asset } from '../../../types/asset';
import { useAppTheme } from '../../../theme/ThemeProvider';

export function SelectedChips(props: {
  selected: Asset[];
  onRemove: (asset: Asset) => void;
}) {
  const { selected, onRemove } = props;
  const theme = useAppTheme();

  if (!selected.length) return null;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {selected.map((a) => (
        <View
          key={`${a.type}-${a.id}`}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: 999,
            backgroundColor: theme.colors.card,
            borderWidth: 1,
            borderColor: theme.colors.border,
          }}
        >
          <Text style={{ color: theme.colors.text, fontWeight: '600' }}>{a.symbol}</Text>
          <Pressable onPress={() => onRemove(a)} hitSlop={10}>
            <Text style={{ color: theme.colors.textSecondary, marginLeft: 8, fontWeight: '700' }}>
              ×
            </Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}
