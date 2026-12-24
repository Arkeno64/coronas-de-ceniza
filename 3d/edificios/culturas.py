# Edificios grandes y casas propias de cada cultura (Emiliano 2026-12-20: «Los elfos deben parecer elfos, y no te olvides del resto»).
# Se ejecuta dentro de edificios.py (mismos materiales y ayudas). Nombres: c_<cultura>_<edificio>; casas de los pueblos e_<pueblo>_a-c.
# Medidas parecidas a las del kit de la capital: palacio ~4.4 de base, templo ~3x5, cuartel ~4x3, lonja ~2.8x1.7.
M['marmol'] = mat('Marmol', (232, 228, 214), 0.45)
M['cristal'] = mat('Cristal', (120, 226, 214), 0.15)
M['barro'] = mat('Barro', (104, 82, 54), 0.95)
M['cobre'] = mat('Cobre', (186, 112, 66), 0.35, metal=0.8)
M['hongo'] = mat('Hongo', (196, 54, 46), 0.6)
M['tallo'] = mat('Tallo', (236, 226, 200), 0.8)
M['petalo'] = mat('Petalo', (236, 150, 196), 0.7)
M['nacar'] = mat('Nacar', (232, 222, 236), 0.25)
M['coral'] = mat('Coral', (226, 118, 100), 0.7)
M['hielo'] = mat('Hielo', (176, 218, 240), 0.12)
M['fieltro'] = mat('Fieltro', (196, 176, 140), 0.95)

def ogee(b, c, r, h, m, sides=12, n=7, bulge=0.22, fin='orom'):
    """techo élfico en forma de hoja / gota: se abre un poco y termina en punta fina"""
    x, y, z = c; R = lambda t: r * ((1 - t) ** 1.45) * (1 + bulge * math.sin(math.pi * min(1, t * 1.6)))
    for i in range(n):
        t0 = i / n; t1 = (i + 1) / n
        b.add(prism((x, y, z + t0 * h), (x, y, z + t1 * h), max(0.01, R(t0)), sides, r2=max(0.008, R(t1)), bev=0), m)
    if fin: b.add(prism((x, y, z + h), (x, y, z + h + h * 0.22), 0.018, 4, bev=0), fin); b.add(prism((x, y, z + h * 1.1), (x, y, z + h * 1.13), 0.05, 6, bev=0), fin)
def column(b, x, y, z0, h, r, m='marmol', cap='orom'):
    b.add(prism((x, y, z0), (x, y, z0 + 0.06), r * 1.5, 8), m); b.add(prism((x, y, z0), (x, y, z0 + h), r, 8, bev=0), m)
    b.add(prism((x, y, z0 + h - 0.06), (x, y, z0 + h), r * 1.6, 8), cap or m)
def ring(n, r, ph=0.0): return [(math.cos(ph + i * 6.2832 / n) * r, math.sin(ph + i * 6.2832 / n) * r, ph + i * 6.2832 / n) for i in range(n)]
def archwin(b, x, y, z, rot, w=0.16, h=0.34, m='vidrio', frame='orom'):
    Mx = Matrix.Translation((x, y, z)) @ Matrix.Rotation(rot, 4, 'Z')
    for c, s, mm in (((0, 0, 0), (w + 0.04, 0.04, h + 0.04), frame), ((0, -0.01, 0), (w, 0.04, h), m)):
        bm = box(c, s, bev=0.1); bmesh.ops.transform(bm, matrix=Mx, verts=bm.verts); b.add(bm, mm)
    bm = prism((0, -0.012, h / 2), (0, 0.03, h / 2), w / 2 + 0.02, 8, bev=0); bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, h / 2), matrix=Matrix.Rotation(0, 3, 'Z'))
    bm2 = prism((0, -0.02, h / 2), (0, 0.025, h / 2), w / 2, 8, bev=0)
    for q, mm in ((bm, frame), (bm2, m)): bmesh.ops.transform(q, matrix=Mx, verts=q.verts); b.add(q, mm)
def tower(b, x, y, r, h, wall='marmol', roof='teja', sides=10, roofh=None, win=True):
    b.add(prism((x, y, 0), (x, y, h), r, sides), wall)
    for z in (0.05, h): b.add(prism((x, y, z - 0.04), (x, y, z + 0.05), r * 1.12, sides), 'orom' if wall == 'marmol' else 'sillar2')
    if win:
        for k in range(3):
            a = k * 2.094 + 0.4; archwin(b, x + math.cos(a) * r * 1.01, y + math.sin(a) * r * 1.01, h * 0.72, a + math.pi / 2, 0.11 * r / 0.3, 0.26 * r / 0.3)
    ogee(b, (x, y, h + 0.04), r * 1.3, roofh or r * 4.2, roof, sides)
def tree(b, x, y, h, r, seed):
    b.add(prism((x, y, 0), (x, y, h * 0.62), r * 0.22, 8, r2=r * 0.14), 'corteza')
    for k in range(4): a = k * 1.57 + seed; b.add(prism((x, y, 0), (x + math.cos(a) * r * 0.5, y + math.sin(a) * r * 0.5, -0.05), r * 0.09, 5, r2=0.02), 'corteza')
    for i in range(7):
        rnd = random.Random(seed * 13 + i); a = rnd.random() * 6.28; d = r * 0.45 * rnd.random()
        b.add(blob((x + math.cos(a) * d, y + math.sin(a) * d, h * (0.62 + 0.3 * rnd.random())), r * (0.38 + 0.2 * rnd.random()), seed * 7 + i, 2, 0.75), 'hoja')

# ================= THALYR (elfos): mármol blanco y oro, torres esbeltas con techos en gota, arcos, árboles =================
def tha_palacio():
    """palacio élfico: terraza escalonada, claustro de columnas, torre mayor con dos balcones, cuatro torres unidas por pasarelas, portal en gota, estanque y jardines"""
    b = B()
    b.add(prism((0, 0, -0.05), (0, 0, 0.2), 2.45, 24), 'marmol'); b.add(prism((0, 0, 0.18), (0, 0, 0.24), 2.5, 24), 'orom')
    b.add(prism((0, 0.15, 0.2), (0, 0.15, 0.42), 1.95, 24), 'marmol'); b.add(prism((0, 0.15, 0.42), (0, 0.15, 0.47), 1.9, 24), 'losas')
    for k in range(4): b.add(box((0, -2.05 - k * 0.14 + 0.42, 0.06 + k * 0.1), (1.0 - k * 0.08, 0.16, 0.12), bev=0.1), 'marmol')   # escalinata
    for sx in (-1, 1): b.add(prism((sx * 0.62, -1.75, 0.2), (sx * 0.62, -1.75, 0.62), 0.06, 8), 'marmol'); b.add(blob((sx * 0.62, -1.75, 0.68), 0.07, 3 + sx, 1, 1), 'cristal')
    # claustro: anillo de columnas con arquitrabe dorado alrededor de la torre mayor
    for x, y, a in ring(14, 1.05, 0.0):
        column(b, x, y + 0.15, 0.47, 0.95, 0.045)
    b.add(prism((0, 0.15, 1.42), (0, 0.15, 1.52), 1.16, 28, r2=1.16), 'orom'); b.add(prism((0, 0.15, 1.52), (0, 0.15, 1.6), 1.1, 28), 'marmol')
    ogee(b, (0, 0.15, 1.6), 1.12, 0.45, 'teja', 28, 3, 0.05, None)
    # torre mayor
    tower(b, 0, 0.15, 0.55, 5.4, roofh=3.3, sides=14)
    for z in (1.9, 2.75, 3.6):
        for k in range(5): aa = k * 1.2566 + 0.3; archwin(b, math.cos(aa) * 0.56, 0.15 + math.sin(aa) * 0.56, z, aa + math.pi / 2, 0.1, 0.26)
    for z, r in ((3.05, 0.95), (4.45, 0.82)):   # balcones con balaustrada
        b.add(prism((0, 0.15, z), (0, 0.15, z + 0.1), r, 18), 'orom'); b.add(prism((0, 0.15, z + 0.1), (0, 0.15, z + 0.15), r - 0.04, 18), 'marmol')
        for x, y, a in ring(18, r - 0.05, 0.1): b.add(prism((x, y + 0.15, z + 0.15), (x, y + 0.15, z + 0.34), 0.018, 6, bev=0), 'marmol')
        b.add(prism((0, 0.15, z + 0.33), (0, 0.15, z + 0.37), r - 0.02, 18, r2=r - 0.02), 'orom')
    # cuatro torres con pasarelas en arco hacia la mayor
    for x, y, a in ring(4, 1.75, 0.785):
        y += 0.15; tower(b, x, y, 0.36, 3.3, roofh=2.0, sides=12)
        for z in (1.2, 2.1): archwin(b, x + math.cos(a + 3.14) * 0.365, y + math.sin(a + 3.14) * 0.365, z, a + 3.14 + math.pi / 2, 0.08, 0.2)
        mx, my = x * 0.62, (y - 0.15) * 0.62 + 0.15
        bm = box((0, 0, 0), (1.2, 0.22, 0.09), bev=0.1); bmesh.ops.transform(bm, matrix=Matrix.Translation((mx, my, 2.55)) @ Matrix.Rotation(a, 4, 'Z'), verts=bm.verts); b.add(bm, 'marmol')
        for sd in (-1, 1):
            bm = box((0, sd * 0.1, 0.09), (1.2, 0.025, 0.1), bev=0.1); bmesh.ops.transform(bm, matrix=Matrix.Translation((mx, my, 2.55)) @ Matrix.Rotation(a, 4, 'Z'), verts=bm.verts); b.add(bm, 'orom')
        bm = box((0, 0, 0), (0.9, 0.12, 0.08), bev=0.1); bmesh.ops.transform(bm, matrix=Matrix.Translation((mx, my, 2.45)) @ Matrix.Rotation(a, 4, 'Z'), verts=bm.verts); b.add(bm, 'orom')   # viga dorada bajo la pasarela
    # portal en gota al frente
    for sx in (-1, 1): b.add(box((sx * 0.38, -1.15, 0.95), (0.14, 0.18, 1.0), bev=0.15), 'marmol'); ogee(b, (sx * 0.38, -1.15, 1.45), 0.11, 0.45, 'orom', 6, 3, 0.1, None)
    b.add(box((0, -1.15, 1.5), (0.9, 0.16, 0.12), bev=0.15), 'orom'); ogee(b, (0, -1.15, 1.56), 0.32, 0.7, 'teja', 8, 4, 0.25)
    b.add(box((0, -1.2, 0.85), (0.5, 0.06, 0.8), bev=0.1), 'vidrio')
    # estanque y jardines
    b.add(prism((0, -2.75, 0.0), (0, -2.75, 0.1), 0.5, 16), 'marmol'); b.add(prism((0, -2.75, 0.06), (0, -2.75, 0.11), 0.43, 16), 'agua')
    for x, y, a in ring(10, 2.25, 0.3):
        if y < -1.5: continue
        b.add(blob((x, y + 0.15, 0.32), 0.17, int(a * 10), 2, 0.7), 'hoja')
    tree(b, -2.0, 1.5, 3.3, 1.5, 3); tree(b, 2.1, 1.2, 2.6, 1.1, 5)
    for i, (x, y, a) in enumerate(ring(10, 2.38, 0.2)): b.add(prism((x, y, 0.2), (x, y, 0.5), 0.04, 6), 'orom'); b.add(blob((x, y, 0.55), 0.06, i, 1, 1), 'cristal')
    return done(b, 'c_tha_palacio')
