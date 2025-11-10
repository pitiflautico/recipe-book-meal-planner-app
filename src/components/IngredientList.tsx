import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Ingredient } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface IngredientListProps {
  ingredients: Ingredient[];
}

export const IngredientList: React.FC<IngredientListProps> = ({ ingredients }) => {
  const { theme } = useTheme();

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Ingredientes</Text>
      <FlatList
        data={ingredients}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <View style={[styles.item, { borderColor: theme.colors.border }]}>
            <View style={[styles.bullet, { backgroundColor: theme.colors.primary }]} />
            <Text style={[styles.itemText, { color: theme.colors.text }]}>
              {item.quantity} {item.unit} de {item.name}
            </Text>
          </View>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 12,
  },
  itemText: {
    fontSize: 16,
    flex: 1,
  },
});
