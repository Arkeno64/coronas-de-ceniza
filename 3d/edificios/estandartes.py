# Texturas de estandartes: tela azul con borde dorado y el icono de recurso (láminas de Gemini 06-13, fondo magenta quitado)
import sys, os
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
H3D = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R = H3D + '/referencias/'; OUT = H3D + '/edificios/tex/'
ICON = {'oro': '06-icono-oro', 'madera': '07-icono-madera', 'hierro': '08-icono-hierro', 'piedra': '09-icono-piedra', 'grano': '10-icono-grano',
        'caballos': '11-icono-caballos', 'santuario': '12-icono-santuario', 'puerto': '13-icono-puerto'}
W, H = 256, 512
cloth = Image.open(H3D + '/unidades/texturas/tela_azul.jpg').convert('RGB').resize((W, W))
def base(col=None):
    im = Image.new('RGB', (W, H))
    for y in range(0, H, W): im.paste(cloth, (0, y))
    if col: im = Image.blend(im, Image.new('RGB', (W, H), col), 0.82)
    d = ImageDraw.Draw(im); g = (212, 168, 66)
    d.rectangle([0, 0, W - 1, H - 1], outline=g, width=14); d.rectangle([22, 22, W - 23, H - 23], outline=(150, 112, 40), width=3)
    return im
def icon(name):
    a = np.asarray(Image.open(R + name + '.png').convert('RGB')).astype(np.int16)
    m = np.minimum(a[..., 0], a[..., 2]) - a[..., 1]                    # cuánto magenta
    al = np.clip(1 - (m - 70) / 90, 0, 1); al[a[..., 1] > 150] = 1
    rgba = np.dstack([a.astype(np.uint8), (al * 255).astype(np.uint8)])
    im = Image.fromarray(rgba, 'RGBA'); bb = Image.fromarray((al > 0.5).astype(np.uint8) * 255).getbbox()
    return im.crop(bb)
for k, f in ICON.items():
    im = base(); ic = icon(f); s = 170 / max(ic.size); ic = ic.resize((max(1, int(ic.size[0] * s)), max(1, int(ic.size[1] * s))), Image.LANCZOS)
    im.paste(ic, ((W - ic.size[0]) // 2, 150 - ic.size[1] // 2 + 20), ic)
    im.convert('RGB').save(OUT + 'est_' + k + '.jpg', quality=88)
# bandidos: tela negra raída con dos espadas cruzadas en rojo
im = base((34, 30, 28)); d = ImageDraw.Draw(im)
for (x0, y0, x1, y1) in [(60, 100, 196, 300), (196, 100, 60, 300)]: d.line([x0, y0, x1, y1], fill=(170, 40, 32), width=16)
for (x, y) in [(84, 270), (172, 270)]: d.line([x - 24, y - 10, x + 24, y + 10] if x < 128 else [x - 24, y + 10, x + 24, y - 10], fill=(170, 40, 32), width=10)
im.save(OUT + 'est_bandidos.jpg', quality=88)
print('ok')
