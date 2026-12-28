# Aves del fondo: cuerpo, cola y alas pluma por pluma, posadas en 15 momentos del aleteo y uno de planeo. Sale una lámina por pueblo.
# uso: python aves.py <raza> <salida.png>     lámina de 8x4 celdas: arriba 16 cuadros volando a la derecha, abajo 16 a la izquierda
import sys; sys.path.insert(0, __file__.rsplit('/', 1)[0])
from base import *
V3 = Vector; R_ = math.radians; CEL = 128; LADO = 2.0; RUMBO = (31.6, 154.5)     # metros por celda; rumbos en pantalla, los mismos que usa ciudad.js
AVES = {      # lomo, vientre, puntas, pico | largo de cuello, de cola, ancho del ala, patas
 'humanos': dict(lomo=['#f2efe8', '#e2ddd2'], vientre='#f4f1ea', punta=['#8f8b86', '#aba69d'], pico='#c98a5a', cuello=.05, cola=.24, ala=1.0, patas=0, k=1.0),                # palomas blancas
 'elfos': dict(lomo=['#f6f4ee', '#e6e6e0'], vientre='#fbf9f4', punta=['#3a3f46', '#565c62'], pico='#d9a43a', cuello=.27, cola=.13, ala=1.12, patas=.32, k=1.12),            # garzas
 'gnomos': dict(lomo=['#b3a590', '#c9bca8', '#9c8d78'], vientre='#efe8da', punta=['#3c332b', '#51463a'], pico='#d0813a', cuello=.24, cola=.15, ala=.98, patas=0, k=1.08),  # gansos
 'enanos': dict(lomo=['#23242b', '#2f3039', '#1b1c22'], vientre='#25262d', punta=['#15161b', '#22232a'], pico='#2a2a2e', cuello=.06, cola=.25, ala=1.08, patas=0, k=1.0),   # cuervos
}
def pluma(M, p, d, n, largo, ancho, mat):      # p raíz, d hacia la punta, n normal del ala; el raquis queda apenas alzado
    d = d.normalized(); s = d.cross(n).normalized(); P = []
    for t, w in ((0, .35), (.3, .9), (.72, 1), (.93, .62), (1, .12)):
        c = p + d * largo * t - n * (.05 * largo * t * t); P += [c - s * ancho * w / 2, c + n * ancho * .10, c + s * ancho * w / 2]
    M.pol(P, [f for i in range(4) for f in ((3 * i, 3 * i + 1, 3 * i + 4, 3 * i + 3), (3 * i + 1, 3 * i + 2, 3 * i + 5, 3 * i + 4))], mat)
