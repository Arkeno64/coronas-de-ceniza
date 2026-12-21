# Caras de escudo de los pueblos antiguos (PIL), mirando los sprites del juego: 512x512, la UV cubre el cuadrado del escudo.
import math, random, sys, os
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'escudos')
N = 512; C = N // 2
def noise(im, amt, seed):
    r = random.Random(seed); px = im.load()
    for y in range(0, N, 2):
        for x in range(0, N, 2):
            d = int(r.gauss(0, amt))
            for yy in (y, y + 1):
                for xx in (x, x + 1):
                    p = px[xx, yy]; px[xx, yy] = tuple(max(0, min(255, v + d)) for v in p)
    return im
def planks(base, n, seed, dark=0.55):
    im = Image.new('RGB', (N, N), base); d = ImageDraw.Draw(im); r = random.Random(seed); w = N / n
    for k in range(n):
        f = 0.85 + 0.3 * r.random(); col = tuple(int(v * f) for v in base); d.rectangle([k * w, 0, (k + 1) * w, N], fill=col)
        for _ in range(26):   # vetas
            x = k * w + r.random() * w; d.line([(x, 0), (x + r.uniform(-8, 8), N)], fill=tuple(int(v * f * 0.8) for v in base), width=1)
        d.line([(k * w, 0), (k * w, N)], fill=tuple(int(v * dark * 0.6) for v in base), width=4)
    return im
def troll():   # tablones atados con soga, sin pintar
    im = planks((120, 82, 48), 6, 1); d = ImageDraw.Draw(im)
    for rr, wd in ((0.9, 22), (0.42, 16)):
        R = int(C * rr); d.ellipse([C - R, C - R, C + R, C + R], outline=(150, 128, 84), width=wd)
        for a in range(0, 360, 14):   # trenzado de la soga
            x, y = C + R * math.cos(math.radians(a)), C + R * math.sin(math.radians(a)); d.line([(x - 6, y - 6), (x + 6, y + 6)], fill=(96, 78, 50), width=3)
    d.line([(60, 120), (452, 400)], fill=(150, 128, 84), width=16); d.line([(60, 400), (452, 120)], fill=(150, 128, 84), width=16)
    return noise(im, 10, 2)
def gigante():   # madera con aro de hierro y umbo
    im = planks((110, 78, 50), 7, 3); d = ImageDraw.Draw(im)
    d.ellipse([20, 20, N - 20, N - 20], outline=(78, 82, 90), width=34)
    for a in range(0, 360, 20): x, y = C + 218 * math.cos(math.radians(a)), C + 218 * math.sin(math.radians(a)); d.ellipse([x - 7, y - 7, x + 7, y + 7], fill=(150, 156, 165))
    d.ellipse([C - 70, C - 70, C + 70, C + 70], fill=(110, 116, 126), outline=(60, 64, 72), width=8); d.ellipse([C - 34, C - 50, C + 10, C - 10], fill=(170, 176, 186))
    return noise(im, 8, 4)
def hada():   # verde hoja con hoja de plata y borde plateado
    im = Image.new('RGB', (N, N), (96, 140, 84)); d = ImageDraw.Draw(im)
    for y in range(N): d.line([(0, y), (N, y)], fill=(int(80 + 40 * y / N), int(128 + 30 * y / N), int(74 + 20 * y / N)))
    pts = [(C + 150 * math.sin(math.pi * t) * (1 - t) ** 0.3 * (1 if s else -1), 60 + 400 * t) for s in (1, 0) for t in ([i / 30 for i in range(31)] if s else [i / 30 for i in range(30, -1, -1)])]
    d.polygon(pts, fill=(205, 214, 210), outline=(240, 245, 240)); d.line([(C, 70), (C, 470)], fill=(140, 160, 150), width=6)
    for k in range(1, 8): y = 80 + k * 48; w2 = 120 * math.sin(math.pi * (y - 60) / 400); d.line([(C, y), (C - w2, y - 40)], fill=(150, 168, 160), width=3); d.line([(C, y), (C + w2, y - 40)], fill=(150, 168, 160), width=3)
    return noise(im.filter(ImageFilter.SMOOTH), 6, 5)
def triton():   # concha: costillas radiales nacaradas
    im = Image.new("RGB", (N, N), (220, 200, 190)); d = ImageDraw.Draw(im); oy = N * 0.98
    for k in range(16):
        a0 = math.radians(200 + k * 140 / 16); a1 = math.radians(200 + (k + 1) * 140 / 16); f = 0.85 + 0.15 * (k % 2)
        d.polygon([(C, oy), (C + 700 * math.cos(a0), oy + 700 * math.sin(a0)), (C + 700 * math.cos(a1), oy + 700 * math.sin(a1))], fill=(int(232 * f), int(206 * f), int(196 * f)))
    for rr in range(60, 500, 46): d.arc([C - rr, oy - rr, C + rr, oy + rr], 180, 360, fill=(170, 140, 140), width=3)
    for y in range(N):   # brillo de nácar
        for x in range(0, N, 4): pass
    return noise(im.filter(ImageFilter.GaussianBlur(1.5)), 6, 6)
def centauro():   # cuero estirado con pintura roja de guerra
    im = Image.new('RGB', (N, N), (168, 122, 78)); d = ImageDraw.Draw(im)
    d.ellipse([18, 18, N - 18, N - 18], outline=(92, 62, 38), width=30)
    for a in range(0, 360, 30): x, y = C + 214 * math.cos(math.radians(a)), C + 214 * math.sin(math.radians(a)); d.line([(x, y), (C + 245 * math.cos(math.radians(a)), C + 245 * math.sin(math.radians(a)))], fill=(60, 40, 26), width=5)
    d.polygon([(C, 120), (C + 90, C + 40), (C, C + 10), (C - 90, C + 40)], fill=(150, 40, 30)); d.line([(C - 140, C + 110), (C + 140, C + 110)], fill=(150, 40, 30), width=18)
    for k in (-1, 1): d.line([(C + k * 60, C + 140), (C + k * 120, C + 190)], fill=(150, 40, 30), width=12)
    return noise(im, 12, 7)
for n, fn in (('troll', troll), ('gigante', gigante), ('hada', hada), ('triton', triton), ('centauro', centauro)):
    fn().save(os.path.join(OUT, n + '.jpg'), quality=88)
print('ok')

# escamas (armadura de tritón): semicírculos superpuestos en filas desplazadas, 512 repetible
def escamas():
    im = Image.new('RGB', (N, N), (150, 140, 140)); d = ImageDraw.Draw(im); s = 32; r = random.Random(9)
    for row in range(-1, N // (s // 2) + 2):
        y = row * s // 2; off = (s // 2) * (row % 2)
        for col in range(-1, N // s + 2):
            x = col * s + off; f = 0.9 + 0.2 * r.random()
            d.ellipse([x - s // 2, y - s // 2, x + s // 2, y + s // 2], fill=(int(225 * f), int(212 * f), int(212 * f)), outline=(110, 96, 100), width=2)
            d.arc([x - s // 3, y - s // 3, x + s // 3, y + s // 3], 200, 340, fill=(250, 245, 245), width=2)
    return noise(im, 6, 10)
escamas().save(os.path.join(os.path.dirname(OUT), 'texturas', 'escamas.jpg'), quality=88)
