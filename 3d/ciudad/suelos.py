# Suelos y cultivos que se repiten sin costura: 512x512 vistos con la cámara de la ciudad (23,27 m de ancho por 37,5 m de fondo).
# Salen con sol; el navegador los mezcla por manchas y les pone la sombra. uso: python suelos.py <salida> [nombres...]
import sys; ARGS = sys.argv[1:]; sys.argv[1:] = ARGS[:1]; from piezas import *
N_ = 512; A = N_ / PX; B = N_ / PX / SE; rng = np.random.default_rng(3)
ORDEN = ['pasto', 'seco', 'tierra', 'adoquin', 'losa', 'arena', 'trigo', 'trigo2', 'cebada', 'rastrojo', 'arado', 'arado2', 'huerta', 'vid', 'mamp', 'pasto2']
def piso(t, capas, relieve=.5, frec=None, amp=0):      # plano en ejes de pantalla (local x = derecha, y = fondo) con las texturas en vueltas enteras
    n = 256; V = []; F = []
    for j in range(3 * n // 2 + 1):
        for i in range(3 * n // 2 + 1): x = (i / n - .75) * A; y = (j / n - .75) * B; V.append((x, y, amp * math.sin(2 * math.pi * (frec[0] * x / A + frec[1] * y / B)) if amp else 0))
    q = 3 * n // 2 + 1; F = [(j * q + i, j * q + i + 1, (j + 1) * q + i + 1, (j + 1) * q + i) for j in range(q - 1) for i in range(q - 1)]; me = bpy.data.meshes.new('p'); me.from_pydata(V, [], F); me.polygons.foreach_set('use_smooth', [True] * len(F))
    m = bpy.data.materials.new('p'); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = .95; co = N.new('ShaderNodeTexCoord'); c = None
    for k, (f, u, v, tinte) in enumerate(capas):
        mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (u / A, v / B, 1); L.new(co.outputs['Object'], mp.inputs[0]); im = N.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f, check_existing=True); L.new(mp.outputs[0], im.inputs[0]); x = N.new('ShaderNodeVectorMath'); x.operation = 'MULTIPLY'; L.new(im.outputs[0], x.inputs[0]); x.inputs[1].default_value = tinte
        if c is None: c = x.outputs[0]
        else:      # mezcla por una onda periódica
            sp = N.new('ShaderNodeSeparateXYZ'); L.new(co.outputs['Object'], sp.inputs[0]); xs = []
            for o, w in ((0, 2 * math.pi / A), (1, 2 * math.pi / B)):
                a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; L.new(sp.outputs[o], a.inputs[0]); a.inputs[1].default_value = w * (k + 1); b = N.new('ShaderNodeMath'); b.operation = 'SINE'; L.new(a.outputs[0], b.inputs[0]); xs.append(b.outputs[0])
            a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; L.new(xs[0], a.inputs[0]); L.new(xs[1], a.inputs[1]); r = N.new('ShaderNodeMapRange'); r.interpolation_type = 'SMOOTHSTEP'; r.inputs['From Min'].default_value = -.5; r.inputs['From Max'].default_value = .5; L.new(a.outputs[0], r.inputs['Value']); z = N.new('ShaderNodeMix'); z.data_type = 'RGBA'; L.new(r.outputs[0], z.inputs[0]); L.new(c, z.inputs[6]); L.new(x.outputs[0], z.inputs[7]); c = z.outputs[2]
    L.new(c, P.inputs['Base Color']); bw = N.new('ShaderNodeRGBToBW'); L.new(c, bw.inputs[0]); bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = relieve; bu.inputs['Distance'].default_value = .14; L.new(bw.outputs[0], bu.inputs['Height']); L.new(bu.outputs[0], P.inputs['Normal']); aov(m); me.materials.append(m); return poner(t.s, me, (0, 0, 0), math.pi / 4)
def malla(V, F, m): me = bpy.data.meshes.new('v'); me.from_pydata(V.tolist(), [], F.tolist()); me.materials.append(m); return me
def briz(P, h, a, incl): n = len(P); u = rng.uniform(0, 6.3, n); D = np.stack([np.cos(u), np.sin(u), 0 * u], 1) * a; H = h * rng.uniform(.65, 1.25, n)[:, None]; tp = P + np.concatenate([rng.normal(0, incl, (n, 2)), np.ones((n, 1))], 1) * H; return np.stack([P - D, P + D, tp], 1).reshape(-1, 3), np.arange(3 * n).reshape(-1, 3)
def matas(P, r, n, al): m = len(P) * n; d = rng.normal(0, 1, (m, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; d[:, 2] = abs(d[:, 2]); C = np.repeat(P, n, 0) + d * r * rng.uniform(.5, 1.05, m)[:, None] * [1, 1, al]; return flora.hojas(3, C, d + [0, 0, .3], .13, None)
def repetir(t, me):      # las matas que cruzan el borde aparecen del otro lado
    for i in (-1, 0, 1):
        for j in (-1, 0, 1): poner(t.s, me, S(i * A, j * B), math.pi / 4)
def al_azar(n): return np.stack([rng.uniform(-A / 2, A / 2, n), rng.uniform(-B / 2, B / 2, n), np.zeros(n)], 1)
def en_surcos(n, f):      # puntos juntados en hileras: f = vueltas en x e y
    P = al_azar(n); g = np.array([f[0] / A, f[1] / B]); s = P[:, :2] @ g; d = (np.round(s) - s) * .72; P[:, :2] += d[:, None] * g / (g @ g); return P
def hileras(f, paso):      # una planta cada tanto sobre cada hilera
    P = []; g = np.array([f[0] / A, f[1] / B]); k = abs(f[1]); L = A; n = round(math.hypot(A, A * f[0] / A * B / f[1]) / paso)
    for i in range(k):
        for j in range(n): x = -A / 2 + A * j / n; y = (i - f[0] * x / A) * B / f[1]; P.append((x + rng.uniform(-.15, .15), (y + B / 2) % B - B / 2 + rng.uniform(-.15, .15), 0))
    return np.array(P)
def hacer(t, n):
    s = t.s; [bpy.data.objects.remove(o) for o in list(s.collection.objects) if o.type == 'MESH']; G = GEM; T = TEX
    trigo = lambda f, alto, dens, cols, a=.05: repetir(t, malla(*briz(en_surcos(int(A * B * dens), f), alto, a, .14), material('c' + n, cols, bump=0, suciedad=0, trans=.3)))
    if n.startswith('pasto'):
        piso(t, [(T + '00-pasto_verde.webp', 3, 5, (.76, .92, .56)) if n == 'pasto' else (T + '18-pasto_ramitas.webp', 3, 5, (.84, .93, .56))]); 
        k = 5200 if n == 'pasto' else 4200; P = al_azar(k); P = np.repeat(P, 7, 0); P[:, :2] += rng.normal(0, .28, (len(P), 2)); repetir(t, malla(*briz(P, .34, .035, .4), material('g' + n, ['#5c6b2c', '#76803a', '#8f9048', '#a39a52'], bump=0, suciedad=0, trans=.3)))
    if n == 'seco': piso(t, [(T + '13-pasto_seco.webp', 4, 6, (1.05, .95, .7))]); P = np.repeat(al_azar(3000), 7, 0); P[:, :2] += rng.normal(0, .28, (len(P), 2)); repetir(t, malla(*briz(P, .4, .035, .4), material('gs', ['#8f8a48', '#a39a52', '#b8a860', '#7d7c3c'], bump=0, suciedad=0, trans=.3)))
    if n == 'tierra': piso(t, [(T + '07-tierra_seca.webp', 4, 6, (.95, .86, .72))]); repetir(t, unir([(flora.roca(i, .09 + .1 * rng.random(), MT['mamp']), p) for i, p in enumerate(al_azar(160))]))
    if n == 'adoquin': piso(t, [(G + 'adoquines_gemini.webp', 7, 11, (1.02, .93, .8))], .7)
    if n == 'losa': piso(t, [(G + 'losas_gemini.webp', 5, 8, (1.02, .95, .83))], .6)
    if n == 'arena': piso(t, [(T + '14-arena.webp', 4, 6, (.88, .79, .62))], .4)
    if n in ('trigo', 'trigo2'): piso(t, [(T + '14-arena.webp', 5, 7, (1, .84, .5))]); trigo((47 if n == 'trigo' else -40, 40 if n == 'trigo' else 52), 1.15, 34, ['#c4a24c', '#d6b863', '#ad8a3c', '#e2ca80'])
    if n == 'cebada': piso(t, [(T + '00-pasto_verde.webp', 4, 6, (.8, .92, .5))]); trigo((-40, 46), .85, 34, ['#7f9a3a', '#93ad48', '#6c8730', '#a8b858'])
    if n == 'rastrojo': piso(t, [(T + '14-arena.webp', 5, 7, (.95, .82, .54))]); trigo((40, 40), .28, 9, ['#cdae68', '#b8964f'])
    if n in ('arado', 'arado2', 'huerta', 'vid'):
        f = {'arado': (7, 11), 'arado2': (-7, 11), 'huerta': (-7, 11), 'vid': (6, 10)}[n]; k = {'arado': (.8, .62, .48), 'arado2': (.86, .68, .54), 'huerta': (.62, .5, .4), 'vid': (.92, .78, .62)}[n]; piso(t, [(T + '12-barro_agrietado.webp', 7, 11, k)], .8, f, .24)
        if n == 'huerta': repetir(t, malla(*matas(hileras(f, .95) + [0, 0, .25], .5, 46, .9), MT['parra']))
        if n == 'vid': repetir(t, malla(*matas(hileras(f, .85) + [0, 0, .5], .55, 80, 1.8), MT['parra']))
    ho = None
    if n == 'mamp':      # muro de los muelles, visto de frente: u a lo largo, v hacia arriba
        im = bpy.data.images.load(G + 'mamposteria_gemini.webp', check_existing=True); from PIL import Image; q = Image.open(G + 'mamposteria_gemini.webp').convert('RGB').resize((256, 256), Image.LANCZOS); g = Image.new('RGB', (512, 512)); [g.paste(q, (i * 256, j * 256)) for i in (0, 1) for j in (0, 1)]; g = Image.fromarray(np.clip(np.asarray(g).astype('f4') * [.86, .78, .66], 0, 255).astype('u1')); g.save(f'{t.sal}/mamp.png'); return
    d = -FW * CE + Z_ * SE; t.camara(V3((0, 0, 0)), d, N_, N_, PX); s.cycles.samples = 64; s.cycles.use_denoising = n not in ('pasto', 'seco', 'pasto2'); L, _, _ = t.exr(); L[..., 3] = 1; t.revelar(L, f'{t.sal}/{n}.png'); print(n, round(time.time() - t.t0), flush=True)
def unir(L):
    V = []; F = []; m = None
    for me, p in L: k = len(V); V += [tuple(v.co + Vector(p)) for v in me.vertices]; F += [[i + k for i in q.vertices] for q in me.polygons]; m = me.materials[0]
    me = bpy.data.meshes.new('u'); me.from_pydata(V, [], F); me.materials.append(m); return me
if __name__ == '__main__': t = Taller(ARGS[0], []); t.piso.hide_render = True; [hacer(t, n) for n in (ARGS[1:] or ORDEN)]