def tha_templo():
    b = B()
    for i, r in enumerate((1.7, 1.5, 1.3)): b.add(prism((0, 0, i * 0.12), (0, 0, (i + 1) * 0.12), r, 16), 'marmol')
    for x, y, a in ring(10, 1.12, 0): column(b, x, y, 0.36, 1.7, 0.07)
    b.add(prism((0, 0, 2.06), (0, 0, 2.2), 1.3, 16), 'orom'); ogee(b, (0, 0, 2.2), 1.35, 2.4, 'teja', 16, 8, 0.3)
    b.add(prism((0, 0, 0.36), (0, 0, 0.6), 0.3, 8), 'marmol'); b.add(blob((0, 0, 0.95), 0.28, 5, 1, 1.6), 'cristal')
    tree(b, 1.5, -1.6, 2.2, 1.0, 9); tree(b, -1.6, 1.4, 1.9, 0.9, 11)
    return done(b, 'c_tha_templo')
def tha_cuartel():
    b = B(); b.add(box((0, 0, 0.05), (4.0, 2.8, 0.1), bev=0.1), 'losas')
    b.add(box((0, 0.5, 0.7), (3.2, 1.3, 1.2), bev=0.03), 'marmol')
    for x in (-1.2, -0.4, 0.4, 1.2): archwin(b, x, -0.17, 0.75, 0, 0.22, 0.6)
    roof2(b, (0, 0.5, 1.3), 3.3, 1.4, 1.0, 0.25, 0, 'teja', wall='marmol')
    for sx in (-1, 1): b.add(pyramid((sx * 1.95, 0.5 - 0.95, 1.3), 0.08, 0.45, 4), 'teja'); b.add(pyramid((sx * 1.95, 0.5 + 0.95, 1.3), 0.08, 0.45, 4), 'teja')
    tower(b, 1.7, 0.9, 0.32, 2.6, roofh=1.6)
    for x in (-1.2, -0.3, 0.6):                                                       # dianas de tiro con arco
        b.add(prism((x, -0.9, 0.35), (x, -0.95, 0.35), 0.25, 12, bev=0), 'paja'); b.add(prism((x, -0.97, 0.35), (x, -0.98, 0.35), 0.1, 12, bev=0), 'rojo')
        b.add(prism((x - 0.15, -0.85, 0), (x, -0.9, 0.35), 0.02, 4, bev=0), 'madera')
    return done(b, 'c_tha_cuartel')
def tha_lonja():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.12), 1.3, 12), 'marmol')
    for x, y, a in ring(6, 1.0, 0): column(b, x, y, 0.12, 1.3, 0.06)
    b.add(prism((0, 0, 1.42), (0, 0, 1.52), 1.15, 12), 'orom'); ogee(b, (0, 0, 1.52), 1.2, 1.6, 'teja', 12, 7, 0.3)
    for x, y, a in ring(5, 0.55, 0.3): b.add(box((x, y, 0.3), (0.3, 0.2, 0.36), rot=a, bev=0.1), 'madera'); b.add(blob((x, y, 0.52), 0.1, int(a * 10), 1, 0.6), ['huerta', 'trigo', 'petalo', 'cristal', 'oro'][int(a * 10) % 5])
    return done(b, 'c_tha_lonja')
def tha_casa(kind, seed):
    b = PB(); rnd = random.Random(seed)
    if kind == 'a':                                                         # casa torre redonda
        b.add(prism((0, 0, 0), (0, 0, 0.1), 0.62, 12), 'marmol')
        b.add(prism((0, 0, 0.1), (0, 0, 1.05), 0.5, 12), 'marmol')
        for z in (0.1, 1.05): b.add(prism((0, 0, z - 0.03), (0, 0, z + 0.04), 0.55, 12), 'orom')
        for k in range(3): a = k * 2.09 + 0.3; archwin(b, math.cos(a) * 0.51, math.sin(a) * 0.51, 0.7, a + math.pi / 2, 0.14, 0.3)
        archwin(b, 0, -0.51, 0.3, 0, 0.2, 0.42, 'postigo')
        ogee(b, (0, 0, 1.08), 0.68, 1.5, 'teja', 12, 7, 0.25)
        b.add(prism((0.45, 0.25, 0.1), (0.45, 0.25, 0.9), 0.16, 8), 'marmol'); ogee(b, (0.45, 0.25, 0.9), 0.22, 0.7, 'teja', 8, 5, 0.2)
    elif kind == 'b':                                                       # casa en el árbol
        b.add(prism((0, 0, 0), (0, 0, 1.6), 0.2, 10, r2=0.15), 'corteza')
        for k in range(5): a = k * 1.25; b.add(prism((0, 0, 0.1), (math.cos(a) * 0.45, math.sin(a) * 0.45, -0.05), 0.08, 5, r2=0.02), 'corteza')
        b.add(prism((0, 0, 0.85), (0, 0, 0.93), 0.75, 12), 'madera')
        for x, y, a in ring(10, 0.72, 0): b.add(prism((x, y, 0.93), (x, y, 1.1), 0.015, 4, bev=0), 'orom')
        b.add(prism((0.15, 0, 0.93), (0.15, 0, 1.45), 0.42, 10, r2=0.38), 'marmol')
        archwin(b, 0.15, -0.41, 1.15, 0, 0.14, 0.3); ogee(b, (0.15, 0, 1.45), 0.5, 0.9, 'teja', 10, 6, 0.25)
        for i in range(5): b.add(blob((rnd.uniform(-0.5, 0.5), rnd.uniform(-0.5, 0.5), 2.0 + rnd.random() * 0.4), 0.45, seed + i, 2, 0.7), 'hoja')
        for i in range(6): b.add(box((0.6, -0.35 + i * 0.0, i * 0.15), (0.25, 0.12, 0.03), rot=i * 0.5, bev=0.2), 'madera')   # escalera en espiral
    else:                                                                   # salón de arcos con techo curvo
        b.add(box((0, 0, 0.05), (1.6, 1.0, 0.1), bev=0.1), 'marmol')
        b.add(box((0, 0, 0.45), (1.4, 0.8, 0.7), bev=0.03), 'marmol')
        for x in (-0.45, 0, 0.45): archwin(b, x, -0.41, 0.48, 0, 0.18, 0.4)
        roof2(b, (0, 0, 0.8), 1.5, 0.9, 0.85, 0.22, 0, 'teja', wall='marmol')
        for sx in (-1, 1):
            for sy in (-1, 1): b.add(pyramid((sx * 0.98, sy * 0.66, 0.8), 0.05, 0.35, 4), 'teja')
        tower(b, -0.75, 0.35, 0.2, 1.5, roofh=1.0, win=False)
        for i in range(5): b.add(box((0.72, -0.3 + i * 0.13, 0.2 + rnd.random() * 0.4), (0.05, 0.14, 0.2), bev=0.3), 'hoja')
    return b

# ================= DURNKIN (enanos): piedra maciza, escalonado, puertas de bronce, fuego de fragua =================
def dwarf_statue(b, x, y, h, a=0.0):
    """guardián enano de piedra: peana con runas, cuerpo ancho, casco con cuernos cortos, barba trenzada de bronce, hacha apoyada"""
    sb = Sub(); s = h / 1.5
    sb.add(talud((0, 0, 0.18 * s), (0.62 * s, 0.62 * s, 0.36 * s), 1.1, ax='x'), 'sillar2'); sb.add(box((0, 0, 0.37 * s), (0.66 * s, 0.66 * s, 0.04 * s), bev=0.2), 'orom')
    sb.add(prism((0, 0, 0.39 * s), (0, 0, 0.95 * s), 0.27 * s, 8, r2=0.24 * s), 'mampo')                                       # cuerpo y faldón
    sb.add(box((0, 0, 1.0 * s), (0.62 * s, 0.34 * s, 0.16 * s), bev=0.3), 'mampo')                                            # hombros
    for sx in (-1, 1): sb.add(prism((sx * 0.3 * s, 0, 1.0 * s), (sx * 0.34 * s, -0.12 * s, 0.62 * s), 0.08 * s, 6), 'mampo')   # brazos
    sb.add(box((0, 0, 1.17 * s), (0.26 * s, 0.26 * s, 0.22 * s), bev=0.2), 'mampo')                                            # cabeza
    sb.add(prism((0, 0, 1.25 * s), (0, 0, 1.38 * s), 0.17 * s, 8, r2=0.08 * s), 'bronce')                                       # yelmo
    for sx in (-1, 1): sb.add(prism((sx * 0.14 * s, 0, 1.28 * s), (sx * 0.26 * s, 0, 1.42 * s), 0.04 * s, 5, r2=0.01 * s), 'hueso')
    sb.add(prism((0, -0.14 * s, 1.1 * s), (0, -0.16 * s, 0.7 * s), 0.13 * s, 6, r2=0.03 * s), 'bronce2')                     # barba
    for sx in (-1, 1): sb.add(prism((sx * 0.07 * s, -0.17 * s, 0.85 * s), (sx * 0.06 * s, -0.17 * s, 0.6 * s), 0.025 * s, 4), 'orom')
    sb.add(prism((0, -0.3 * s, 0.4 * s), (0, -0.3 * s, 1.15 * s), 0.025 * s, 6), 'madera')                                     # hacha
    sb.add(box((0.1 * s, -0.3 * s, 1.09 * s), (0.2 * s, 0.03 * s, 0.26 * s), bev=0.2), 'hierro')
    sb.into(b, x, y, 0, a)
def runes(b, y, z, w):
    for i in range(int(w / 0.18)): b.add(box((-w / 2 + 0.09 + i * 0.18, y, z), (0.07, 0.02, 0.1 if i % 2 else 0.06), bev=0), 'orom')
def banda_runas(b, w, y, z, h=0.18):
    """friso de sillar oscuro con runas de oro"""
    b.add(box((0, y, z), (w, 0.06, h), bev=0.1), 'sillar2')
    for i in range(int(w / 0.16)):
        x = -w / 2 + 0.08 + i * 0.16; k = i % 3
        b.add(box((x, y - 0.035, z), (0.02, 0.01, h * 0.6), bev=0), 'orom')
        if k: b.add(box((x + 0.03 * (1 if k == 1 else -1), y - 0.035, z + h * 0.12 * (1 if k == 1 else -1)), (0.06, 0.01, 0.02), rot=0, bev=0), 'orom')
def brasero(b, x, y, z, r=0.16):
    b.add(prism((x, y, z), (x, y, z + r * 1.2), r * 0.35, 6, r2=r * 0.25), 'bronce2'); b.add(prism((x, y, z + r * 1.2), (x, y, z + r * 1.7), r * 0.6, 8, r2=r), 'bronce')
    b.add(prism((x, y, z + r * 1.6), (x, y, z + r * 2.3), r * 0.75, 6, r2=0.02), 'fuego')
