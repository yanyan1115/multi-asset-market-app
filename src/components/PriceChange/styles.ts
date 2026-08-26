import { StyleSheet } from 'react-native';

export const styles = (c: { success: string; danger: string }) =>
  StyleSheet.create({
    container: {
      alignItems: 'flex-end',
      marginTop: 2,
    },
    text: {
      fontSize: 14,
      fontWeight: '500',
    },
    up: {
      color: c.success,
    },
    down: {
      color: c.danger,
    },
  });
