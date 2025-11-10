import { ShoppingItem } from '../types';
import { StorageService, STORAGE_KEYS } from './storage';

export class ShoppingListManager {
  static async getShoppingList(): Promise<ShoppingItem[]> {
    const list = await StorageService.getData<ShoppingItem[]>(STORAGE_KEYS.SHOPPING_LIST);
    return list || [];
  }

  static async toggleItemChecked(id: string): Promise<ShoppingItem | null> {
    const list = await this.getShoppingList();
    const item = list.find(i => i.id === id);

    if (!item) return null;

    item.isChecked = !item.isChecked;
    await StorageService.saveData(STORAGE_KEYS.SHOPPING_LIST, list);
    return item;
  }

  static async addCustomItem(name: string, quantity: string, unit: string, category: string): Promise<ShoppingItem> {
    const list = await this.getShoppingList();
    const newItem: ShoppingItem = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name,
      quantity,
      unit,
      category,
      isChecked: false,
      recipeIds: [],
    };

    list.push(newItem);
    await StorageService.saveData(STORAGE_KEYS.SHOPPING_LIST, list);
    return newItem;
  }

  static async removeItem(id: string): Promise<boolean> {
    const list = await this.getShoppingList();
    const filteredList = list.filter(item => item.id !== id);

    if (filteredList.length === list.length) return false;

    await StorageService.saveData(STORAGE_KEYS.SHOPPING_LIST, filteredList);
    return true;
  }

  static async clearCheckedItems(): Promise<void> {
    const list = await this.getShoppingList();
    const uncheckedItems = list.filter(item => !item.isChecked);
    await StorageService.saveData(STORAGE_KEYS.SHOPPING_LIST, uncheckedItems);
  }

  static async clearAllItems(): Promise<void> {
    await StorageService.saveData(STORAGE_KEYS.SHOPPING_LIST, []);
  }

  static getItemsByCategory(items: ShoppingItem[]): Record<string, ShoppingItem[]> {
    const grouped: Record<string, ShoppingItem[]> = {};

    items.forEach(item => {
      if (!grouped[item.category]) {
        grouped[item.category] = [];
      }
      grouped[item.category].push(item);
    });

    return grouped;
  }
}
