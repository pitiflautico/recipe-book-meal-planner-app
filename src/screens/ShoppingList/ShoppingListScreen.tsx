import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Modal,
  TextInput,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ShoppingItem as ShoppingItemType } from '../../types';
import { useTheme } from '../../contexts/ThemeContext';
import { ShoppingItem } from '../../components/ShoppingItem';
import { ShoppingListManager } from '../../services/shoppingListManager';

interface SectionData {
  title: string;
  data: ShoppingItemType[];
}

const ShoppingListScreen: React.FC = () => {
  const { theme } = useTheme();
  const [items, setItems] = useState<ShoppingItemType[]>([]);
  const [sections, setSections] = useState<SectionData[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQuantity, setNewItemQuantity] = useState('');
  const [newItemUnit, setNewItemUnit] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadShoppingList();
    }, [])
  );

  const loadShoppingList = async () => {
    const list = await ShoppingListManager.getShoppingList();
    setItems(list);

    // Group items by category
    const grouped = ShoppingListManager.getItemsByCategory(list);
    const sectionsData: SectionData[] = Object.keys(grouped).map(category => ({
      title: category,
      data: grouped[category],
    }));

    setSections(sectionsData);
  };

  const handleToggleItem = async (itemId: string) => {
    await ShoppingListManager.toggleItemChecked(itemId);
    await loadShoppingList();
  };

  const handleRemoveItem = async (itemId: string) => {
    await ShoppingListManager.removeItem(itemId);
    await loadShoppingList();
  };

  const handleClearChecked = () => {
    Alert.alert(
      'Limpiar comprados',
      '¿Deseas eliminar todos los artículos marcados como comprados?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: async () => {
            await ShoppingListManager.clearCheckedItems();
            await loadShoppingList();
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      'Limpiar lista',
      '¿Deseas eliminar todos los artículos de la lista?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: async () => {
            await ShoppingListManager.clearAllItems();
            await loadShoppingList();
          },
        },
      ]
    );
  };

  const handleAddCustomItem = async () => {
    if (!newItemName.trim() || !newItemQuantity.trim()) {
      Alert.alert('Error', 'Por favor completa el nombre y la cantidad');
      return;
    }

    await ShoppingListManager.addCustomItem(
      newItemName.trim(),
      newItemQuantity.trim(),
      newItemUnit.trim() || 'unidad',
      'Otros'
    );

    setNewItemName('');
    setNewItemQuantity('');
    setNewItemUnit('');
    setShowAddModal(false);
    await loadShoppingList();
  };

  const checkedCount = items.filter(i => i.isChecked).length;
  const totalCount = items.length;

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Lista de Compras</Text>
        {totalCount > 0 && (
          <Text style={[styles.progress, { color: theme.colors.textSecondary }]}>
            {checkedCount} / {totalCount} comprados
          </Text>
        )}
      </View>

      {totalCount > 0 && (
        <View style={styles.actions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            onPress={handleClearChecked}
          >
            <Text style={[styles.actionButtonText, { color: theme.colors.textSecondary }]}>
              Limpiar comprados
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            onPress={handleClearAll}
          >
            <Text style={[styles.actionButtonText, { color: theme.colors.error }]}>
              Limpiar todo
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <SectionList
        sections={sections}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <ShoppingItem
            item={item}
            onToggle={() => handleToggleItem(item.id)}
            onRemove={() => handleRemoveItem(item.id)}
          />
        )}
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: theme.colors.surface }]}>
            <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>
              {section.title} ({section.data.length})
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>
              No hay artículos en la lista.{'\n'}
              ¡Genera una lista desde el planificador o agrega artículos manualmente!
            </Text>
          </View>
        }
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: theme.colors.primary }]}
        onPress={() => setShowAddModal(true)}
        activeOpacity={0.8}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: theme.colors.card }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
                Agregar Artículo
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text style={[styles.closeButton, { color: theme.colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.colors.surface,
                    color: theme.colors.text,
                    borderColor: theme.colors.border,
                  },
                ]}
                placeholder="Nombre del artículo"
                placeholderTextColor={theme.colors.textSecondary}
                value={newItemName}
                onChangeText={setNewItemName}
              />

              <View style={styles.row}>
                <TextInput
                  style={[
                    styles.input,
                    styles.halfInput,
                    {
                      backgroundColor: theme.colors.surface,
                      color: theme.colors.text,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  placeholder="Cantidad"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newItemQuantity}
                  onChangeText={setNewItemQuantity}
                  keyboardType="decimal-pad"
                />

                <TextInput
                  style={[
                    styles.input,
                    styles.halfInput,
                    {
                      backgroundColor: theme.colors.surface,
                      color: theme.colors.text,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  placeholder="Unidad (ej: kg)"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={newItemUnit}
                  onChangeText={setNewItemUnit}
                />
              </View>

              <TouchableOpacity
                style={[styles.addButton, { backgroundColor: theme.colors.primary }]}
                onPress={handleAddCustomItem}
              >
                <Text style={styles.addButtonText}>Agregar</Text>
              </TouchableOpacity>
            </View>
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
    marginBottom: 4,
  },
  progress: {
    fontSize: 16,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 8,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
  },
  sectionHeader: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 48,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: '#FFFFFF',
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
  modalBody: {
    padding: 16,
  },
  input: {
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  addButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default ShoppingListScreen;
