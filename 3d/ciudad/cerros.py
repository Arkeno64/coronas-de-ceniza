# Cerros y montañas a escala real para el campo de ciudad3.js: relieve con filos, roca en lo empinado, pasto en lo suave y nieve arriba.
# uso: python cerros.py <salida> [filtro]      después: python atlas.py <salida> - cerros
import sys, os, math, numpy as np; SAL, FIL = sys.argv[1], sys.argv[2:]; sys.argv = [sys.argv[0], SAL, 'saltmar', 'nada']; A_ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A_)
import piezas as Z, bpy
def ruido(n, esc, sd):      # ruido suave, n x n, con esc celdas de lado
    R = np.random.RandomState(sd); g = R.rand(esc + 3, esc + 3); t = np.linspace(0, esc, n); i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f); a = g[i][:, i]; b = g[i][:, i + 1]; c = g[i + 1][:, i]; d = g[i + 1][:, i + 1]; fx, fy = f[None], f[:, None]; return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy
def fbm(n, esc, sd, oc=6, filo=False):
    s = 0; am = 1; to = 0
    for o in range(oc):
        q = ruido(n, min(esc * 2 ** o, n // 2), sd + o)
        if filo: q = 1 - abs(2 * q - 1); q = q * q
        s = s + q * am; to += am; am *= .5
    return s / to
def relieve(sd, L, A, alto, filo, n=300):      # L, A: largo y ancho en metros
    y, x = np.mgrid[-1:1:n * 1j, -1:1:n * 1j]; wx, wy = (fbm(n, 3, sd + 50, 4) - .5) * .5, (fbm(n, 3, sd + 60, 4) - .5) * .5; r = np.hypot(x + wx, y + wy); ca = np.clip(1 - r / .86, 0, 1); ca = ca ** (1.05 if filo > .5 else 1) * (1 if filo > .5 else (1.7 - .7 * ca))
    h = ca * ((1 - filo) * (.55 + .45 * fbm(n, 3, sd, 5)) + filo * (.25 + .95 * fbm(n, 3, sd + 9, 7, True))); h += ca * (1 - ca) * .10 * (fbm(n, 24, sd + 20, 3, True) - .3); h = np.maximum(h, 0); return x * L / 2, y * A / 2, h / h.max() * alto - .25
def mat(nieve, verde):      # el color sale de la pendiente y la altura
    m = bpy.data.materials.new('cerro'); m.use_nodes = True; T = m.node_tree; N, L = T.nodes, T.links; P = N['Principled BSDF']; P.inputs['Roughness'].default_value = .95
    def nd(k, **a): q = N.new(k); [setattr(q, i, v) for i, v in a.items()]; return q
    def rampa(ent, cs): r = nd('ShaderNodeValToRGB'); e = r.color_ramp; [e.elements.new(.5) for _ in range(len(cs) - 2)]; [(setattr(e.elements[i], 'position', p), setattr(e.elements[i], 'color', Z.base.lin(c) if isinstance(c, str) else (c, c, c, 1))) for i, (p, c) in enumerate(cs)]; L.new(ent, r.inputs[0]); return r.outputs[0]
    def cu(k, *q): x = nd('ShaderNodeMath', operation=k); [L.new(v, x.inputs[i]) if hasattr(v, 'node') else setattr(x.inputs[i], 'default_value', v) for i, v in enumerate(q)]; return x.outputs[0]
    def mez(f, a, b): x = nd('ShaderNodeMix', data_type='RGBA'); L.new(f, x.inputs[0]); L.new(a, x.inputs[6]); L.new(b, x.inputs[7]); return x.outputs[2]
    g = nd('ShaderNodeNewGeometry'); nz = nd('ShaderNodeSeparateXYZ'); L.new(g.outputs['Normal'], nz.inputs[0]); po = nd('ShaderNodeSeparateXYZ'); L.new(g.outputs['Position'], po.inputs[0])
    def no(e, d=8, est=(1, 1, 1)): mp = nd('ShaderNodeMapping'); L.new(g.outputs['Position'], mp.inputs[0]); mp.inputs['Scale'].default_value = est; x = nd('ShaderNodeTexNoise'); x.inputs['Scale'].default_value = e; x.inputs['Detail'].default_value = d; x.inputs['Roughness'].default_value = .62; L.new(mp.outputs[0], x.inputs[0]); return x.outputs[0]
    n1, n2, n3 = no(.12), no(.9), no(.35, 9, (.5, .5, 2.4)); roca = mez(rampa(n3, [(.32, 0), (.68, 1)]), rampa(n2, [(.3, '#5b544a'), (.7, '#8d8373')]), rampa(n2, [(.3, '#75695a'), (.7, '#a89c88')])); pasto = mez(rampa(n1, [(.38, 0), (.62, 1)]), rampa(n2, [(.3, '#56682e'), (.7, '#7c8a42')]), rampa(n2, [(.3, '#7a7a3c'), (.7, '#a39a55')]))
    pe = cu('ADD', nz.outputs[2], cu('MULTIPLY', cu('SUBTRACT', n2, .5), .34)); pe = cu('ADD', pe, cu('MULTIPLY', cu('MAXIMUM', cu('SUBTRACT', 1, cu('DIVIDE', po.outputs[2], 21)), 0), .30)); c = mez(rampa(pe, [(verde, 0), (verde + .10, 1)]), roca, pasto)
    if nieve: q = cu('ADD', cu('DIVIDE', po.outputs[2], nieve), cu('ADD', cu('MULTIPLY', cu('SUBTRACT', n1, .5), .9), cu('MULTIPLY', cu('SUBTRACT', nz.outputs[2], .62), 1.5))); bl = nd('ShaderNodeRGB'); bl.outputs[0].default_value = (.86, .90, .97, 1); c = mez(rampa(q, [(.94, 0), (1.06, 1)]), c, bl.outputs[0])
    L.new(c, P.inputs['Base Color']); b = nd('ShaderNodeBump'); b.inputs['Strength'].default_value = .9; b.inputs['Distance'].default_value = .8; L.new(n3, b.inputs['Height']); L.new(b.outputs[0], P.inputs['Normal']); Z.aov(m); return m
#        semilla largo ancho alto filo nieve verde
CERROS = [(3, 128, 104, 52, .85, 40, .80), (17, 112, 96, 44, .8, 0, .74), (31, 140, 100, 56, .9, 34, .82), (45, 100, 84, 36, .7, 0, .70), (58, 96, 80, 17, .12, 0, .42), (71, 118, 84, 22, .2, 0, .45), (83, 84, 72, 13, .1, 0, .40)]
def malla(i):
    sd, L, A, al, fi, ni, ve = CERROS[i]; x, y, h = relieve(sd * 100, L, A, al, fi); n = len(x); me = bpy.data.meshes.new('cerro'); k = np.arange(n * n).reshape(n, n); fs = np.stack([k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]], -1).reshape(-1, 4); z = h.ravel(); fs = fs[(z[fs] > -.2).any(1)]; me.from_pydata(np.stack([x.ravel(), y.ravel(), z], -1).tolist(), [], fs.tolist()); me.polygons.foreach_set('use_smooth', [True] * len(fs)); me.materials.append(mat(ni, ve)); return me
if __name__ == '__main__':
    t = Z.Taller(SAL, FIL)
    for i in range(len(CERROS)): t.hacer(f'cerro.{i}.0', malla(i), 0, 9, 0)
    import glob      # el pie se funde con el pasto: transparencia según la altura
    for f in glob.glob(SAL + '/cerro.*-d.npy'):
        d = np.load(f).astype('f4'); z = d[..., 1]; n = max(d.shape); r = fbm(n, 40, 5, 5)[:d.shape[0], :d.shape[1]]; q = np.clip((z - .1 - 2.6 * r) / 2.4, 0, 1); q = q * q * (3 - 2 * q)
        if os.path.exists(f + '.ok'): continue
        d[..., 0] *= q; np.save(f, d.astype('f2')); open(f + '.ok', 'w').close()
