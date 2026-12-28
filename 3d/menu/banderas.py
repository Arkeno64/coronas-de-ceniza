# Telas de las banderas: toma las pintadas de 3d/referencias/banderas, agranda el emblema y arma las que faltan con los escudos del juego.
# uso: python banderas.py  ->  telas/bandera_<raza>.jpg (la que flamea) y telas/estandarte_<raza>.jpg (la que cuelga de las torres)
import sys, os; import numpy as np; from PIL import Image, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); REF = D + '/../referencias/banderas/'; ESC = D + '/../../img/arte/'; O = D + '/telas'; os.makedirs(O, exist_ok=True)
ar = lambda im: np.asarray(im.convert('RGB')).astype(np.float32); img = lambda a: Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
def suave(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def pano(a, x0, x1, y0, y1, u0, u1):      # tapa el emblema con tela limpia (la franja u0-u1 espejada)
    h, w = a.shape[:2]; X0, X1, Y0, Y1, U0, U1 = int(x0 * w), int(x1 * w), int(y0 * h), int(y1 * h), int(u0 * w), int(u1 * w); a = a.copy(); t = a[Y0:Y1, U0:U1]; t = np.concatenate([t, t[:, ::-1]], 1)
    a[Y0:Y1, X0:X1] = np.tile(t, (1, (X1 - X0) // t.shape[1] + 1, 1))[:, :X1 - X0]; return a
def tenir(a, base, color):                # cambia el color de la tela y deja el dorado de la guarda
    d = np.linalg.norm(a - base, axis=2) ; m = 1 - suave(45, 95, d); l = a.mean(2, keepdims=True) / np.mean(base); return a * (1 - m[..., None]) + np.array(color, np.float32) * l * m[..., None]
def recorte(a, base, lo=38, hi=80):       # emblema con transparencia
    al = suave(lo, hi, np.linalg.norm(a - base, axis=2)); im = img(a).convert('RGBA'); im.putalpha(Image.fromarray((al * 255).astype(np.uint8))); return im.crop(Image.fromarray(((al > .5) * 255).astype(np.uint8)).filter(ImageFilter.MedianFilter(5)).getbbox())
def bordar(tela, em, alto, cx=.5, cy=.5):  # emblema con un poco de relieve
    W, H = tela.size; k = alto * H / em.height; em = em.resize((round(em.width * k), round(em.height * k)), Image.LANCZOS); p = (round(W * cx - em.width / 2), round(H * cy - em.height / 2)); s = Image.new('L', tela.size, 0); s.paste(em.split()[3], (p[0] + 5, p[1] + 7)); s = s.filter(ImageFilter.GaussianBlur(5)).point(lambda v: v * .55)
    tela = tela.convert('RGB'); tela.paste((14, 12, 14), (0, 0), s); tela.paste(em, p, em); return tela
med = lambda a, x, y: np.median(a[int(y * a.shape[0]) - 20:int(y * a.shape[0]) + 20, int(x * a.shape[1]) - 20:int(x * a.shape[1]) + 20].reshape(-1, 3), 0)
def figura(tipo, n=700):                  # engranaje con cerradura (gnomos) y martillo (enanos), como en los escudos del juego
    from PIL import ImageDraw, ImageChops; import math; k = 2; m = Image.new('L', (n * k, n * k), 0); d = ImageDraw.Draw(m); c = n * k / 2; r = c * .94; P = lambda *q: [(c + x * r, c + y * r) for x, y in q]
    if tipo == 'gnomos':
        L = []
        for i in range(8):
            a = i * math.pi / 4
            for e, q in ((-.27, .74), (-.19, .99), (.19, .99), (.27, .74)): L.append((math.cos(a + e) * q, math.sin(a + e) * q))
        d.polygon(P(*L), fill=255); d.ellipse(P((-.77, -.77), (.77, .77)), fill=255); d.ellipse(P((-.23, -.36), (.23, .1)), fill=0); d.polygon(P((-.1, 0), (.1, 0), (.2, .42), (-.2, .42)), fill=0)
    elif tipo == 'saltmar':      # rosa de los vientos de cuatro puntas, como en su escudo
        L = [q for i in range(4) for a in (i * math.pi / 2 - math.pi / 2,) for q in ((math.cos(a) * .99, math.sin(a) * .99), (math.cos(a + math.pi / 4) * .27, math.sin(a + math.pi / 4) * .27))]; d.polygon(P(*L), fill=255); d.ellipse(P((-.3, -.3), (.3, .3)), fill=255); d.ellipse(P((-.17, -.17), (.17, .17)), fill=0)
    else:
        d.rounded_rectangle(P((-.11, -.4), (.11, .98)), r * .04, fill=255); d.rounded_rectangle(P((-.17, .8), (.17, .99)), r * .05, fill=255); d.polygon(P((-.62, -.86), (.62, -.86), (.66, -.62), (.62, -.32), (-.62, -.32), (-.66, -.62)), fill=255)
        for q in (-1, 1): d.polygon(P((q * .56, -.93), (q * .84, -.99), (q * .84, -.19), (q * .56, -.25)), fill=255)
    m = m.resize((n, n), Image.LANCZOS); g = lambda px: m.filter(ImageFilter.GaussianBlur(px)); a = np.asarray(m) / 255.; R = np.random.default_rng(3)
    bajo = np.asarray(g(9)) / 255.; luz = bajo - np.roll(np.roll(bajo, 9, 0), 7, 1); hilo = (np.indices((n, n)).sum(0) // 5 % 2) * 7 - 3.5     # relieve bordado y puntadas en diagonal
    col = np.array([232, 222, 196], np.float32) * (.93 + .5 * luz)[..., None] + hilo[..., None] + R.normal(0, 5, (n, n, 1)); den = np.asarray(m.filter(ImageFilter.MinFilter(15))) / 255.; den2 = np.asarray(m.filter(ImageFilter.MinFilter(29))) / 255.
    oro = np.clip(den - den2, 0, 1)[..., None]; col = col * (1 - oro) + np.array([178, 128, 48]) * oro; bor = (1 - den)[..., None]; col = col * (1 - bor) + np.array([44, 30, 22]) * bor; im = img(col).convert('RGBA'); im.putalpha(m); return im.crop(m.getbbox())
if __name__ == '__main__':
    A = {n: ar(Image.open(REF + n + '.png')) for n in ('aldric-leon', 'thalyr-ciervo-oro', 'varn-jabali', 'eldwen-hoja-2', 'varn-estandarte', 'thalyr-estandarte')}
    T = lambda a: a.transpose(1, 0, 2); C = {n: med(a, .2, .5) if a.shape[1] > a.shape[0] else med(a, .5, .1) for n, a in A.items()}; AZUL = (38, 78, 150); NAR = (190, 88, 30); CEL = (36, 112, 160); VER = (42, 112, 64); ROSA = (172, 52, 98)
    limpia = lambda n: pano(A[n], .09, .91, .13, .87, .1, .27); colg = lambda n: T(pano(T(A[n]), .06, .70, .15, .85, .06, .2))     # paño horizontal y colgante sin emblema
    leon = recorte(A['aldric-leon'][110:-110, 120:-120], C['aldric-leon']); ciervo = recorte(A['thalyr-ciervo-oro'][110:-110, 120:-120], C['thalyr-ciervo-oro'])
    B = dict(humanos=(limpia('aldric-leon'), C['aldric-leon'], AZUL, leon, .80), elfos=(limpia('thalyr-ciervo-oro'), C['thalyr-ciervo-oro'], VER, ciervo, .80),
             gnomos=(limpia('eldwen-hoja-2'), C['eldwen-hoja-2'], CEL, figura('gnomos'), .66), enanos=(limpia('varn-jabali'), C['varn-jabali'], NAR, figura('enanos'), .68), saltmar=(limpia('eldwen-hoja-2'), C['eldwen-hoja-2'], ROSA, figura('saltmar'), .74))
    for r, (t, c, k, e, h) in B.items(): bordar(img(tenir(t, c, k)), e, h).resize((768, 512), Image.LANCZOS).save(O + '/bandera_%s.jpg' % r, quality=90)
    for r, n, k, e, h in (('humanos', 'thalyr-estandarte', AZUL, leon, .245), ('enanos', 'varn-estandarte', NAR, figura('enanos'), .24), ('elfos', 'thalyr-estandarte', VER, ciervo, .27), ('gnomos', 'varn-estandarte', CEL, figura('gnomos'), .22), ('saltmar', 'varn-estandarte', ROSA, figura('saltmar'), .25)):
        bordar(img(tenir(colg(n), C[n], k)), e, h, .5, .36).resize((384, 1152), Image.LANCZOS).save(O + '/estandarte_%s.jpg' % r, quality=90)
