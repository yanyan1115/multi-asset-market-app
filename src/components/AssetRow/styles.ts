import { StyleSheet } from 'react-native';

export const styles = (c: {
  border: string;
  backgroundOffset: string;
  textSecondary: string;
  text: string;
  star: string;
}) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: 16,
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
    pressed: {
      backgroundColor: c.backgroundOffset,
    },
    left: {
      flex: 1,
      marginRight: 12,
      flexDirection: 'row',
      alignItems: 'center',
    },
    icon: {
      width: 24,
      height: 24,
      borderRadius: 12,
      marginRight: 10,
    },
    iconFallback: {
      width: 24,
      height: 24,
      borderRadius: 12,
      marginRight: 10,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: c.border,
      backgroundColor: c.backgroundOffset,
    },
    iconFallbackText: {
      fontSize: 11,
      fontWeight: '800',
      color: c.textSecondary,
    },
    leftText: {
      flex: 1,
      minWidth: 0,
    },
    right: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    starButton: {
      marginLeft: 12,
      paddingVertical: 2,
    },
    star: {
      fontSize: 20,
      color: c.textSecondary,
    },
    starActive: {
      color: c.star,
    },
    priceCol: {
      alignItems: 'flex-end',
      flexShrink: 0,
      minWidth: 92,
    },
    name: {
      fontSize: 16,
      fontWeight: '600',
      color: c.text,
    },
    metaRow: {
      marginTop: 2,
    },
    metaText: {
      fontSize: 14,
      color: c.textSecondary,
    },
    price: {
      fontSize: 16,
      fontWeight: '500',
      color: c.text,
      marginBottom: 2,
    },
  });
