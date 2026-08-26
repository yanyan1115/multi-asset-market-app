import React, { useMemo } from 'react';
import { View } from 'react-native';
import { styles as makeStyles } from './styles';
import { useAppTheme } from '../../theme/ThemeProvider';

export function LoadingSkeleton(props: { rows?: number }) {
  const { colors } = useAppTheme();
  const styles = useMemo(() => makeStyles({ border: colors.border, skeleton: colors.skeleton }), [colors]);

  const rows = props.rows ?? 10;
  return (
    <View>
      {Array.from({ length: rows }).map((_, idx) => (
        <View key={idx} style={styles.row}>
          <View style={styles.left}>
            <View style={styles.linePrimary} />
            <View style={styles.lineSecondary} />
          </View>
          <View style={styles.right}>
            <View style={styles.linePrimarySmall} />
            <View style={styles.lineSecondarySmall} />
          </View>
        </View>
      ))}
    </View>
  );
}
