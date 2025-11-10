import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, Recipe } from '../../types';
import { useTheme } from '../../contexts/ThemeContext';
import { IngredientList } from '../../components/IngredientList';
import { StepList } from '../../components/StepList';
import { RecipeManager } from '../../services/recipeManager';

type RecipeDetailRouteProp = RouteProp<RootStackParamList, 'RecipeDetail'>;
type RecipeDetailNavigationProp = StackNavigationProp<RootStackParamList, 'RecipeDetail'>;

const RecipeDetailScreen: React.FC = () => {
  const route = useRoute<RecipeDetailRouteProp>();
  const navigation = useNavigation<RecipeDetailNavigationProp>();
  const { theme } = useTheme();
  const [recipe, setRecipe] = useState<Recipe | null>(null);

  useEffect(() => {
    loadRecipe();
  }, [route.params.recipeId]);

  const loadRecipe = async () => {
    const loadedRecipe = await RecipeManager.getRecipeById(route.params.recipeId);
    setRecipe(loadedRecipe);
  };

  const handleEdit = () => {
    if (recipe) {
      navigation.navigate('RecipeForm', { recipeId: recipe.id });
    }
  };

  const handleDelete = () => {
    Alert.alert(
      'Eliminar receta',
      '¿Estás seguro de que deseas eliminar esta receta?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            if (recipe) {
              await RecipeManager.deleteRecipe(recipe.id);
              navigation.goBack();
            }
          },
        },
      ]
    );
  };

  const handleToggleFavorite = async () => {
    if (recipe) {
      await RecipeManager.toggleFavorite(recipe.id);
      await loadRecipe();
    }
  };

  if (!recipe) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, { color: theme.colors.textSecondary }]}>
            Cargando receta...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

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
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView>
        {recipe.imageUri ? (
          <Image source={{ uri: recipe.imageUri }} style={styles.image} />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.placeholderText}>
              {recipe.name.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}

        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={[styles.title, { color: theme.colors.text }]}>{recipe.name}</Text>
              <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
                {recipe.description}
              </Text>
            </View>
            <TouchableOpacity onPress={handleToggleFavorite} style={styles.favoriteButton}>
              <Text style={styles.favoriteIcon}>{recipe.isFavorite ? '❤️' : '🤍'}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.infoContainer}>
            <View style={[styles.infoBadge, { backgroundColor: theme.colors.primary + '20' }]}>
              <Text style={[styles.infoBadgeText, { color: theme.colors.primary }]}>
                {getCategoryLabel(recipe.category)}
              </Text>
            </View>

            <View style={[styles.infoBadge, { backgroundColor: theme.colors.secondary + '20' }]}>
              <Text style={[styles.infoBadgeText, { color: theme.colors.secondary }]}>
                {getDifficultyLabel(recipe.difficulty)}
              </Text>
            </View>

            <View style={[styles.infoBadge, { backgroundColor: theme.colors.accent + '20' }]}>
              <Text style={[styles.infoBadgeText, { color: theme.colors.text }]}>
                ⏱️ {recipe.prepTime + recipe.cookTime} min
              </Text>
            </View>

            <View style={[styles.infoBadge, { backgroundColor: theme.colors.success + '20' }]}>
              <Text style={[styles.infoBadgeText, { color: theme.colors.success }]}>
                👥 {recipe.servings} porciones
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <IngredientList ingredients={recipe.ingredients} />

          <View style={styles.divider} />

          <StepList steps={recipe.steps} />

          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.colors.primary }]}
              onPress={handleEdit}
            >
              <Text style={styles.buttonText}>✏️ Editar</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: theme.colors.error }]}
              onPress={handleDelete}
            >
              <Text style={styles.buttonText}>🗑️ Eliminar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
  },
  image: {
    width: '100%',
    height: 300,
    resizeMode: 'cover',
  },
  imagePlaceholder: {
    width: '100%',
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 96,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
  },
  favoriteButton: {
    padding: 8,
  },
  favoriteIcon: {
    fontSize: 32,
  },
  infoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 24,
  },
  infoBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  infoBadgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 24,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 32,
    marginBottom: 24,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default RecipeDetailScreen;