def ave(E, mt, fase=None):      # adelante +Y
    M = Malla(3); k = 1; planeo = fase is None; w = 0 if planeo else fase * 2 * math.pi
    th1 = R_(9) if planeo else R_(8 + 36 * math.sin(w)); th2 = R_(3) if planeo else R_(4 + 36 * math.sin(w) + 30 * math.sin(w - 1.15)); sube = 0 if planeo else max(0, math.cos(w)) ** .8
    bz = 0 if planeo else -.035 * math.sin(w); c = E['cuello']; O = V3((0, 0, bz))
    anillos = [(-.30, .012, .012, .010), (-.22, .010, .045, .034), (-.10, 0, .078, .066), (.03, -.006, .092, .086), (.14, 0, .078, .078), (.21, .016, .052, .054), (.21 + c * .6, .024 + c * .10, .034, .036), (.22 + c, .034 + c * .16, .036, .038), (.265 + c, .042 + c * .16, .046, .046), (.31 + c, .040 + c * .16, .036, .036), (.335 + c, .034 + c * .16, .014, .014)]
    n = 12; P = [O + V3((rx * math.cos(2 * math.pi * i / n), y, z + rz * math.sin(2 * math.pi * i / n))) for y, z, rx, rz in anillos for i in range(n)]
    for i in range(n): M.pol(P, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(len(anillos) - 1)], mt['lomo'] if i < n // 2 else mt['vientre'], True)
    b = O + V3((0, .325 + c, .034 + c * .16)); M.palo(b, b + V3((0, .085 + c * .22, -.012)), .015, .003, mt['pico'], 6)
    for q in (-1, 1): e = O + V3((q * .040, .282 + c, .052 + c * .16)); M.caja(e, (.006, 0, 0), (0, .008, 0), (0, 0, .008), mt['ojo'])
    for i in range(-4, 5): pluma(M, O + V3((i * .008, -.23, .012 + .002 * abs(i))), V3((i * (.075 if planeo else .055), -1, 0)), V3((0, 0, 1)), E['cola'] * (1 - .02 * abs(i)), .050, mt['punta'] if abs(i) == 4 else mt['lomo'])
    if E['patas']:
        for q in (-1, 1): M.palo(O + V3((q * .025, -.22, -.03)), O + V3((q * .02, -.26 - E['patas'], -.02)), .008, .006, mt['pico'], 5)
    A = E['ala']; La, Lm = .29 * A, .20 * A
    for q in (-1, 1):
        dire = lambda th, sw: V3((q * math.cos(th) * math.cos(sw), -math.sin(sw), math.sin(th) * math.cos(sw)))
        sw1 = R_(-14 + 6 * sube); sw2 = R_((6 if planeo else 4) + 40 * sube); e1, e2 = dire(th1, sw1), dire(th2, sw2); H = O + V3((q * .055, .10, .045)); Mu = H + e1 * La; F = Mu + e2 * Lm; at = V3((0, -1, 0))
        nr = lambda e: (e.cross(at) * -q).normalized() if (e.cross(at) * -q).z > 0 else -(e.cross(at) * -q).normalized()
        n1, n2 = nr(e1), nr(e2); at2 = (at - e2 * at.dot(e2)).normalized()
        M.palo(H, Mu, .030, .020, mt['lomo'], 8); M.palo(Mu, F, .020, .009, mt['lomo'], 8)
        for i in range(10):      # secundarias
            t = i / 9; p = H.lerp(Mu, t); pluma(M, p + n1 * (.004 + .0012 * i), at + e1 * (.10 + .22 * t), n1, (.235 + .02 * t) * A, .055, mt['lomo'])
        for i in range(10):      # primarias, en abanico; al subir se cierran
            t = i / 9; p = Mu.lerp(F, min(1, t * 1.05)); a = R_(66 - 58 * t ** .9 * (1 - .35 * sube)); d = at2 * math.sin(a) + e2 * math.cos(a); pluma(M, p + n2 * (.004 + .0012 * i), d, n2, (.25 + .16 * math.sin(math.pi * min(1, .25 + t * .55))) * A, .066 - .016 * t, mt['punta'] if t > .28 else mt['lomo'])
        for fila, (lg, an, m) in enumerate(((.145, .05, 'lomo'), (.085, .042, 'cob'))):      # coberteras, dos hileras
            for i in range(15): t = i / 14; en = t < .62; p = H.lerp(Mu, t / .62) if en else Mu.lerp(F, (t - .62) / .38); e, nn, aa = (e1, n1, at) if en else (e2, n2, at2); pluma(M, p + nn * (.016 + .009 * fila) + aa * -.012, aa + e * (.15 + .4 * t), nn, lg * A * (1 - .35 * t), an, mt[m])
    return M.fin('ave')
if __name__ == '__main__':
    raza, sal = sys.argv[1:3]; E = AVES[raza]; s = escena(40); luz(s, 5.0, fuerza=1.0); s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    m = lambda n, c, **a: material(n, c, bump=0, suciedad=0, nieve=False, variar=.08, **a); mt = dict(lomo=m('lomo', E['lomo'], trans=.18, rug=.6), cob=m('cob', E['lomo'][:2], rug=.6), vientre=m('vientre', [E['vientre']]), punta=m('punta', E['punta'], trans=.15, rug=.55), pico=m('pico', [E['pico']], rug=.4), ojo=m('ojo', ['#0c0b0a'], rug=.1))
    c, f = 8, 4; se = math.sin(R_(EL))
    for i in range(16):
        me = ave(E, mt, None if i == 15 else i / 15)
        for d in range(2): x, y = i % 8, i // 8 + d * 2; poner(s, me, S((x + .5 - c / 2) * LADO, (f / 2 - y - .5) * LADO / se), R_(RUMBO[d] - 45), E['k'])
    camara(s, 0, 0, c * LADO, c * CEL, f * CEL); s.render.filepath = sal; bpy.ops.render.render(write_still=True)
