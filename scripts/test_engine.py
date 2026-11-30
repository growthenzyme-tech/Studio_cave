import os
import sys
import numpy as np
from PIL import Image, ImageFilter
import imageio_ffmpeg

def create_depth_map(img_arr):
    h, w, _ = img_arr.shape
    y_coords, x_coords = np.mgrid[0:h, 0:w].astype(np.float32)
    y_norm = y_coords / h
    x_norm = x_coords / w

    # Base gradient depth from top (sky, far) to bottom (road, near)
    # 0 = far, 1 = near
    depth = y_norm ** 1.3

    # Sky zone: very far (y_norm < 0.20)
    # Mask sky by color (high blue, moderate luminance)
    r = img_arr[:, :, 0].astype(np.float32)
    g = img_arr[:, :, 1].astype(np.float32)
    b = img_arr[:, :, 2].astype(np.float32)
    
    sky_mask = (y_norm < 0.25) & (b > r + 10) & (b > 100)
    depth[sky_mask] = np.clip(depth[sky_mask] * 0.15, 0.02, 0.1)

    # Trees in background on the left and right
    tree_mask = ((x_norm < 0.12) | (x_norm > 0.88)) & (y_norm < 0.75) & (g > r) & (r < 100)
    depth[tree_mask] = np.clip(depth[tree_mask] * 0.4, 0.15, 0.3)

    # Building middle & upper facade
    building_mask = (x_norm >= 0.12) & (x_norm <= 0.88) & (y_norm >= 0.16) & (y_norm < 0.76)
    # Give the building a solid architectural depth plane with subtle level stepping
    depth[building_mask] = 0.55 + 0.15 * (y_norm[building_mask] - 0.16) / 0.60

    # Upper floor pergola & roof: slightly further than cantilever
    pergola_mask = (y_norm >= 0.16) & (y_norm < 0.36) & (x_norm >= 0.14) & (x_norm <= 0.68)
    depth[pergola_mask] = 0.48

    # Cantilevered middle balcony (stands forward)
    cantilever_mask = (y_norm >= 0.36) & (y_norm < 0.64) & (x_norm >= 0.35) & (x_norm <= 0.93)
    depth[cantilever_mask] = 0.68

    # Boundary wall & gate (foreground)
    wall_mask = (y_norm >= 0.74) & (y_norm < 0.87)
    depth[wall_mask] = 0.88

    # Road & curb (closest)
    road_mask = (y_norm >= 0.87)
    depth[road_mask] = 0.95 + 0.05 * (y_norm[road_mask] - 0.87) / 0.13

    # Smooth the depth map heavily with Gaussian blur so there are zero tears or hard seams
    depth_img = Image.fromarray((np.clip(depth, 0, 1) * 255).astype(np.uint8))
    depth_smooth = np.array(depth_img.filter(ImageFilter.GaussianBlur(radius=18))).astype(np.float32) / 255.0

    return depth_smooth

def extract_lighting_layers(img_arr):
    r = img_arr[:, :, 0].astype(np.float32)
    g = img_arr[:, :, 1].astype(np.float32)
    b = img_arr[:, :, 2].astype(np.float32)

    # Warm light detection: warm tones (R > B, R > 130, G > 100) or high luminance highlights
    warm_diff = np.clip((r - b * 0.7) / 50.0, 0, 1)
    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    warm_lum = np.clip((lum - 0.5) / 0.4, 0, 1)
    
    warm_mask = warm_diff * warm_lum
    # Pot lights and uplights are very bright
    spots_mask = np.clip((lum - 0.82) / 0.18, 0, 1) * warm_diff

    total_light_mask = np.clip(warm_mask * 0.7 + spots_mask * 0.8, 0, 1)

    # Generate bloom halo
    light_img = Image.fromarray((total_light_mask * 255).astype(np.uint8))
    bloom_halo = np.array(light_img.filter(ImageFilter.GaussianBlur(radius=14))).astype(np.float32) / 255.0

    return total_light_mask, bloom_halo

if __name__ == '__main__':
    img_path = 'public/Hero/Hero.jpg'
    img = Image.open(img_path).convert('RGB')
    arr = np.array(img)
    depth = create_depth_map(arr)
    light_mask, bloom_halo = extract_lighting_layers(arr)

    # Save debug previews
    os.makedirs('scripts/debug', exist_ok=True)
    Image.fromarray((depth * 255).astype(np.uint8)).save('scripts/debug/depth.jpg')
    Image.fromarray((light_mask * 255).astype(np.uint8)).save('scripts/debug/light_mask.jpg')
    Image.fromarray((bloom_halo * 255).astype(np.uint8)).save('scripts/debug/bloom_halo.jpg')
    print("Debug maps generated successfully!")
