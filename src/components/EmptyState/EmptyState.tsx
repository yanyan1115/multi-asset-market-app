import React, { useMemo } from 'react';
import { View, Text } from 'react-native';
import { styles as makeStyles } from './styles';
import { useAppTheme } from '../../theme/ThemeProvider';

export function EmptyState(props: { title: string; description?: string }) {
  const { title, description } = props;
  const { colors } = useAppTheme();
  const styles = useMemo(
    () => makeStyles({ text: colors.text, textSecondary: colors.textSecondary }),
    [colors]
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {!!description && <Text style={styles.description}>{description}</Text>}
    </View>
  );
}
