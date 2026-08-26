import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useAppTheme } from '../../../theme/ThemeProvider';
import { styles as makeStyles } from './styles';

export type TimeRange = '1D' | '1W' | '1M';

export function TimeRangeSelector(props: {
  value: TimeRange;
  onChange: (value: TimeRange) => void;
}) {
  const { value, onChange } = props;
  const theme = useAppTheme();
  const styles = makeStyles(theme);

  return (
    <View style={styles.container}>
      {(['1D', '1W', '1M'] as const).map((r) => {
        const active = r === value;
        return (
          <Pressable
            key={r}
            onPress={() => onChange(r)}
            style={[styles.tab, active && styles.tabActive]}
          >
            <Text style={[styles.tabText, active && styles.tabTextActive]}>
              {r}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
