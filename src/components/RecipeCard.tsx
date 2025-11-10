import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Recipe } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface RecipeCardProps {
  recipe: Recipe;
  onPress: () => void;
  onFavoritePress?: () => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onPress, onFavoritePress }) => {
  const { theme } = useTheme();

  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      breakfast: 'Desayuno',
      lunch: 'Comida',
      dinner: 'Cena',
      dessert: 'Postre',
      snack: 'Snack',
    };
    return labels[category] || category;
  };

  const getDifficultyLabel = (difficulty: string) => {
    const labels: Record<string, string> = {
      easy: 'Fácil',
      medium: 'Media',
      hard: 'Difícil',
    };
    return labels[difficulty] || difficulty;
  };

  return (
    <TouchableOpacity
      style={[styles.container, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {recipe.imageUri ? (
        <Image source={{ uri: recipe.imageUri }} style={styles.image} />
      ) : (
        <View style={[styles.imagePlaceholder, { backgroundColor: theme.colors.primary }]}>
          <Text style={[styles.placeholderText, { color: theme.colors.surface }]}>
            {recipe.name.charAt(0).toUpperCase()}
          </Text>
        </View>
      )}

      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.colors.text }]} numberOfLines={1}>
            {recipe.name}
          </Text>
          {onFavoritePress && (
            <TouchableOpacity onPress={onFavoritePress} style={styles.favoriteButton}>
              <Text style={styles.favoriteIcon}>{recipe.isFavorite ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          )}
        </View>

        <Text style={[styles.description, { color: theme.colors.textSecondary }]} numberOfLines={2}>
          {recipe.description}
        </Text>

        <View style={styles.footer}>
          <View style={[styles.badge, { backgroundColor: theme.colors.primary + '20' }]}>
            <Text style={[styles.badgeText, { color: theme.colors.primary }]}>
              {getCategoryLabel(recipe.category)}
            </Text>
          </View>

          <View style={[styles.badge, { backgroundColor: theme.colors.secondary + '20' }]}>
            <Text style={[styles.badgeText, { color: theme.colors.secondary }]}>
              {getDifficultyLabel(recipe.difficulty)}
            </Text>
          </View>

          <Text style={[styles.timeText, { color: theme.colors.textSecondary }]}>
            ⏱️ {recipe.prepTime + recipe.cookTime} min
          </Text>
        </View>

        {recipe.isPremium && (
          <View style={[styles.premiumBadge, { backgroundColor: theme.colors.accent }]}>
            <Text style={styles.premiumText}>⭐ Premium</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
    borderWidth: 1,
  },
  image: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 64,
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  favoriteButton: {
    padding: 4,
  },
  favoriteIcon: {
    fontSize: 24,
  },
  description: {
    fontSize: 14,
    marginBottom: 12,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  timeText: {
    fontSize: 12,
    marginLeft: 'auto',
  },
  premiumBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  premiumText: {
    fontSize: 10,
    fontWeight: 'bold',
  },
});