def portal_enano(b, y, w, h, z0=0.0):
    """gran puerta enana: marco de dinteles escalonados (sin arco), hojas de bronce con remaches y bandas de runas"""
    for k in range(3):
        b.add(box((0, y - 0.05 * k, z0 + h + 0.12 + k * 0.14), (w + 0.5 - k * 0.12 + 0.0, 0.2, 0.16), bev=0.12), 'sillar2')
        for sx in (-1, 1): b.add(talud((sx * (w / 2 + 0.16 + 0.06 * k), y - 0.05 * k, z0 + h / 2), (0.24, 0.2, h + 0.1), 1.06, ax='x'), 'sillar2')
    b.add(box((0, y + 0.05, z0 + h / 2), (w, 0.04, h), bev=0), 'oscuro')
    for sx in (-1, 1):
        b.add(box((sx * w / 4, y - 0.02, z0 + h / 2), (w / 2 - 0.02, 0.06, h - 0.02), bev=0.05), 'bronce')
        for z in (0.2, 0.5, 0.8): b.add(box((sx * w / 4, y - 0.055, z0 + h * z), (w / 2 - 0.1, 0.012, 0.05), bev=0), 'bronce2')
        for zz in range(4):
            for xx in (-1, 1): b.add(box((sx * w / 4 + xx * (w / 4 - 0.08), y - 0.06, z0 + h * (0.12 + zz * 0.25)), (0.04, 0.02, 0.04), bev=0.3), 'orom')
    b.add(prism((0, y - 0.06, z0 + h * 0.55), (0, y - 0.09, z0 + h * 0.55), 0.12, 8, bev=0), 'orom')
    banda_runas(b, w + 0.4, y - 0.12, z0 + h + 0.58, 0.16)
# ================= DURNKIN: salón tallado en la montaña: roca detrás, fachada en talud con contrafuertes, gran puerta, guardianes, terrazas escalonadas con braseros =================
def dur_palacio():
    b = B(); W = 4.4
    rr = random.Random(47)
    for k in range(22):   # la montaña donde se talla: peñas apiladas en gradas, más altas atrás
        t = k / 21; x = rr.uniform(-2.6, 2.6) * (1 - 0.35 * t); y = 0.9 + t * 1.4 + rr.uniform(-0.2, 0.2); z = t * 3.2 + rr.uniform(-0.2, 0.3)
        r = rr.uniform(0.55, 0.95) * (1.15 - 0.3 * t); b.add(blob((x, y, z), r, 40 + k, 2, rr.uniform(0.75, 1.05)), 'rocad' if k % 3 else 'rocam')
    b.add(talud((0, -0.4, 0.15), (W + 0.6, 2.6, 0.3), 1.04), 'sillar2')                                         # escalón de base
    for k in range(4): b.add(box((0, -1.9 - k * 0.16, 0.24 - k * 0.07), (1.8 + k * 0.2, 0.16, 0.12), bev=0.1), 'sillar2')   # escalinata
    b.add(talud((0, -0.4, 1.3), (W, 2.0, 2.2), 1.12), 'mampo')                                                  # fachada en talud
    for x in (-2.0, -1.0, 1.0, 2.0):
        b.add(talud((x, -1.36, 1.25), (0.36, 0.26, 2.5), 1.35), 'sillar2'); b.add(prism((x, -1.36, 2.5), (x, -1.36, 2.72), 0.2, 4, r2=0.04, bev=0), 'sillar2')   # contrafuertes con remate en punta
    portal_enano(b, -1.42, 1.0, 1.4, 0.3)
    for sx in (-1, 1): dwarf_statue(b, sx * 1.5, -1.75, 1.7, 0.0)
    b.add(box((0, -0.4, 2.45), (W + 0.12, 2.1, 0.1), bev=0.15), 'sillar2')
    for i in range(int(W / 0.4)):
        x = -W / 2 + 0.2 + i * 0.4; b.add(box((x, -1.42, 2.62), (0.22, 0.18, 0.24), bev=0.08), 'sillar2'); b.add(prism((x, -1.42, 2.74), (x, -1.42, 2.86), 0.13, 4, r2=0.02, bev=0), 'sillar2')
    # segunda terraza y gran salón superior
    b.add(talud((0, 0.1, 3.1), (3.2, 1.8, 1.3), 1.1), 'mampo'); b.add(box((0, 0.1, 3.78), (3.3, 1.9, 0.08), bev=0.15), 'sillar2')
    banda_runas(b, 2.4, -0.84, 3.2, 0.2)
    for x in (-0.9, 0, 0.9): b.add(box((x, -0.83, 2.95), (0.22, 0.04, 0.42), bev=0), 'oscuro'); b.add(prism((x, -0.86, 3.18), (x, -0.86, 3.24), 0.11, 4, r2=0.01, bev=0), 'sillar2')
    b.add(talud((0, 0.3, 4.3), (2.0, 1.2, 1.0), 1.12), 'mampo'); b.add(box((0, 0.3, 4.83), (2.1, 1.3, 0.08), bev=0.15), 'sillar2')
    b.add(prism((0, 0.3, 4.87), (0, 0.3, 5.5), 0.95, 4, r2=0.35, bev=0), 'bronce'); b.add(box((0, 0.3, 5.56), (0.5, 0.5, 0.12), bev=0.2), 'orom')   # techo de bronce piramidal
    for sx in (-1, 1): b.add(box((sx * 0.75, 0.7, 5.6), (0.36, 0.36, 1.6), bev=0.1), 'mampo'); b.add(box((sx * 0.75, 0.7, 6.44), (0.46, 0.46, 0.08), bev=0.2), 'sillar2'); b.add(box((sx * 0.75, 0.7, 6.5), (0.24, 0.24, 0.06), bev=0), 'fuego')
    for x, y, z in ((-2.05, -1.25, 2.55), (2.05, -1.25, 2.55), (-1.5, -0.75, 3.82), (1.5, -0.75, 3.82)): brasero(b, x, y, z, 0.16)
    return done(b, 'c_dur_palacio')
def dur_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.2), 1.9, 8), 'sillar2')
    b.add(prism((0, 0, 0.2), (0, 0, 2.0), 1.5, 8, r2=1.3), 'mampo'); b.add(prism((0, 0, 1.95), (0, 0, 2.15), 1.45, 8), 'sillar2')
    b.add(prism((0, 0, 2.15), (0, 0, 2.9), 1.1, 8, r2=0.6), 'teja')
    b.add(prism((0, 0, 2.9), (0, 0, 3.9), 0.4, 8, r2=0.5), 'mampo'); b.add(prism((0, 0, 3.9), (0, 0, 4.0), 0.34, 8, bev=0), 'fuego')     # gran chimenea-altar
    for x, y, a in ring(8, 1.58, math.pi / 8): b.add(box((x, y, 0.9), (0.3, 0.45, 1.6), rot=a, bev=0.1), 'sillar2')                      # contrafuertes
    b.add(box((0, -1.42, 0.65), (0.7, 0.2, 1.0), bev=0.1), 'bronce'); runes(b, -1.47, 1.35, 1.2)
    b.add(box((0, -2.1, 0.25), (0.5, 0.25, 0.2), bev=0.1), 'hierro'); b.add(box((0, -2.1, 0.08), (0.25, 0.2, 0.16), bev=0.1), 'sillar2')    # yunque
    return done(b, 'c_dur_templo')
def dur_cuartel():
    b = B(); b.add(box((0, 0, 0.75), (3.8, 2.6, 1.5), bev=0.03), 'mampo'); b.add(box((0, 0, 1.5), (3.9, 2.7, 0.12), bev=0.15), 'sillar2')
    for i in range(12):
        for sy in (-1, 1): b.add(box((-1.8 + i * 0.33, sy * 1.3, 1.68), (0.2, 0.2, 0.24), bev=0.1), 'sillar2')
    for sx in (-1, 1):
        for sy in (-1, 1): b.add(box((sx * 1.9, sy * 1.3, 1.1), (0.7, 0.7, 2.2), bev=0.05), 'mampo'); b.add(box((sx * 1.9, sy * 1.3, 2.25), (0.8, 0.8, 0.12), bev=0.15), 'sillar2')
    b.add(box((0, -1.32, 0.55), (0.8, 0.1, 1.0), bev=0.05), 'bronce'); runes(b, -1.33, 1.25, 2.6)
    for x in (-1.2, 1.2): b.add(box((x, -1.7, 0.4), (0.05, 0.3, 0.8), bev=0), 'madera'); b.add(box((x, -1.7, 0.72), (0.4, 0.06, 0.06), bev=0), 'hierro')
    return done(b, 'c_dur_cuartel')
def dur_lonja():
    b = B(); b.add(box((0, 0, 0.7), (2.6, 1.5, 1.4), bev=0.03), 'mampo'); b.add(box((0, 0, 1.4), (2.7, 1.6, 0.12), bev=0.15), 'sillar2')
    for x in (-0.8, 0, 0.8): b.add(box((x, -0.76, 0.5), (0.5, 0.06, 0.8), bev=0.05), 'oscuro'); b.add(prism((x, -0.78, 0.9), (x, -0.73, 0.9), 0.26, 8, bev=0), 'sillar2')
    roof2(b, (0, 0, 1.46), 2.7, 1.6, 0.55, 0.15, 0, 'teja', t=0.08, wall='mampo')
    for k, x in enumerate((-0.8, 0.0, 0.8)): cart(b, x, -1.35, 0.0, ('orom', 'hierro', 'rocam')[k])
    return done(b, 'c_dur_lonja')

# ================= MYRR (desierto y mar): cúpulas, minaretes, arcos, toldos =================
def minaret(b, x, y, h, r=0.22):
    b.add(prism((x, y, 0), (x, y, h), r, 8, r2=r * 0.85), 'revoque')
    for z in (h * 0.55, h * 0.85): b.add(prism((x, y, z), (x, y, z + 0.08), r * 1.5, 8), 'revoque'); b.add(prism((x, y, z + 0.08), (x, y, z + 0.2), r * 1.4, 8, bev=0), 'orom')
    dome(b, (x, y, h), r * 1.05, r * 1.6, 'teja', 5, 8); b.add(prism((x, y, h + r * 1.6), (x, y, h + r * 1.6 + 0.35), 0.015, 4, bev=0), 'orom')
