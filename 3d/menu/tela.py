# Banderas que flamean: las usan el fondo del menú (empaquetar.py) y las ciudades (3d/ciudad/atlas.py)
import os; from PIL import Image
def tela(r):      # bandera que flamea: 512x256 para que el navegador la achique bien, con el borde apenas gastado y dos ataduras al mástil
    import numpy as np; b = Image.open(os.path.dirname(os.path.abspath(__file__)) + '/telas/bandera_%s.jpg' % r).convert('RGB').resize((492, 250), Image.LANCZOS); t = Image.new('RGBA', (512, 256), (92, 70, 44, 0)); R = np.random.default_rng(5); y = np.arange(250); x = np.arange(492)
    n = lambda k, m: np.convolve(R.random(k + 12), np.ones(7) / 7, 'same')[6:-6] * m; a = np.minimum.outer(np.full(250, 9e9), np.full(492, 9e9)); a = np.clip(np.minimum(np.minimum(y[:, None] - n(492, 3)[None], 249 - y[:, None] - n(492, 5)[None]), 491 - x[None] - n(250, 9)[:, None]) + .5, 0, 1)
    b = np.asarray(b).astype('f4'); bo = np.clip(np.minimum(np.minimum(y[:, None], 249 - y[:, None]), np.minimum(x[None], 491 - x[None])) / 5, 0, 1)[..., None]; b = b * (.55 + .45 * bo); 
    d = np.minimum(np.minimum(y[:, None], 249 - y[:, None]), np.minimum(x[None], 491 - x[None])); g = (np.clip((d - 5) / 3, 0, 1) * np.clip((27 - d) / 3, 0, 1) * .42)[..., None]; b = b * (1 - g) + np.array([246, 186, 74]) * (.45 + b.mean(2, keepdims=True) / 200) * g; b = np.clip(b, 0, 255)     # la guarda dorada no se apaga al verse chica
    t.paste(Image.fromarray(np.dstack([b, a * 255]).astype('u1'), 'RGBA'), (17, 3))
    for q in (8, 236): t.paste((92, 70, 44, 255), (0, q, 24, q + 9))
    return t
