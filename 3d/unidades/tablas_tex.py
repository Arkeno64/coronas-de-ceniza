# Textura de tablas para cascos y cubiertas (guía materials: base clara y neutra; el color de cada cultura la multiplica).
# 8 tablas a lo alto (v), veta recta a lo largo (u), juntas oscuras, cabezas alternadas con clavos. Repite en u y v.
# Uso: python3 tablas_tex.py texturas/tablas.jpg
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
S, N = 512, 8; h = S // N; rnd = np.random.default_rng(4)
def veta(w, hh, seed):
    r = np.random.default_rng(seed)
    base = r.random((hh // 2 + 2, 6))                          # ruido muy estirado a lo largo: veta recta
    img = Image.fromarray((base * 255).astype(np.uint8)).resize((w, hh), Image.BICUBIC)
    a = np.asarray(img, dtype=np.float32) / 255
    y = np.arange(hh)[:, None] + 3 * np.sin(np.arange(w)[None, :] / w * 6.28 * r.uniform(0.5, 1.5) + r.uniform(0, 6))
    lineas = 0.5 + 0.5 * np.sin(y * r.uniform(0.9, 1.6))     # anillos finos
    fino = np.asarray(Image.fromarray((r.random((hh, w // 8)) * 255).astype(np.uint8)).resize((w, hh), Image.BILINEAR), np.float32) / 255
    return 0.55 * a + 0.25 * lineas + 0.2 * fino
out = np.zeros((S, S), np.float32)
for i in range(N):
    for half in range(2):
        x0 = (half * 256 + (i % 2) * 128) % S; v = veta(256, h, 10 * i + half) * (0.85 + 0.25 * rnd.random())
        for k in (0, -S):
            xs = slice(max(0, x0 + k), min(S, x0 + k + 256))
            if xs.stop > xs.start: out[i * h:(i + 1) * h, xs] = v[:, xs.start - (x0 + k):xs.stop - (x0 + k)]
c = np.stack([out * 0.95 + 0.25, out * 0.85 + 0.22, out * 0.7 + 0.18], -1)   # madera clara cálida
img = Image.fromarray((np.clip(c, 0, 1) * 255).astype(np.uint8)); d = ImageDraw.Draw(img)
for i in range(N):
    y = i * h; d.line([(0, y), (S, y)], fill=(40, 30, 22), width=3); d.line([(0, y + 3), (S, y + 3)], fill=(205, 185, 160), width=1)
    for half in range(2):
        x = (half * 256 + (i % 2) * 128) % S; d.line([(x, y), (x, y + h)], fill=(50, 38, 28), width=2)
        for xx in ((x + 8) % S, (x - 8) % S):
            for yy in (y + h * 0.3, y + h * 0.72): d.ellipse([xx - 2, yy - 2, xx + 2, yy + 2], fill=(70, 66, 64))
img.filter(ImageFilter.SMOOTH).save(sys.argv[1], quality=88)
