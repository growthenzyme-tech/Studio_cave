import os

import cv2
import numpy as np

src = os.path.join(os.environ["TEMP"], "yt_thumb.jpg")
img = cv2.imread(src)
if img is None:
    raise SystemExit(f"cannot read {src}")
h, w = img.shape[:2]

y0, y1 = int(h * 0.865), int(h * 0.965)
band = img[y0:y1]

# Find second yellow "|" (after PLOT)
b, g, r = [band[:, :, i].astype(int) for i in range(3)]
yellow = (r > 130) & (g > 90) & (b < 100) & (r - b > 50)
yellow_cols = np.where(yellow.any(axis=0))[0]
groups = []
start = prev = yellow_cols[0]
for c in yellow_cols[1:]:
    if c - prev > 6:
        groups.append((start, prev))
        start = c
    prev = c
groups.append((start, prev))
sep_left, sep_right = groups[-1]

gray = cv2.cvtColor(band, cv2.COLOR_BGR2GRAY)
white = (gray > 150) & (band.max(axis=2) - band.min(axis=2) < 50)
left_of_sep = white[:, : sep_left - 2]
text_cols = np.where(left_of_sep.any(axis=0))[0]
plot_end = int(text_cols[-1])
x0 = plot_end + 6
x1 = w
print(f"plot_end={plot_end} sep={sep_left}-{sep_right} from x={x0}")

# Glyph-only mask: white text + yellow separators from x0 to right edge,
# plus the second yellow separator itself
mask = np.zeros((h, w), np.uint8)

region = img[y0:y1, x0:x1]
rg = cv2.cvtColor(region, cv2.COLOR_BGR2GRAY)
rwhite = (rg > 140) & (region.max(axis=2) - region.min(axis=2) < 55)
rb, rgc, rr = [region[:, :, i].astype(int) for i in range(3)]
ryellow = (rr > 120) & (rgc > 80) & (rb < 110) & (rr - rb > 40)
glyphs = (rwhite | ryellow).astype(np.uint8) * 255

# Also the separator immediately left of x0 (the "|" after PLOT)
sep_region = img[y0:y1, sep_left - 2 : x0 + 2]
sg = cv2.cvtColor(sep_region, cv2.COLOR_BGR2GRAY)
swhite = (sg > 140) & (sep_region.max(axis=2) - sep_region.min(axis=2) < 55)
sb, sgc, sr = [sep_region[:, :, i].astype(int) for i in range(3)]
syellow = (sr > 120) & (sgc > 80) & (sb < 110) & (sr - sb > 40)
sep_glyphs = (swhite | syellow).astype(np.uint8) * 255

mask[y0:y1, x0:x1] = glyphs
mask[y0:y1, max(0, sep_left - 2) : x0 + 2] = np.maximum(
    mask[y0:y1, max(0, sep_left - 2) : x0 + 2], sep_glyphs
)

# Dilate to catch antialiasing
mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)

print("mask pixels:", int((mask > 0).sum()))

# Two-pass inpaint
out = cv2.inpaint(img, mask, inpaintRadius=8, flags=cv2.INPAINT_TELEA)
out = cv2.inpaint(out, mask, inpaintRadius=12, flags=cv2.INPAINT_NS)

# Very subtle bottom scrim only in caption band, sampled from existing dark bar —
# low strength so shirt stripes stay visible
sample = img[y1 - 12 : y1 - 4, int(w * 0.10) : int(w * 0.40)].reshape(-1, 3)
bar_color = sample.mean(axis=0)
band_h = max(y1 - y0 - 1, 1)
for y in range(y0, y1):
    ty = (y - y0) / band_h
    a = 0.08 + 0.18 * ty  # gentle
    row = out[y].astype(np.float32)
    # only strengthen slightly on repaired right side
    for x in range(x0, w):
        aa = min(0.35, a * 1.2)
        row[x] = row[x] * (1 - aa) + bar_color.astype(np.float32) * aa
    out[y] = row.astype(np.uint8)

dest = os.path.join(
    r"C:\Users\Victus\OneDrive\Desktop\studio\Studio_cave\public\images",
    "featured-film-thumb.jpg",
)
cv2.imwrite(dest, out, [int(cv2.IMWRITE_JPEG_QUALITY), 93])
print("wrote", dest, os.path.getsize(dest))
