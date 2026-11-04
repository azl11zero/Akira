import os
from PIL import Image

def sample_image(img_path, points):
    img = Image.open(img_path).convert('RGB')
    w, h = img.size
    samples = {}
    for name, (px, py) in points.items():
        x = int(px * w)
        y = int(py * h)
        x = max(0, min(w - 1, x))
        y = max(0, min(h - 1, y))
        r, g, b = img.getpixel((x, y))
        samples[name] = {
            'coord': (f"{int(px*100)}%", f"{int(py*100)}%"),
            'pixel': (x, y),
            'rgb': (r, g, b),
            'hex': f"#{r:02x}{g:02x}{b:02x}"
        }
    return samples

points_slide1 = {
    'Top-Left': (0.10, 0.15),
    'Center': (0.50, 0.50),
    'Glow Hotspot': (0.68, 0.45),
    'Bottom-Left': (0.10, 0.85),
    'Bottom-Right': (0.90, 0.85),
}

points_slide2 = {
    'Top-Left': (0.10, 0.15),
    'Center': (0.50, 0.50),
    'Glow Hotspot': (0.70, 0.50),
    'Bottom-Left': (0.10, 0.85),
    'Bottom-Right': (0.90, 0.85),
}

print("=== SLIDE 1: SAMPLED HERO COLORS VS REFERENCE ===")
s1_ref = "design/reference/slide-1-reference.png"
if os.path.exists(s1_ref):
    s1_samples = sample_image(s1_ref, points_slide1)
    for k, v in s1_samples.items():
        print(f"Point: {k:14} @ {v['coord']} -> Pixel {v['pixel']} -> RGB {v['rgb']} -> Hex {v['hex']}")

print("\n=== SLIDE 2: SAMPLED HERO COLORS VS REFERENCE ===")
s2_ref = "design/reference/slide-2-reference.png"
if os.path.exists(s2_ref):
    s2_samples = sample_image(s2_ref, points_slide2)
    for k, v in s2_samples.items():
        print(f"Point: {k:14} @ {v['coord']} -> Pixel {v['pixel']} -> RGB {v['rgb']} -> Hex {v['hex']}")
