import os
import sys
import time
import subprocess
import numpy as np
from PIL import Image, ImageFilter
import imageio_ffmpeg

def build_refined_depth_map(img_arr):
    h, w, _ = img_arr.shape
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

    # Smooth the depth map with heavy Gaussian filter to ensure continuous deformation
    depth_img = Image.fromarray((np.clip(depth, 0, 1) * 255).astype(np.uint8))
    depth_smooth = np.array(depth_img.filter(ImageFilter.GaussianBlur(radius=16))).astype(np.float32) / 255.0

    return depth_smooth

def extract_lighting(img_arr):
    h, w, _ = img_arr.shape
    r = img_arr[:, :, 0].astype(np.float32)
    g = img_arr[:, :, 1].astype(np.float32)
    b = img_arr[:, :, 2].astype(np.float32)

    # Warm architectural lights: R > B + 25, R > 130, G > 100
    # Also exclude pure blue sky
    warm_color_diff = np.clip((r - b - 20) / 35.0, 0, 1)
    intensity = np.clip((r - 120) / 45.0, 0, 1) * np.clip((g - 95) / 45.0, 0, 1)
    
    # Exclude sky (sky has b > 140 and b > r)
    is_not_sky = np.clip((r + 10 - b) / 25.0, 0, 1)

    light_mask = warm_color_diff * intensity * is_not_sky

    # Spot lights (recessed ceiling lights & uplights) are extra bright
    lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    spot_highlights = np.clip((lum - 0.80) / 0.18, 0, 1) * warm_color_diff * is_not_sky

    combined_light = np.clip(light_mask + spot_highlights * 0.8, 0, 1)

    # Architectural bloom halos
    bloom_img = Image.fromarray((combined_light * 255).astype(np.uint8))
    bloom_tight = np.array(bloom_img.filter(ImageFilter.GaussianBlur(radius=8))).astype(np.float32) / 255.0
    bloom_wide = np.array(bloom_img.filter(ImageFilter.GaussianBlur(radius=22))).astype(np.float32) / 255.0

    # Window reflection mask (for subtle glass specular movement)
    y_norm = np.arange(h)[:, None] / float(h)
    x_norm = np.arange(w)[None, :] / float(w)
    
    # Windows: upper (y:0.18-0.35, x:0.20-0.58), middle (y:0.46-0.62, x:0.38-0.82), lower (y:0.68-0.76, x:0.20-0.52)
    win_upper = (y_norm >= 0.18) & (y_norm <= 0.35) & (x_norm >= 0.20) & (x_norm <= 0.58)
    win_mid = (y_norm >= 0.46) & (y_norm <= 0.62) & (x_norm >= 0.38) & (x_norm <= 0.82)
    win_low = (y_norm >= 0.68) & (y_norm <= 0.76) & (x_norm >= 0.20) & (x_norm <= 0.52)
    
    window_mask = (win_upper | win_mid | win_low).astype(np.float32)
    window_mask_smooth = np.array(Image.fromarray((window_mask * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(radius=6))).astype(np.float32) / 255.0

    return combined_light, bloom_tight, bloom_wide, window_mask_smooth

def render_cinematic_video(
    source_img_path,
    output_video_path,
    width=1080,
    height=1390,
    fps=30,
    duration_sec=10.0,
    max_push=0.038
):
    print(f"Loading source reference image: {source_img_path}")
    src_img = Image.open(source_img_path).convert('RGB')
    
    # High-quality resize to target dimensions
    src_img = src_img.resize((width, height), Image.Resampling.LANCZOS)
    src_arr = np.array(src_img, dtype=np.float32)

    h, w, c = src_arr.shape
    total_frames = int(fps * duration_sec)

    depth_map = build_refined_depth_map(src_arr)
    light_mask, bloom_tight, bloom_wide, window_mask = extract_lighting(src_arr)

    # Vanishing point / perspective focus center
    xc = w * 0.51
    yc = h * 0.56

    # Precompute destination coordinate grids
    y_dst, x_dst = np.mgrid[0:h, 0:w].astype(np.float32)

    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    
    # Setup ffmpeg pipe
    cmd = [
        ffmpeg_exe,
        '-y',
        '-f', 'rawvideo',
        '-vcodec', 'rawvideo',
        '-s', f'{w}x{h}',
        '-pix_fmt', 'rgb24',
        '-r', str(fps),
        '-i', '-',
        '-c:v', 'libx264',
        '-preset', 'slow',
        '-crf', '17',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        output_video_path
    ]

    print(f"Starting render to {output_video_path} ({w}x{h}, {total_frames} frames @ {fps} fps)...")
    process = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    t_start = time.time()

    for f in range(total_frames):
        # Normalized time 0 to 1
        t = f / float(total_frames)

        # Smooth cyclic cosine curve for camera push:
        # At t=0: push = 0
        # At t=0.5: push = max_push
        # At t=1.0: push = 0
        # Guaranteed seamless 100% infinite loop
        push_factor = 0.5 * (1.0 - np.cos(2.0 * np.pi * t)) * max_push

        # Parallax scale per pixel: closer objects expand slightly more
        # depth_map is ~0.04 (sky) to 1.0 (road)
        scale_field = 1.0 + push_factor * (0.35 + 0.65 * depth_map)

        # Backward mapping coordinates
        src_x = xc + (x_dst - xc) / scale_field
        src_y = yc + (y_dst - yc) / scale_field

        # Bilinear interpolation
        x0 = np.clip(np.floor(src_x).astype(np.int32), 0, w - 1)
        x1 = np.clip(x0 + 1, 0, w - 1)
        y0 = np.clip(np.floor(src_y).astype(np.int32), 0, h - 1)
        y1 = np.clip(y0 + 1, 0, h - 1)

        wx = (src_x - x0)[:, :, None]
        wy = (src_y - y0)[:, :, None]

        warped = (
            (1.0 - wy) * (1.0 - wx) * src_arr[y0, x0] +
            (1.0 - wy) * wx * src_arr[y0, x1] +
            wy * (1.0 - wx) * src_arr[y1, x0] +
            wy * wx * src_arr[y1, x1]
        )

        # Lighting dynamics:
        # 1. Warm interior and exterior light breathing (subtle 3-4% harmonic pulse)
        pulse = 0.038 * np.sin(2.0 * np.pi * t) + 0.018 * np.cos(4.0 * np.pi * t)
        
        # Add subtle warm bloom enhancement
        warm_boost = (bloom_tight * 0.7 + bloom_wide * 0.3)[:, :, None] * pulse
        # Apply warm color bias to the boost (R: 1.2, G: 0.95, B: 0.5)
        warm_boost_rgb = np.zeros_like(warped)
        warm_boost_rgb[:, :, 0] = warm_boost[:, :, 0] * 38.0
        warm_boost_rgb[:, :, 1] = warm_boost[:, :, 0] * 28.0
        warm_boost_rgb[:, :, 2] = warm_boost[:, :, 0] * 10.0

        frame = warped + warm_boost_rgb

        # 2. Window glass subtle specular sweep:
        # A soft diagonal beam that moves across windows as the camera approaches
        diag_coord = (x_dst * 1.2 + y_dst * 0.8) / float(w)
        sweep_pos = 0.8 + 0.3 * np.sin(2.0 * np.pi * t)
        glass_sheen = np.exp(-((diag_coord - sweep_pos) ** 2) / 0.04) * window_mask
        glass_sheen_rgb = np.zeros_like(frame)
        glass_sheen_rgb[:, :, 0] = glass_sheen * 12.0
        glass_sheen_rgb[:, :, 1] = glass_sheen * 15.0
        glass_sheen_rgb[:, :, 2] = glass_sheen * 22.0 # soft cool sky specular reflection

        frame += glass_sheen_rgb

        # 3. Fine cinema 35mm micro-grain to avoid gradient banding
        # Seeded deterministically per frame
        rng = np.random.default_rng(f * 101 + 42)
        grain = rng.normal(0, 0.75, (h, w, 1)).astype(np.float32)
        frame += grain

        # Clip and write
        frame_uint8 = np.clip(frame, 0, 255).astype(np.uint8)
        process.stdin.write(frame_uint8.tobytes())

        if (f + 1) % 60 == 0 or (f + 1) == total_frames:
            elapsed = time.time() - t_start
            fps_proc = (f + 1) / elapsed
            print(f"Rendered {f + 1}/{total_frames} frames ({fps_proc:.1f} fps)")

    process.stdin.close()
    process.wait()

    total_time = time.time() - t_start
    print(f"Rendering complete! Output saved to {output_video_path} in {total_time:.1f}s")

if __name__ == '__main__':
    os.makedirs('public/Hero', exist_ok=True)
    render_cinematic_video(
        source_img_path='public/Hero/Hero.jpg',
        output_video_path='public/Hero/hero-background.mp4',
        width=1080,
        height=1390,
        fps=30,
        duration_sec=10.0,
        max_push=0.038
    )