def myr_palacio():
    b = B(); b.add(box((0, 0, 0.08), (4.4, 4.4, 0.16), bev=0.1), 'losas')
    for sx in (-1, 1): b.add(box((sx * 2.0, 0, 0.6), (0.3, 4.1, 1.2), bev=0.05), 'revoque'); b.add(box((0, sx * 2.0, 0.6), (4.1, 0.3, 1.2), bev=0.05), 'revoque')
    for i in range(14):
        for sx in (-1, 1): b.add(box((-1.95 + i * 0.3, sx * 2.0, 1.27), (0.16, 0.3, 0.16), bev=0.2), 'revoque'); b.add(box((sx * 2.0, -1.95 + i * 0.3, 1.27), (0.3, 0.16, 0.16), bev=0.2), 'revoque')
    b.add(box((0, -2.05, 1.0), (1.2, 0.4, 2.0), bev=0.04), 'revoque'); archwin(b, 0, -2.26, 0.75, 0, 0.6, 1.0, 'oscuro', 'azul')   # iwán de entrada
    b.add(box((0, 0.3, 1.1), (2.4, 2.4, 2.2), bev=0.03), 'revoque')
    for x in (-0.7, 0, 0.7): archwin(b, x, 0.3 - 1.21, 1.1, 0, 0.3, 0.7, 'vidrio', 'azul')
    b.add(prism((0, 0.3, 2.2), (0, 0.3, 2.7), 1.0, 16), 'revoque'); b.add(prism((0, 0.3, 2.6), (0, 0.3, 2.7), 1.05, 16, bev=0), 'azul')
    dome(b, (0, 0.3, 2.7), 1.05, 1.5, 'teja', 7, 16); b.add(prism((0, 0.3, 4.2), (0, 0.3, 4.8), 0.02, 4, bev=0), 'orom'); b.add(prism((0, 0.3, 4.5), (0, 0.3, 4.56), 0.09, 8, bev=0), 'orom')
    for sx in (-1, 1):
        for sy in (-1, 1): minaret(b, sx * 2.0, sy * 2.0, 4.2)
    for sx in (-1, 1): dome(b, (sx * 1.1, 1.2, 2.2), 0.4, 0.5, 'teja', 5, 12)
    # cinta de azulejos en la muralla, iwán alto con marco de azulejo y alminares que lo flanquean
    for sx in (-1, 1): b.add(box((sx * 2.0, 0, 1.05), (0.32, 4.12, 0.1), bev=0), 'azul'); b.add(box((0, sx * 2.0, 1.05), (4.12, 0.32, 0.1), bev=0), 'azul')
    b.add(box((0, -2.08, 2.25), (1.4, 0.44, 0.5), bev=0.04), 'revoque'); b.add(box((0, -2.31, 1.3), (1.32, 0.04, 2.3), bev=0), 'azul'); b.add(box((0, -2.33, 1.3), (1.08, 0.04, 2.06), bev=0), 'revoque')
    archwin(b, 0, -2.36, 0.85, 0, 0.62, 1.2, 'oscuro', 'orom')
    for sx in (-1, 1): minaret(b, sx * 0.8, -2.25, 3.0, 0.14)
    # arcadas en dos pisos alrededor del bloque central
    for side in range(4):
        aa = side * math.pi / 2
        for z, hh in ((0.45, 0.55), (1.35, 0.45)):
            for i in range(5):
                u = -0.96 + i * 0.48; x = math.cos(aa) * u - math.sin(aa) * (-1.22); y = 0.3 + math.sin(aa) * u + math.cos(aa) * (-1.22)
                if side == 0 and z < 1 and abs(u) < 0.5: continue
                archwin(b, x, y, z, aa, 0.26, hh, 'oscuro' if z < 1 else 'vidrio', 'azul')
    b.add(prism((0, 0.3, 2.68), (0, 0.3, 2.76), 1.09, 16, bev=0), 'orom')
    # patio: fuente octogonal y palmeras en las esquinas
    b.add(prism((0, -1.25, 0.16), (0, -1.25, 0.3), 0.55, 8), 'revoque'); b.add(prism((0, -1.25, 0.25), (0, -1.25, 0.31), 0.47, 8, bev=0), 'agua')
    b.add(prism((0, -1.25, 0.3), (0, -1.25, 0.55), 0.06, 8), 'azul'); b.add(blob((0, -1.25, 0.6), 0.08, 2, 1, 0.8), 'agua')
    for sx in (-1, 1):
        for sy in (-1, 1):
            px, py = sx * 1.55, sy * 1.55 - (0.1 if sy < 0 else -0.05); b.add(prism((px, py, 0.16), (px + 0.08, py, 1.7), 0.07, 6, r2=0.05), 'corteza')
            for k in range(7):
                a2 = k * 0.8976; bm = box((0.3, 0, 0), (0.6, 0.12, 0.02), bev=0); bmesh.ops.transform(bm, matrix=Matrix.Translation((px + 0.08, py, 1.7)) @ Matrix.Rotation(a2, 4, 'Z') @ Matrix.Rotation(0.45, 4, 'Y'), verts=bm.verts); b.add(bm, 'hoja')
    return done(b, 'c_myr_palacio')
def myr_templo():
    b = B(); b.add(box((0, 0, 0.06), (3.0, 4.6, 0.12), bev=0.1), 'losas')
    b.add(box((0, 0.5, 0.9), (2.6, 2.6, 1.8), bev=0.03), 'revoque')
    for x in (-0.8, 0, 0.8): archwin(b, x, 0.5 - 1.31, 0.8, 0, 0.36, 0.9, 'oscuro', 'azul')
    b.add(prism((0, 0.5, 1.8), (0, 0.5, 2.2), 1.05, 16), 'revoque'); dome(b, (0, 0.5, 2.2), 1.1, 1.3, 'teja', 7, 16)
    b.add(prism((0, 0.5, 3.5), (0, 0.5, 3.9), 0.02, 4, bev=0), 'orom')
    minaret(b, 1.2, -1.6, 4.6, 0.25)
    for x in (-1.0, -0.33, 0.33, 1.0): column(b, x, -1.2, 0.12, 1.1, 0.06, 'revoque', 'azul')
    b.add(box((0, -1.2, 1.28), (2.4, 0.4, 0.12), bev=0.1), 'revoque'); b.add(box((-0.2, -1.9, 0.15), (1.0, 0.5, 0.06), bev=0.1), 'agua')
    return done(b, 'c_myr_templo')
def myr_cuartel():
    b = B(); b.add(box((0, 0, 0.8), (3.6, 2.6, 1.6), bev=0.03), 'revoque')
    for i in range(11):
        for sy in (-1, 1): b.add(box((-1.65 + i * 0.33, sy * 1.28, 1.72), (0.18, 0.1, 0.24), bev=0.1), 'revoque')
    for sx in (-1, 1):
        for sy in (-1, 1): b.add(box((sx * 1.85, sy * 1.35, 1.2), (0.75, 0.75, 2.4), bev=0.04), 'revoque'); dome(b, (sx * 1.85, sy * 1.35, 2.4), 0.3, 0.35, 'teja', 4, 8)
    archwin(b, 0, -1.31, 0.6, 0, 0.6, 0.9, 'oscuro', 'azul')
    slab(b, (-1.0, -1.6, 0.6), (0.8, 0.5, 0.02), 0.3, 'azul'); slab(b, (1.0, -1.6, 0.6), (0.8, 0.5, 0.02), 0.3, 'rojo')
    return done(b, 'c_myr_cuartel')
def myr_lonja():
    b = B(); b.add(box((0, 0, 0.05), (2.8, 1.8, 0.1), bev=0.1), 'losas')
    for k, x in enumerate((-1.0, -0.33, 0.33, 1.0)):
        for y in (-0.45, 0.45):
            b.add(box((x, y, 0.3), (0.5, 0.35, 0.3), bev=0.1), 'madera')
            slab(b, (x, y, 0.95), (0.62, 0.5, 0.02), 0.25 if y < 0 else -0.25, ['azul', 'rojo', 'oro', 'blanco'][(k + int(y > 0)) % 4])
            for sx in (-1, 1): b.add(box((x + sx * 0.28, y + (0.2 if y > 0 else -0.2), 0.48), (0.03, 0.03, 0.95), bev=0), 'madera')
            b.add(blob((x, y, 0.5), 0.12, k * 3 + int(y > 0), 1, 0.6), ['trigo', 'huerta', 'oro', 'coral'][(k + int(y > 0)) % 4])
    b.add(box((0, 0.95, 0.9), (2.8, 0.3, 1.8), bev=0.04), 'revoque'); archwin(b, 0, 0.78, 0.6, 0, 0.5, 0.9, 'oscuro', 'azul')
    dome(b, (0, 0.95, 1.8), 0.35, 0.4, 'teja', 4, 12)
    return done(b, 'c_myr_lonja')

# ================= UMBRAL: ciudadela negra en ruinas, púas, fuego rojo =================
def spikes(b, cx, cy, r, z, n, h, m='hierro'):
    for x, y, a in ring(n, r): bm = pyramid((cx + x, cy + y, z), 0.06, h, 4); bmesh.ops.rotate(bm, verts=bm.verts, cent=(cx + x, cy + y, z), matrix=Matrix.Rotation(0.35, 3, Vector((-math.sin(a), math.cos(a), 0)))); b.add(bm, m)
def broken_tower(b, x, y, r, h, seed):
    rnd = random.Random(seed); b.add(prism((x, y, 0), (x, y, h), r, 8, r2=r * 0.85), 'mampo')
    for i in range(8):
        a = i * 0.785; hh = rnd.random() * 0.6
        if rnd.random() < 0.6: b.add(box((x + math.cos(a) * r * 0.8, y + math.sin(a) * r * 0.8, h + hh / 2), (r * 0.5, r * 0.3, hh + 0.05), rot=a + 1.57, bev=0.2), 'mampo')
    for k in range(3): a = k * 2.1 + seed; b.add(box((x + math.cos(a) * r, y + math.sin(a) * r, h * (0.4 + 0.2 * k)), (0.08, 0.05, 0.18), rot=a + 1.57, bev=0), 'fuego')
def umb_palacio():
    b = B(); b.add(prism((0, 0, -0.05), (0, 0, 0.2), 2.4, 9), 'carbon')
    broken_tower(b, 0, 0.2, 0.85, 7.5, 1); spikes(b, 0, 0.2, 0.75, 7.2, 8, 1.1)
    b.add(prism((0, 0.2, 5.0), (0, 0.2, 5.2), 1.1, 8), 'sillar2'); spikes(b, 0, 0.2, 1.05, 5.15, 10, 0.6)
    for i, (x, y, a) in enumerate(ring(5, 1.6, 0.3)): broken_tower(b, x, y, 0.4, 2.8 + (i % 3) * 0.7, 10 + i); spikes(b, x, y, 0.3, 2.8 + (i % 3) * 0.7 - 0.2, 5, 0.5)
    for i, (x, y, a) in enumerate(ring(5, 1.6, 0.3)):
        x2, y2, _ = ring(5, 1.6, 0.3)[(i + 1) % 5]
        if i == 2: continue
        L = math.hypot(x2 - x, y2 - y); b.add(box(((x + x2) / 2, (y + y2) / 2, 0.8), (L, 0.35, 1.6 - 0.5 * (i % 2)), rot=math.atan2(y2 - y, x2 - x), bev=0.05), 'mampo')
    b.add(box((0, -1.1, 0.7), (0.7, 0.3, 1.4), bev=0.05), 'sillar2'); b.add(box((0, -1.27, 0.55), (0.45, 0.05, 1.0), bev=0), 'fuego')     # puerta incandescente
    for i in range(18): r = random.Random(i); b.add(box((r.uniform(-2.2, 2.2), r.uniform(-2.2, 2.2), 0.1), (0.25, 0.18, 0.15), rot=r.random() * 3, bev=0.3), 'mampo')
    rr = random.Random(77)
    for i, (x, y, a) in enumerate(ring(6, 0.95, 0.5)):   # contrafuertes en talud con púas
        bm = box((0, 0, 0), (0.28, 0.5, 2.6), bev=0.08); bmesh.ops.transform(bm, matrix=Matrix.Translation((x, y + 0.2, 1.2)) @ Matrix.Rotation(a + 1.5708, 4, 'Z') @ Matrix.Rotation(0.18, 4, 'X'), verts=bm.verts); b.add(bm, 'sillar2')
        b.add(prism((x * 1.05, y * 1.05 + 0.2, 2.5), (x * 1.25, y * 1.25 + 0.2, 3.1), 0.06, 4, r2=0.0, bev=0), 'hierro')
    for k in range(16):   # aspilleras encendidas a lo largo de la torre mayor
        a = k * 2.4; z = 1.0 + (k % 8) * 0.75; b.add(box((math.cos(a) * 0.86, 0.2 + math.sin(a) * 0.86, z), (0.06, 0.05, 0.26), rot=a + 1.5708, bev=0), 'fuego')
    for i, (x, y, a) in enumerate(ring(5, 1.6, 0.3)):   # almenas rotas sobre los lienzos
        x2, y2, _ = ring(5, 1.6, 0.3)[(i + 1) % 5]
        if i == 2: continue
        hw = 1.6 - 0.5 * (i % 2)
        for t in (0.2, 0.4, 0.6, 0.8):
            if rr.random() < 0.3: continue
            b.add(box((x + (x2 - x) * t, y + (y2 - y) * t, hw + 0.1 + rr.random() * 0.08), (0.18, 0.36, 0.2 + rr.random() * 0.12), rot=math.atan2(y2 - y, x2 - x), bev=0.15), 'mampo')
    for sx in (-1, 1):   # pilares de la puerta con calaveras y cadenas
        b.add(prism((sx * 0.55, -1.3, 0.2), (sx * 0.55, -1.3, 1.9), 0.13, 6, r2=0.09), 'carbon'); b.add(blob((sx * 0.55, -1.3, 2.0), 0.13, 9 + sx, 2, 1.05), 'hueso')
        for k in range(5): b.add(box((sx * (0.42 - k * 0.06), -1.32, 1.6 - k * 0.05 - (2 - abs(k - 2)) * 0.04), (0.05, 0.02, 0.035), bev=0), 'hierro')
    b.add(prism((0, -1.1, 1.4), (0, -1.1, 1.9), 0.4, 3, r2=0.0, bev=0), 'sillar2')   # remate apuntado del portal
    for i in range(9):   # grietas de brasa en la plataforma de ceniza
        r = random.Random(100 + i); a = r.random() * 6.28; d = r.uniform(1.3, 2.2); b.add(box((math.cos(a) * d, math.sin(a) * d, 0.205), (0.5 + r.random() * 0.4, 0.03, 0.01), rot=a + r.uniform(-0.6, 0.6), bev=0), 'fuego')
    return done(b, 'c_umb_palacio')
