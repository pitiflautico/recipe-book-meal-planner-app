import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  ScrollView,
  Switch,
} from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../../contexts/ThemeContext';
import { RecipeManager } from '../../services/recipeManager';
import { StorageService, STORAGE_KEYS } from '../../services/storage';
import { AdsManager } from '../../services/adsManager';

const SettingsScreen: React.FC = () => {
  const { theme, isDark, themeMode, setThemeMode } = useTheme();
  const [isPremium, setIsPremium] = useState(false);

  const handleExportRecipes = async () => {
    try {
      const jsonData = await RecipeManager.exportRecipes();
      const fileName = `recipes_backup_${new Date().toISOString().split('T')[0]}.json`;
      const filePath = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(filePath, jsonData);

      Alert.alert(
        'Exportación exitosa',
        `Las recetas se han exportado a:\n${filePath}\n\nPuedes encontrar el archivo en la carpeta de documentos de la app.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error exporting recipes:', error);
      Alert.alert('Error', 'No se pudieron exportar las recetas');
    }
  };

  const handleImportRecipes = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: 'application/json',
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const fileUri = result.assets[0].uri;
      const fileContent = await FileSystem.readAsStringAsync(fileUri);

      const importedCount = await RecipeManager.importRecipes(fileContent);

      Alert.alert(
        'Importación exitosa',
        `Se importaron ${importedCount} recetas nuevas.`,
        [{ text: 'OK' }]
      );
    } catch (error) {
      console.error('Error importing recipes:', error);
      Alert.alert('Error', 'No se pudieron importar las recetas. Verifica que el archivo sea válido.');
    }
  };

  const handleAddSampleRecipes = async () => {
    Alert.alert(
      'Agregar recetas de ejemplo',
      '¿Deseas agregar algunas recetas de ejemplo?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Agregar',
          onPress: async () => {
            await RecipeManager.addSampleRecipes();
            Alert.alert('Éxito', 'Se agregaron recetas de ejemplo');
          },
        },
      ]
    );
  };

  const handleUnlockPremium = async () => {
    Alert.alert(
      'Desbloquear Premium',
      'Mira un anuncio para desbloquear recetas premium y funciones adicionales',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Ver anuncio',
          onPress: async () => {
            const result = await AdsManager.showRewarded();

            if (result.rewarded) {
              await StorageService.saveData(STORAGE_KEYS.PREMIUM_UNLOCKED, true);
              setIsPremium(true);
              Alert.alert('¡Felicidades!', 'Has desbloqueado las funciones premium');
            } else {
              Alert.alert('Error', 'Debes completar el anuncio para desbloquear premium');
            }
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      'Limpiar todos los datos',
      'ADVERTENCIA: Esto eliminará todas tus recetas, planificaciones y listas de compras. Esta acción no se puede deshacer.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpiar',
          style: 'destructive',
          onPress: async () => {
            await StorageService.clear();
            Alert.alert('Éxito', 'Todos los datos han sido eliminados');
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.colors.text }]}>Ajustes</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.section, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Apariencia</Text>

          <View style={styles.settingRow}>
            <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Modo oscuro</Text>
            <Switch
              value={themeMode === 'dark'}
              onValueChange={(value) => setThemeMode(value ? 'dark' : 'light')}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={theme.colors.surface}
            />
          </View>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setThemeMode('auto')}
          >
            <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Usar tema del sistema</Text>
            <Text style={[styles.settingValue, { color: theme.colors.textSecondary }]}>
              {themeMode === 'auto' ? '✓' : ''}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Recetas</Text>

          <TouchableOpacity style={styles.settingButton} onPress={handleExportRecipes}>
            <Text style={[styles.settingButtonIcon, { color: theme.colors.primary }]}>📤</Text>
            <View style={styles.settingButtonContent}>
              <Text style={[styles.settingButtonTitle, { color: theme.colors.text }]}>
                Exportar recetas
              </Text>
              <Text style={[styles.settingButtonDescription, { color: theme.colors.textSecondary }]}>
                Guardar respaldo de tus recetas
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingButton} onPress={handleImportRecipes}>
            <Text style={[styles.settingButtonIcon, { color: theme.colors.secondary }]}>📥</Text>
            <View style={styles.settingButtonContent}>
              <Text style={[styles.settingButtonTitle, { color: theme.colors.text }]}>
                Importar recetas
              </Text>
              <Text style={[styles.settingButtonDescription, { color: theme.colors.textSecondary }]}>
                Cargar recetas desde un archivo
              </Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingButton} onPress={handleAddSampleRecipes}>
            <Text style={[styles.settingButtonIcon, { color: theme.colors.accent }]}>✨</Text>
            <View style={styles.settingButtonContent}>
              <Text style={[styles.settingButtonTitle, { color: theme.colors.text }]}>
                Agregar recetas de ejemplo
              </Text>
              <Text style={[styles.settingButtonDescription, { color: theme.colors.textSecondary }]}>
                Agregar algunas recetas para empezar
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Premium</Text>

          {!isPremium && (
            <TouchableOpacity
              style={[styles.premiumButton, { backgroundColor: theme.colors.accent }]}
              onPress={handleUnlockPremium}
            >
              <Text style={styles.premiumButtonText}>⭐ Desbloquear Premium</Text>
            </TouchableOpacity>
          )}

          {isPremium && (
            <View style={styles.premiumBadge}>
              <Text style={[styles.premiumBadgeText, { color: theme.colors.text }]}>
                ✓ Premium Activo
              </Text>
            </View>
          )}

          <Text style={[styles.premiumDescription, { color: theme.colors.textSecondary }]}>
            Desbloquea recetas premium y funciones adicionales viendo un anuncio recompensado.
          </Text>
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Datos</Text>

          <TouchableOpacity style={styles.settingButton} onPress={handleClearData}>
            <Text style={[styles.settingButtonIcon, { color: theme.colors.error }]}>🗑️</Text>
            <View style={styles.settingButtonContent}>
              <Text style={[styles.settingButtonTitle, { color: theme.colors.error }]}>
                Limpiar todos los datos
              </Text>
              <Text style={[styles.settingButtonDescription, { color: theme.colors.textSecondary }]}>
                Eliminar todas las recetas y configuraciones
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={[styles.section, { backgroundColor: theme.colors.card, borderColor: theme.colors.border }]}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Acerca de</Text>

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Versión</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>1.0.0</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, { color: theme.colors.textSecondary }]}>Nombre</Text>
            <Text style={[styles.infoValue, { color: theme.colors.text }]}>
              Recipe Book & Meal Planner
            </Text>
          </View>

          <Text style={[styles.aboutText, { color: theme.colors.textSecondary }]}>
            Organiza tus recetas favoritas, planifica tus comidas semanales y genera listas de compras
            automáticas. Todo funciona 100% offline.
          </Text>
        </View>
      </ScrollView>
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
  content: {
    padding: 16,
  },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingLabel: {
    fontSize: 16,
  },
  settingValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  settingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  settingButtonIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  settingButtonContent: {
    flex: 1,
  },
  settingButtonTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  settingButtonDescription: {
    fontSize: 14,
  },
  premiumButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  premiumButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  premiumBadge: {
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  premiumBadgeText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  premiumDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  infoLabel: {
    fontSize: 16,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  aboutText: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 12,
  },
});

export default SettingsScreen;
