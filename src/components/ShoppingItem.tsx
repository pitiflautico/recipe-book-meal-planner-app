import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ShoppingItem as ShoppingItemType } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface ShoppingItemProps {
  item: ShoppingItemType;
  onToggle: () => void;
  onRemove?: () => void;
}

export const ShoppingItem: React.FC<ShoppingItemProps> = ({ item, onToggle, onRemove }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
      <TouchableOpacity
        style={styles.checkbox}
        onPress={onToggle}
        activeOpacity={0.7}
      >
        <View style={[
          styles.checkboxInner,
          { borderColor: theme.colors.primary },
          item.isChecked && { backgroundColor: theme.colors.primary }
        ]}>
          {item.isChecked && (
            <Text style={styles.checkmark}>✓</Text>
          )}
        </View>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text
          style={[
            styles.name,
            { color: theme.colors.text },
            item.isChecked && styles.checkedText
          ]}
        >
          {item.name}
        </Text>
        <Text style={[styles.quantity, { color: theme.colors.textSecondary }]}>
          {item.quantity} {item.unit}
        </Text>
      </View>

      {onRemove && (
        <TouchableOpacity
          style={styles.removeButton}
          onPress={onRemove}
          activeOpacity={0.7}
        >
          <Text style={[styles.removeText, { color: theme.colors.error }]}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
  },
  checkbox: {
    marginRight: 12,
  },
  checkboxInner: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  checkedText: {
    textDecorationLine: 'line-through',
    opacity: 0.5,
  },
  quantity: {
    fontSize: 14,
  },
  removeButton: {
    padding: 4,
  },
  removeText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
