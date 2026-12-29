# Junta las piezas de piezas.py y suelos.py en las hojas que baja el navegador: img/ciudad3/<reino>-{l,d}N.webp, -z.webp, suelo.webp y <reino>.json
# uso: python atlas.py <piezas> <suelos o -> <reino> [piezas de Saltmar, de donde salen los árboles, animales y botes que comparten todos]
import sys, os, io, json, glob, math, numpy as np; from PIL import Image; from scipy import ndimage as nd
sys.path.append(os.path.dirname(os.path.abspath(__file__)) + '/../menu'); from tela import tela
PZ, SU, RE, CO = sys.argv[1], sys.argv[2], (sys.argv[3:] or ['saltmar'])[0], (sys.argv[4:] or [''])[0]; O = os.path.dirname(os.path.abspath(__file__)) + '/../../img/ciudad3/'; os.makedirs(O, exist_ok=True); W = 4096; L = lambda f: np.asarray(Image.open(f)).astype('f4')
TELA = dict(cerros='humanos', adornos='humanos', aldric='humanos', khardun='enanos'); COMUN = ('frondoso', 'pino', 'arbusto', 'roca', 'parva', 'trasto', 'corral', 'bote', 'aspas', 'olivo')
DE = {os.path.basename(f)[:-5]: PZ for f in glob.glob(PZ + '/*.json')}
if CO: DE.update({n: CO for n in (os.path.basename(f)[:-5] for f in glob.glob(CO + '/*.json')) if n.split('.')[0] in COMUN and n not in DE})
N = sorted(DE); P = {n: json.load(open(f'{DE[n]}/{n}.json')) for n in N}
for n in N:      # se recorta lo vacío, en pares, para que la hoja de datos vaya a la mitad
    J = P[n]; a = np.load(f'{DE[n]}/{n}-d.npy')[..., 0] > .03; y = np.where(a.any(1))[0]; x = np.where(a.any(0))[0]; y0, x0 = y[0] // 2 * 2, x[0] // 2 * 2; J['_c'] = (y0, x0); h, w = y[-1] + 1 - y0, x[-1] + 1 - x0; J['w'], J['h'] = w + w % 2, h + h % 2; J['x'] += x0 / J['ppm']; J['y'] -= y0 / J['ppm']
def acomoda(it, ancho, alto, pad, par):      # estantes; devuelve dónde va cada una
    it = sorted(it, key=lambda t: -t[2]); H = [[]]; x = y = f = 0; R = {}
    for n, w, h in it:
        if x + w > ancho: x = 0; y += f; f = 0
        if y + h > alto: H.append([]); x = y = f = 0
        R[n] = (len(H) - 1, x, y); f = max(f, math.ceil((h + pad) / par) * par); x += math.ceil((w + pad) / par) * par; H[-1].append(y + f)
    return R, [max(h) for h in H]
