# Capital al máximo (Aldric): todos los edificios a nivel 5, muralla + supermuralla, Coloso de Bronce.
# Blender headless: python (con bpy) capital.py -- salida.glb   [--kit para exportar solo las piezas]
import sys, math, random
import os as _os
H3D=_os.environ.get('H3D') or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # carpeta 3d/ del repo
OUTF = sys.argv[-1]
exec(open(H3D+'/capital/kit_head.py').read())
exec(open(H3D+'/capital/kit_trees.py').read())
exec(open(H3D+'/capital/kit_ao.py').read())
from mathutils import Vector, Matrix
TX = H3D+'/unidades/texturas/'; TT = H3D+'/mapa/tex/'; TBB = H3D+'/mapa/texb/'
M['teja'] = mat('Teja', tex=TBB + 'teja_aldric.webp', rough=0.8)
M['pizarra'] = mat('Pizarra', tex=TBB + 'pizarra.webp', rough=0.7)
M['sillar2'] = mat('SillarOscuro', tex=TBB + 'sillar_oscuro.webp')
M['mampo'] = mat('Mamposteria', tex=TBB + 'mamposteria.webp')
M['ladrillo'] = mat('Ladrillo', tex=TBB + 'ladrillo.webp')
M['bronce'] = mat('Bronce', (182, 122, 62), 0.38, metal=0.85)
M['bronce2'] = mat('BronceOscuro', (120, 84, 50), 0.45, metal=0.8)
M['azul'] = mat('TelaAzul', tex=TX + 'tela_azul.jpg', rough=0.85)
M['oro'] = mat('TelaOro', tex=TX + 'tela_oro.jpg', rough=0.7)
M['metal'] = mat('Acero', tex=TX + 'acero.jpg', rough=0.45, metal=0.7)
M['cuero'] = mat('Cuero', tex=TX + 'cuero.jpg')
M['losas'] = mat('Losas', tex=TT + '09-losas1.webp', rough=0.85)
M['tierra'] = mat('Tierra', tex=TT + '07-tierra_seca.webp')
M['trigo'] = mat('Trigo', (204, 172, 86), 0.95)
M['huerta'] = mat('Huerta', (96, 126, 54), 0.95)
M['vina'] = mat('Vina', (72, 96, 44), 0.95)
M['rojo'] = mat('TelaRoja', (150, 44, 36), 0.85)
M['blanco'] = mat('TelaBlanca', (226, 218, 196), 0.85)
M['caballo'] = mat('Caballo', (110, 74, 46), 0.8)
M['caballo2'] = mat('Caballo2', (60, 44, 34), 0.8)
fu = mat('Fuego', (255, 170, 60), 0.6); bsdf = fu.node_tree.nodes['Principled BSDF']
bsdf.inputs['Emission Color'].default_value = (1.0, 0.45, 0.08, 1); bsdf.inputs['Emission Strength'].default_value = 4.0; M['fuego'] = fu

TPL = []                                   # objetos plantilla (se instancian con place)
def T(o): TPL.append(o); return o
def rot_bm(bm, a, c=(0, 0, 0)): bmesh.ops.rotate(bm, verts=bm.verts, cent=c, matrix=Matrix.Rotation(a, 3, 'Z')); return bm
def crenel(b, L, y, z, mat_, n=None, w=0.14, h=0.18, d=0.1):
    n = n or max(2, int(L / 0.28))
    for i in range(n): b.add(box((-L / 2 + L * (i + 0.5) / n, y, z), (w, d, h), bev=0.15), mat_)

# ---------- muralla nivel 5 (gruesa, con almenas a ambos lados y adarve) ----------
def wall5():
    b = B(); L = 1.0
    b.add(box((0, 0, 0.62), (L, 0.42, 1.34), bev=0.03), 'gris')
    b.add(box((0, 0, 0.02), (L, 0.56, 0.2), bev=0.15), 'sillar')
    b.add(box((0, 0, 1.3), (L, 0.52, 0.06), bev=0.2), 'gris')
    crenel(b, L, -0.23, 1.42, 'gris', 4); crenel(b, L, 0.23, 1.42, 'gris', 4)
    return T(b.done('muro5'))
def tower5(name, r, h, roof='teja'):
    b = B(); b.add(prism((0, 0, -0.1), (0, 0, h), r, 10, r2=r * 0.94), 'sillar')
    b.add(prism((0, 0, -0.1), (0, 0, 0.35), r * 1.12, 10, r2=r * 1.0, bev=0.1), 'sillar2')
    b.add(prism((0, 0, h), (0, 0, h + 0.16), r * 1.14, 10), 'sillar')
    for i in range(10):
        a = 2 * math.pi * (i + 0.5) / 10; b.add(rot_bm(box((math.cos(a) * r * 1.07, math.sin(a) * r * 1.07, h + 0.26), (0.13, 0.12, 0.2), bev=0.15), 0), 'sillar')
    if roof: b.add(pyramid((0, 0, h + 0.16), r * 1.22, r * 2.3, 10, math.pi / 10), roof); b.add(prism((0, 0, h + 0.16 + r * 2.3 - 0.05), (0, 0, h + 0.16 + r * 2.3 + 0.5), 0.025, 4), 'madera')
    for z in (h * 0.4, h * 0.7): window(b, 0, -r * 0.97, z)
    return T(b.done(name))
# ---------- supermuralla: colosal, con contrafuertes, matacanes y doble adarve ----------
def superwall():
    b = B(); L = 1.0
    b.add(box((0, 0, 1.25), (L, 0.9, 2.6), bev=0.02), 'sillar2')
    b.add(box((0, 0, 0.1), (L, 1.25, 0.4), bev=0.12), 'sillar2')
    b.add(box((0, -0.5, 2.45), (L, 0.18, 0.2), bev=0.2), 'sillar')                  # matacán
    for k in range(3): b.add(box((-L / 2 + L * (k + 0.5) / 3, -0.55, 2.3), (0.06, 0.12, 0.18), bev=0), 'sillar')
    b.add(box((0, 0, 2.58), (L, 1.05, 0.08), bev=0.2), 'sillar')
    crenel(b, L, -0.5, 2.74, 'sillar', 3, 0.2, 0.26, 0.12); crenel(b, L, 0.48, 2.72, 'sillar', 3, 0.18, 0.22, 0.1)
    b.add(box((0.0, -0.5, 0.9), (0.22, 0.25, 1.9), bev=0.1), 'sillar2')              # contrafuerte
    return T(b.done('supermuro'))
def supertower():
    b = B(); r = 1.0; h = 4.2
    b.add(prism((0, 0, -0.1), (0, 0, 1.0), r * 1.18, 12, r2=r * 1.02, bev=0.05), 'sillar2')
    b.add(prism((0, 0, 0.9), (0, 0, h), r, 12), 'sillar2')
    for z in (1.6, 2.8): b.add(prism((0, 0, z), (0, 0, z + 0.08), r * 1.04, 12, bev=0.1), 'sillar')
    b.add(prism((0, 0, h), (0, 0, h + 0.22), r * 1.16, 12), 'sillar')
    for i in range(12):
        a = 2 * math.pi * (i + 0.5) / 12; b.add(rot_bm(box((math.cos(a) * r * 1.1, math.sin(a) * r * 1.1, h + 0.36), (0.2, 0.16, 0.28), bev=0.15), a), 'sillar')
    b.add(prism((0, 0, h + 0.22), (0, 0, h + 1.0), r * 0.62, 10), 'sillar')        # torreta superior
    b.add(pyramid((0, 0, h + 1.0), r * 0.8, r * 1.5, 10, math.pi / 10), 'pizarra')
    b.add(prism((0, 0, h + 2.4), (0, 0, h + 3.2), 0.03, 4), 'madera')
    for a in (0, math.pi / 2, math.pi, 3 * math.pi / 2):
        for z in (1.3, 2.3, 3.4): b.add(rot_bm(box((math.cos(a) * r * 0.99, math.sin(a) * r * 0.99, z), (0.08, 0.06, 0.32), bev=0), a), 'oscuro')   # aspilleras
    return T(b.done('supertorre'))
