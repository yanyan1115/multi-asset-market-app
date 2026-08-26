import { StyleSheet } from 'react-native';

export const styles = (c: { border: string; skeleton: string }) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    left: {
      flex: 1,
      marginRight: 12,
    },
    right: {
      width: 120,
      alignItems: 'flex-end',
    },
    linePrimary: {
      height: 16,
      width: '55%',
      borderRadius: 8,
      backgroundColor: c.skeleton,
      marginBottom: 8,
    },
    lineSecondary: {
      height: 12,
      width: '35%',
      borderRadius: 6,
      backgroundColor: c.skeleton,
    },
    linePrimarySmall: {
      height: 16,
      width: 90,
      borderRadius: 8,
      backgroundColor: c.skeleton,
      marginBottom: 8,
    },
    lineSecondarySmall: {
      height: 12,
      width: 70,
      borderRadius: 6,
      backgroundColor: c.skeleton,
    },
  });
