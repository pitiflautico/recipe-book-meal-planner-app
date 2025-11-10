import AsyncStorage from '@react-native-async-storage/async-storage';

export class StorageService {
  private static async getItem<T>(key: string): Promise<T | null> {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      console.error(`Error getting item ${key}:`, error);
      return null;
    }
  }

  private static async setItem<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`Error setting item ${key}:`, error);
      throw error;
    }
  }

  private static async removeItem(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error(`Error removing item ${key}:`, error);
      throw error;
    }
  }

  private static async getAllKeys(): Promise<readonly string[]> {
    try {
      return await AsyncStorage.getAllKeys();
    } catch (error) {
      console.error('Error getting all keys:', error);
      return [];
    }
  }

  static async clear(): Promise<void> {
    try {
      await AsyncStorage.clear();
    } catch (error) {
      console.error('Error clearing storage:', error);
      throw error;
    }
  }

  // Specific storage methods
  static async getData<T>(key: string): Promise<T | null> {
    return this.getItem<T>(key);
  }

  static async saveData<T>(key: string, data: T): Promise<void> {
    return this.setItem(key, data);
  }

  static async deleteData(key: string): Promise<void> {
    return this.removeItem(key);
  }

  static async getKeys(): Promise<readonly string[]> {
    return this.getAllKeys();
  }
}

export const STORAGE_KEYS = {
  RECIPES: '@recipes',
  PLANNED_MEALS: '@planned_meals',
  SHOPPING_LIST: '@shopping_list',
  SETTINGS: '@settings',
  PREMIUM_UNLOCKED: '@premium_unlocked',
};
