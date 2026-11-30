import os
import sys
import time
import subprocess
import cv2
import numpy as np
import imageio_ffmpeg

def build_refined_depth_map(h, w, img_arr):
    y_coords, x_coords = np.mgrid[0:h, 0:w].astype(np.float32)
    y_norm = y_coords / float(h)
    x_norm = x_coords / float(w)

    r = img_arr[:, :, 0].astype(np.float32)
    g = img_arr[:, :, 1].astype(np.float32)
    b = img_arr[:, :, 2].astype(np.float32)

    # Base perspective gradient from back to front
    depth = y_norm ** 1.35

    # Sky: very far
    sky_mask = (y_norm < 0.26) & (b > r + 15)
    depth[sky_mask] = 0.04

    # Background trees/foliage on left and right
    tree_mask = ((x_norm < 0.14) | (x_norm > 0.86)) & (y_norm < 0.76) & (g >= r - 10) & (b < 140)
    depth[tree_mask] = np.minimum(depth[tree_mask], 0.22)

    # Pergola & Upper level (y 0.16 to 0.36)
    pergola_mask = (y_norm >= 0.16) & (y_norm < 0.36) & (x_norm >= 0.14) & (x_norm <= 0.88)
    depth[pergola_mask] = 0.44

    # Cantilever middle level (y 0.36 to 0.65)
    cantilever_mask = (y_norm >= 0.36) & (y_norm < 0.65) & (x_norm >= 0.32) & (x_norm <= 0.94)
    depth[cantilever_mask] = 0.62

    # Left vertical charcoal column & framing (y 0.36 to 0.65, x 0.12 to 0.32)
    column_mask = (y_norm >= 0.36) & (y_norm < 0.65) & (x_norm >= 0.12) & (x_norm < 0.32)
    depth[column_mask] = 0.58

    # Ground floor facade & carport with luxury car (y 0.65 to 0.76)
    ground_mask = (y_norm >= 0.65) & (y_norm < 0.76) & (x_norm >= 0.12) & (x_norm <= 0.90)
    depth[ground_mask] = 0.74

    # Foreground stone boundary wall & gate (y 0.76 to 0.87)
    wall_mask = (y_norm >= 0.76) & (y_norm < 0.87)
    depth[wall_mask] = 0.88

    # Foreground road & pavement (y >= 0.87)
    road_mask = (y_norm >= 0.87)
    depth[road_mask] = 0.94 + 0.06 * (y_norm[road_mask] - 0.87) / 0.13

    # Smooth the depth map heavily with Gaussian blur
    depth_smooth = cv2.GaussianBlur(depth, (35, 35), 16.0)
    return depth_smooth

def extract_lighting(h, w, img_arr):
    r = img_arr[:, :, 0].astype(np.float32)
    g = img_arr[:, :, 1].astype(np.float32)
    b = img_arr[:, :, 2].astype(np.float32)

    # Warm architectural lights: R > B + 25, R > 130, G > 100
    warm_color_diff = np.clip((r - b - 20) / 35.0, 0, 1)
    intensity = np.clip((r - 120) / 45.0, 0, 1) * np.clip((g - 95) / 45.0, 0, 1)
    is_not_sky = np.clip((r + 10 - b) / 25.0, 0, 1)

    light_mask = warm_color_diff * intensity * is_not_sky

    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    spot_highlights = np.clip((lum - 0.80) / 0.18, 0, 1) * warm_color_diff * is_not_sky

    combined_light = np.clip(light_mask + spot_highlights * 0.8, 0, 1)

    bloom_tight = cv2.GaussianBlur(combined_light, (17, 17), 8.0)
    bloom_wide = cv2.GaussianBlur(combined_light, (45, 45), 22.0)

    # Window reflection mask
    y_norm = np.arange(h)[:, None] / float(h)
    x_norm = np.arange(w)[None, :] / float(w)
    
    win_upper = (y_norm >= 0.18) & (y_norm <= 0.35) & (x_norm >= 0.20) & (x_norm <= 0.58)
    win_mid = (y_norm >= 0.46) & (y_norm <= 0.62) & (x_norm >= 0.38) & (x_norm <= 0.82)
    win_low = (y_norm >= 0.68) & (y_norm <= 0.76) & (x_norm >= 0.20) & (x_norm <= 0.52)
    
    window_mask = (win_upper | win_mid | win_low).astype(np.float32)
    window_mask_smooth = cv2.GaussianBlur(window_mask, (15, 15), 6.0)

    return bloom_tight, bloom_wide, window_mask_smooth

