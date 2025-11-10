import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Modal,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PlannedMeal, Recipe, MealType } from '../../types';
import { useTheme } from '../../contexts/ThemeContext';
import { AdBanner } from '../../components/AdBanner';
import { PlannerManager } from '../../services/plannerManager';
import { RecipeManager } from '../../services/recipeManager';
import { AdsManager } from '../../services/adsManager';

interface DayPlan {
  date: string;
  dayName: string;
  meals: {
    breakfast?: PlannedMeal;
    lunch?: PlannedMeal;
    dinner?: PlannedMeal;
  };
}

const PlannerScreen: React.FC = () => {
  const { theme } = useTheme();
  const [weekStart, setWeekStart] = useState(getMonday(new Date()));
  const [weekPlan, setWeekPlan] = useState<DayPlan[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [showRecipePicker, setShowRecipePicker] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; mealType: MealType } | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadWeekPlan();
      loadRecipes();
    }, [weekStart])
  );

  function getMonday(date: Date): Date {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    return new Date(d.setDate(diff));
  }

  function formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  function getDayName(date: Date): string {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return days[date.getDay()];
  }

  const loadWeekPlan = async () => {
    const week: DayPlan[] = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date(weekStart);
      date.setDate(weekStart.getDate() + i);
      const dateStr = formatDate(date);

      const meals = await PlannerManager.getMealsByDate(dateStr);

      const dayPlan: DayPlan = {
        date: dateStr,
        dayName: getDayName(date),
        meals: {
          breakfast: meals.find(m => m.mealType === 'breakfast'),
          lunch: meals.find(m => m.mealType === 'lunch'),
          dinner: meals.find(m => m.mealType === 'dinner'),
        },
      };

      week.push(dayPlan);
    }

    setWeekPlan(week);
  };

  const loadRecipes = async () => {
    const allRecipes = await RecipeManager.getAllRecipes();
    setRecipes(allRecipes);
  };

  const handlePreviousWeek = () => {
    const newStart = new Date(weekStart);
    newStart.setDate(newStart.getDate() - 7);
    setWeekStart(newStart);
  };

  const handleNextWeek = () => {
    const newStart = new Date(weekStart);
    newStart.setDate(newStart.getDate() + 7);
    setWeekStart(newStart);
  };

  const handleMealSlotPress = (date: string, mealType: MealType) => {
    setSelectedSlot({ date, mealType });
    setShowRecipePicker(true);
  };

  const handleRecipeSelect = async (recipe: Recipe) => {
    if (!selectedSlot) return;

    await PlannerManager.addPlannedMeal(
      recipe.id,
      selectedSlot.date,
      selectedSlot.mealType
    );

    setShowRecipePicker(false);
    setSelectedSlot(null);
    await loadWeekPlan();
  };

  const handleRemoveMeal = async (mealId: string) => {
    await PlannerManager.removePlannedMeal(mealId);
    await loadWeekPlan();
  };

  const handleGenerateShoppingList = async () => {
    const endDate = new Date(weekStart);
    endDate.setDate(endDate.getDate() + 6);

    const startDateStr = formatDate(weekStart);
    const endDateStr = formatDate(endDate);

    const shoppingList = await PlannerManager.generateShoppingList(startDateStr, endDateStr);

    if (shoppingList.length === 0) {
      Alert.alert('Info', 'No hay recetas planificadas para esta semana');
      return;
    }

    // Show interstitial ad
    await AdsManager.showInterstitial();

    Alert.alert(
      'Lista de compras generada',
      `Se agregaron ${shoppingList.length} ingredientes a tu lista de compras`,
      [{ text: 'OK' }]
    );
  };

  const getRecipeName = (recipeId: string): string => {
    const recipe = recipes.find(r => r.id === recipeId);
    return recipe?.name || 'Receta';
  };

  const getMealTypeLabel = (mealType: MealType): string => {
    const labels: Record<MealType, string> = {
      breakfast: 'Desayuno',
      lunch: 'Comida',
      dinner: 'Cena',
    };
    return labels[mealType];
  };

  const weekStartDate = new Date(weekStart);
  const weekEndDate = new Date(weekStart);
  weekEndDate.setDate(weekEndDate.getDate() + 6);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Planificador</Text>
      </View>

      <View style={styles.weekNavigation}>
        <TouchableOpacity onPress={handlePreviousWeek} style={[styles.navButton, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.navButtonText, { color: theme.colors.primary }]}>← Anterior</Text>
        </TouchableOpacity>

        <Text style={[styles.weekLabel, { color: theme.colors.text }]}>
          {weekStartDate.getDate()}/{weekStartDate.getMonth() + 1} - {weekEndDate.getDate()}/{weekEndDate.getMonth() + 1}
        </Text>

        <TouchableOpacity onPress={handleNextWeek} style={[styles.navButton, { backgroundColor: theme.colors.surface }]}>
          <Text style={[styles.navButtonText, { color: theme.colors.primary }]}>Siguiente →</Text>
        </TouchableOpacity>
      </View>

      <AdBanner />

      <ScrollView style={styles.content}>
        {weekPlan.map(day => (
          <View key={day.date} style={[styles.dayCard, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
            <Text style={[styles.dayTitle, { color: theme.colors.text }]}>
              {day.dayName} {new Date(day.date).getDate()}
            </Text>

            {(['breakfast', 'lunch', 'dinner'] as MealType[]).map(mealType => {
              const meal = day.meals[mealType];

              return (
                <View key={mealType} style={styles.mealSlot}>
                  <Text style={[styles.mealLabel, { color: theme.colors.textSecondary }]}>
                    {getMealTypeLabel(mealType)}
                  </Text>

                  {meal ? (
                    <View style={[styles.mealCard, { backgroundColor: theme.colors.primary + '20' }]}>
                      <Text style={[styles.mealName, { color: theme.colors.text }]} numberOfLines={1}>
                        {getRecipeName(meal.recipeId)}
                      </Text>
                      <TouchableOpacity onPress={() => handleRemoveMeal(meal.id)}>
                        <Text style={[styles.removeText, { color: theme.colors.error }]}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.emptySlot, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
                      onPress={() => handleMealSlotPress(day.date, mealType)}
                    >
                      <Text style={[styles.emptySlotText, { color: theme.colors.textSecondary }]}>
                        + Agregar receta
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              );
            })}
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity
        style={[styles.generateButton, { backgroundColor: theme.colors.secondary }]}
        onPress={handleGenerateShoppingList}
      >
        <Text style={styles.generateButtonText}>🛒 Generar Lista de Compras</Text>
      </TouchableOpacity>

      <Modal
        visible={showRecipePicker}
        animationType="slide"
        transparent
        onRequestClose={() => setShowRecipePicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>Seleccionar Receta</Text>
              <TouchableOpacity onPress={() => setShowRecipePicker(false)}>
                <Text style={[styles.closeButton, { color: theme.colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={recipes}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.recipeItem, { borderBottomColor: theme.colors.border }]}
                  onPress={() => handleRecipeSelect(item)}
                >
                  <Text style={[styles.recipeItemName, { color: theme.colors.text }]}>{item.name}</Text>
                  <Text style={[styles.recipeItemCategory, { color: theme.colors.textSecondary }]}>
                    {item.category}
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  weekNavigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  navButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  navButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  weekLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  dayCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  dayTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  mealSlot: {
    marginBottom: 12,
  },
  mealLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  mealCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
  },
  mealName: {
    fontSize: 16,
    flex: 1,
  },
  removeText: {
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  emptySlot: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  emptySlotText: {
    fontSize: 14,
    textAlign: 'center',
  },
  generateButton: {
    margin: 16,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  generateButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    fontSize: 24,
    padding: 4,
  },
  recipeItem: {
    padding: 16,
    borderBottomWidth: 1,
  },
  recipeItemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  recipeItemCategory: {
    fontSize: 14,
  },
});

export default PlannerScreen;