def supergate():
    b = B()
    for x in (-1.5, 1.5):
        b.add(prism((x, 0, -0.1), (x, 0, 4.6), 1.05, 12), 'sillar2')
        b.add(prism((x, 0, 4.6), (x, 0, 4.8), 1.18, 12), 'sillar')
        for i in range(12):
            a = 2 * math.pi * (i + 0.5) / 12; b.add(rot_bm(box((x + math.cos(a) * 1.12, math.sin(a) * 1.12, 4.95), (0.2, 0.16, 0.28), bev=0.15), a, (x, 0, 4.95)), 'sillar')
        b.add(pyramid((x, 0, 4.8), 1.25, 2.2, 12, math.pi / 12), 'pizarra')
    b.add(box((0, 0, 2.6), (2.2, 1.6, 3.4), bev=0.03), 'sillar2')
    b.add(box((0, -0.8, 1.05), (1.3, 0.1, 2.1), bev=0.1), 'sillar')
    b.add(box((0, -0.84, 1.0), (1.05, 0.1, 1.95), bev=0.08), 'oscuro')
    for k in range(5): b.add(box((-0.42 + k * 0.21, -0.9, 1.1), (0.04, 0.04, 1.9), bev=0), 'metal')     # rastrillo
    for k in range(4): b.add(box((0, -0.9, 0.4 + k * 0.45), (1.0, 0.04, 0.04), bev=0), 'metal')
    crenel(b, 2.2, -0.75, 4.42, 'sillar', 5, 0.24, 0.3, 0.14)
    b.add(box((0, -0.86, 3.1), (0.9, 0.04, 1.1), bev=0.1), 'azul')                    # estandarte
    b.add(box((0, -0.89, 3.15), (0.36, 0.04, 0.44), bev=0.2), 'oro')
    return T(b.done('superpuerta'))
def gate5():
    b = B()
    for x in (-0.6, 0.6):
        b.add(prism((x, 0, -0.1), (x, 0, 2.0), 0.42, 10), 'gris'); b.add(pyramid((x, 0, 2.0), 0.5, 0.9, 10, math.pi / 10), 'teja')
    b.add(box((0, 0, 1.25), (0.9, 0.5, 0.7), bev=0.1), 'gris'); crenel(b, 0.9, -0.22, 1.68, 'gris', 3)
    b.add(box((0, -0.26, 0.45), (0.56, 0.05, 0.9), bev=0.15), 'oscuro')
    return T(b.done('puerta5'))
# ---------- palacio real (torre del homenaje ampliada) ----------
def palace():
    b = B(); W = 3.2; D = 2.6
    b.add(box((0, 0, 0.15), (W + 1.2, D + 1.2, 0.5), bev=0.1), 'sillar2')             # terraza
    for k in range(4): b.add(box((0, -D / 2 - 0.7 - k * 0.14, 0.05 + k * 0.1 - 0.15), (1.6, 0.16, 0.12 + k * 0.1), bev=0.1), 'sillar')
    b.add(box((0, 0, 1.6), (W, D, 2.5), bev=0.03), 'sillar')
    b.add(box((0, 0, 2.9), (W + 0.12, D + 0.12, 0.12), bev=0.2), 'sillar')
    b.add(gable((0, 0, 2.85), W, D, 1.4, o=0.1, rot=math.pi / 2), 'pizarra')
    b.add(box((0, 0.3, 4.2), (1.4, 1.4, 5.5), bev=0.03), 'sillar')                    # torre del homenaje
    b.add(box((0, 0.3, 6.95), (1.6, 1.6, 0.16), bev=0.2), 'sillar'); crenel(b, 1.5, -0.45, 7.12, 'sillar', 5); crenel(b, 1.5, 1.05, 7.12, 'sillar', 5)
    b.add(pyramid((0, 0.3, 7.03), 0.95, 2.0, 4, math.pi / 4), 'pizarra')
    b.add(prism((0, 0.3, 9.0), (0, 0.3, 10.4), 0.04, 4), 'madera'); b.add(box((0.42, 0.3, 10.0), (0.8, 0.03, 0.5), bev=0.1), 'azul')
    for (x, y) in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
        c = (x * W / 2, y * D / 2); b.add(prism((c[0], c[1], -0.1), (c[0], c[1], 3.8), 0.42, 10), 'sillar')
        b.add(pyramid((c[0], c[1], 3.8), 0.52, 1.5, 10, math.pi / 10), 'pizarra'); b.add(prism((c[0], c[1], 5.25), (c[0], c[1], 5.8), 0.02, 4), 'oro')
    b.add(box((0, -D / 2 - 0.02, 0.95), (0.9, 0.08, 1.4), bev=0.12), 'sillar2'); b.add(box((0, -D / 2 - 0.05, 0.9), (0.66, 0.06, 1.2), bev=0.1), 'oscuro')
    for x in (-1.2, -0.6, 0.6, 1.2):
        for z in (1.3, 2.3): window(b, x, -D / 2 - 0.01, z)
    for x in (-0.45, 0.45): b.add(box((x * 2.2, -D / 2 - 0.06, 2.1), (0.36, 0.04, 1.3), bev=0.1), 'azul'); b.add(box((x * 2.2, -D / 2 - 0.08, 2.2), (0.18, 0.03, 0.22), bev=0.2), 'oro')
    for z in (4.5, 5.6): window(b, 0, 0.3 - 0.71, z)
    return T(b.done('palacio'))
# ---------- catedral ----------
def cathedral():
    b = B(); W = 1.6; L = 3.6
    b.add(box((0, 0, 0.0), (W + 0.2, L + 0.2, 0.2), bev=0.1), 'sillar')
    b.add(box((0, 0, 1.1), (W, L, 2.1), bev=0.03), 'sillar'); b.add(gable((0, 0, 2.15), W, L, 1.1), 'pizarra')
    b.add(box((0, 0.4, 0.8), (W + 1.3, 0.9, 1.5), bev=0.04), 'sillar'); b.add(gable((0, 0.4, 1.55), 0.9, W + 1.3, 0.7, rot=math.pi / 2), 'pizarra')
    for x in (-W / 2 - 0.15, W / 2 + 0.15):
        for y in (-1.2, -0.3, 1.2): b.add(box((x, y, 0.9), (0.18, 0.28, 1.7), bev=0.1), 'sillar')        # contrafuertes
    for x in (-0.5, 0.5):
        b.add(box((x, -L / 2 - 0.3, 1.9), (0.7, 0.7, 3.9), bev=0.04), 'sillar')
        b.add(pyramid((x, -L / 2 - 0.3, 3.85), 0.5, 1.8, 8, math.pi / 8), 'pizarra')
    b.add(box((0, -L / 2 - 0.66, 0.75), (0.6, 0.06, 1.3), bev=0.1), 'oscuro')
    b.add(prism((0, -L / 2 - 0.68, 2.3), (0, -L / 2 - 0.74, 2.3), 0.34, 12, bev=0), 'azul')          # rosetón
    for y in (-1.2, -0.4, 0.8, 1.4): b.add(box((W / 2 + 0.01, y, 1.25), (0.04, 0.22, 0.9), bev=0.1), 'azul'); b.add(box((-W / 2 - 0.01, y, 1.25), (0.04, 0.22, 0.9), bev=0.1), 'azul')
    b.add(prism((0, L / 2 - 0.2, 0), (0, L / 2 - 0.2, 2.2), 0.8, 10, r2=0.8), 'sillar'); b.add(pyramid((0, L / 2 - 0.2, 2.2), 0.86, 0.9, 10), 'pizarra')
    return T(b.done('catedral'))
