# Recipe Book & Meal Planner - Offline App

Una aplicación móvil completa para iOS y Android que permite organizar recetas, planificar comidas semanales y generar listas de compras automáticas. **Funciona 100% offline** sin necesidad de conexión a internet.

## Características Principales

### Gestión de Recetas
- Crear, editar y eliminar recetas personalizadas
- Agregar fotos desde la galería del dispositivo
- Organizar ingredientes con cantidades y unidades
- Instrucciones paso a paso numeradas
- Categorías (Desayuno, Comida, Cena, Postre, Snack)
- Niveles de dificultad (Fácil, Media, Difícil)
- Marcar recetas como favoritas
- Búsqueda y filtrado por nombre, descripción o categoría
- Exportar e importar recetas en formato JSON

### Planificador Semanal
- Vista de calendario de 7 días
- Asignar recetas a diferentes comidas (Desayuno, Comida, Cena)
- Navegación entre semanas
- Arrastrar y soltar recetas en el calendario
- Generar lista de compras automáticamente

### Lista de Compras
- Consolidación automática de ingredientes
- Agrupación por categorías (Frutas y Verduras, Carnes, Lácteos, etc.)
- Marcar artículos como comprados
- Agregar artículos personalizados manualmente
- Limpiar artículos comprados o toda la lista

### Configuración
- Tema claro/oscuro con opción automática
- Exportar/importar respaldos
- Recetas de ejemplo pre-cargadas
- Desbloqueo de funciones premium con anuncios recompensados

### Monetización (AdMob)
- Banners en pantallas principales
- Anuncios intersticiales al guardar recetas y generar listas
- Anuncios recompensados para funciones premium
- IDs de prueba incluidos para desarrollo

## Tecnologías Utilizadas

- **React Native**: 0.81.5
- **Expo**: ~54.0.0
- **TypeScript**: ~5.9.2
- **React Navigation**: Navegación stack y bottom tabs
- **AsyncStorage**: Almacenamiento local persistente
- **AdMob**: react-native-google-mobile-ads v16
- **Expo Image Picker**: Selección de fotos
- **Expo File System**: Exportación/importación de archivos
- **Expo Document Picker**: Selección de documentos

## Estructura del Proyecto

```
recipe-book-meal-planner-app/
├── src/
│   ├── components/          # Componentes reutilizables
│   │   ├── AdBanner.tsx
│   │   ├── IngredientList.tsx
│   │   ├── RecipeCard.tsx
│   │   ├── ShoppingItem.tsx
│   │   └── StepList.tsx
│   ├── contexts/            # Contextos de React
│   │   └── ThemeContext.tsx
│   ├── navigation/          # Configuración de navegación
│   │   └── index.tsx
│   ├── screens/             # Pantallas de la app
│   │   ├── Home/
│   │   ├── RecipeDetail/
│   │   ├── RecipeForm/
│   │   ├── Planner/
│   │   ├── ShoppingList/
│   │   └── Settings/
│   ├── services/            # Lógica de negocio
│   │   ├── adsManager.ts
│   │   ├── plannerManager.ts
│   │   ├── recipeManager.ts
│   │   ├── shoppingListManager.ts
│   │   └── storage.ts
│   ├── types/               # Definiciones de TypeScript
│   │   └── index.ts
│   └── utils/               # Utilidades
│       └── theme.ts
├── assets/                  # Recursos estáticos
├── App.tsx                  # Componente principal
├── app.json                 # Configuración de Expo
├── package.json
├── tsconfig.json
└── babel.config.js
```

## Instalación y Configuración

### Requisitos Previos

- Node.js (v16 o superior)
- npm o yarn
- Expo CLI
- iOS Simulator (para desarrollo iOS) o Android Studio (para desarrollo Android)

### Pasos de Instalación