R, H = acomoda([(n, P[n]['w'], P[n]['h']) for n in N], W, 4096, 8, 8); H = [math.ceil(h / 8) * 8 for h in H]; Hs = [np.zeros((h, W, 4), 'u1') for h in H]; Ds = [np.zeros((h // 2, W // 2, 3), 'u1') for h in H]
for n in N:
    J = P[n]; k, x, y = R[n]; (y0, x0) = J.pop('_c'); w, h = J['w'], J['h']; pr = lambda a: np.pad(a, ((0, 2), (0, 2)) + ((0, 0),) * (a.ndim - 2))[y0:y0 + h, x0:x0 + w]; l = pr(L(f'{DE[n]}/{n}-l.png')[..., :3]); s = pr(L(f'{DE[n]}/{n}-s.png')[..., :3]); d = pr(np.load(f'{DE[n]}/{n}-d.npy').astype('f4')); a = d[..., 0]
    if RE not in ('saltmar', 'aldric', 'eldwen') and n.split('.')[0] not in ('hada', 'myrr', 'triton'):      # el fuego sale salmón del render: naranja con corazón amarillo, solo donde hay luz propia
        m = (d[..., 2] > .3) & (l[..., 0] > 190) & (l[..., 0] - l[..., 1] > 34) & (l[..., 2] > l[..., 1] * .55) & (l[..., 1] < 205); t = np.clip((l[..., 1] - 100) / 95, 0, 1); l = l.copy(); l[..., 1] = np.where(m, 104 + t * 122, l[..., 1]); l[..., 2] = np.where(m, 26 + t * 74, l[..., 2])
    i = nd.distance_transform_edt(a < .93, return_distances=False, return_indices=True) if (a >= .93).any() else np.indices(a.shape); q = l[i[0], i[1]]; Hs[k][y:y + h, x:x + w] = np.dstack([q, np.clip(a, 0, 1) * 255 + .5]).astype('u1')
    lu = lambda c: c @ np.array([.3, .59, .11]); S = nd.gaussian_filter(lu(s), .6) / np.maximum(nd.gaussian_filter(lu(l), .6), 4); z0, z1 = J['z']; e = np.dstack([np.clip((d[..., 1] - z0) / max(z1 - z0, .01), 0, 1), np.clip(S / 1.25, 0, 1), np.clip(d[..., 2], 0, 1)])[i[0], i[1]]
    b = a.reshape(h // 2, 2, w // 2, 2).transpose(0, 2, 1, 3).reshape(h // 2, w // 2, 4).argmax(-1); jy, jx = np.indices(b.shape); e = e[jy * 2 + b // 2, jx * 2 + b % 2]; e[..., 1] = np.round(e[..., 1] * 31) / 31; e[..., 2] = np.where(e[..., 2] > .3, np.round(e[..., 2] * 7) / 7, 0); Ds[k][y // 2:(y + h) // 2, x // 2:(x + w) // 2] = (e * 255 + .5).astype('u1'); J.update(hoja=k, ax=x, ay=y)
kb = lambda f: os.path.getsize(f) // 1024
def webp(im, **k): b = io.BytesIO(); im.save(b, 'WEBP', **k); return b.getvalue()
BL, BM, BC = [], [], []      # hojas de luz, las mismas a la mitad (celular) y datos + sombras + bandera
for k, (a, d) in enumerate(zip(Hs, Ds)):
    a[a[..., 3] < 6] = 0; im = Image.fromarray(a); BL.append(webp(im, quality=80, method=4, alpha_quality=88)); BC.append(webp(Image.fromarray(d), lossless=True, method=5)); BM.append(webp(im.resize((W // 2, a.shape[0] // 2), Image.BOX), quality=78, method=4, alpha_quality=80)); print(a.shape, [len(q[-1]) >> 10 for q in (BL, BC, BM)], 'KB: luz, datos, celular')
SZ = {n: np.load(f'{DE[n]}/{n}-z.npy').astype('f4') for n in N if 's' in P[n]}; R, H = acomoda([(n, z.shape[1], z.shape[0]) for n, z in SZ.items()], 2048, 99999, 2, 1); Z = np.zeros((H[0], 2048), 'u1')
for n, z in SZ.items(): J = P[n]; _, x, y = R[n]; z0, z1 = J['z']; Z[y:y + z.shape[0], x:x + z.shape[1]] = np.where(z != 0, np.clip((z - z0) / max(z1 - z0, .01), 0, 1) * 254 + 1, 0); J['s'].update(x=x, y=y)
BC += [webp(Image.fromarray(Z).convert('RGB'), lossless=True, method=5), webp(tela(TELA.get(RE, RE)).resize((256, 128), Image.LANCZOS), quality=88)]; FI = {}
for c, B in (('-l', BL), ('-m', BM), ('-c', BC)):      # un archivo por grupo: itch.io limita la cantidad
    FI[c] = []; z = 0
    for b in B: FI[c].append([z, len(b)]); z += len(b)
    open(f'{O}{RE}{c}.bin', 'wb').write(b''.join(B)); print(RE + c, z >> 10, 'KB')
def parejo(n):      # saca las manchas que delatarían la repetición
    I = np.asarray(Image.open(f'{SU}/{n}.png').convert('RGB')).astype('f4')
    if n not in ('tierra', 'arena', 'rastrojo', 'seco', 'pasto', 'pasto2'): return Image.fromarray(I.astype('u1'))
    b = np.dstack([nd.gaussian_filter(I[..., c], 12, mode='wrap') for c in range(3)]); m = np.median(I, (0, 1)); I = I / b * m; l = I.mean(-1, keepdims=True); t = m.mean() * 1.22; return Image.fromarray(np.clip(np.where(l > t, I * t / l, I), 0, 255).astype('u1'))
if SU != '-': g = Image.new('RGB', (2048, 2048)); NS = ['pasto', 'seco', 'tierra', 'adoquin', 'losa', 'arena', 'trigo', 'trigo2', 'cebada', 'rastrojo', 'arado', 'arado2', 'huerta', 'vid', 'mamp', 'pasto2']; [g.paste(parejo(n), (i % 4 * 512, i // 4 * 512)) for i, n in enumerate(NS)]; g.save(O + 'suelo.webp', quality=82, method=5); print('suelo', kb(O + 'suelo.webp'), 'KB')
red = lambda v: round(v, 3) if isinstance(v, float) else [red(q) for q in v] if isinstance(v, list) else {k: red(q) for k, q in v.items()} if isinstance(v, dict) else v
v = f'{O}{RE}.json'; ant = json.load(open(v)) if os.path.exists(v) else {}; json.dump(dict(hojas=len(Hs), f=FI, t=dict(w=W, h=[int(a.shape[0]) for a in Hs], zw=2048, zh=int(Z.shape[0])), p={n: red(json.loads(json.dumps(J, default=float))) for n, J in P.items()}, **{k: ant[k] for k in ('g',) if k in ant}), open(v, 'w'), separators=(',', ':'), default=float); print('json', kb(v), 'KB')
