import { Recipe } from '../types';
import { StorageService, STORAGE_KEYS } from './storage';

export class RecipeManager {
  static async getAllRecipes(): Promise<Recipe[]> {
    const recipes = await StorageService.getData<Recipe[]>(STORAGE_KEYS.RECIPES);
    return recipes || [];
  }

  static async getRecipeById(id: string): Promise<Recipe | null> {
    const recipes = await this.getAllRecipes();
    return recipes.find(recipe => recipe.id === id) || null;
  }

  static async createRecipe(recipe: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>): Promise<Recipe> {
    const recipes = await this.getAllRecipes();
    const newRecipe: Recipe = {
      ...recipe,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    recipes.push(newRecipe);
    await StorageService.saveData(STORAGE_KEYS.RECIPES, recipes);
    return newRecipe;
  }

  static async updateRecipe(id: string, updates: Partial<Recipe>): Promise<Recipe | null> {
    const recipes = await this.getAllRecipes();
    const index = recipes.findIndex(recipe => recipe.id === id);

    if (index === -1) return null;

    recipes[index] = {
      ...recipes[index],
      ...updates,
      id: recipes[index].id,
      createdAt: recipes[index].createdAt,
      updatedAt: new Date().toISOString(),
    };

    await StorageService.saveData(STORAGE_KEYS.RECIPES, recipes);
    return recipes[index];
  }

  static async deleteRecipe(id: string): Promise<boolean> {
    const recipes = await this.getAllRecipes();
    const filteredRecipes = recipes.filter(recipe => recipe.id !== id);

    if (filteredRecipes.length === recipes.length) return false;

    await StorageService.saveData(STORAGE_KEYS.RECIPES, filteredRecipes);
    return true;
  }

  static async toggleFavorite(id: string): Promise<Recipe | null> {
    const recipe = await this.getRecipeById(id);
    if (!recipe) return null;

    return this.updateRecipe(id, { isFavorite: !recipe.isFavorite });
  }

  static async searchRecipes(query: string): Promise<Recipe[]> {
    const recipes = await this.getAllRecipes();
    const lowercaseQuery = query.toLowerCase();

    return recipes.filter(recipe =>
      recipe.name.toLowerCase().includes(lowercaseQuery) ||
      recipe.description.toLowerCase().includes(lowercaseQuery) ||
      recipe.category.toLowerCase().includes(lowercaseQuery)
    );
  }

  static async getRecipesByCategory(category: string): Promise<Recipe[]> {
    const recipes = await this.getAllRecipes();
    return recipes.filter(recipe => recipe.category === category);
  }

  static async getFavoriteRecipes(): Promise<Recipe[]> {
    const recipes = await this.getAllRecipes();
    return recipes.filter(recipe => recipe.isFavorite);
  }

  static async exportRecipes(): Promise<string> {
    const recipes = await this.getAllRecipes();
    return JSON.stringify(recipes, null, 2);
  }

  static async importRecipes(jsonData: string): Promise<number> {
    try {
      const importedRecipes: Recipe[] = JSON.parse(jsonData);
      const existingRecipes = await this.getAllRecipes();

      // Merge recipes, avoiding duplicates by ID
      const existingIds = new Set(existingRecipes.map(r => r.id));
      const newRecipes = importedRecipes.filter(r => !existingIds.has(r.id));

      const allRecipes = [...existingRecipes, ...newRecipes];
      await StorageService.saveData(STORAGE_KEYS.RECIPES, allRecipes);

      return newRecipes.length;
    } catch (error) {
      console.error('Error importing recipes:', error);
      throw new Error('Invalid recipe data format');
    }
  }

  static async addSampleRecipes(): Promise<void> {
    const existingRecipes = await this.getAllRecipes();
    if (existingRecipes.length > 0) return; // Don't add if recipes already exist

    const sampleRecipes: Omit<Recipe, 'id' | 'createdAt' | 'updatedAt'>[] = [
      {
        name: 'Pancakes Clásicos',
        description: 'Deliciosos pancakes esponjosos perfectos para el desayuno',
        ingredients: [
          { id: '1', name: 'Harina', quantity: '2', unit: 'tazas' },
          { id: '2', name: 'Leche', quantity: '1.5', unit: 'tazas' },
          { id: '3', name: 'Huevo', quantity: '2', unit: 'unidades' },
          { id: '4', name: 'Azúcar', quantity: '2', unit: 'cucharadas' },
          { id: '5', name: 'Polvo de hornear', quantity: '2', unit: 'cucharaditas' },
        ],
        steps: [
          { id: '1', order: 1, description: 'Mezclar los ingredientes secos en un bowl' },
          { id: '2', order: 2, description: 'Batir los huevos con la leche' },
          { id: '3', order: 3, description: 'Combinar húmedos y secos hasta integrar' },
          { id: '4', order: 4, description: 'Cocinar en sartén caliente hasta dorar' },
        ],
        category: 'breakfast',
        difficulty: 'easy',
        prepTime: 10,
        cookTime: 15,
        servings: 4,
        isFavorite: false,
      },
      {
        name: 'Pasta con Tomate',
        description: 'Pasta italiana con salsa de tomate casera',
        ingredients: [
          { id: '1', name: 'Pasta', quantity: '400', unit: 'gramos' },
          { id: '2', name: 'Tomates', quantity: '6', unit: 'unidades' },
          { id: '3', name: 'Ajo', quantity: '3', unit: 'dientes' },
          { id: '4', name: 'Albahaca', quantity: '1', unit: 'manojo' },
          { id: '5', name: 'Aceite de oliva', quantity: '3', unit: 'cucharadas' },
        ],
        steps: [
          { id: '1', order: 1, description: 'Hervir agua con sal para la pasta' },
          { id: '2', order: 2, description: 'Cocinar la pasta según instrucciones' },
          { id: '3', order: 3, description: 'Sofreír ajo en aceite de oliva' },
          { id: '4', order: 4, description: 'Agregar tomates triturados y cocinar 15 min' },
          { id: '5', order: 5, description: 'Mezclar pasta con salsa y albahaca' },
        ],
        category: 'lunch',
        difficulty: 'easy',
        prepTime: 15,
        cookTime: 25,
        servings: 4,
        isFavorite: false,
      },
      {
        name: 'Brownies de Chocolate',
        description: 'Brownies húmedos y chocolatosos',
        ingredients: [
          { id: '1', name: 'Chocolate', quantity: '200', unit: 'gramos' },
          { id: '2', name: 'Mantequilla', quantity: '150', unit: 'gramos' },
          { id: '3', name: 'Huevos', quantity: '3', unit: 'unidades' },
          { id: '4', name: 'Azúcar', quantity: '1', unit: 'taza' },
          { id: '5', name: 'Harina', quantity: '0.75', unit: 'tazas' },
        ],
        steps: [
          { id: '1', order: 1, description: 'Derretir chocolate con mantequilla' },
          { id: '2', order: 2, description: 'Batir huevos con azúcar' },
          { id: '3', order: 3, description: 'Mezclar chocolate con huevos' },
          { id: '4', order: 4, description: 'Incorporar harina tamizada' },
          { id: '5', order: 5, description: 'Hornear a 180°C por 25 minutos' },
        ],
        category: 'dessert',
        difficulty: 'medium',
        prepTime: 20,
        cookTime: 25,
        servings: 12,
        isFavorite: false,
        isPremium: true,
      },
    ];

    for (const recipe of sampleRecipes) {
      await this.createRecipe(recipe);
    }
  }
}