def umb_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.15), 1.9, 10), 'carbon')
    b.add(prism((0, 0, 0.15), (0, 0, 3.8), 0.4, 4, r2=0.15), 'sillar2'); b.add(pyramid((0, 0, 3.8), 0.15, 0.5, 4), 'hierro')        # obelisco
    for k in range(4): b.add(box((0, 0, 1.0 + k * 0.7), (0.5 - k * 0.06, 0.5 - k * 0.06, 0.04), bev=0), 'fuego') if False else None
    for x, y, a in ring(4, 0.42, 0.78): b.add(box((x, y, 1.6), (0.05, 0.02, 1.5), rot=a + 1.57, bev=0), 'fuego')                   # grietas al rojo
    for i, (x, y, a) in enumerate(ring(7, 1.5, 0.2)): h = 0.9 + (i % 3) * 0.4; b.add(box((x, y, h / 2), (0.3, 0.2, h), rot=a + 1.57 + (i % 2) * 0.2, bev=0.1), 'mampo')   # piedras en pie
    b.add(box((0, -0.85, 0.3), (0.7, 0.4, 0.3), bev=0.1), 'sillar2'); b.add(box((0, -0.85, 0.5), (0.4, 0.2, 0.1), bev=0.3), 'fuego')
    return done(b, 'c_umb_templo')
def umb_cuartel():
    b = B(); b.add(box((0, 0, 0.02), (4.0, 3.0, 0.06), bev=0.2), 'carbon')
    for i in range(26):
        t = i / 26; per = 2 * (3.8 + 2.8); d = t * per
        if d < 3.8: x, y = -1.9 + d, -1.4
        elif d < 6.6: x, y = 1.9, -1.4 + d - 3.8
        elif d < 10.4: x, y = 1.9 - (d - 6.6), 1.4
        else: x, y = -1.9, 1.4 - (d - 10.4)
        if 2 < i < 5: continue
        b.add(prism((x, y, 0), (x, y, 0.9 + (i % 3) * 0.1), 0.09, 5, bev=0), 'maderaN'); b.add(pyramid((x, y, 0.9 + (i % 3) * 0.1), 0.09, 0.25, 5), 'maderaN')
    for x, y in ((-0.8, 0.4), (0.7, 0.5), (-0.1, -0.4)):
        b.add(pyramid((x, y, 0), 0.6, 1.1, 6), 'maderaN'); b.add(prism((x, y, 1.0), (x, y, 1.4), 0.02, 4, bev=0), 'hierro')
    b.add(prism((1.2, -0.7, 0), (1.2, -0.7, 2.2), 0.03, 4, bev=0), 'maderaN'); slab(b, (1.37, -0.7, 1.85), (0.3, 0.015, 0.6), 0, 'rojo')
    b.add(prism((0.2, 1.0, 0), (0.2, 1.0, 0.25), 0.18, 6, r2=0.24), 'hierro'); b.add(box((0.2, 1.0, 0.3), (0.25, 0.25, 0.1), bev=0.3), 'fuego')
    return done(b, 'c_umb_cuartel')
def umb_lonja():
    b = B(); grp(b, casa_umbral('c', 61), 0, 0)
    for k in range(3): b.add(prism((-0.9 + k * 0.9, -1.0, 0), (-0.9 + k * 0.9, -1.0, 0.8), 0.04, 4, bev=0), 'maderaN'); b.add(box((-0.9 + k * 0.9, -1.0, 0.8), (0.5, 0.04, 0.04), bev=0), 'hierro')
    return done(b, 'c_umb_lonja')

# ================= PUEBLOS =================
def hut(b, x, y, r, h, rh, wall, roof, sides=10, door_=True, a=0.0):
    b.add(prism((x, y, 0), (x, y, h), r, sides), wall); b.add(pyramid((x, y, h - 0.02), r * 1.22, rh, sides), roof)
    if door_: b.add(box((x + math.cos(a - 1.57) * r, y + math.sin(a - 1.57) * r, 0.2), (0.22, 0.08, 0.38), rot=a, bev=0.1), 'oscuro')
def tusk(b, x, y, a, h=0.9):
    pts = [(0, 0), (0.12, 0.35), (0.18, 0.65), (0.12, 0.9)]
    for i in range(3):
        (u0, z0), (u1, z1) = pts[i], pts[i + 1]
        b.add(prism((x + math.cos(a) * u0 * h, y + math.sin(a) * u0 * h, z0 * h), (x + math.cos(a) * u1 * h, y + math.sin(a) * u1 * h, z1 * h), 0.07 * (1 - i * 0.3), 6, r2=0.07 * (1 - (i + 1) * 0.3)), 'hueso')
def totem(b, x, y, h):
    b.add(prism((x, y, 0), (x, y, h), 0.11, 6), 'madera')
    for k in range(3): b.add(box((x, y, h * (0.3 + 0.25 * k)), (0.26, 0.24, 0.2), bev=0.25), ['rojo', 'madera', 'huerta'][k])
    b.add(blob((x, y, h + 0.1), 0.12, int(h * 10), 1, 1.1), 'hueso')
# --- trolls de la ciénaga: chozas de barro sobre pilotes, paja, colmillos y tótems
def trl_casa(kind, seed):
    b = PB(); rnd = random.Random(seed)
    if kind == 'a': hut(b, 0, 0, 0.55, 0.55, 0.85, 'barro', 'paja'); tusk(b, -0.3, -0.6, -1.9); tusk(b, 0.3, -0.6, -1.2)
    elif kind == 'b':
        for x, y, a in ring(6, 0.45): b.add(prism((x, y, 0), (x, y, 0.5), 0.05, 5, bev=0), 'madera')
        b.add(prism((0, 0, 0.45), (0, 0, 0.55), 0.62, 8), 'madera'); b.add(prism((0, 0, 0.55), (0, 0, 1.0), 0.48, 8), 'barro'); b.add(pyramid((0, 0, 0.98), 0.62, 0.8, 8), 'paja')
        for i in range(4): b.add(box((0.2, -0.6 - i * 0.12, 0.42 - i * 0.12), (0.3, 0.1, 0.03), bev=0.2), 'madera')
    else:
        b.add(box((0, 0, 0.35), (1.5, 0.8, 0.7), bev=0.2), 'barro'); roof2(b, (0, 0, 0.66), 1.5, 0.8, 0.55, 0.18, 0, 'paja', wall='barro')
        for sx in (-1, 1): tusk(b, sx * 0.8, -0.45, -1.57 + sx * 0.6, 0.7)
        totem(b, 0.9, -0.5, 1.2)
    b.add(blob((rnd.uniform(-0.5, 0.5), 0.6, 0.05), 0.14, seed, 1, 0.5), 'hueso')
    return b
def trl_palacio():
    b = B(); hut(b, 0, 0, 1.6, 1.4, 2.2, 'barro', 'paja', 14)
    for x, y, a in ring(6, 1.7, 0.2): tusk(b, x, y, a, 1.6)
    for x, y, a in ring(5, 2.2, 0.5): totem(b, x, y, 1.8 + (a % 1) * 0.5)
    b.add(blob((0, 0, 3.7), 0.4, 3, 1, 1.1), 'hueso'); b.add(prism((0, 0, 3.3), (0, 0, 3.5), 0.06, 4), 'madera')
    hut(b, 1.4, 1.1, 0.6, 0.6, 0.9, 'barro', 'paja'); hut(b, -1.5, 0.9, 0.55, 0.55, 0.85, 'barro', 'paja')
    # empalizada de troncos afilados con hueco al frente, picas con calaveras, hoguera y pieles tendidas
    for i in range(34):
        a = i * 6.2832 / 34; 
        if abs(((a - 4.712) + 3.1416) % 6.2832 - 3.1416) < 0.32: continue
        rr = random.Random(500 + i); hh = 1.0 + rr.random() * 0.35; x, y = math.cos(a) * 2.55, math.sin(a) * 2.55
        b.add(prism((x, y, 0), (x, y, hh), 0.1, 6, r2=0.09), 'madera'); b.add(prism((x, y, hh), (x, y, hh + 0.22), 0.09, 6, r2=0.0, bev=0), 'madera')
    for sx in (-1, 1):
        b.add(prism((sx * 0.45, -2.55, 0), (sx * 0.45, -2.55, 1.9), 0.13, 6), 'madera'); b.add(blob((sx * 0.45, -2.55, 2.0), 0.14, 20 + sx, 2, 1.0), 'hueso')
    b.add(box((0, -2.55, 1.75), (1.2, 0.16, 0.14), bev=0.1), 'madera')
    for k in range(8): a = k * 0.785; b.add(blob((math.cos(a) * 0.32, -1.95 + math.sin(a) * 0.32, 0.06), 0.09, k, 1, 0.7), 'mampo')
    b.add(prism((0, -1.95, 0.02), (0, -1.95, 0.35), 0.18, 6, r2=0.02, bev=0), 'fuego')
    for x, y, a in ring(4, 2.0, 1.0): slab(b, (x, y, 0.75), (0.5, 0.02, 0.4), 0.15, 'lona')
    return done(b, 'c_trl_palacio')