# ---------- mercado nivel 5: lonja con arcadas + puestos ----------
def lonja():
    b = B(); W = 2.6; D = 1.5
    b.add(box((0, 0, 0.02), (W + 0.2, D + 0.2, 0.12), bev=0.1), 'losas')
    for i in range(6):
        for y in (-D / 2, D / 2): b.add(prism((-W / 2 + W * i / 5, y, 0), (-W / 2 + W * i / 5, y, 0.75), 0.08, 8), 'sillar')
    b.add(box((0, 0, 0.92), (W + 0.12, D + 0.12, 0.35), bev=0.06), 'sillar')
    b.add(box((0, 0, 1.45), (W, D, 0.7), bev=0.05), 'ladrillo')
    for x in (-0.9, -0.3, 0.3, 0.9): window(b, x, -D / 2 - 0.01, 1.45)
    b.add(gable((0, 0, 1.8), D, W, 0.7, rot=math.pi / 2), 'teja')
    b.add(box((0, 0, 2.7), (0.3, 0.3, 0.5), bev=0.1), 'madera'); b.add(pyramid((0, 0, 2.95), 0.24, 0.4, 4, math.pi / 4), 'teja')
    return T(b.done('lonja'))
def stall(name, cloth, seed):
    rnd = random.Random(seed); b = B()
    b.add(box((0, 0, 0.22), (0.62, 0.36, 0.06), bev=0.2), 'madera')
    for x in (-0.28, 0.28):
        for y in (-0.16, 0.16): b.add(box((x, y, 0.26), (0.04, 0.04, 0.55), bev=0), 'madera')
    for x in (-0.28, 0.28): b.add(box((x, 0.16, 0.42), (0.04, 0.04, 0.85), bev=0), 'madera')
    bm = box((0, 0.0, 0.73), (0.72, 0.5, 0.03), bev=0); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0.73), matrix=Matrix.Rotation(-0.28, 3, 'X')); b.add(bm, cloth)
    for k in range(3): b.add(box((-0.18 + k * 0.18, -0.05, 0.3), (0.12, 0.12, 0.1 + rnd.random() * 0.05), bev=0.3), rnd.choice(['huerta', 'trigo', 'rojo', 'cuero']))
    return T(b.done(name))
# ---------- cuartel nivel 5: patio de armas cerrado ----------
def barracks():
    b = B(); W = 3.2; D = 2.4; t = 0.6; h = 0.9
    for (x, y, sx, sy) in [(0, -D / 2 + t / 2, W, t), (0, D / 2 - t / 2, W, t), (-W / 2 + t / 2, 0, t, D - 2 * t), (W / 2 - t / 2, 0, t, D - 2 * t)]:
        b.add(box((x, y, 0.02), (sx + 0.06, sy + 0.06, 0.14), bev=0.15), 'sillar')
        b.add(box((x, y, h / 2 + 0.05), (sx, sy, h), bev=0.04), 'mampo')
        b.add(box((x, y, h + 0.07), (sx + 0.06, sy + 0.06, 0.06), bev=0.2), 'madera')
        b.add(gable((x, y, h + 0.07), sx if sx < sy else sy, sy if sx < sy else sx, 0.42, rot=0 if sx < sy else math.pi / 2), 'teja')
    for x in (-1.1, -0.4, 0.4, 1.1): window(b, x, -D / 2 - 0.01, 0.55)
    b.add(box((0, -D / 2 - 0.02, 0.36), (0.42, 0.08, 0.6), bev=0.15), 'oscuro')
    b.add(box((0, 0, 0.03), (W - 2 * t, D - 2 * t, 0.06), bev=0), 'tierra')                       # patio
    for x in (-0.6, -0.2, 0.2, 0.6):                                                               # muñecos de práctica
        b.add(box((x, 0.2, 0.3), (0.04, 0.04, 0.5), bev=0), 'madera'); b.add(box((x, 0.2, 0.42), (0.26, 0.04, 0.04), bev=0), 'madera')
        b.add(box((x, 0.2, 0.42), (0.12, 0.1, 0.2), bev=0.3), 'trigo')
    for x in (-0.8, 0.8): b.add(box((x, -0.25, 0.25), (0.3, 0.06, 0.4), bev=0.1), 'madera'); b.add(box((x, -0.26, 0.32), (0.26, 0.04, 0.06), bev=0), 'metal')   # armeros
    for (x, y) in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
        c = (x * W / 2, y * D / 2); b.add(box((c[0], c[1], 0.75), (0.5, 0.5, 1.5), bev=0.06), 'sillar')
        b.add(pyramid((c[0], c[1], 1.5), 0.4, 0.7, 4, math.pi / 4), 'teja')
    b.add(prism((W / 2, -D / 2, 2.2), (W / 2, -D / 2, 3.0), 0.025, 4), 'madera'); b.add(box((W / 2 + 0.25, -D / 2, 2.8), (0.5, 0.03, 0.32), bev=0.1), 'azul')
    return T(b.done('cuartel5'))
# ---------- supercuartel: ciudadela de la Guardia del Pacto ----------
def supercuartel():
    b = B(); W = 3.6
    b.add(box((0, 0, 0.1), (W + 0.4, W + 0.4, 0.3), bev=0.1), 'sillar2')
    for (x, y, sx, sy) in [(0, -W / 2, W, 0.36), (0, W / 2, W, 0.36), (-W / 2, 0, 0.36, W), (W / 2, 0, 0.36, W)]:
        b.add(box((x, y, 0.9), (sx, sy, 1.6), bev=0.04), 'sillar2')
        n = 7
        for i in range(n):
            t = -0.5 + (i + 0.5) / n
            b.add(box((x + t * sx * (sx > sy), y + t * sy * (sy > sx), 1.8), (0.18 if sx > sy else 0.4, 0.4 if sx > sy else 0.18, 0.2), bev=0.15), 'sillar')
    b.add(box((0, 0.3, 1.5), (1.9, 1.6, 2.8), bev=0.04), 'sillar2'); b.add(box((0, 0.3, 2.95), (2.0, 1.7, 0.12), bev=0.2), 'sillar')
    crenel(b, 1.9, -0.52, 3.12, 'sillar', 6); crenel(b, 1.9, 1.12, 3.12, 'sillar', 6)
    for (x, y) in [(-1, -1), (1, -1), (1, 1), (-1, 1)]:
        c = (x * W / 2, y * W / 2); b.add(prism((c[0], c[1], -0.1), (c[0], c[1], 2.6), 0.5, 10), 'sillar2')
        b.add(pyramid((c[0], c[1], 2.6), 0.6, 1.2, 10, math.pi / 10), 'pizarra')
    b.add(box((0, -W / 2 - 0.05, 0.55), (0.7, 0.08, 1.0), bev=0.1), 'oscuro')
    for x in (-1.1, 1.1): b.add(box((x, -W / 2 - 0.2, 1.1), (0.45, 0.04, 1.3), bev=0.08), 'azul'); b.add(box((x, -W / 2 - 0.23, 1.2), (0.24, 0.03, 0.3), bev=0.2), 'oro')
    b.add(box((0, -0.5, 0.3), (1.6, 0.8, 0.04), bev=0), 'tierra')
    for i in range(4):                                                                              # guardias de piedra
        x = -0.6 + i * 0.4; b.add(box((x, -0.6, 0.55), (0.14, 0.1, 0.5), bev=0.2), 'metal'); b.add(box((x, -0.6, 0.86), (0.1, 0.1, 0.12), bev=0.3), 'metal'); b.add(box((x + 0.09, -0.6, 0.8), (0.02, 0.02, 1.0), bev=0), 'madera')
    return T(b.done('supercuartel'))
