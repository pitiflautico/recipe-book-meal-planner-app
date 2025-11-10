import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Image,
} from 'react-native';
import { useRoute, useNavigation, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import * as ImagePicker from 'expo-image-picker';
import { RootStackParamList, Ingredient, Step, RecipeCategory, Difficulty } from '../../types';
import { useTheme } from '../../contexts/ThemeContext';
import { RecipeManager } from '../../services/recipeManager';
import { AdsManager } from '../../services/adsManager';

type RecipeFormRouteProp = RouteProp<RootStackParamList, 'RecipeForm'>;
type RecipeFormNavigationProp = StackNavigationProp<RootStackParamList, 'RecipeForm'>;

const RecipeFormScreen: React.FC = () => {
  const route = useRoute<RecipeFormRouteProp>();
  const navigation = useNavigation<RecipeFormNavigationProp>();
  const { theme } = useTheme();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState<string>();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [category, setCategory] = useState<RecipeCategory>('lunch');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [prepTime, setPrepTime] = useState('30');
  const [cookTime, setCookTime] = useState('30');
  const [servings, setServings] = useState('4');

  const isEditing = !!route.params?.recipeId;

  useEffect(() => {
    if (isEditing) {
      loadRecipe();
    } else {
      // Initialize with one ingredient and one step
      addIngredient();
      addStep();
    }
  }, []);

  const loadRecipe = async () => {
    if (!route.params?.recipeId) return;

    const recipe = await RecipeManager.getRecipeById(route.params.recipeId);
    if (recipe) {
      setName(recipe.name);
      setDescription(recipe.description);
      setImageUri(recipe.imageUri);
      setIngredients(recipe.ingredients);
      setSteps(recipe.steps);
      setCategory(recipe.category);
      setDifficulty(recipe.difficulty);
      setPrepTime(recipe.prepTime.toString());
      setCookTime(recipe.cookTime.toString());
      setServings(recipe.servings.toString());
    }
  };

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const addIngredient = () => {
    const newIngredient: Ingredient = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      name: '',
      quantity: '',
      unit: '',
    };
    setIngredients([...ingredients, newIngredient]);
  };

  const updateIngredient = (id: string, field: keyof Ingredient, value: string) => {
    setIngredients(
      ingredients.map(ing => (ing.id === id ? { ...ing, [field]: value } : ing))
    );
  };

  const removeIngredient = (id: string) => {
    setIngredients(ingredients.filter(ing => ing.id !== id));
  };

  const addStep = () => {
    const newStep: Step = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      order: steps.length + 1,
      description: '',
    };
    setSteps([...steps, newStep]);
  };

  const updateStep = (id: string, description: string) => {
    setSteps(steps.map(step => (step.id === id ? { ...step, description } : step)));
  };

  const removeStep = (id: string) => {
    const filteredSteps = steps.filter(step => step.id !== id);
    // Reorder remaining steps
    const reorderedSteps = filteredSteps.map((step, index) => ({ ...step, order: index + 1 }));
    setSteps(reorderedSteps);
  };

  const validateForm = (): boolean => {
    if (!name.trim()) {
      Alert.alert('Error', 'Por favor ingresa el nombre de la receta');
      return false;
    }

    if (!description.trim()) {
      Alert.alert('Error', 'Por favor ingresa una descripción');
      return false;
    }

    const validIngredients = ingredients.filter(
      ing => ing.name.trim() && ing.quantity.trim() && ing.unit.trim()
    );

    if (validIngredients.length === 0) {
      Alert.alert('Error', 'Por favor agrega al menos un ingrediente completo');
      return false;
    }

    const validSteps = steps.filter(step => step.description.trim());

    if (validSteps.length === 0) {
      Alert.alert('Error', 'Por favor agrega al menos un paso');
      return false;
    }

    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    const validIngredients = ingredients.filter(
      ing => ing.name.trim() && ing.quantity.trim() && ing.unit.trim()
    );

    const validSteps = steps.filter(step => step.description.trim());

    const recipeData = {
      name: name.trim(),
      description: description.trim(),
      imageUri,
      ingredients: validIngredients,
      steps: validSteps,
      category,
      difficulty,
      prepTime: parseInt(prepTime) || 30,
      cookTime: parseInt(cookTime) || 30,
      servings: parseInt(servings) || 4,
      isFavorite: false,
    };

    try {
      if (isEditing && route.params?.recipeId) {
        await RecipeManager.updateRecipe(route.params.recipeId, recipeData);
      } else {
        await RecipeManager.createRecipe(recipeData);
        // Show interstitial ad after creating a new recipe
        await AdsManager.showInterstitial();
      }

      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la receta');
    }
  };

  const categories: { value: RecipeCategory; label: string }[] = [
    { value: 'breakfast', label: 'Desayuno' },
    { value: 'lunch', label: 'Comida' },
    { value: 'dinner', label: 'Cena' },
    { value: 'dessert', label: 'Postre' },
    { value: 'snack', label: 'Snack' },
  ];

  const difficulties: { value: Difficulty; label: string }[] = [
    { value: 'easy', label: 'Fácil' },
    { value: 'medium', label: 'Media' },
    { value: 'hard', label: 'Difícil' },
  ];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Información Básica</Text>

        <TouchableOpacity style={styles.imagePickerButton} onPress={pickImage}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} />
          ) : (
            <View style={[styles.imagePlaceholder, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Text style={[styles.imagePlaceholderText, { color: theme.colors.textSecondary }]}>
                📷 Tocar para agregar foto
              </Text>
            </View>
          )}
        </TouchableOpacity>

        <TextInput
          style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
          placeholder="Nombre de la receta"
          placeholderTextColor={theme.colors.textSecondary}
          value={name}
          onChangeText={setName}
        />

        <TextInput
          style={[styles.input, styles.textArea, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
          placeholder="Descripción"
          placeholderTextColor={theme.colors.textSecondary}
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
        />

        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Categoría</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {categories.map(cat => (
                <TouchableOpacity
                  key={cat.value}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: category === cat.value ? theme.colors.primary : theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  onPress={() => setCategory(cat.value)}
                >
                  <Text style={[styles.chipText, { color: category === cat.value ? theme.colors.surface : theme.colors.text }]}>
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.halfInput}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Dificultad</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {difficulties.map(diff => (
                <TouchableOpacity
                  key={diff.value}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: difficulty === diff.value ? theme.colors.secondary : theme.colors.surface,
                      borderColor: theme.colors.border,
                    },
                  ]}
                  onPress={() => setDifficulty(diff.value)}
                >
                  <Text style={[styles.chipText, { color: difficulty === diff.value ? theme.colors.surface : theme.colors.text }]}>
                    {diff.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>

        <View style={styles.row}>
          <View style={styles.thirdInput}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Prep (min)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
              value={prepTime}
              onChangeText={setPrepTime}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.thirdInput}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Cocción (min)</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
              value={cookTime}
              onChangeText={setCookTime}
              keyboardType="numeric"
            />
          </View>
          <View style={styles.thirdInput}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Porciones</Text>
            <TextInput
              style={[styles.input, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
              value={servings}
              onChangeText={setServings}
              keyboardType="numeric"
            />
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Ingredientes</Text>
          <TouchableOpacity onPress={addIngredient} style={[styles.addButton, { backgroundColor: theme.colors.primary }]}>
            <Text style={styles.addButtonText}>+ Agregar</Text>
          </TouchableOpacity>
        </View>

        {ingredients.map((ingredient, index) => (
          <View key={ingredient.id} style={styles.ingredientRow}>
            <TextInput
              style={[styles.input, styles.ingredientName, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Ingrediente"
              placeholderTextColor={theme.colors.textSecondary}
              value={ingredient.name}
              onChangeText={(text) => updateIngredient(ingredient.id, 'name', text)}
            />
            <TextInput
              style={[styles.input, styles.ingredientQuantity, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Cant."
              placeholderTextColor={theme.colors.textSecondary}
              value={ingredient.quantity}
              onChangeText={(text) => updateIngredient(ingredient.id, 'quantity', text)}
              keyboardType="decimal-pad"
            />
            <TextInput
              style={[styles.input, styles.ingredientUnit, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder="Unidad"
              placeholderTextColor={theme.colors.textSecondary}
              value={ingredient.unit}
              onChangeText={(text) => updateIngredient(ingredient.id, 'unit', text)}
            />
            <TouchableOpacity onPress={() => removeIngredient(ingredient.id)} style={styles.deleteButton}>
              <Text style={[styles.deleteButtonText, { color: theme.colors.error }]}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        <View style={styles.divider} />

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Pasos</Text>
          <TouchableOpacity onPress={addStep} style={[styles.addButton, { backgroundColor: theme.colors.secondary }]}>
            <Text style={styles.addButtonText}>+ Agregar</Text>
          </TouchableOpacity>
        </View>

        {steps.map((step, index) => (
          <View key={step.id} style={styles.stepRow}>
            <View style={[styles.stepNumber, { backgroundColor: theme.colors.secondary }]}>
              <Text style={styles.stepNumberText}>{step.order}</Text>
            </View>
            <TextInput
              style={[styles.input, styles.stepInput, { backgroundColor: theme.colors.surface, color: theme.colors.text, borderColor: theme.colors.border }]}
              placeholder={`Paso ${step.order}`}
              placeholderTextColor={theme.colors.textSecondary}
              value={step.description}
              onChangeText={(text) => updateStep(step.id, text)}
              multiline
            />
            <TouchableOpacity onPress={() => removeStep(step.id)} style={styles.deleteButton}>
              <Text style={[styles.deleteButtonText, { color: theme.colors.error }]}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity
          style={[styles.saveButton, { backgroundColor: theme.colors.primary }]}
          onPress={handleSave}
        >
          <Text style={styles.saveButtonText}>💾 Guardar Receta</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  imagePickerButton: {
    marginBottom: 16,
  },
  image: {
    width: '100%',
    height: 200,
    borderRadius: 12,
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  imagePlaceholderText: {
    fontSize: 16,
  },
  input: {
    height: 48,
    borderRadius: 8,
    paddingHorizontal: 16,
    marginBottom: 12,
    fontSize: 16,
    borderWidth: 1,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  halfInput: {
    flex: 1,
  },
  thirdInput: {
    flex: 1,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 24,
  },
  addButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  ingredientRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    marginBottom: 8,
  },
  ingredientName: {
    flex: 2,
  },
  ingredientQuantity: {
    flex: 1,
  },
  ingredientUnit: {
    flex: 1,
  },
  deleteButton: {
    padding: 8,
  },
  deleteButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  stepRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  stepInput: {
    flex: 1,
    minHeight: 80,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default RecipeFormScreen;