def trl_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.08), 1.5, 10), 'barro')
    for x, y, a in ring(7, 1.2, 0): totem(b, x, y, 1.4 + (int(a * 3) % 3) * 0.3)
    b.add(prism((0, 0, 0.08), (0, 0, 0.3), 0.4, 8, r2=0.5), 'sillar2'); b.add(box((0, 0, 0.38), (0.4, 0.4, 0.15), bev=0.3), 'fuego')
    return done(b, 'c_trl_templo')
def trl_salon():
    b = B(); grp(b, trl_casa('c', 71), 0, 0, 0, 1.8); hut(b, 1.6, 0.8, 0.5, 0.5, 0.8, 'barro', 'paja'); return done(b, 'c_trl_salon')
# --- gnomos del engranaje: casitas redondas de ladrillo con cúpulas de cobre, engranajes, caños y chimeneas
def gear(b, x, y, z, r, a=0.0, ax='Y', m='cobre'):
    q = prism((0, -0.03, 0), (0, 0.03, 0), r, 12, bev=0)
    for k in range(12): t = k * 0.5236; q2 = box((math.cos(t) * r * 1.1, 0, math.sin(t) * r * 1.1), (r * 0.25, 0.06, r * 0.25), rot=0, bev=0); bmesh.ops.rotate(q2, verts=q2.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(0, 3, 'Y')); b_ = q2; bmesh.ops.transform(b_, matrix=Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'), verts=b_.verts); b.add(b_, m)
    bmesh.ops.transform(q, matrix=Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'), verts=q.verts); b.add(q, m)
    hub = prism((0, -0.05, 0), (0, 0.05, 0), r * 0.25, 8, bev=0); bmesh.ops.transform(hub, matrix=Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'), verts=hub.verts); b.add(hub, 'hierro')
def gno_casa(kind, seed):
    b = PB(); rnd = random.Random(seed); r = 0.45 if kind != 'c' else 0.55
    b.add(prism((0, 0, 0), (0, 0, 0.6), r, 10), 'ladrillo'); b.add(prism((0, 0, 0.58), (0, 0, 0.66), r * 1.08, 10), 'cobre')
    dome(b, (0, 0, 0.66), r * 1.02, r * 0.9, 'cobre', 5, 10)
    door(b, 0, -r - 0.01, 0.2, 0.36, frame='cobre')
    b.add(prism((r * 0.6, r * 0.3, 0.5), (r * 0.6, r * 0.3, 1.5), 0.07, 8), 'cobre'); b.add(prism((r * 0.6, r * 0.3, 1.5), (r * 0.6, r * 0.3, 1.58), 0.11, 8), 'hierro')
    gear(b, -r * 0.2, -r - 0.04, 0.95 if kind == 'a' else 0.45, 0.16, 0)
    b.add(prism((-r, 0.0, 0.25), (-r - 0.3, 0.0, 0.25), 0.04, 6), 'cobre'); b.add(prism((-r - 0.3, 0.0, 0.25), (-r - 0.3, 0.0, 0.0), 0.04, 6), 'cobre')
    if kind == 'b': b.add(prism((0, 0, 1.25), (0, 0, 1.35), 0.12, 8), 'cobre'); b.add(box((0, 0, 1.45), (0.04, 0.04, 0.2), bev=0), 'hierro'); gear(b, 0, 0, 1.6, 0.18, 0.6)
    if kind == 'c': b.add(prism((0.7, -0.1, 0), (0.7, -0.1, 0.4), 0.25, 8), 'ladrillo'); dome(b, (0.7, -0.1, 0.4), 0.26, 0.25, 'teja', 4, 8)
    for k in range(2): archwin(b, math.cos(k * 1.8 + 0.6) * r * 1.01, math.sin(k * 1.8 + 0.6) * r * 1.01, 0.38, k * 1.8 + 0.6 + 1.57, 0.12, 0.18, 'vidrio', 'cobre')
    return b
def gno_palacio():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.2), 2.2, 12), 'sillar2')
    b.add(prism((0, 0, 0.2), (0, 0, 4.2), 0.9, 12, r2=0.75), 'ladrillo'); b.add(prism((0, 0, 4.15), (0, 0, 4.35), 0.95, 12), 'cobre')
    dome(b, (0, 0, 4.35), 0.9, 1.0, 'cobre', 6, 12); b.add(prism((0, 0, 5.3), (0, 0, 6.0), 0.03, 4), 'hierro'); gear(b, 0, 0, 6.05, 0.25, 0.0)
    gear(b, 0, -0.85, 3.0, 0.55, 0); b.add(prism((0, -0.92, 3.0), (0, -0.95, 3.0), 0.2, 8, bev=0), 'orom')                       # el gran reloj
    for x, y, a in ring(4, 1.55, 0.78):
        b.add(prism((x, y, 0.2), (x, y, 1.6), 0.45, 10), 'ladrillo'); dome(b, (x, y, 1.6), 0.47, 0.45, 'teja', 5, 10)
        b.add(prism((x * 1.05, y * 1.05, 1.2), (x * 1.05, y * 1.05, 2.6), 0.08, 8), 'cobre')
    for x, y, a in ring(4, 0.95, 0): b.add(prism((x * 0.5, y * 0.5, 2.2), (x * 1.5, y * 1.5, 1.3), 0.06, 6), 'cobre')                  # caños
    gear(b, 1.2, -1.4, 0.6, 0.4, 0.6); gear(b, -1.3, -1.3, 0.5, 0.3, -0.5)
    # ventanas redondas en espiral, balcón de hierro, puerta con escalinata, chimeneas y hélice en la cúpula
    for k in range(12):
        a = k * 1.1 + 0.4; z = 0.9 + k * 0.27; rr = 0.9 - (z - 0.2) / 4.0 * 0.15
        archwin(b, math.cos(a) * rr * 1.04, math.sin(a) * rr * 1.04, z, a + 1.5708, 0.12, 0.14, 'vidrio', 'cobre')
    b.add(prism((0, 0, 2.35), (0, 0, 2.43), 1.12, 16), 'hierro')
    for x, y, a in ring(20, 1.08, 0): b.add(prism((x, y, 2.43), (x, y, 2.66), 0.015, 4, bev=0), 'hierro')
    b.add(prism((0, 0, 2.64), (0, 0, 2.68), 1.1, 16, r2=1.1, bev=0), 'cobre')
    door(b, 0, -0.9, 0.36, 0.62, frame='cobre')
    for k in range(3): b.add(box((0, -1.15 - k * 0.14, 0.15 - k * 0.05), (0.7, 0.16, 0.1), bev=0.1), 'sillar2')
    for sx in (-1, 1):
        b.add(prism((sx * 0.5, 0.45, 3.6), (sx * 0.5, 0.45, 4.9), 0.08, 8), 'ladrillo'); b.add(prism((sx * 0.5, 0.45, 4.9), (sx * 0.5, 0.45, 5.0), 0.12, 8), 'hierro')
        b.add(blob((sx * 0.55, 0.45, 5.25), 0.16, 3 + sx, 1, 0.8), 'gris')
    for k in range(3): a = k * 2.094; bm = box((0.32, 0, 0), (0.55, 0.12, 0.02), bev=0); bmesh.ops.transform(bm, matrix=Matrix.Translation((0, 0, 5.75)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(0.3, 4, 'X'), verts=bm.verts); b.add(bm, 'madera')
    return done(b, 'c_gno_palacio')
def gno_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 1.3), 1.3, 12), 'ladrillo'); b.add(prism((0, 0, 1.25), (0, 0, 1.4), 1.36, 12), 'cobre')
    dome(b, (0, 0, 1.4), 1.3, 1.2, 'cobre', 7, 12); b.add(box((0.2, -0.3, 2.3), (0.5, 0.06, 0.4), bev=0), 'oscuro')            # rendija del observatorio
    b.add(prism((0.2, -0.3, 2.4), (0.9, -1.1, 3.0), 0.12, 8, r2=0.08), 'cobre')                                                 # telescopio
    door(b, 0, -1.31, 0.3, 0.5, frame='cobre'); gear(b, 0.8, -1.32, 0.8, 0.25)
    return done(b, 'c_gno_templo')
def gno_salon():
    b = B(); b.add(box((0, 0, 0.7), (3.2, 2.0, 1.4), bev=0.03), 'ladrillo'); roof2(b, (0, 0, 1.4), 3.2, 2.0, 0.6, 0.12, 0, 'cobre', wall='ladrillo')
    for x in (-1.0, 0.0, 1.0): b.add(prism((x, 0.5, 1.4), (x, 0.5, 3.0), 0.16, 8), 'ladrillo'); b.add(prism((x, 0.5, 3.0), (x, 0.5, 3.1), 0.22, 8), 'hierro')
    for x in (-1.0, 1.0): gear(b, x, -1.02, 0.8, 0.35, 0)
    door(b, 0, -1.01, 0.5, 0.7, frame='cobre')
    return done(b, 'c_gno_salon')
# --- hadas del rocío: hongos-casa, flores gigantes, cristales que brillan, el árbol madre
def mushroom(b, x, y, h, r, cap='hongo', stem='tallo', dots=True, seed=0):
    rnd = random.Random(seed)
    b.add(prism((x, y, 0), (x, y, h), r * 0.42, 10, r2=r * 0.34), stem)
    dome(b, (x, y, h - r * 0.05), r, r * 0.75, cap, 5, 14); b.add(prism((x, y, h - r * 0.12), (x, y, h - r * 0.02), r * 1.0, 14, r2=r * 0.95, bev=0), cap)
    if dots:
        for i in range(9): a = rnd.random() * 6.28; t = 0.25 + rnd.random() * 0.5; b.add(blob((x + math.cos(a) * r * math.cos(t) * 0.95, y + math.sin(a) * r * math.cos(t) * 0.95, h + r * 0.7 * math.sin(t) * 0.95), r * 0.1, seed + i, 1, 0.4), 'blanco')
    b.add(box((x, y - r * 0.4, h * 0.25), (r * 0.3, 0.06, h * 0.4), bev=0.3), 'postigo'); archwin(b, x + r * 0.3, y - r * 0.36, h * 0.65, 0.5, 0.08, 0.12, 'cristal', 'orom')
def flower(b, x, y, h, r, seed):
    b.add(prism((x, y, 0), (x, y, h), 0.05, 6), 'huerta')
    for k in range(6): a = k * 1.047 + seed; slab(b, (x + math.cos(a) * r * 0.5, y + math.sin(a) * r * 0.5, h + 0.05), (r * 0.9, r * 0.45, 0.02), 0.4, 'petalo') if False else b.add(tilt(box((x + math.cos(a) * r * 0.5, y + math.sin(a) * r * 0.5, h + 0.06), (r * 0.6, r * 0.32, 0.02), rot=a, bev=0), Vector((-math.sin(a), math.cos(a), 0)), -0.45, (x, y, h)), 'petalo')
    b.add(blob((x, y, h + 0.08), r * 0.18, seed, 1, 0.7), 'oro')
