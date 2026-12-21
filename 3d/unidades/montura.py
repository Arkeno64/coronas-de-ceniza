# Caballo para la caballería (jinete sentado encima): cuerpo, cuello y cabeza, crin y cola, patas con
# articulaciones y cascos, montura con manta del reino, estribos y riendas; con barda (gualdrapa) para caballeros.
import math
from mathutils import Vector

def horse(F, x0, y0, s, coat, mane, hoof, leather, blanket, bit, barding=None, chanfron=None, hands=None):
    V = lambda x, y, z: Vector((x0 + x * s, y0 + y * s, z * s))
    F.sphere(V(0, 0.05, 1.12), (0.27 * s, 0.62 * s, 0.3 * s), coat, 18, 12)          # barril
    F.sphere(V(0, -0.48, 1.13), (0.25 * s, 0.3 * s, 0.33 * s), coat, 16, 10)         # pecho
    F.sphere(V(0, 0.55, 1.16), (0.28 * s, 0.32 * s, 0.3 * s), coat, 16, 10)          # ancas
    F.cyl(V(0, -0.55, 1.24), V(0, -0.86, 1.68), 0.17 * s, 0.1 * s, coat, 14, sy=1.35)  # cuello
    F.sphere(V(0, -0.88, 1.72), (0.09 * s, 0.12 * s, 0.1 * s), coat, 12, 8)          # nuca
    F.cyl(V(0, -0.9, 1.72), V(0, -1.22, 1.47), 0.085 * s, 0.06 * s, coat, 12, sy=1.2)  # cara
    F.sphere(V(0, -1.23, 1.46), (0.065 * s, 0.07 * s, 0.07 * s), coat, 10, 8)        # hocico
    for sx in (-1, 1):
        F.cyl(V(sx * 0.05, -0.85, 1.8), V(sx * 0.07, -0.82, 1.92), 0.025 * s, 0.004 * s, coat, 6)   # orejas
        F.sphere(V(sx * 0.07, -0.98, 1.72), (0.016 * s,) * 3, bit, 8, 6)                         # ojos
    for k in range(9):   # crin: mechones a lo largo del cuello
        t = k / 8; p = V(0, -0.58 - 0.3 * t, 1.36 + 0.42 * t)
        F.box(p + Vector((0, 0.02 * s, 0.03 * s)), (0.04 * s, 0.07 * s, 0.11 * s), mane, bev=0.6, smooth=True)
    tl = [V(0, 0.84, 1.24)]
    for k in range(5): tl.append(tl[-1] + Vector((0.01 * k * s, (0.07 - 0.012 * k) * s, -0.14 * s)))   # cola
    for k in range(5): F.cyl(tl[k], tl[k + 1], (0.06 - 0.008 * k) * s, (0.05 - 0.008 * k) * s, mane, 8)
    for sx in (-1, 1):   # patas: (punto, radio) de la paleta/anca al casco
        hx = sx * 0.13
        fl = [((hx, -0.46, 1.0), 0.12), ((hx, -0.5, 0.68), 0.08), ((hx, -0.48, 0.42), 0.05), ((hx, -0.47, 0.2), 0.042), ((hx, -0.52, 0.1), 0.05)]
        hl = [((hx + sx * 0.02, 0.58, 1.05), 0.15), ((hx, 0.5, 0.78), 0.11), ((hx, 0.7, 0.47), 0.055), ((hx, 0.66, 0.2), 0.042), ((hx, 0.61, 0.1), 0.05)]
        for pts in (fl, hl):
            for k in range(len(pts) - 1):
                (p0, r0), (p1, r1) = pts[k], pts[k + 1]; F.cyl(V(*p0), V(*p1), r0 * s, r1 * s, coat, 12)
                F.sphere(V(*p1), (r1 * 1.1 * s, r1 * 1.15 * s, r1 * 1.1 * s), coat, 10, 6)
            p3 = V(*pts[-1][0]); F.cyl(Vector((p3.x, p3.y - 0.01 * s, 0.07)), Vector((p3.x, p3.y, 0.07 + 0.07 * s)), 0.066 * s, 0.052 * s, hoof, 12)
    # montura: manta del reino, silla con arzones, cincha, estribos
    F.box(V(0, 0.08, 1.4), (0.56 * s, 0.58 * s, 0.03 * s), blanket, bev=0.5, smooth=True)
    F.box(V(0, 0.06, 1.43), (0.34 * s, 0.42 * s, 0.06 * s), leather, bev=0.8, smooth=True)
    F.box(V(0, -0.14, 1.48), (0.3 * s, 0.06 * s, 0.1 * s), leather, bev=0.8, smooth=True)    # arzón delantero
    F.box(V(0, 0.27, 1.47), (0.32 * s, 0.06 * s, 0.09 * s), leather, bev=0.8, smooth=True)   # arzón trasero
    F.cyl(V(-0.29, 0.1, 1.15), V(0.29, 0.1, 1.15), 0.02 * s, 0.02 * s, leather, 8)
    for sx in (-1, 1):
        top = V(sx * 0.2, 0.06, 1.42); bot = V(sx * 0.3, 0.02, 0.95)
        F.cyl(top, bot, 0.008 * s, 0.008 * s, leather, 5); F.cyl(bot + Vector((-0.03 * s, 0, 0)), bot + Vector((0.03 * s, 0, 0)), 0.01 * s, 0.01 * s, bit, 6)
    # riendas: del bocado a las manos del jinete
    mouth = V(0, -1.2, 1.44)
    for sx in (-1, 1): F.sphere(mouth + Vector((sx * 0.06 * s, 0, 0)), (0.014 * s,) * 3, bit, 6, 4)
    if hands:
        for h in hands: F.cyl(mouth, h, 0.006, 0.006, leather, 5)
    F.cyl(V(-0.08, -1.0, 1.66), V(0.08, -1.0, 1.66), 0.01 * s, 0.01 * s, leather, 5)   # testera
    if barding:   # gualdrapa: tela del reino que cubre el cuerpo hasta medio muslo
        rows = []
        for k in range(7):
            y = -0.62 + k * 0.23; row = []
            for j in range(13):
                a = math.radians(-125 + 250 * j / 12); hem = 0.62 + 0.05 * math.sin(k * 1.7 + j)
                r = 0.36 if abs(a) < 1.6 else 0.36
                z = 1.14 + math.cos(a) * 0.34; xx = math.sin(a) * r
                if abs(a) > math.radians(80): z = min(z, 1.14) - (abs(a) - math.radians(80)) / math.radians(45) * (1.14 - hem)
                row.append(V(xx * (1.0 + 0.1 * (abs(a) > 1.4)), y, z))
            rows.append(row)
        F.sheet(rows, barding, 0.012)
    if chanfron: F.cyl(V(0, -0.92, 1.76), V(0, -1.18, 1.52), 0.075 * s, 0.05 * s, chanfron, 10, sy=0.6)
