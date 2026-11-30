import os
import numpy as np
from PIL import Image, ImageFilter

def create_widescreen_base(ref_img_path, target_w=1920, target_h=1080):
    ref = Image.open(ref_img_path).convert('RGB')
    rw, rh = ref.size # 735, 946

    # Scale ref so it fits target_h with slight margin or exact height
    # Let's scale so height is target_h (1080)
    scale = target_h / float(rh)
    new_rw = int(rw * scale) # ~ 839
    new_rh = target_h # 1080
    ref_scaled = ref.resize((new_rw, new_rh), Image.Resampling.LANCZOS)
    ref_arr = np.array(ref_scaled)

    # Position villa on the right side:
    # right margin ~ 60px, so villa_x0 = target_w - new_rw - 60
    # or villa_x0 = 1920 - 839 - 60 = 1021
    villa_x0 = target_w - new_rw - 40 # 1041
    villa_x1 = villa_x0 + new_rw      # 1880

    # Create empty canvas 1920x1080
    canvas = np.zeros((target_h, target_w, 3), dtype=np.float32)

    # Extract the left edge of ref_arr to sample sky, tree, wall, road colors
    edge_strip = ref_arr[:, 0:15, :] # shape (1080, 15, 3)
    edge_profile = np.mean(edge_strip, axis=1) # shape (1080, 3)

    # Replicate horizontally to the left with subtle natural architectural extension
    for x in range(villa_x0):
        # Add very subtle horizontal gradient to sky (subtly deeper dusk to the far left)
        y_indices = np.arange(target_h)
        col = edge_profile.copy()
        
        # In sky zone (y < 280), dusk gradient gets slightly deeper blue towards left
        sky_factor = np.clip((280 - y_indices) / 280.0, 0, 1)[:, None]
        dist_factor = (villa_x0 - x) / float(villa_x0)
        col = col * (1.0 - sky_factor * dist_factor * 0.12)
        
        canvas[:, x, :] = col

    # Place the villa
    canvas[:, villa_x0:villa_x1, :] = ref_arr

    # Right side margin (from 1880 to 1920)
    right_edge = np.mean(ref_arr[:, -15:, :], axis=1)
    for x in range(villa_x1, target_w):
        canvas[:, x, :] = right_edge

    # Smooth the vertical seam between extension and villa on the left
    seam_w = 24
    for i in range(seam_w):
        alpha = i / float(seam_w)
        x = villa_x0 - seam_w // 2 + i
        if 0 <= x < target_w:
            bg_col = canvas[:, villa_x0 - seam_w // 2, :]
            vf_col = ref_arr[:, max(0, min(new_rw - 1, i)), :]
            # only blend around the transition
            canvas[:, x, :] = bg_col * (1 - alpha) + vf_col * alpha

    # Save preview
    os.makedirs('scripts/debug', exist_ok=True)
    res_img = Image.fromarray(np.clip(canvas, 0, 255).astype(np.uint8))
    res_img.save('scripts/debug/widescreen_base.jpg', quality=95)
    print(f"Widescreen base created: {target_w}x{target_h}")

if __name__ == '__main__':
    create_widescreen_base('public/Hero/Hero.jpg')