def had_casa(kind, seed):
    b = PB()
    if kind == 'a': mushroom(b, 0, 0, 0.9, 0.62, seed=seed); mushroom(b, 0.55, 0.3, 0.45, 0.3, seed=seed + 1)
    elif kind == 'b': mushroom(b, 0, 0, 1.2, 0.5, 'petalo', seed=seed); flower(b, -0.5, -0.4, 0.5, 0.4, seed)
    else:
        b.add(prism((0, 0, 0), (0, 0, 0.7), 0.45, 10, r2=0.5), 'tallo'); flower(b, 0, 0, 0.72, 1.4, seed)                                   # casa-flor
        b.add(box((0, -0.45, 0.22), (0.16, 0.05, 0.36), bev=0.3), 'postigo')
    for i in range(3): r = random.Random(seed * 3 + i); b.add(blob((r.uniform(-0.6, 0.6), r.uniform(-0.6, 0.6), 0.06 + r.random() * 0.1), 0.05, i, 1, 1), 'cristal')
    return b
def had_palacio():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 4.2), 0.9, 12, r2=0.55), 'corteza')
    for k in range(6): a = k * 1.05; b.add(prism((0, 0, 0.3), (math.cos(a) * 1.8, math.sin(a) * 1.8, -0.05), 0.3, 6, r2=0.05), 'corteza')
    for k in range(5): a = k * 1.26 + 0.3; b.add(prism((0, 0, 3.2), (math.cos(a) * 1.6, math.sin(a) * 1.6, 4.4), 0.18, 6, r2=0.08), 'corteza')
    for i in range(12): r = random.Random(i); a = r.random() * 6.28; d = r.random() * 1.7; b.add(blob((math.cos(a) * d, math.sin(a) * d, 4.4 + r.random() * 1.2), 0.85 + r.random() * 0.4, i, 2, 0.7), 'hoja')
    for i, (x, y, a) in enumerate(ring(6, 1.6, 0.4)):
        hh = 2.0 + (i % 3) * 0.5; b.add(blob((x, y, hh), 0.32, i, 1, 1.3), 'petalo'); archwin(b, x * 1.17, y * 1.17, hh, a + 1.57, 0.08, 0.12, 'cristal', 'orom')       # vainas-casa colgando
        b.add(prism((x, y, hh + 0.3), (x * 0.6, y * 0.6, 3.6), 0.02, 4, bev=0), 'huerta')
    for i, (x, y, a) in enumerate(ring(10, 0.95, 0)): b.add(blob((x, y, 1.0 + (i % 4) * 0.6), 0.07, i, 1, 1), 'cristal')
    door(b, 0, -0.85, 0.4, 0.8, frame='orom')
    for i, (x, y, a) in enumerate(ring(5, 2.4, 0.2)): mushroom(b, x, y, 0.5 + (i % 2) * 0.3, 0.35, seed=i)
    # escalera de tablas en espiral alrededor del tronco, farolillos, flores y estanque
    for k in range(26):
        a = k * 0.42; z = 0.25 + k * 0.12; r0 = 0.9 - z / 4.2 * 0.35
        bm = box((r0 + 0.2, 0, 0), (0.4, 0.16, 0.05), bev=0.1); bmesh.ops.transform(bm, matrix=Matrix.Translation((0, 0, z)) @ Matrix.Rotation(a, 4, 'Z'), verts=bm.verts); b.add(bm, 'madera')
        if k % 3 == 0: b.add(prism((math.cos(a) * (r0 + 0.38), math.sin(a) * (r0 + 0.38), z), (math.cos(a) * (r0 + 0.38), math.sin(a) * (r0 + 0.38), z + 0.3), 0.012, 4, bev=0), 'madera'); b.add(blob((math.cos(a) * (r0 + 0.38), math.sin(a) * (r0 + 0.38), z + 0.34), 0.045, k, 1, 1), 'cristal')
    for i, (x, y, a) in enumerate(ring(16, 2.0, 0.1)): flower(b, x, y, 0.25 + (i % 3) * 0.1, 0.12, i)
    b.add(prism((1.4, -1.5, 0.0), (1.4, -1.5, 0.05), 0.5, 14, bev=0), 'agua')
    for i, (x, y, a) in enumerate(ring(9, 0.55, 0)): b.add(blob((1.4 + x, -1.5 + y, 0.04), 0.08, i, 1, 0.6), 'mampo')
    return done(b, 'c_had_palacio')
def had_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.06), 1.6, 14), 'huerta')
    for i, (x, y, a) in enumerate(ring(8, 1.25, 0)): b.add(prism((x, y, 0), (x, y, 0.9 + (i % 3) * 0.35), 0.12, 6, r2=0.0), 'cristal')
    flower(b, 0, 0, 1.0, 1.6, 2); b.add(blob((0, 0, 1.35), 0.22, 1, 1, 1), 'cristal')
    return done(b, 'c_had_templo')
def had_salon():
    b = B(); mushroom(b, 0, 0, 1.6, 1.2, seed=4); mushroom(b, 1.2, 0.6, 0.9, 0.6, 'petalo', seed=5); mushroom(b, -1.1, 0.5, 0.8, 0.55, seed=6); return done(b, 'c_had_salon')
# --- centauros de la estepa: yurtas de fieltro, mástiles con crines, corrales
def yurt(b, x, y, r, h, seed, deco=True):
    b.add(prism((x, y, 0), (x, y, h), r, 14), 'fieltro')
    for z in (h * 0.3, h * 0.75): b.add(prism((x, y, z), (x, y, z + 0.05), r * 1.02, 14, bev=0), 'rojo')
    b.add(prism((x, y, h), (x, y, h + r * 0.55), r * 1.05, 14, r2=r * 0.2), 'teja'); b.add(prism((x, y, h + r * 0.55), (x, y, h + r * 0.62), r * 0.22, 10), 'madera')
    b.add(box((x, y - r, h * 0.42), (r * 0.45, 0.07, h * 0.8), bev=0.1), 'rojo' if deco else 'oscuro')
def horsetail(b, x, y, h):
    b.add(prism((x, y, 0), (x, y, h), 0.03, 4), 'madera'); b.add(pyramid((x, y, h), 0.05, 0.2, 4), 'orom')
    for k in range(5): a = k * 1.25; b.add(prism((x, y, h - 0.05), (x + math.cos(a) * 0.1, y + math.sin(a) * 0.1, h - 0.6), 0.02, 3, r2=0.005), 'caballo2')
def cen_casa(kind, seed):
    b = PB()
    if kind == 'a': yurt(b, 0, 0, 0.6, 0.55, seed)
    elif kind == 'b': yurt(b, 0, 0, 0.5, 0.48, seed); yurt(b, 0.75, 0.35, 0.38, 0.4, seed + 1, False); horsetail(b, -0.6, -0.5, 1.5)
    else:
        yurt(b, 0, 0, 0.55, 0.5, seed); fence(b, [(0.7, -0.6), (1.6, -0.6), (1.6, 0.5), (0.7, 0.5)], 0.3)
        b.add(box((1.2, 0.0, 0.25), (0.5, 0.18, 0.2), bev=0.3), 'caballo')
    return b
def cen_palacio():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.1), 2.3, 16), 'tierra')
    yurt(b, 0, 0, 1.4, 1.3, 1); b.add(prism((0, 0, 2.05), (0, 0, 2.9), 0.04, 4), 'madera'); slab(b, (0.25, 0, 2.65), (0.45, 0.02, 0.3), 0, 'oro')
    for i, (x, y, a) in enumerate(ring(4, 1.9, 0.78)): yurt(b, x, y, 0.55, 0.6, i + 2, i % 2 == 0)
    for i, (x, y, a) in enumerate(ring(8, 2.3, 0.4)): horsetail(b, x, y, 1.8 + (i % 2) * 0.4)
    # cerca de troncos con entrada, fogón central, fardos de heno y astas con estandarte
    for i in range(24):
        a = i * 6.2832 / 24
        if abs(((a - 4.712) + 3.1416) % 6.2832 - 3.1416) < 0.3: continue
        x, y = math.cos(a) * 2.6, math.sin(a) * 2.6; b.add(prism((x, y, 0), (x, y, 0.6), 0.05, 6), 'madera')
        x2, y2 = math.cos(a + 0.2618) * 2.6, math.sin(a + 0.2618) * 2.6
        if abs(((a + 0.2618 - 4.712) + 3.1416) % 6.2832 - 3.1416) >= 0.3:
            for z in (0.3, 0.52): b.add(prism((x, y, z), (x2, y2, z), 0.03, 4, bev=0), 'madera')
    for k in range(8): a = k * 0.785; b.add(blob((math.cos(a) * 0.3, -1.85 + math.sin(a) * 0.3, 0.06), 0.08, k, 1, 0.7), 'mampo')
    b.add(prism((0, -1.85, 0.02), (0, -1.85, 0.3), 0.16, 6, r2=0.02, bev=0), 'fuego')
    for x, y in ((1.9, -1.0), (2.1, -0.6), (-1.95, -0.9)): b.add(prism((x, y, 0.12), (x + 0.01, y, 0.13), 0.17, 10, bev=0) if False else box((x, y, 0.13), (0.34, 0.22, 0.22), rot=x, bev=0.25), 'paja')
    for sx in (-1, 1): b.add(prism((sx * 0.5, -2.6, 0), (sx * 0.5, -2.6, 2.0), 0.04, 6), 'madera'); slab(b, (sx * 0.5 + sx * 0.18, -2.6, 1.8), (0.34, 0.02, 0.24), 0, 'lona')
    return done(b, 'c_cen_palacio')
def cen_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.06), 1.7, 14), 'tierra')
    for i, (x, y, a) in enumerate(ring(9, 1.35, 0)): b.add(box((x, y, 0.65), (0.28, 0.2, 1.3), rot=a + 1.57, bev=0.1), 'sillar2')
    for i in range(9):
        x, y, a = ring(9, 1.35, 0)[i]; x2, y2, _ = ring(9, 1.35, 0)[(i + 1) % 9]
        if i % 2 == 0: b.add(box(((x + x2) / 2, (y + y2) / 2, 1.37), (math.hypot(x2 - x, y2 - y) + 0.2, 0.22, 0.16), rot=math.atan2(y2 - y, x2 - x), bev=0.1), 'sillar2')
    b.add(box((0, 0, 0.35), (0.6, 0.4, 0.7), bev=0.1), 'sillar2'); b.add(box((0, 0, 0.95), (0.55, 0.16, 0.5), bev=0.3), 'caballo2')      # tótem del caballo
    return done(b, 'c_cen_templo')
def cen_salon():
    b = B(); b.add(box((0, 0.4, 0.5), (3.0, 1.1, 1.0), bev=0.15), 'fieltro'); roof2(b, (0, 0.4, 1.0), 3.0, 1.1, 0.5, 0.15, 0, 'teja', wall='fieltro')
    fence(b, [(-1.6, -0.3), (1.6, -0.3), (1.6, -1.6), (-1.6, -1.6)], 0.35)
    for x in (-0.8, 0.0, 0.8): b.add(box((x, -0.95, 0.25), (0.55, 0.18, 0.22), rot=0.3 * x, bev=0.3), 'caballo')
    horsetail(b, 1.7, 0.9, 2.0); return done(b, 'c_cen_salon')
# --- tritones de Nerath: conchas en espiral, coral, nácar y perlas, junto al agua
def shell(b, x, y, r, h, m='nacar', turns=5):
    for i in range(turns):
        t0 = i / turns; t1 = (i + 1) / turns; rr0 = r * (1 - t0 * 0.85); rr1 = r * (1 - t1 * 0.85)
        b.add(prism((x + 0.08 * r * math.cos(i * 1.3), y + 0.08 * r * math.sin(i * 1.3), h * t0), (x, y, h * t1), rr0, 12, r2=rr1 * 1.05), m)
        b.add(prism((x, y, h * t1 - 0.02), (x, y, h * t1 + 0.02), rr1 * 1.12, 12, bev=0), 'coral')
