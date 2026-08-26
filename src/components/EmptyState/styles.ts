import { StyleSheet } from 'react-native';

export const styles = (c: { text: string; textSecondary: string }) =>
  StyleSheet.create({
    container: {
      padding: 24,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
      color: c.text,
      marginBottom: 6,
      textAlign: 'center',
    },
    description: {
      fontSize: 14,
      color: c.textSecondary,
      textAlign: 'center',
      lineHeight: 20,
    },
  });
