import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { formatPercent } from '../../utils/format';
import { styles as makeStyles } from './styles';
import { useAppTheme } from '../../theme/ThemeProvider';

export function PriceChange(props: { changePercent: number }) {
  const { changePercent } = props;
  const { colors } = useAppTheme();
  const styles = useMemo(() => makeStyles({ success: colors.success, danger: colors.danger }), [colors]);

  const isUp = changePercent >= 0;
  return (
    <View style={styles.container}>
      <Text style={[styles.text, isUp ? styles.up : styles.down]}>
        {formatPercent(changePercent)}
      </Text>
    </View>
  );
}