# ---------- establos nivel 5 ----------
def horse(b, x, y, a, m):
    def P(dx, dy, dz): return (x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a), dz)
    b.add(rot_bm(box(P(0, 0, 0.36), (0.42, 0.14, 0.16), bev=0.3), a, P(0, 0, 0.36)), m)
    nk = box((0, 0, 0), (0.08, 0.1, 0.24), bev=0.3); bmesh.ops.rotate(nk, verts=nk.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(-0.6, 3, 'Y')); bmesh.ops.translate(nk, verts=nk.verts, vec=Vector((0.22, 0, 0.5))); rot_bm(nk, a); bmesh.ops.translate(nk, verts=nk.verts, vec=Vector((x, y, 0))); b.add(nk, m)
    b.add(rot_bm(box(P(0.33, 0, 0.6), (0.16, 0.07, 0.08), bev=0.3), a, P(0.33, 0, 0.6)), m)
    for dx in (-0.16, 0.16):
        for dy in (-0.05, 0.05): b.add(rot_bm(box(P(dx, dy, 0.15), (0.04, 0.04, 0.3), bev=0), a, P(dx, dy, 0.15)), m)
def stables():
    b = B(); L = 2.8
    for y in (-0.7, 0.7):
        b.add(box((0, y, 0.02), (L + 0.06, 0.86, 0.12), bev=0.15), 'sillar')
        b.add(box((0, y, 0.33), (L, 0.8, 0.6), bev=0.04), 'madera')
        b.add(gable((0, y, 0.63), 0.8, L, 0.4, rot=math.pi / 2), 'teja')
        for i in range(6): b.add(box((-L / 2 + L * (i + 0.5) / 6, y - 0.41 * (1 if y > 0 else -1), 0.3), (0.3, 0.04, 0.4), bev=0.1), 'oscuro')
    b.add(box((0, 0, 0.02), (L, 0.6, 0.04), bev=0), 'tierra')
    b.add(box((0, 1.7, 0.02), (L + 0.4, 1.3, 0.03), bev=0), 'tierra')                              # corral
    for i in range(11):
        x = -L / 2 - 0.2 + (L + 0.4) * i / 10
        for y in (1.05, 2.35): b.add(box((x, y, 0.18), (0.04, 0.04, 0.36), bev=0), 'madera')
    for y in (1.05, 2.35):
        for z in (0.14, 0.3): b.add(box((0, y, z), (L + 0.4, 0.025, 0.025), bev=0), 'madera')
    for k in range(2):
        for z in (0.14, 0.3): b.add(box((-L / 2 - 0.2 + k * (L + 0.4), 1.7, z), (0.025, 1.3, 0.025), bev=0), 'madera')
    horse(b, -0.6, 1.6, 0.4, 'caballo'); horse(b, 0.4, 1.9, 2.5, 'caballo2'); horse(b, 0.9, 1.4, -0.3, 'caballo')
    b.add(box((L / 2 + 0.3, -0.0, 0.3), (0.3, 0.5, 0.36), bev=0.3), 'trigo')                     # heno
    return T(b.done('establo5'))
# ---------- hospital nivel 5: claustro con enfermería ----------
def hospital():
    b = B(); W = 2.4
    for (x, y, sx, sy) in [(0, -W / 2 + 0.3, W, 0.6), (0, W / 2 - 0.3, W, 0.6), (-W / 2 + 0.3, 0, 0.6, W - 1.2), (W / 2 - 0.3, 0, 0.6, W - 1.2)]:
        b.add(box((x, y, 0.4), (sx, sy, 0.8), bev=0.04), 'muro'); b.add(gable((x, y, 0.8), min(sx, sy), max(sx, sy), 0.35, rot=0 if sx < sy else math.pi / 2), 'teja')
    for i in range(5): window(b, -0.9 + i * 0.45, -W / 2 - 0.01, 0.48)
    b.add(box((0, 0, 0.02), (W - 1.2, W - 1.2, 0.04), bev=0), 'huerta'); b.add(prism((0, 0, 0), (0, 0, 0.2), 0.16, 8), 'sillar')
    b.add(box((0, -W / 2 - 0.02, 0.32), (0.3, 0.06, 0.5), bev=0.15), 'oscuro')
    b.add(box((0, -W / 2 - 0.04, 0.7), (0.2, 0.03, 0.06), bev=0), 'rojo'); b.add(box((0, -W / 2 - 0.04, 0.7), (0.06, 0.03, 0.2), bev=0), 'rojo')
    b.add(box((W / 2 - 0.3, W / 2 - 0.3, 0.9), (0.5, 0.5, 1.8), bev=0.06), 'muro'); b.add(pyramid((W / 2 - 0.3, W / 2 - 0.3, 1.8), 0.38, 0.6, 4, math.pi / 4), 'teja')
    return T(b.done('hospital5'))
# ---------- atalaya ----------
def atalaya():
    b = B(); b.add(prism((0, 0, -0.1), (0, 0, 4.6), 0.42, 8, r2=0.32), 'sillar')
    b.add(prism((0, 0, 4.6), (0, 0, 4.8), 0.55, 8), 'madera')
    for i in range(8):
        a = 2 * math.pi * (i + 0.5) / 8; b.add(box((math.cos(a) * 0.5, math.sin(a) * 0.5, 5.05), (0.04, 0.04, 0.5), bev=0), 'madera')
    b.add(pyramid((0, 0, 5.3), 0.66, 0.9, 8, math.pi / 8), 'teja'); b.add(prism((0, 0, 4.8), (0, 0, 5.0), 0.12, 6), 'fuego')
    for z in (1.5, 2.7, 3.8): window(b, 0, -0.4, z)
    return T(b.done('atalaya'))
# ---------- granjas y talleres nivel 5 ----------
def granary():
    b = B(); b.add(box((0, 0, 0.1), (1.0, 1.5, 0.2), bev=0.1), 'sillar')
    for x in (-0.4, 0.4):
        for y in (-0.6, 0, 0.6): b.add(box((x, y, 0.2), (0.12, 0.12, 0.2), bev=0.2), 'sillar')
    b.add(box((0, 0, 0.75), (1.0, 1.5, 0.9), bev=0.04), 'madera'); b.add(gable((0, 0, 1.2), 1.0, 1.5, 0.6), 'teja')
    b.add(box((0, -0.76, 0.75), (0.3, 0.04, 0.5), bev=0.1), 'oscuro'); return T(b.done('granero'))
