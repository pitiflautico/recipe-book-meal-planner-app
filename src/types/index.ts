export interface Ingredient {
  id: string;
  name: string;
  quantity: string;
  unit: string;
}

export interface Step {
  id: string;
  order: number;
  description: string;
}

export type RecipeCategory = 'breakfast' | 'lunch' | 'dinner' | 'dessert' | 'snack';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface Recipe {
  id: string;
  name: string;
  description: string;
  imageUri?: string;
  ingredients: Ingredient[];
  steps: Step[];
  category: RecipeCategory;
  difficulty: Difficulty;
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  isFavorite: boolean;
  isPremium?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlannedMeal {
  id: string;
  recipeId: string;
  date: string; // YYYY-MM-DD format
  mealType: MealType;
}

export interface ShoppingItem {
  id: string;
  name: string;
  quantity: string;
  unit: string;
  category: string;
  isChecked: boolean;
  recipeIds: string[];
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'auto';
  adConsent: boolean;
  customCategories: string[];
  lastBackupDate?: string;
}

export type RootStackParamList = {
  MainTabs: undefined;
  RecipeDetail: { recipeId: string };
  RecipeForm: { recipeId?: string };
};

export type MainTabParamList = {
  Home: undefined;
  Planner: undefined;
  ShoppingList: undefined;
  Settings: undefined;
};
