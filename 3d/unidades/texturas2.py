# Texturas gastadas para los soldados (Emiliano 2026-12-21: "muy metálicos... brillo exagerado, muy limpios,
# necesitamos un poco más de realismo"): metal mate con óxido, rayones, abolladuras y mugre; bronce con pátina;
# cuero con grietas y roces; tela de lana con manchas. 512 px, sin costuras. Uso: python3 texturas2.py
import os, numpy as np
from PIL import Image, ImageFilter
O = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'texturas') + '/'
N = 512; rng = np.random.default_rng(11)
def noise(scale, oct=5, seed=None):
    r = np.random.default_rng(seed) if seed is not None else rng; out = np.zeros((N, N)); amp = 1; tot = 0
    for o in range(oct):
        s = max(2, int(N / scale * 2 ** o)); a = r.random((s, s)); a = np.tile(a, (2, 2))   # baldosa: se repite sin costura
        big = np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((N * 2, N * 2), Image.BICUBIC), float)[N // 2:N // 2 + N, N // 2:N // 2 + N] / 255
        out += big * amp; tot += amp; amp *= 0.55
    out /= tot; out -= out.min(); return out / max(1e-6, out.max())
def blobs(scale, thr, soft=0.08, seed=None):
    n = noise(scale, 4, seed); return np.clip((n - thr) / soft, 0, 1)
def scratches(n, lmin, lmax, amp, width=1):
    a = np.zeros((N, N))
    for _ in range(n):
        x0, y0 = rng.integers(0, N, 2); L = rng.integers(lmin, lmax); ang = rng.uniform(0, np.pi); c = rng.uniform(0.5, 1)
        for t in range(L):
            x = int(x0 + t * np.cos(ang)) % N; y = int(y0 + t * np.sin(ang) + 2 * np.sin(t / 9)) % N
            for w in range(width): a[(y + w) % N, x] = max(a[(y + w) % N, x], c)
    return Image.fromarray((a * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.6)), amp
def to_arr(im): return np.asarray(im, float) / 255
def save(name, rgb): Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)).save(O + name + '.jpg', quality=88)
def mix(a, b, t): return a * (1 - t[..., None]) + np.array(b, float)[None, None, :] * t[..., None]

def metal(base, rust=0.35, dark=0.0, seed=1):
    m = noise(48, 5, seed); fine = noise(6, 3, seed + 1)
    lum = 0.84 + 0.12 * (m - 0.5) + 0.06 * (fine - 0.5)
    img = np.array(base, float)[None, None, :] * lum[..., None]
    grime = blobs(30, 0.55, 0.25, seed + 2) * 0.55 + 0.25 * (1 - m)                          # mugre en manchas grandes
    img = mix(img, (46, 42, 36), np.clip(grime * 0.38, 0, 0.38))
    if rust:
        r = blobs(14, 0.72, 0.1, seed + 3) * rust; r2 = blobs(4, 0.8, 0.06, seed + 4) * rust * 0.8
        img = mix(img, (112, 62, 30), np.clip(r + r2, 0, 0.8)); img = mix(img, (70, 40, 22), np.clip(r * blobs(3, 0.6, 0.1, seed + 5), 0, 0.6))
    sc, amp = scratches(160, 8, 60, 1); s = to_arr(sc); img = img * (1 - 0.25 * s[..., None]) + np.array(base, float)[None, None, :] * 1.25 * 0.25 * s[..., None]   # rayones claros
    dents = noise(10, 2, seed + 6); img *= (0.92 + 0.16 * dents)[..., None]
    if dark: img *= (1 - dark)
    return img

def cloth(base, seed=1):
    y, x = np.mgrid[0:N, 0:N]
    weave = 0.5 + 0.5 * np.sign(np.sin(x * np.pi / 3)) * np.sign(np.sin(y * np.pi / 3))
    th = 0.8 + 0.12 * np.sin(x * np.pi / 2.5) ** 2 * weave + 0.12 * np.sin(y * np.pi / 2.5) ** 2 * (1 - weave)
    lum = th + 0.18 * (noise(40, 5, seed) - 0.5) + 0.08 * (noise(3, 2, seed + 1) - 0.5)
    img = np.array(base, float)[None, None, :] * lum[..., None]
    img = mix(img, (58, 48, 36), np.clip(blobs(22, 0.6, 0.2, seed + 2) * 0.45, 0, 0.45))     # manchas de barro
    img = mix(img, (150, 140, 120), np.clip(blobs(8, 0.78, 0.1, seed + 3) * 0.18, 0, 0.2))     # desteñido
    return img

def leather(base, seed=1):
    lum = 0.82 + 0.2 * (noise(30, 5, seed) - 0.5) + 0.12 * (noise(4, 3, seed + 1) - 0.5)
    img = np.array(base, float)[None, None, :] * lum[..., None]
    cr, _ = scratches(260, 4, 18, 1); c = to_arr(cr); img *= (1 - 0.35 * c)[..., None]           # grietas
    img = mix(img, (196, 160, 120), np.clip(blobs(16, 0.68, 0.15, seed + 2) * 0.35, 0, 0.35))   # roces claros
    img = mix(img, (34, 24, 16), np.clip(blobs(26, 0.62, 0.2, seed + 3) * 0.4, 0, 0.4))        # mugre
    return img

def wood(base, seed=1):
    y, x = np.mgrid[0:N, 0:N]; w = noise(60, 3, seed)
    g = np.sin((x + w * 90) * np.pi / 7) * 0.5 + 0.5
    lum = 0.68 + 0.3 * g + 0.12 * (noise(5, 3, seed + 1) - 0.5)
    img = np.array(base, float)[None, None, :] * lum[..., None]
    return mix(img, (40, 30, 22), np.clip(blobs(20, 0.6, 0.2, seed + 2) * 0.4, 0, 0.4))

save('acero', metal((150, 152, 156), 0.35, seed=1))          # acero gastado
save('acero_oscuro', metal((92, 90, 90), 0.45, seed=7))      # hierro ennegrecido
bronze = metal((176, 128, 64), 0.0, seed=13); bronze = mix(bronze, (70, 112, 92), np.clip(blobs(18, 0.66, 0.12, 21) * 0.55, 0, 0.55))   # pátina verde
save('oro', bronze)
save('tela_gris', cloth((206, 202, 194), 3)); save('tela_oro', cloth((214, 172, 92), 4)); save('tela_azul', cloth((60, 86, 150), 5))
save('cuero', leather((120, 78, 46), 9)); save('madera', wood((122, 88, 56), 17))
print('ok')
