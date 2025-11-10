import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { Step } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface StepListProps {
  steps: Step[];
}

export const StepList: React.FC<StepListProps> = ({ steps }) => {
  const { theme } = useTheme();

  const sortedSteps = [...steps].sort((a, b) => a.order - b.order);

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Instrucciones</Text>
      <FlatList
        data={sortedSteps}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View style={[styles.stepNumber, { backgroundColor: theme.colors.secondary }]}>
              <Text style={[styles.stepNumberText, { color: theme.colors.surface }]}>
                {item.order}
              </Text>
            </View>
            <Text style={[styles.itemText, { color: theme.colors.text }]}>
              {item.description}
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
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stepNumberText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  itemText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 24,
  },
});
