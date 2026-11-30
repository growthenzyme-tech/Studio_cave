import sys
import numpy as np
from PIL import Image
from scipy import ndimage

path = sys.argv[1]
out_path = sys.argv[2] if len(sys.argv) > 2 else path
fill = tuple(int(sys.argv[3][i:i+2], 16) for i in (0, 2, 4)) if len(sys.argv) > 3 else (182, 208, 230)

im = Image.open(path).convert("RGBA")
a = np.asarray(im).astype(np.int16)
h, w, _ = a.shape

def detect_period(region):
    row = region[region.shape[0] // 2, :, :3].mean(axis=-1)
    # classify white vs gray
    is_w = row >= 240
    is_g = np.abs(row - 187) <= 25
    checker = is_w | is_g
    changes = np.where(np.diff(checker.astype(int)) != 0)[0]
    if len(changes) < 2:
        return None
    widths = np.diff(changes)
    widths = widths[(widths >= 4) & (widths <= 64)]
    if len(widths) == 0:
        return None
    return int(np.median(widths))

corner = a[:128, :128, :3]
P = detect_period(corner)
if P is None:
    print("failed to detect checker period", file=sys.stderr)
    sys.exit(1)
print("period:", P)

c00 = corner[P // 2, P // 2]
parity0_is_white = bool(np.all(np.abs(c00 - 255) <= 20))
print("parity0 white:", parity0_is_white, "c00:", c00)

yy, xx = np.mgrid[0:h, 0:w]
parity = ((xx // P) + (yy // P)) % 2
expected_white = (parity == 0) if parity0_is_white else (parity == 1)

W = np.array([255, 255, 255])
G = np.array([187, 187, 187])
expected = np.where(expected_white[..., None], W, G)

tol = 30
rgb = a[..., :3]
mask = np.all(np.abs(rgb - expected) <= tol, axis=-1)
print("mask pixels:", int(mask.sum()))

labels, n = ndimage.label(mask, structure=np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]]))
print("components:", n)

min_size = max(50, P * P // 2)
sizes = ndimage.sum(mask, labels, index=np.arange(1, n + 1))
keep = np.zeros(n + 1, dtype=bool)
for i, s in enumerate(sizes, start=1):
    if s >= min_size:
        keep[i] = True
final_mask = keep[labels]
print("kept pixels:", int(final_mask.sum()))

out = a.copy()
fill_arr = np.array([fill[0], fill[1], fill[2], 255], dtype=np.int16)
out[final_mask] = fill_arr

# anti-aliased edge pixels between building and checkerboard
edge = ndimage.binary_dilation(final_mask, iterations=2) & ~final_mask
near_white = np.all(np.abs(rgb - 255) <= 40, axis=-1)
near_gray = np.all(np.abs(rgb - 187) <= 40, axis=-1)
edge_replace = edge & (near_white | near_gray)
out[edge_replace] = fill_arr
print("edge fill pixels:", int(edge_replace.sum()))

result = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), "RGBA")
result.save(out_path, "PNG")
print("saved:", out_path, result.size)
print("corner TL:", result.getpixel((5, 5)))
print("corner TR:", result.getpixel((w - 5, 5)))