def render_sequence(
    src_bgr,
    output_path,
    fps=30,
    duration=10.0,
    max_push=0.038
):
    h, w, c = src_bgr.shape
    total_frames = int(fps * duration)
    
    # Convert BGR to RGB for depth and light analysis
    src_rgb = cv2.cvtColor(src_bgr, cv2.COLOR_BGR2RGB).astype(np.float32)

    depth_map = build_refined_depth_map(h, w, src_rgb)
    bloom_tight, bloom_wide, window_mask = extract_lighting(h, w, src_rgb)

    xc = np.float32(w * 0.51)
    yc = np.float32(h * 0.56)

    y_dst, x_dst = np.mgrid[0:h, 0:w].astype(np.float32)

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()

    cmd = [
        ffmpeg_exe, '-y',
        '-f', 'rawvideo', '-vcodec', 'rawvideo',
        '-s', f'{w}x{h}', '-pix_fmt', 'bgr24', '-r', str(fps),
        '-i', '-',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '17',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
        output_path
    ]

    print(f"Rendering: {output_path} ({w}x{h}, {total_frames} frames)...")
    t0 = time.time()
    # Note: stderr=subprocess.DEVNULL avoids the 64KB OS pipe buffer blocking
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)

    depth_factor = (0.35 + 0.65 * depth_map).astype(np.float32)
    diag_coord = ((x_dst * 1.2 + y_dst * 0.8) / float(w)).astype(np.float32)

    for f in range(total_frames):
        t = f / float(total_frames)
        
        # Smooth cyclic cosine easing (0 -> 1 -> 0)
        # Guarantees seamless 100% infinite loop
        push_factor = np.float32(0.5 * (1.0 - np.cos(2.0 * np.pi * t)) * max_push)
        scale_field = 1.0 + push_factor * depth_factor

        # 3D parallax coordinates
        map_x = xc + (x_dst - xc) / scale_field
        map_y = yc + (y_dst - yc) / scale_field

        # C++ SIMD Bicubic Warping
        warped_bgr = cv2.remap(src_bgr, map_x, map_y, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
        warped_f32 = warped_bgr.astype(np.float32)

        # 1. Warm breathing pulse (3-4% harmonic variation)
        pulse = 0.038 * np.sin(2.0 * np.pi * t) + 0.018 * np.cos(4.0 * np.pi * t)
        warm_boost = (bloom_tight * 0.7 + bloom_wide * 0.3) * pulse

        # In BGR: B: 10.0, G: 28.0, R: 38.0
        warped_f32[:, :, 0] += warm_boost * 10.0
        warped_f32[:, :, 1] += warm_boost * 28.0
        warped_f32[:, :, 2] += warm_boost * 38.0

        # 2. Window glass reflection sheen
        sweep_pos = 0.8 + 0.3 * np.sin(2.0 * np.pi * t)
        glass_sheen = np.exp(-((diag_coord - sweep_pos) ** 2) / 0.04) * window_mask
        warped_f32[:, :, 0] += glass_sheen * 22.0 # B (cool sky reflection)
        warped_f32[:, :, 1] += glass_sheen * 15.0 # G
        warped_f32[:, :, 2] += glass_sheen * 12.0 # R

        # 3. Micro film grain for pristine anti-banding
        rng = np.random.default_rng(f * 101 + 42)
        grain = rng.normal(0, 0.7, (h, w, 1)).astype(np.float32)
        warped_f32 += grain

        out_frame = np.clip(warped_f32, 0, 255).astype(np.uint8)
        proc.stdin.write(out_frame.tobytes())

    proc.stdin.close()
    proc.wait()
    t1 = time.time()
    print(f"Finished {output_path} in {t1 - t0:.2f}s ({(total_frames/(t1-t0)):.1f} fps)")

def main():
    os.makedirs('public/Hero', exist_ok=True)
    img_path = 'public/Hero/Hero.jpg'
    src = cv2.imread(img_path)
    if src is None:
        raise ValueError(f"Could not load {img_path}")

    # High-resolution Native Framing Video (1080x1390)
    target_w, target_h = 1080, 1390
    src_native = cv2.resize(src, (target_w, target_h), interpolation=cv2.INTER_LANCZOS4)

    # Render MP4
    render_sequence(
        src_native,
        'public/Hero/hero-background.mp4',
        fps=30,
        duration=10.0,
        max_push=0.036
    )

    print("Video generation successfully completed!")

if __name__ == '__main__':
    main()
