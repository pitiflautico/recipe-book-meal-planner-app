import { PlannedMeal, ShoppingItem, MealType } from '../types';
import { StorageService, STORAGE_KEYS } from './storage';
import { RecipeManager } from './recipeManager';

export class PlannerManager {
  static async getAllPlannedMeals(): Promise<PlannedMeal[]> {
    const meals = await StorageService.getData<PlannedMeal[]>(STORAGE_KEYS.PLANNED_MEALS);
    return meals || [];
  }

  static async addPlannedMeal(recipeId: string, date: string, mealType: MealType): Promise<PlannedMeal> {
    const meals = await this.getAllPlannedMeals();

    // Remove existing meal for this date and meal type
    const filteredMeals = meals.filter(
      m => !(m.date === date && m.mealType === mealType)
    );

    const newMeal: PlannedMeal = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      recipeId,
      date,
      mealType,
    };

    filteredMeals.push(newMeal);
    await StorageService.saveData(STORAGE_KEYS.PLANNED_MEALS, filteredMeals);
    return newMeal;
  }

  static async removePlannedMeal(id: string): Promise<boolean> {
    const meals = await this.getAllPlannedMeals();
    const filteredMeals = meals.filter(meal => meal.id !== id);

    if (filteredMeals.length === meals.length) return false;

    await StorageService.saveData(STORAGE_KEYS.PLANNED_MEALS, filteredMeals);
    return true;
  }

  static async getMealsByDate(date: string): Promise<PlannedMeal[]> {
    const meals = await this.getAllPlannedMeals();
    return meals.filter(meal => meal.date === date);
  }

  static async getMealsByDateRange(startDate: string, endDate: string): Promise<PlannedMeal[]> {
    const meals = await this.getAllPlannedMeals();
    return meals.filter(meal => meal.date >= startDate && meal.date <= endDate);
  }

  static async clearWeek(startDate: string): Promise<void> {
    const meals = await this.getAllPlannedMeals();
    const endDate = this.getEndOfWeek(startDate);
    const filteredMeals = meals.filter(meal => meal.date < startDate || meal.date > endDate);
    await StorageService.saveData(STORAGE_KEYS.PLANNED_MEALS, filteredMeals);
  }

  private static getEndOfWeek(startDate: string): string {
    const date = new Date(startDate);
    date.setDate(date.getDate() + 6);
    return date.toISOString().split('T')[0];
  }

  static async generateShoppingList(startDate: string, endDate: string): Promise<ShoppingItem[]> {
    const meals = await this.getMealsByDateRange(startDate, endDate);
    const ingredientMap = new Map<string, ShoppingItem>();

    for (const meal of meals) {
      const recipe = await RecipeManager.getRecipeById(meal.recipeId);
      if (!recipe) continue;

      for (const ingredient of recipe.ingredients) {
        const key = `${ingredient.name.toLowerCase()}_${ingredient.unit.toLowerCase()}`;

        if (ingredientMap.has(key)) {
          const existing = ingredientMap.get(key)!;
          const newQuantity = parseFloat(existing.quantity) + parseFloat(ingredient.quantity);
          existing.quantity = newQuantity.toString();
          existing.recipeIds.push(meal.recipeId);
        } else {
          ingredientMap.set(key, {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            name: ingredient.name,
            quantity: ingredient.quantity,
            unit: ingredient.unit,
            category: this.categorizeIngredient(ingredient.name),
            isChecked: false,
            recipeIds: [meal.recipeId],
          });
        }
      }
    }

    const shoppingList = Array.from(ingredientMap.values());
    await StorageService.saveData(STORAGE_KEYS.SHOPPING_LIST, shoppingList);
    return shoppingList;
  }

  private static categorizeIngredient(name: string): string {
    const nameLower = name.toLowerCase();

    const categories: Record<string, string[]> = {
      'Frutas y Verduras': ['tomate', 'cebolla', 'ajo', 'lechuga', 'zanahoria', 'papa', 'manzana', 'plátano', 'limón', 'naranja', 'aguacate', 'pimiento'],
      'Carnes': ['pollo', 'carne', 'cerdo', 'pescado', 'res', 'pavo', 'cordero', 'jamón'],
      'Lácteos': ['leche', 'queso', 'yogurt', 'mantequilla', 'crema', 'nata'],
      'Panadería': ['pan', 'tortilla', 'galleta', 'pastel'],
      'Despensa': ['arroz', 'pasta', 'harina', 'azúcar', 'sal', 'aceite', 'vinagre', 'especias'],
      'Huevos': ['huevo'],
      'Bebidas': ['agua', 'jugo', 'refresco', 'vino', 'cerveza'],
    };

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => nameLower.includes(keyword))) {
        return category;
      }
    }

    return 'Otros';
  }
}
