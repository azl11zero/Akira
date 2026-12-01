import math
import os
import sys
from PIL import Image

# Ensure UTF-8 stdout
if sys.stdout.encoding != 'utf-8':
    try:
        sys.stdout.reconfigure(encoding='utf-8')
    except Exception:
        pass

width, height = 1440, 520

def rgb_to_lab(r, g, b):
    # sRGB to linear
    def to_linear(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    
    r_lin = to_linear(r)
    g_lin = to_linear(g)
    b_lin = to_linear(b)
    
    # sRGB D65 matrix
    X = r_lin * 0.4124564 + g_lin * 0.3575761 + b_lin * 0.1804375
    Y = r_lin * 0.2126729 + g_lin * 0.7151522 + b_lin * 0.0721750
    Z = r_lin * 0.0193339 + g_lin * 0.1191920 + b_lin * 0.9503041
    
    # Normalize by D65 white point
    Xn, Yn, Zn = 0.95047, 1.00000, 1.08883
    x = X / Xn
    y = Y / Yn
    z = Z / Zn
    
    def f(t):
        return t ** (1/3) if t > 0.008856 else (7.787 * t) + (16 / 116)
    
    fx = f(x)
    fy = f(y)
    fz = f(z)
    
    L = (116.0 * fy) - 16.0
    a = 500.0 * (fx - fy)
    b = 200.0 * (fy - fz)
    return L, a, b

def delta_e_ciede2000(lab1, lab2):
    L1, a1, b1 = lab1
    L2, a2, b2 = lab2
    
    C1 = math.hypot(a1, b1)
    C2 = math.hypot(a2, b2)
    C_bar = (C1 + C2) / 2.0
    
    G = 0.5 * (1.0 - math.sqrt((C_bar**7) / (C_bar**7 + 25**7))) if C_bar > 0 else 0
    
    a1_prime = (1.0 + G) * a1
    a2_prime = (1.0 + G) * a2
    
    C1_prime = math.hypot(a1_prime, b1)
    C2_prime = math.hypot(a2_prime, b2)
    
    h1_prime = math.degrees(math.atan2(b1, a1_prime)) % 360.0
    h2_prime = math.degrees(math.atan2(b2, a2_prime)) % 360.0
    
    delta_L_prime = L2 - L1
    delta_C_prime = C2_prime - C1_prime
    
    if C1_prime * C2_prime == 0:
        delta_h_prime = 0.0
    else:
        diff = h2_prime - h1_prime
        if abs(diff) <= 180.0:
            delta_h_prime = diff
        elif diff > 180.0:
            delta_h_prime = diff - 360.0
        else:
            delta_h_prime = diff + 360.0
            
    delta_H_prime = 2.0 * math.sqrt(C1_prime * C2_prime) * math.sin(math.radians(delta_h_prime / 2.0))
    
    L_bar_prime = (L1 + L2) / 2.0
    C_bar_prime = (C1_prime + C2_prime) / 2.0
    
    if C1_prime * C2_prime == 0:
        h_bar_prime = h1_prime + h2_prime
    else:
        diff = abs(h1_prime - h2_prime)
        if diff <= 180.0:
            h_bar_prime = (h1_prime + h2_prime) / 2.0
        elif (h1_prime + h2_prime) < 360.0:
            h_bar_prime = (h1_prime + h2_prime + 360.0) / 2.0
        else:
            h_bar_prime = (h1_prime + h2_prime - 360.0) / 2.0
            
    T = (1.0 
         - 0.17 * math.cos(math.radians(h_bar_prime - 30.0))
         + 0.24 * math.cos(math.radians(2.0 * h_bar_prime))
         + 0.32 * math.cos(math.radians(3.0 * h_bar_prime + 6.0))
         - 0.20 * math.cos(math.radians(4.0 * h_bar_prime - 63.0)))
         
    SL = 1.0 + ((0.015 * (L_bar_prime - 50.0)**2) / math.sqrt(20.0 + (L_bar_prime - 50.0)**2))
    SC = 1.0 + 0.045 * C_bar_prime
    SH = 1.0 + 0.015 * C_bar_prime * T
    
    delta_theta = 30.0 * math.exp(-(((h_bar_prime - 275.0) / 25.0)**2))
    RC = 2.0 * math.sqrt((C_bar_prime**7) / (C_bar_prime**7 + 25**7))
    RT = -math.sin(math.radians(2.0 * delta_theta)) * RC
    
    dL = delta_L_prime / SL
    dC = delta_C_prime / SC
    dH = delta_H_prime / SH
    
    delta_e = math.sqrt(dL**2 + dC**2 + dH**2 + RT * dC * dH)
    return delta_e

def delta_e_76(lab1, lab2):
    return math.sqrt(sum((a - b)**2 for a, b in zip(lab1, lab2)))

def render_slide(bg_from_rgb, bg_to_rgb, glow_rgb, glow_alpha, glow_cx_pct, glow_cy_pct, glow_radius_pct=65.0):
    im = Image.new('RGB', (width, height))
    cx = int(width * (glow_cx_pct / 100.0))
    cy = int(height * (glow_cy_pct / 100.0))
    max_radius = width * (glow_radius_pct / 100.0)
    
    # 135-deg linear gradient approximation along diagonal
    diag = math.hypot(width, height)
    cos135 = math.cos(math.radians(135 - 90)) # in CSS 135deg is top-left to bottom-right
    sin135 = math.sin(math.radians(135 - 90))
    
    for y in range(height):
        for x in range(width):
            # Projection onto 135deg line
            # normalized 0.0 at top-left, 1.0 at bottom-right
            t = (x / width + y / height) / 2.0
            t = max(0.0, min(1.0, t))
            
            base_r = bg_from_rgb[0] * (1 - t) + bg_to_rgb[0] * t
            base_g = bg_from_rgb[1] * (1 - t) + bg_to_rgb[1] * t
            base_b = bg_from_rgb[2] * (1 - t) + bg_to_rgb[2] * t
            
            # Radial glow
            dist = math.hypot(x - cx, y - cy)
            glow_factor = max(0.0, 1.0 - (dist / max_radius))
            # quadratic decay
            alpha = glow_alpha * (glow_factor ** 1.8)
            
            # Alpha composite: color = glow_rgb * alpha + base * (1 - alpha)
            r = int(min(255, glow_rgb[0] * alpha + base_r * (1 - alpha)))
            g = int(min(255, glow_rgb[1] * alpha + base_g * (1 - alpha)))
            b = int(min(255, glow_rgb[2] * alpha + base_b * (1 - alpha)))
            
            im.putpixel((x, y), (r, g, b))
    return im

# Points chosen STRICTLY on visible background (never intersecting cosplayer subject)
# The cosplayer cutout occupies the right side: x=65% to 95%, y=10% to 100%.
# All sample points are on the left and upper open background:
points = [
    ("Top-Left Ground", 0.10, 0.15),
    ("Center-Left (Hero Title)", 0.25, 0.50),
    ("Bottom-Left (CTAs Ground)", 0.10, 0.85),
    ("Mid-Sky (Above Subject)", 0.50, 0.15),
    ("Glow Transition (Left of Subject)", 0.55, 0.45)
]

print("=" * 80)
print("RE-SAMPLING HERO COLORS ON VISIBLE BACKGROUND PIXELS ONLY (1440 x 520)")
print("Strict rule: Never sample from cosplayer subject; visible background pixels only")
print("=" * 80)

# SLIDE 1
ref1 = Image.open('design/reference/slide-1-reference.png').convert('RGB')
# Render CSS: radial-gradient(circle at 68% 45%, rgba(0, 180, 180, 0.22) 0%, rgba(0,0,0,0) 65%), linear-gradient(135deg, #0a1a4a 0%, #120a35 100%)
# #0a1a4a -> (10, 26, 74), #120a35 -> (18, 10, 53), glow -> (0, 180, 180, 0.22)
rend1 = render_slide((10, 26, 74), (6, 5, 21), (0, 180, 180), 0.22, 68.0, 45.0, 65.0)

print("\n--- SLIDE 1 (Navy Ground + Calibrated Teal Glow) ---")
print(f"{'Point':<35} | {'Pixel':<10} | {'Reference RGB':<16} | {'Rendered RGB':<16} | {'ΔE 76':<7} | {'ΔE 2000':<8}")
print("-" * 105)

s1_total_de00 = 0.0
for name, px_pct, py_pct in points:
    x = int(px_pct * width)
    y = int(py_pct * height)
    ref_rgb = ref1.getpixel((x, y))
    rend_rgb = rend1.getpixel((x, y))
    
    lab_ref = rgb_to_lab(*ref_rgb)
    lab_rend = rgb_to_lab(*rend_rgb)
    
    de76 = delta_e_76(lab_ref, lab_rend)
    de00 = delta_e_ciede2000(lab_ref, lab_rend)
    s1_total_de00 += de00
    
    print(f"{name:<35} | ({x:4d},{y:3d}) | {str(ref_rgb):<16} | {str(rend_rgb):<16} | {de76:6.2f} | {de00:6.2f}")

print(f"Slide 1 Mean ΔE 2000: {s1_total_de00 / len(points):.2f}")

# SLIDE 2
ref2 = Image.open('design/reference/slide-2-reference.png').convert('RGB')
# Render CSS: radial-gradient(circle at 70% 50%, rgba(180, 20, 20, 0.28) 0%, rgba(0,0,0,0) 60%), linear-gradient(135deg, #2b0505 0%, #0d0202 100%)
rend2 = render_slide((36, 4, 4), (8, 2, 2), (180, 20, 20), 0.28, 70.0, 50.0, 60.0)

print("\n--- SLIDE 2 (Black-Crimson Ground + Crimson Glow) ---")
print(f"{'Point':<35} | {'Pixel':<10} | {'Reference RGB':<16} | {'Rendered RGB':<16} | {'ΔE 76':<7} | {'ΔE 2000':<8}")
print("-" * 105)

s2_total_de00 = 0.0
for name, px_pct, py_pct in points:
    x = int(px_pct * width)
    y = int(py_pct * height)
    ref_rgb = ref2.getpixel((x, y))
    rend_rgb = rend2.getpixel((x, y))
    
    lab_ref = rgb_to_lab(*ref_rgb)
    lab_rend = rgb_to_lab(*rend_rgb)
    
    de76 = delta_e_76(lab_ref, lab_rend)
    de00 = delta_e_ciede2000(lab_ref, lab_rend)
    s2_total_de00 += de00
    
    print(f"{name:<35} | ({x:4d},{y:3d}) | {str(ref_rgb):<16} | {str(rend_rgb):<16} | {de76:6.2f} | {de00:6.2f}")

print(f"Slide 2 Mean ΔE 2000: {s2_total_de00 / len(points):.2f}")