1. **Clonar el repositorio**
   ```bash
   cd recipe-book-meal-planner-app
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Agregar assets**

   Antes de ejecutar la app, necesitas agregar los siguientes archivos en la carpeta `assets/`:
   - `icon.png` (1024x1024 px)
   - `adaptive-icon.png` (1024x1024 px)
   - `splash.png` (2048x2048 px)
   - `favicon.png` (48x48 px)

   Consulta `assets/ASSETS_README.md` para más detalles.

4. **Iniciar el servidor de desarrollo**
   ```bash
   npm start
   ```

   O directamente:
   ```bash
   expo start
   ```

5. **Ejecutar en dispositivo/simulador**
   - Presiona `i` para iOS
   - Presiona `a` para Android
   - Escanea el QR con Expo Go en tu dispositivo móvil

## Configuración de AdMob

### IDs de Prueba (incluidos por defecto)

La aplicación viene configurada con IDs de prueba de AdMob que funcionan en modo de desarrollo:

```typescript
// src/services/adsManager.ts
export const AD_UNIT_IDS = {
  banner: TestIds.BANNER,
  interstitial: TestIds.INTERSTITIAL,
  rewarded: TestIds.REWARDED,
};
```

### Para Producción

1. Crea una cuenta en [Google AdMob](https://admob.google.com/)
2. Crea una nueva app en AdMob
3. Genera los Unit IDs para cada tipo de anuncio
4. Actualiza `app.json` con tus App IDs:
   ```json
   {
     "expo": {
       "plugins": [
         [
           "react-native-google-mobile-ads",
           {
             "androidAppId": "ca-app-pub-xxxxx~xxxxx",
             "iosAppId": "ca-app-pub-xxxxx~xxxxx"
           }
         ]
       ]
     }
   }
   ```
5. Actualiza `src/services/adsManager.ts` con tus Unit IDs

## Compilación para Producción

### Compilación con Expo Application Services (EAS)

1. **Instalar EAS CLI**
   ```bash
   npm install -g eas-cli
   ```

2. **Iniciar sesión en Expo**
   ```bash
   eas login
   ```

3. **Configurar el proyecto**
   ```bash
   eas build:configure
   ```

4. **Compilar para Android**
   ```bash
   eas build --platform android
   ```

5. **Compilar para iOS**
   ```bash
   eas build --platform ios
   ```

### Compilación Local

Para compilar localmente sin EAS:

```bash
npx expo run:android
npx expo run:ios
```

## Uso de la Aplicación

### Agregar una Receta

1. En la pantalla "Recetas", toca el botón flotante "+"
2. Completa el nombre y descripción
3. (Opcional) Agrega una foto desde tu galería
4. Agrega ingredientes con cantidades y unidades
5. Agrega pasos de preparación
6. Selecciona categoría y dificultad
7. Establece tiempos de preparación y cocción
8. Toca "Guardar Receta"

### Planificar Comidas

1. Ve a la pestaña "Planificador"
2. Navega a la semana deseada
3. Toca cualquier comida vacía (Desayuno, Comida, Cena)
4. Selecciona una receta de la lista
5. Repite para todas las comidas de la semana

### Generar Lista de Compras

1. Planifica tus comidas de la semana
2. Toca "Generar Lista de Compras"
3. Ve a la pestaña "Compras" para ver la lista consolidada
4. Marca artículos mientras compras
5. Limpia artículos comprados cuando termines

### Exportar/Importar Recetas

#### Exportar
1. Ve a "Ajustes"
2. Toca "Exportar recetas"
3. El archivo JSON se guardará en la carpeta de documentos

#### Importar
1. Ve a "Ajustes"
2. Toca "Importar recetas"
3. Selecciona un archivo JSON válido
4. Las recetas se agregarán a tu colección

## Características de Accesibilidad

- Contraste de colores accesible
- Tamaños de fuente legibles
- Etiquetas para lectores de pantalla
- Navegación por teclado compatible
- Soporte para tema claro y oscuro

## Almacenamiento Offline

Todos los datos se almacenan localmente usando AsyncStorage:

- `@recipes`: Colección de recetas
- `@planned_meals`: Comidas planificadas
- `@shopping_list`: Lista de compras actual
- `@settings`: Configuración de la app
- `@premium_unlocked`: Estado premium

## Solución de Problemas

### La app no inicia

```bash
# Limpiar caché
expo start -c

# Reinstalar dependencias
rm -rf node_modules
npm install
```

### Errores de TypeScript

```bash
# Verificar configuración
npx tsc --noEmit
```

### Assets no encontrados

Asegúrate de tener todos los archivos necesarios en la carpeta `assets/`.
Consulta `assets/ASSETS_README.md`.

### Anuncios no se muestran

Los anuncios de prueba deberían mostrarse inmediatamente.
Para producción, verifica que hayas configurado correctamente los IDs en AdMob.

## Próximas Características (Roadmap)

- [ ] Compartir recetas con otros usuarios
- [ ] Información nutricional automática
- [ ] Temporizadores de cocina integrados
- [ ] Modo de cocina (pantalla siempre encendida)
- [ ] Más categorías personalizables
- [ ] Soporte para múltiples idiomas
- [ ] Widget de home screen
- [ ] Integración con asistentes de voz

## Contribución

Las contribuciones son bienvenidas. Por favor:

1. Haz fork del proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## Licencia

Este proyecto es de código abierto y está disponible bajo la Licencia MIT.

## Soporte

Si encuentras algún problema o tienes preguntas:

1. Revisa la documentación
2. Busca en los issues existentes
3. Crea un nuevo issue con detalles del problema

## Créditos

Desarrollado con ❤️ usando React Native y Expo.

## Capturas de Pantalla

*Agrega capturas de pantalla de la aplicación aquí*

---

**Versión**: 1.0.0
**Última actualización**: 2025
**Compatibilidad**: iOS 13+, Android 5.0+