def forge():
    b = B(); b.add(box((0, 0, 0.35), (1.1, 0.9, 0.7), bev=0.04), 'ladrillo'); b.add(gable((0, 0, 0.7), 1.1, 0.9, 0.4, rot=math.pi / 2), 'teja')
    b.add(box((0.35, 0.2, 1.0), (0.28, 0.28, 1.1), bev=0.1), 'ladrillo'); b.add(box((-0.2, -0.46, 0.3), (0.5, 0.04, 0.4), bev=0.1), 'fuego')
    b.add(box((-0.2, -0.7, 0.15), (0.24, 0.12, 0.2), bev=0.2), 'metal'); b.add(box((0.4, -0.7, 0.25), (0.3, 0.3, 0.5), bev=0.2), 'madera')
    return T(b.done('forja'))
def sawmill():
    b = B(); b.add(box((0, 0, 0.05), (1.4, 0.9, 0.1), bev=0.1), 'madera')
    for x in (-0.6, 0.6):
        for y in (-0.4, 0.4): b.add(box((x, y, 0.4), (0.06, 0.06, 0.7), bev=0), 'madera')
    b.add(gable((0, 0, 0.75), 1.4, 1.0, 0.35, rot=math.pi / 2), 'teja')
    for k in range(5): b.add(prism((-0.5, -0.9 + k * 0.0, 0.08 + k * 0.12), (0.5, -0.9, 0.08 + k * 0.12), 0.06, 6), 'corteza')
    b.add(prism((0.9, 0.0, 0.3), (0.9, 0.12, 0.3), 0.3, 12, bev=0), 'madera')                    # rueda
    return T(b.done('aserradero'))
def windmill():
    b = B(); b.add(prism((0, 0, -0.1), (0, 0, 1.5), 0.42, 8, r2=0.3), 'muro'); b.add(pyramid((0, 0, 1.5), 0.38, 0.55, 8, math.pi / 8), 'teja')
    hub = (0, -0.4, 1.35)
    for k in range(4):
        a = k * math.pi / 2 + 0.35
        bm = box((0, 0, 0.55), (0.2, 0.02, 1.0), bev=0); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 3, 'Y')); bmesh.ops.translate(bm, verts=bm.verts, vec=Vector(hub)); b.add(bm, 'blanco')
        bm = box((0, 0, 0.55), (0.03, 0.03, 1.1), bev=0); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(a, 3, 'Y')); bmesh.ops.translate(bm, verts=bm.verts, vec=Vector((0, -0.42, 1.35))); b.add(bm, 'madera')
    b.add(prism((0, -0.3, 1.35), (0, -0.46, 1.35), 0.07, 6), 'madera'); b.add(box((0, -0.43, 0.25), (0.22, 0.04, 0.42), bev=0.15), 'oscuro')
    return T(b.done('molino5'))
def field(name, m, w, d, rows=True):
    b = B(); b.add(box((0, 0, 0.0), (w, d, 0.05), bev=0), 'tierra')
    if rows:
        n = int(w / 0.22)
        for i in range(n): b.add(box((-w / 2 + w * (i + 0.5) / n, 0, 0.05), (w / n * 0.6, d * 0.94, 0.09), bev=0.3), m)
    else: b.add(box((0, 0, 0.06), (w * 0.95, d * 0.95, 0.1), bev=0.2), m)
    return T(b.done(name))
