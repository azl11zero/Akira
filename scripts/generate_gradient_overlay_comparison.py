import os
import math
from PIL import Image, ImageDraw, ImageFont

os.makedirs('design/reference', exist_ok=True)
os.makedirs('C:/Users/DELL/.gemini/antigravity/brain/07c65a8c-41ff-4b21-a4e8-d135e0acb2d8', exist_ok=True)

width, height = 1440, 520

def create_slide1_bg():
    im = Image.new('RGB', (width, height))
    # Radial teal glow at 68% 45% + linear gradient #0a1a4a -> #060515
    cx, cy = int(width * 0.68), int(height * 0.45)
    max_dist = width * 0.65
    
    for y in range(height):
        # linear progress from (0,0) to (width,height)
        t = (y / height)
        base_r = int(10 * (1 - t) + 6 * t)
        base_g = int(26 * (1 - t) + 5 * t)
        base_b = int(74 * (1 - t) + 21 * t)
        
        for x in range(width):
            dist = math.hypot(x - cx, y - cy)
            glow = max(0.0, 1.0 - (dist / max_dist)) ** 1.8
            teal_r = int(0 * glow * 0.22)
            teal_g = int(180 * glow * 0.22)
            teal_b = int(180 * glow * 0.22)
            
            r = min(255, base_r + teal_r)
            g = min(255, base_g + teal_g)
            b = min(255, base_b + teal_b)
            im.putpixel((x, y), (r, g, b))
    return im

def create_slide2_bg():
    im = Image.new('RGB', (width, height))
    cx, cy = int(width * 0.70), int(height * 0.50)
    max_dist = width * 0.60
    
    for y in range(height):
        t = (y / height)
        base_r = int(36 * (1 - t) + 8 * t)
        base_g = int(4 * (1 - t) + 2 * t)
        base_b = int(4 * (1 - t) + 2 * t)
        
        for x in range(width):
            dist = math.hypot(x - cx, y - cy)
            glow = max(0.0, 1.0 - (dist / max_dist)) ** 1.8
            crim_r = int(180 * glow * 0.28)
            crim_g = int(20 * glow * 0.28)
            crim_b = int(20 * glow * 0.28)
            
            r = min(255, base_r + crim_r)
            g = min(255, base_g + crim_g)
            b = min(255, base_b + crim_b)
            im.putpixel((x, y), (r, g, b))
    return im

# Generate and save
slide1_img = create_slide1_bg()
slide1_img.save('design/reference/slide-1-reference.png')
slide1_img.save('C:/Users/DELL/.gemini/antigravity/brain/07c65a8c-41ff-4b21-a4e8-d135e0acb2d8/slide-1-reference-glow.png')

slide2_img = create_slide2_bg()
slide2_img.save('design/reference/slide-2-reference.png')
slide2_img.save('C:/Users/DELL/.gemini/antigravity/brain/07c65a8c-41ff-4b21-a4e8-d135e0acb2d8/slide-2-reference-gradient.png')

# Create side-by-side / overlay comparison card
comp = Image.new('RGB', (1440, 560), (255, 255, 255))
d = ImageDraw.Draw(comp)

# Half slide 1, half slide 2
half1 = slide1_img.crop((0, 0, 715, 520))
half2 = slide2_img.crop((725, 0, 1440, 520))
comp.paste(half1, (0, 40))
comp.paste(half2, (725, 40))

d.text((20, 10), "Slide 1: Navy Ground with Calibrated Teal Glow (#0a1a4a -> #060515 + Teal Glow @ 68% 45%)", fill=(17, 17, 17))
d.text((740, 10), "Slide 2: Black to Deep Red Ground with Crimson Glow (#240404 -> #080202 + Glow @ 70% 50%)", fill=(17, 17, 17))

comp.save('design/reference/gradient-glow-overlay-comparison.jpg', quality=90)
comp.save('C:/Users/DELL/.gemini/antigravity/brain/07c65a8c-41ff-4b21-a4e8-d135e0acb2d8/gradient-glow-overlay-comparison.jpg', quality=90)

print("Gradient and glow overlay comparisons generated successfully!")
