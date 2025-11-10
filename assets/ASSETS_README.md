# Assets Directory

Esta carpeta debe contener los siguientes assets para la aplicación:

## Iconos requeridos

### icon.png
- **Tamaño**: 1024x1024 px
- **Descripción**: Icono principal de la aplicación
- **Formato**: PNG con fondo sólido
- **Sugerencia**: Un ícono de libro de recetas o chef

### adaptive-icon.png
- **Tamaño**: 1024x1024 px
- **Descripción**: Icono adaptativo para Android
- **Formato**: PNG con transparencia
- **Nota**: El área visible debe estar en el círculo central (safe zone)

### splash.png
- **Tamaño**: 2048x2048 px
- **Descripción**: Pantalla de carga/splash
- **Formato**: PNG
- **Fondo**: Blanco (#FFFFFF) como se especifica en app.json

### favicon.png
- **Tamaño**: 48x48 px
- **Descripción**: Favicon para web
- **Formato**: PNG

## Generación de placeholders

Si no tienes estos assets, puedes:

1. Usar herramientas online como:
   - https://appicon.co/ (genera todos los tamaños)
   - https://www.canva.com/ (diseño personalizado)

2. Temporalmente, crear placeholders sólidos con ImageMagick:
   ```bash
   convert -size 1024x1024 xc:#FF6B6B -gravity center -pointsize 200 -fill white -annotate +0+0 "🍳" icon.png
   ```

3. O usar los assets de ejemplo de Expo:
   ```bash
   npx expo-template-blank-typescript
   ```

## Imágenes adicionales (opcional)

- `images/`: Carpeta para imágenes de recetas de ejemplo o placeholders
- `themes/`: Carpeta para recursos relacionados con temas visuales

## Nota importante

Para que la aplicación funcione correctamente, estos archivos deben existir.
Si no existen, Expo mostrará advertencias al iniciar el proyecto.

Puedes usar imágenes placeholder temporales hasta tener los diseños finales.