def coral(b, x, y, h, seed):
    rnd = random.Random(seed); b.add(prism((x, y, 0), (x, y, h), 0.06, 6, r2=0.03), 'coral')
    for k in range(4): a = rnd.random() * 6.28; z = h * (0.3 + 0.15 * k); b.add(prism((x, y, z), (x + math.cos(a) * 0.25, y + math.sin(a) * 0.25, z + 0.35), 0.035, 5, r2=0.015), 'coral')
def tri_casa(kind, seed):
    b = PB()
    if kind == 'a': shell(b, 0, 0, 0.6, 1.3)
    elif kind == 'b': b.add(prism((0, 0, 0), (0, 0, 0.5), 0.55, 12), 'nacar'); dome(b, (0, 0, 0.5), 0.56, 0.5, 'teja', 5, 12); b.add(blob((0, 0, 1.06), 0.1, seed, 1, 1), 'blanco')
    else: shell(b, 0, 0, 0.45, 1.0, 'coral', 4); shell(b, 0.6, 0.3, 0.3, 0.7)
    door(b, 0, -0.56, 0.2, 0.34, frame='coral'); coral(b, -0.6, -0.4, 0.6, seed); coral(b, 0.5, -0.5, 0.45, seed + 1)
    return b
def tri_palacio():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.15), 2.3, 16), 'nacar')
    shell(b, 0, 0.2, 1.5, 5.5, 'nacar', 7)
    for i, (x, y, a) in enumerate(ring(5, 1.8, 0.3)): shell(b, x, y, 0.42, 2.0 + (i % 2) * 0.8, 'coral' if i % 2 else 'nacar', 4)
    for i, (x, y, a) in enumerate(ring(9, 2.2, 0)): coral(b, x, y, 0.9, i)
    for k, (x, y, a) in enumerate(ring(3, 1.2, -1.57)): b.add(blob((x, y, 0.4), 0.16, k, 1, 1), 'blanco')
    archwin(b, 0, -1.3, 0.75, 0, 0.6, 1.0, 'agua', 'coral')
    # estanque de marea alrededor, arcos de coral, algas y una gran perla en la cima
    b.add(prism((0, 0, 0.1), (0, 0, 0.18), 2.15, 24, bev=0), 'agua')
    for i, (x, y, a) in enumerate(ring(6, 2.0, 0.55)):
        x2, y2, _ = ring(6, 2.0, 0.55)[(i + 1) % 6]
        for t in range(7): u = t / 6; b.add(blob((x + (x2 - x) * u, y + (y2 - y) * u, 0.25 + math.sin(u * 3.1416) * 0.9), 0.1, i * 10 + t, 1, 1), 'coral')
    for i, (x, y, a) in enumerate(ring(12, 1.65, 0.1)): b.add(prism((x, y, 0.15), (x + 0.08 * math.sin(i), y, 0.9 + (i % 3) * 0.25), 0.04, 5, r2=0.01, bev=0), 'hoja')
    b.add(blob((0, 0.2, 5.85), 0.26, 7, 2, 1.0), 'blanco')
    return done(b, 'c_tri_palacio')
def tri_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.1), 1.7, 14), 'nacar'); b.add(prism((0, 0, 0.1), (0, 0, 0.16), 1.2, 14), 'agua')
    for x, y, a in ring(8, 1.4, 0): column(b, x, y, 0.1, 1.5, 0.08, 'nacar', 'coral')
    b.add(prism((0, 0, 1.6), (0, 0, 1.7), 1.55, 14), 'coral'); dome(b, (0, 0, 1.7), 1.45, 1.2, 'teja', 6, 14)
    b.add(blob((0, 0, 3.0), 0.3, 2, 2, 1), 'blanco')
    return done(b, 'c_tri_templo')
def tri_salon():
    b = B(); shell(b, 0, 0, 1.0, 2.0); shell(b, 1.2, 0.4, 0.6, 1.3, 'coral', 4); shell(b, -1.1, 0.5, 0.55, 1.1); return done(b, 'c_tri_salon')
# --- gigantes de escarcha: piedra enorme y tosca, techos de tepe, colmillos de mamut, hielo
def rocks_wall(b, x0, y0, x1, y1, h, seed):
    rnd = random.Random(seed); L = math.hypot(x1 - x0, y1 - y0); n = max(2, int(L / 0.4)); a = math.atan2(y1 - y0, x1 - x0)
    for i in range(n):
        for j in range(int(h / 0.32)):
            t = (i + 0.5 + (j % 2) * 0.3) / n
            if t > 1: continue
            b.add(box((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.16 + j * 0.32), (L / n * 1.05, 0.38, 0.34), rot=a + rnd.uniform(-0.08, 0.08), bev=0.3), 'rocam' if (i + j) % 3 else 'mampo')
def ice(b, x, y, h, seed):
    rnd = random.Random(seed)
    for k in range(3): a = rnd.random() * 6.28; b.add(prism((x + math.cos(a) * 0.1, y + math.sin(a) * 0.1, 0), (x + math.cos(a) * 0.25, y + math.sin(a) * 0.25, h * (0.6 + 0.4 * rnd.random())), 0.12, 5, r2=0.0), 'hielo')
def gig_casa(kind, seed):
    b = PB(); w, d = ((1.8, 1.1) if kind != 'b' else (1.3, 1.0))
    for (x0, y0, x1, y1) in ((-w / 2, -d / 2, w / 2, -d / 2), (-w / 2, d / 2, w / 2, d / 2), (-w / 2, -d / 2, -w / 2, d / 2), (w / 2, -d / 2, w / 2, d / 2)): rocks_wall(b, x0, y0, x1, y1, 0.7, seed + int(x0 * 10))
    roof2(b, (0, 0, 0.66), w + 0.2, d + 0.2, 0.55, 0.15, 0, 'teja', t=0.1, wall='mampo')
    b.add(box((0, -d / 2 - 0.05, 0.3), (0.34, 0.1, 0.55), bev=0.1), 'oscuro')
    for sx in (-1, 1): tusk(b, sx * 0.3, -d / 2 - 0.3, -1.57 + sx * 0.5, 1.0)
    if kind == 'c': ice(b, w / 2 + 0.3, 0.2, 1.2, seed)
    b.add(box((0, 0, 1.26), (w * 0.6, 0.12, 0.08), bev=0.2), 'hielo')
    return b
def gig_palacio():
    b = B()
    for (x0, y0, x1, y1) in ((-2, -1.5, 2, -1.5), (-2, 1.5, 2, 1.5), (-2, -1.5, -2, 1.5), (2, -1.5, 2, 1.5)): rocks_wall(b, x0, y0, x1, y1, 1.6, int(x0 * 7 + y0 * 3))
    roof2(b, (0, 0, 1.6), 4.3, 3.3, 1.4, 0.25, 0, 'teja', t=0.14, wall='mampo')
    b.add(box((0, -1.55, 0.7), (0.9, 0.2, 1.4), bev=0.1), 'oscuro')
    for sx in (-1, 1): tusk(b, sx * 0.6, -2.0, -1.57 + sx * 0.5, 2.2)
    for i, (x, y) in enumerate(((-2.3, -1.8), (2.3, -1.8), (-2.3, 1.8), (2.3, 1.8), (0, 1.9))): ice(b, x, y, 2.4 + (i % 2), i)
    b.add(prism((0, 0, 3.0), (0, 0, 4.6), 0.3, 5, r2=0.0), 'hielo')
    # pórtico de troncos con cuernos, cuernos en la cumbrera, menhires rúnicos y braseros de fuego azul helado
    for sx in (-1, 1):
        b.add(prism((sx * 0.62, -1.75, 0), (sx * 0.62, -1.75, 2.1), 0.16, 8), 'madera'); b.add(prism((sx * 0.62, -1.75, 2.1), (sx * 0.95, -1.75, 2.7), 0.09, 6, r2=0.02), 'hueso')
        b.add(prism((sx * 2.15, 0, 3.0), (sx * 2.5, 0, 3.6), 0.1, 6, r2=0.02), 'hueso')
    b.add(box((0, -1.75, 2.15), (1.6, 0.22, 0.2), bev=0.1), 'madera'); b.add(box((0, -1.62, 0.75), (0.98, 0.06, 1.5), bev=0.05), 'hielo')
    for i, (x, y, a) in enumerate(ring(7, 2.9, 0.4)):
        if y < -2.3: continue
        b.add(box((x, y, 0.5), (0.3, 0.2, 1.0 + (i % 2) * 0.4), rot=a, bev=0.3), 'mampo'); b.add(box((x * 0.985, y * 0.985, 0.6), (0.18, 0.02, 0.5), rot=a + 1.5708, bev=0), 'hielo')
    for sx in (-1, 1): b.add(prism((sx * 1.2, -2.2, 0), (sx * 1.2, -2.2, 0.6), 0.1, 6), 'hierro'); b.add(prism((sx * 1.2, -2.2, 0.6), (sx * 1.2, -2.2, 0.72), 0.2, 6), 'hierro'); b.add(prism((sx * 1.2, -2.2, 0.72), (sx * 1.2, -2.2, 1.05), 0.15, 5, r2=0.0, bev=0), 'cristal')
    return done(b, 'c_gig_palacio')
def gig_templo():
    b = B(); b.add(prism((0, 0, 0), (0, 0, 0.08), 1.7, 12), 'nieve' if 'nieve' in M else 'blanco')
    for i, (x, y, a) in enumerate(ring(7, 1.3, 0)): b.add(prism((x, y, 0), (x, y, 1.6 + (i % 3) * 0.4), 0.22, 5, r2=0.08), 'hielo')
    b.add(box((0, 0, 0.5), (0.8, 0.6, 1.0), bev=0.3), 'rocam'); b.add(prism((0, 0, 1.0), (0, 0, 2.2), 0.25, 5, r2=0.0), 'hielo')
    return done(b, 'c_gig_templo')
def gig_salon():
    b = B(); grp(b, gig_casa('a', 81), 0, 0, 0, 1.7); return done(b, 'c_gig_salon')

def culturas():
    for f in (tha_palacio, tha_templo, tha_cuartel, tha_lonja, dur_palacio, dur_templo, dur_cuartel, dur_lonja, myr_palacio, myr_templo, myr_cuartel, myr_lonja,
              umb_palacio, umb_templo, umb_cuartel, umb_lonja, trl_palacio, trl_templo, trl_salon, gno_palacio, gno_templo, gno_salon,
              had_palacio, had_templo, had_salon, cen_palacio, cen_templo, cen_salon, tri_palacio, tri_templo, tri_salon, gig_palacio, gig_templo, gig_salon): f()
    for k, fn in (('tha', tha_casa), ('trl', trl_casa), ('gno', gno_casa), ('had', had_casa), ('cen', cen_casa), ('tri', tri_casa), ('gig', gig_casa)):
        for i in range(3):
            b = B(); grp(b, fn('abc'[i], 90 + i * 7 + len(k)), 0, 0); o = done(b, 'e_%s_%s' % (k, 'abc'[i]))
