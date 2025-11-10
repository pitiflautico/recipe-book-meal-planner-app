#!/usr/bin/env python3
"""Generate placeholder images for the Expo app"""

from PIL import Image, ImageDraw, ImageFont
import os

def create_icon(size, filename):
    """Create app icon with emoji"""
    # Create image with red background
    img = Image.new('RGB', (size, size), color='#FF6B6B')
    draw = ImageDraw.Draw(img)

    # Draw circle for better appearance
    draw.ellipse([size//4, size//4, 3*size//4, 3*size//4], fill='#FFFFFF', outline='#FF6B6B', width=2)

    # Try to add text
    try:
        # Use a large font size
        font_size = size // 3
        # Try to use a default font
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
        except:
            font = ImageFont.load_default()

        text = "R"
        # Get text bounding box
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]

        # Center the text
        x = (size - text_width) // 2
        y = (size - text_height) // 2 - font_size // 6

        draw.text((x, y), text, fill='#FF6B6B', font=font)
    except Exception as e:
        print(f"Warning: Could not add text to {filename}: {e}")

    img.save(filename)
    print(f"Created: {filename}")

def create_splash(size, filename):
    """Create splash screen"""
    # Create image with white background
    img = Image.new('RGB', (size, size), color='#FFFFFF')
    draw = ImageDraw.Draw(img)

    # Draw large circle
    margin = size // 4
    draw.ellipse([margin, margin, size-margin, size-margin], fill='#FF6B6B')

    # Try to add text
    try:
        font_size = size // 6
        try:
            font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
        except:
            font = ImageFont.load_default()

        text = "Recipe Book"
        bbox = draw.textbbox((0, 0), text, font=font)
        text_width = bbox[2] - bbox[0]
        text_height = bbox[3] - bbox[1]

        x = (size - text_width) // 2
        y = (size - text_height) // 2 - font_size // 6

        draw.text((x, y), text, fill='#FFFFFF', font=font)
    except Exception as e:
        print(f"Warning: Could not add text to {filename}: {e}")

    img.save(filename)
    print(f"Created: {filename}")

def create_favicon(size, filename):
    """Create small favicon"""
    img = Image.new('RGB', (size, size), color='#FF6B6B')
    draw = ImageDraw.Draw(img)

    # Draw simple circle
    margin = size // 8
    draw.ellipse([margin, margin, size-margin, size-margin], fill='#FFFFFF')

    img.save(filename)
    print(f"Created: {filename}")

# Create assets directory if it doesn't exist
assets_dir = 'assets'
os.makedirs(assets_dir, exist_ok=True)

# Generate all required images
print("Generating placeholder images...")
create_icon(1024, os.path.join(assets_dir, 'icon.png'))
create_icon(1024, os.path.join(assets_dir, 'adaptive-icon.png'))
create_splash(2048, os.path.join(assets_dir, 'splash.png'))
create_favicon(48, os.path.join(assets_dir, 'favicon.png'))

print("\nAll placeholder images created successfully!")
print("You can replace these with custom designs later.")