# ---------- astillero nivel 5 + superastillero ----------
def hull(b, L, Wd, H, cx=0, cy=0, cz=0, m='madera', ribs=False):
    bm = bmesh.new(); prof = [(-0.5, 0.0), (-0.42, 0.7), (-0.2, 0.95), (0.2, 1.0), (0.38, 0.8), (0.5, 0.0)]
    rings = []
    for (u, s) in prof:
        r = []
        for (vx, vz) in [(-1, 1), (-0.8, 0.35), (-0.3, 0), (0.3, 0), (0.8, 0.35), (1, 1)]: r.append(bm.verts.new((cx + u * L, cy + vx * Wd / 2 * max(s, 0.06), cz + vz * H * (0.75 + 0.25 * s))))
        rings.append(r)
    for i in range(len(rings) - 1):
        for j in range(5): bm.faces.new((rings[i][j], rings[i + 1][j], rings[i + 1][j + 1], rings[i][j + 1]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    for f in bm.faces: f.smooth = False
    b.add(bm, m)
def shipyard():
    b = B()
    b.add(box((0, 0, 0.1), (5.0, 3.2, 0.3), bev=0.05), 'sillar')
    for x in (-1.5, 0.3):                                                                            # gradas con cascos
        b.add(box((x, -2.2, 0.0), (0.9, 2.8, 0.1), bev=0), 'madera')
        hull(b, 2.4, 0.8, 0.55, x, -1.9, 0.12)
        for k in range(6): b.add(box((x, -2.9 + k * 0.4, 0.4), (0.9, 0.05, 0.05), bev=0), 'madera')
    b.add(box((-1.5, -1.9, 1.25), (0.05, 0.05, 1.6), bev=0), 'madera')
    for (x, y) in [(2.0, -0.4)]:                                                                     # grúa
        b.add(box((x, y, 1.2), (0.16, 0.16, 2.2), bev=0.1), 'madera'); b.add(rot_bm(box((x - 0.6, y - 0.5, 2.25), (0.1, 1.6, 0.1), bev=0.1), 0.9, (x, y, 2.25)), 'madera')
    for y in (0.6,): b.add(box((-0.2, y, 0.75), (2.6, 1.3, 1.0), bev=0.04), 'madera'); b.add(gable((-0.2, y, 1.25), 1.3, 2.6, 0.5, rot=math.pi / 2), 'teja')
    for k in range(4): b.add(box((-1.2 + k * 0.6, -0.08, 0.6), (0.36, 0.05, 0.6), bev=0.1), 'oscuro')
    for i in range(3): b.add(box((2.2, -1.2 - i * 0.9, 0.08), (0.6, 0.8, 0.12), bev=0.1), 'madera')
    for i in range(4): b.add(box((2.0 + (i % 2) * 0.3, 0.9 + (i // 2) * 0.3, 0.42), (0.24, 0.24, 0.3), bev=0.3), 'madera')
    return T(b.done('astillero5'))
def superyard():
    b = B()
    b.add(box((0, 0, -0.3), (9.0, 3.4, 0.9), bev=0.03), 'sillar2')                                # dique seco
    b.add(box((0, -0.05, 0.12), (7.6, 2.2, 0.1), bev=0), 'losas')
    hull(b, 7.2, 1.9, 1.3, 0, 0, 0.2, 'madera')                                                       # leviatán
    b.add(box((0, 0, 1.45), (6.2, 1.6, 0.1), bev=0.1), 'madera')
    for x in (-2.2, 0.2, 2.4): b.add(box((x, 0, 3.4), (0.14, 0.14, 4.0), bev=0.1), 'madera')
    b.add(box((-2.8, 0, 2.1), (1.2, 1.3, 1.2), bev=0.06), 'madera'); b.add(box((3.0, 0, 1.9), (1.0, 1.2, 0.8), bev=0.06), 'madera')
    for x in (-4.0, 4.0):                                                                            # grúas grandes
        b.add(box((x, 1.9, 2.4), (0.4, 0.4, 4.8), bev=0.06), 'madera'); b.add(box((x * 0.82, 1.2, 4.8), (2.0, 0.24, 0.24), bev=0.1), 'madera')
        b.add(box((x * 0.64, 1.0, 3.8), (0.02, 0.02, 2.0), bev=0), 'cuero')
    for k in range(12): b.add(box((-4.2 + k * 0.76, 0, 0.55), (0.06, 2.6, 0.06), bev=0), 'madera')    # andamios
    for x in (-3.3, 3.3): b.add(box((x, -2.4, 1.4), (1.6, 1.2, 2.8), bev=0.04), 'sillar'); b.add(gable((x, -2.4, 2.8), 1.6, 1.2, 0.6, rot=math.pi / 2), 'pizarra')
    b.add(box((0, -2.4, 3.0), (0.5, 0.04, 0.9), bev=0.1), 'azul')
    return T(b.done('superastillero'))
def ship():
    b = B(); hull(b, 2.2, 0.66, 0.42, 0, 0, 0.0, 'madera'); b.add(box((0, 0, 0.32), (1.7, 0.5, 0.05), bev=0.1), 'madera')
    b.add(box((0.1, 0, 1.2), (0.06, 0.06, 1.8), bev=0), 'madera'); b.add(box((0.1, 0.02, 1.3), (0.03, 1.0, 1.1), bev=0), 'blanco')
    b.add(box((0.1, 0.03, 1.4), (0.03, 0.4, 0.3), bev=0.1), 'azul'); b.add(box((-0.85, 0, 0.55), (0.4, 0.55, 0.3), bev=0.1), 'madera')
    return T(b.done('barco'))
def breakwater_piece():
    b = B(); b.add(box((0, 0, -0.2), (1.0, 1.4, 0.9), bev=0.08), 'sillar2'); b.add(box((0, 0, 0.26), (1.0, 1.2, 0.06), bev=0.2), 'losas')
    return T(b.done('espigon'))
def lighthouse_base():
    b = B(); b.add(prism((0, 0, -0.6), (0, 0, 1.4), 3.2, 12, r2=2.8), 'sillar2'); b.add(prism((0, 0, 1.4), (0, 0, 1.6), 3.0, 12), 'sillar')
    for i in range(16):
        a = 2 * math.pi * (i + 0.5) / 16; b.add(rot_bm(box((math.cos(a) * 2.9, math.sin(a) * 2.9, 1.8), (0.3, 0.2, 0.3), bev=0.15), a), 'sillar')
    b.add(box((0, 0, 2.2), (2.2, 2.2, 1.4), bev=0.05), 'sillar'); b.add(box((0, 0, 2.95), (2.4, 2.4, 0.12), bev=0.2), 'bronce2')
    for k in range(4):
        a = k * math.pi / 2; b.add(rot_bm(box((math.cos(a) * 1.12, math.sin(a) * 1.12, 2.3), (0.05, 1.2, 0.6), bev=0.1), a), 'bronce2')   # placas
    return T(b.done('pedestal'))
# ---------- Coloso de Bronce: figura con antorcha y corona radiada, estilo facetado ----------
def colossus():
    b = B(); S = 1.0
    def lim(p1, p2, r, sides=6, r2=None, m='bronce'): b.add(prism(p1, p2, r, sides, r2=r2, bev=0.3), m)
    # piernas
    for x in (-0.38, 0.38):
        lim((x, 0.05, 0.0), (x * 0.95, 0.0, 1.6), 0.24, 6, 0.3); lim((x * 0.95, 0.0, 1.6), (x * 0.85, 0.0, 3.1), 0.31, 6, 0.36)
        b.add(box((x, -0.15, 0.08), (0.36, 0.7, 0.18), bev=0.25), 'bronce')                     # sandalias
    b.add(box((0, 0, 3.2), (1.25, 0.72, 0.5), bev=0.25), 'bronce2')                                  # cinturón
    lim((0, 0, 3.2), (0, 0, 4.9), 0.62, 8, 0.78)                                                       # torso
    b.add(box((0, -0.32, 4.4), (1.2, 0.3, 0.9), bev=0.3), 'bronce')                                    # pecho
    for x in (-0.3, 0.3): b.add(box((x, -0.5, 3.6), (0.38, 0.1, 0.42), bev=0.3), 'bronce')          # abdominales
    # faldón de tiras
    for i in range(10):
        a = 2 * math.pi * i / 10; b.add(rot_bm(box((math.cos(a) * 0.62, math.sin(a) * 0.4, 2.75), (0.26, 0.06, 0.8), bev=0.2), a + math.pi / 2, (math.cos(a) * 0.62, math.sin(a) * 0.4, 2.75)), 'bronce2')
    # hombros, brazos (derecho en alto con antorcha, izquierdo con escudo)
    for x in (-0.85, 0.85): b.add(box((x, 0, 4.95), (0.5, 0.55, 0.36), bev=0.35), 'bronce')
    lim((0.85, 0, 4.9), (1.2, -0.1, 6.0), 0.2, 6, 0.24); lim((1.2, -0.1, 6.0), (1.3, -0.2, 7.0), 0.16, 6, 0.19)
    b.add(box((1.3, -0.2, 7.1), (0.26, 0.26, 0.24), bev=0.3), 'bronce')
    lim((1.3, -0.2, 7.1), (1.35, -0.22, 7.7), 0.09, 6, 0.12, 'bronce2'); lim((1.35, -0.22, 7.7), (1.35, -0.22, 7.95), 0.22, 8, 0.16, 'bronce2')
    lim((1.35, -0.22, 7.9), (1.35, -0.22, 8.55), 0.18, 5, 0.0, 'fuego')
    lim((-0.85, 0, 4.9), (-1.05, -0.2, 3.9), 0.2, 6, 0.24); lim((-1.05, -0.2, 3.9), (-0.95, -0.7, 3.4), 0.16, 6, 0.18)
    b.add(prism((-1.2, -0.75, 3.6), (-1.35, -0.85, 3.6), 0.75, 10, bev=0.2), 'bronce2')               # escudo
    b.add(prism((-1.36, -0.86, 3.6), (-1.42, -0.9, 3.6), 0.22, 10, bev=0.2), 'bronce')
    # capa
    bm = box((0, 0.52, 3.6), (1.5, 0.12, 2.6), bev=0.2); b.add(bm, 'bronce2')
    # cabeza con corona radiada
    lim((0, 0, 5.1), (0, 0, 5.4), 0.22, 6, 0.24)
    b.add(box((0, -0.04, 5.75), (0.5, 0.56, 0.66), bev=0.35), 'bronce')
    b.add(box((0, -0.3, 5.7), (0.12, 0.1, 0.18), bev=0.3), 'bronce')                                   # nariz
    for i in range(9):
        a = -math.pi / 2 + (i - 4) * 0.34; d = (math.cos(a), math.sin(a))
        lim((d[0] * 0.25, d[1] * 0.25, 6.0), (d[0] * 0.45, d[1] * 0.45, 6.5 + 0.1 * (i % 2)), 0.06, 4, 0.0, 'bronce')
    b.add(prism((0, 0, 5.98), (0, 0, 6.06), 0.34, 10, bev=0.2), 'bronce')
    return T(b.done('coloso'))

# ---------- construir plantillas ----------
for f in (wall5, superwall, supertower, supergate, gate5, palace, cathedral, lonja, barracks, supercuartel, stables, hospital, atalaya,
          granary, forge, sawmill, windmill, shipyard, superyard, ship, breakwater_piece, lighthouse_base, colossus): f()
stall('puesto_a', 'azul', 1); stall('puesto_b', 'oro', 2); stall('puesto_c', 'rojo', 3); stall('puesto_d', 'blanco', 4)
field('campo_trigo', 'trigo', 3.0, 2.2); field('campo_huerta', 'huerta', 2.4, 2.0); field('campo_vina', 'vina', 2.6, 1.8); field('campo_pasto', 'huerta', 3.2, 2.4, rows=False)
KIT = {o.name: o for o in objs}
for o in objs:
    big = o.name in ('torreon', 'torre', 'torre_baja', 'muralla', 'puerta', 'muro5', 'supermuro', 'supertorre', 'superpuerta', 'palacio', 'catedral', 'supercuartel', 'superastillero', 'pedestal', 'coloso')
    bake_ao(o, dist=1.2 if o.name in ('coloso', 'palacio', 'superastillero', 'supercuartel', 'pedestal') else 0.6 if big else 0.4, n=20, canopy=o.name.startswith(('pino', 'roble', 'arbusto', 'alamo')))
print('plantillas listas', len(objs))
if '--kit' in sys.argv:
    NEW = {'muro5','supermuro','supertorre','superpuerta','puerta5','palacio','catedral','lonja','cuartel5','supercuartel','establo5','hospital5','atalaya','granero','forja','aserradero','molino5','astillero5','superastillero','barco','espigon','pedestal','coloso','puesto_a','puesto_b','puesto_c','puesto_d','campo_trigo','campo_huerta','campo_vina','campo_pasto'}
    for o in objs:
        if o.name not in NEW: bpy.context.collection.objects.unlink(o)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=OUTF, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_image_format='WEBP', export_vertex_color='ACTIVE')
    print('kit ok'); sys.exit(0)

# ---------- terreno: península con puerto al sur ----------
rnd = random.Random(7)
def landH(x, y):
    shore = -17.5 + 2.2 * math.sin(x * 0.13 + 1) + 1.2 * math.sin(x * 0.31)
    hbay = 0
    d = y - shore
    h = 0.02 * math.sin(x * 0.4) * math.sin(y * 0.37) + 0.35 * max(0, math.sin(x * 0.08 + 2) * math.sin(y * 0.09)) * min(1, max(0, (math.hypot(x, y) - 17) / 6))
    if d < 0: h = -0.15 + d * 0.25
    elif d < 2: h *= d / 2
    return h
N = 140; E = 46.0
gm = bpy.data.meshes.new('suelo'); bm = bmesh.new(); vv = []
for j in range(N + 1):
    for i in range(N + 1):
        x = -E + 2 * E * i / N; y = -E + 2 * E * j / N; vv.append(bm.verts.new((x, y, landH(x, y))))
for j in range(N):
    for i in range(N):
        a = j * (N + 1) + i; bm.faces.new((vv[a], vv[a + 1], vv[a + N + 2], vv[a + N + 1]))
bm.to_mesh(gm); bm.free()
gnd = bpy.data.objects.new('suelo', gm); bpy.context.collection.objects.link(gnd)
gm.materials.append(mat('Pasto', tex=TT + '00-pasto_verde.webp', rough=1.0))
uv = gm.uv_layers.new(name='UVMap')
for p in gm.polygons:
    for li in p.loop_indices:
        c = gm.vertices[gm.loops[li].vertex_index].co; uv.data[li].uv = (c.x * 0.09, c.y * 0.09)
H = lambda x, y: max(landH(x, y), -0.2)
def isLand(x, y, m=0.6): return y - (-17.5 + 2.2 * math.sin(x * 0.13 + 1) + 1.2 * math.sin(x * 0.31)) > m

placed = []
def place(name, x, y, a=0.0, s=1.0, sx=None, sz=None, z=None, free=True, r=None):
    o0 = KIT[name]; o = o0.copy(); bpy.context.collection.objects.link(o)
    o.location = (x, y, H(x, y) if z is None else z); o.rotation_euler = (0, 0, a); o.scale = (s * (sx or 1), s, s * (sz or 1))
    if r: placed.append((x, y, r))
    return o
def isfree(x, y, r):
    return all(math.hypot(x - px, y - py) > r + pr for (px, py, pr) in placed)
def ring(R, n, ph=0.0, amp=0.0):
    pts = []
    for k in range(n):
        a = ph + 2 * math.pi * k / n; rr = R * (1 + amp * math.sin(3 * a + 1.3) + amp * 0.5 * math.sin(5 * a)); pts.append((math.cos(a) * rr, math.sin(a) * rr))
    return pts
def wall_ring(pts, seg, tw, gates, tscale, piece_len, skip=lambda x, y: False):
    n = len(pts)
    for k in range(n):
        (x0, y0), (x1, y1) = pts[k], pts[(k + 1) % n]
        L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0); mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        if skip(mx, my): continue
        if k in gates:
            g = gates[k]; place(g[0], mx, my, a, g[1], r=g[2]); gl = g[3]; sl = (L - gl) / 2
            for sg in (-1, 1):
                cx, cy = mx + sg * (gl / 2 + sl / 2) * math.cos(a), my + sg * (gl / 2 + sl / 2) * math.sin(a)
                if sl > 0.1: place(seg, cx, cy, a, piece_len, sx=sl / piece_len * 1.02)
        else: place(seg, mx, my, a, piece_len, sx=L / piece_len * 1.02)
        for t in range(1, int(L / 0.5)): placed.append((x0 + (x1 - x0) * t / int(L / 0.5), y0 + (y1 - y0) * t / int(L / 0.5), 0.5))
        if not skip(x0, y0): place(tw, x0, y0, 0, tscale, r=0.9 * tscale)

# palacio, catedral, plazas
place('palacio', 0, 1.5, 0, 1.0, r=3.4)
place('catedral', -4.6, -1.0, 0.0, 1.0, r=2.6)
place('lonja', 3.2, -3.4, 0.0, 1.0, r=1.7)
for k in range(10):
    a = rnd.uniform(0, 6.28); d = rnd.uniform(0.6, 1.8); x, y = 3.2 + math.cos(a) * d * 1.6, -5.4 + math.sin(a) * d * 0.8
    if isfree(x, y, 0.35): place(rnd.choice(['puesto_a', 'puesto_b', 'puesto_c', 'puesto_d']), x, y, rnd.uniform(-0.6, 0.6) + (math.pi if rnd.random() < 0.3 else 0), 1.0, r=0.35)
place('pozo', 1.2, -5.6, 0.3, 0.6, r=0.3)
# muralla interior (nivel 5)
IN = ring(8.6, 14, 0.12, 0.05)
gi = min(range(14), key=lambda k: math.atan2((IN[k][1] + IN[(k + 1) % 14][1]) / 2 + 9, (IN[k][0] + IN[(k + 1) % 14][0]) / 2) ** 2 if False else (IN[k][1] + IN[(k + 1) % 14][1]))
gn = max(range(14), key=lambda k: IN[k][1] + IN[(k + 1) % 14][1])
wall_ring(IN, 'muro5', 'torre', {gi: ('puerta5', 1.0, 1.0, 1.7), gn: ('puerta5', 1.0, 1.0, 1.7)}, 1.25, 1.0)
# supermuralla exterior (abierta al puerto)
OUT2 = ring(15.2, 18, 0.05, 0.04)
go = max(range(18), key=lambda k: OUT2[k][1] + OUT2[(k + 1) % 18][1])
ge = max(range(18), key=lambda k: OUT2[k][0] + OUT2[(k + 1) % 18][0])
gw = min(range(18), key=lambda k: OUT2[k][0] + OUT2[(k + 1) % 18][0])
wall_ring(OUT2, 'supermuro', 'supertorre', {go: ('superpuerta', 1.0, 2.6, 4.6), ge: ('superpuerta', 1.0, 2.6, 4.6), gw: ('superpuerta', 1.0, 2.6, 4.6)}, 1.0, 1.0, skip=lambda x, y: not isLand(x, y, 0.3))
# calles
def street(x0, y0, x1, y1, w):
    L = math.hypot(x1 - x0, y1 - y0); a = math.atan2(y1 - y0, x1 - x0)
    n = max(1, int(L / 1.5))
    for i in range(n):
        t0 = i / n; cx = x0 + (x1 - x0) * (t0 + 0.5 / n); cy = y0 + (y1 - y0) * (t0 + 0.5 / n)
        o = place('losa', cx, cy, a, 1.0, sx=L / n / 1.0 * 1.03, z=H(cx, cy) + 0.01); o.scale = (L / n * 1.03, w, 1)
    for i in range(int(L / 0.6)): placed.append((x0 + (x1 - x0) * i / int(L / 0.6), y0 + (y1 - y0) * i / int(L / 0.6), w / 2 + 0.05))
lb = B(); lb.add(box((0, 0, 0.0), (1.0, 1.0, 0.04), bev=0), 'losas'); KIT['losa'] = lb.done('losa')
gx, gy = [(IN[k][0] + IN[(k + 1) % 14][0]) / 2 for k in (gi,)][0], [(IN[k][1] + IN[(k + 1) % 14][1]) / 2 for k in (gi,)][0]
street(0, -1.5, gx, gy, 0.9); street(0, -1.5, 0, 3.8, 0.9)
gxo, gyo = (OUT2[go][0] + OUT2[(go + 1) % 18][0]) / 2, (OUT2[go][1] + OUT2[(go + 1) % 18][1]) / 2
gnx, gny = (IN[gn][0] + IN[(gn + 1) % 14][0]) / 2, (IN[gn][1] + IN[(gn + 1) % 14][1]) / 2
street(gnx, gny, gxo, gyo, 0.8)
for gk in (ge, gw):
    ex, ey = (OUT2[gk][0] + OUT2[(gk + 1) % 18][0]) / 2, (OUT2[gk][1] + OUT2[(gk + 1) % 18][1]) / 2; street(ex * 0.62, ey * 0.62, ex, ey, 0.7)
street(gx, gy, gx * 1.5, -15.6, 0.9)
# barrio militar (este), caballerizas, hospital, atalaya
place('cuartel5', 11.0, 1.2, math.pi / 2 + 0.15, 1.0, r=2.3)
place('supercuartel', 10.6, -6.4, 0.5, 1.0, r=2.9)
place('establo5', 10.0, 7.6, 0.5, 1.0, r=2.4)
place('hospital5', -11.2, 2.6, -math.pi / 2 - 0.1, 1.0, r=1.9)
place('atalaya', -6.6, 10.6, 0.0, 1.0, r=0.7)
for (x, y, a) in [(-10.3, -4.2, 0.6), (-11.6, -1.4, 1.3)]: place('granero', x, y, a, 1.0, r=1.0)
place('forja', 7.6, -2.0, 0.3, 1.0, r=0.8); place('forja', -7.4, 6.0, 2.0, 1.0, r=0.8)
# casas: barrio interior y entre murallas, al azar pero mirando a la calle más cercana
HN = ['casa_a', 'casa_b', 'casa_c', 'casa_d']
def houses(n, rmin, rmax, sc, tries=4000):
    k = 0
    for t in range(tries):
        if k >= n: break
        a = rnd.uniform(0, 6.283); d = math.sqrt(rnd.uniform(rmin ** 2, rmax ** 2)); x, y = math.cos(a) * d, math.sin(a) * d
        if not isLand(x, y, 1.0) or not isfree(x, y, 0.42 * sc): continue
        rot = math.atan2(-y, -x) + math.pi / 2 + rnd.uniform(-0.5, 0.5) + (math.pi / 2 if rnd.random() < 0.2 else 0)
        place(rnd.choice(HN), x, y, rot, sc * rnd.uniform(0.85, 1.15), r=0.42 * sc); k += 1
    return k
houses(60, 2.0, 7.7, 0.95)
houses(110, 9.6, 14.2, 1.0)
# puerto: muelles, astillero nivel 5, superastillero, barcos, espigones y coloso en la bocana
place('astillero5', -7.0, -17.6, 0.0, 1.0, z=0.1, r=3.0)
place('superastillero', 6.5, -18.6, 0.0, 1.0, z=0.05, r=4.6)
for (x, y, a) in [(-1.5, -20.0, 1.57), (1.2, -22.5, 1.2), (-4.6, -22.0, 2.2), (14.0, -21.0, 0.3), (-13.0, -21.5, 2.8)]: place('barco', x, y, a, 1.0, z=-0.08)
for k in range(9):
    t = k / 8
    place('espigon', -14 + 10.2 * t, -20.0 - 7 * t, math.atan2(-7, 10.2), 1.0, sx=1.4, z=0.0)
    place('espigon', 14 - 10.2 * t, -20.0 - 7 * t, math.atan2(-7, -10.2), 1.0, sx=1.4, z=0.0)
place('pedestal', 0, -28.6, 0, 1.0, z=0.0)
place('coloso', 0, -28.6, 0.0, 1.0, z=3.0)
for (x, y) in [(-3.6, -16.4), (3.0, -16.2), (-11, -16.6), (12.5, -16.8)]: place('muelle', x, y, math.pi, 1.0, z=0.05)
# fuera de las murallas: campos, molinos, aserradero, granjas
for t in range(900):
    a = rnd.uniform(-0.25, math.pi + 0.25); d = rnd.uniform(18, 38); x, y = math.cos(a) * d, math.sin(a) * d
    nm = rnd.choice(['campo_trigo', 'campo_trigo', 'campo_huerta', 'campo_vina', 'campo_pasto'])
    if isLand(x, y, 2.5) and isfree(x, y, 1.6): place(nm, x, y, a + rnd.uniform(-0.25, 0.25), rnd.uniform(0.9, 1.2), r=1.6)
for (x, y) in [(-20, 9), (19, 12), (3, 22), (-12, 24), (25, 2)]:
    if isfree(x, y, 1.0): place('molino5', x, y, rnd.uniform(0, 6.28), 1.2, r=1.0)
place('aserradero', -22, 2, 0.4, 1.0, r=1.4)
for t in range(400):
    a = rnd.uniform(-0.3, math.pi + 0.3); d = rnd.uniform(17, 34); x, y = math.cos(a) * d, math.sin(a) * d
    if isLand(x, y, 1.5) and isfree(x, y, 0.5) and rnd.random() < 0.25: place(rnd.choice(HN), x, y, rnd.uniform(0, 6.28), 1.0, r=0.5)
# árboles en el borde
for t in range(1400):
    x, y = rnd.uniform(-E + 2, E - 2), rnd.uniform(-14, E - 2); d = math.hypot(x, y)
    if d < 30 or not isLand(x, y, 1.0) or not isfree(x, y, 0.4): continue
    place(rnd.choice(['roble_a', 'roble_b', 'roble_c', 'roble_d', 'pino_a', 'pino_b', 'alamo_a']), x, y, rnd.uniform(0, 6.28), rnd.uniform(0.9, 1.3), r=0.4)
# limpiar plantillas y exportar
for o in list(KIT.values()):
    if o.users_collection: bpy.context.collection.objects.unlink(o)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=OUTF, export_format='GLB', use_selection=True, export_apply=False, export_yup=True, export_image_format='WEBP', export_vertex_color='ACTIVE', export_gpu_instances=False)
print('ok', OUTF)
