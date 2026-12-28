# Casas de varias plantas y manzanas de casas pegadas, para las ciudades con mucha población. No se modelan aparte: a la casa
# de cada reino se le repite la planta de arriba, así conserva sus ventanas, sus maderas y su techo.
import bpy, bmesh
CORTE = dict(khardun=(3.3, 2.6), durnhal=(2.6, 2.4), myrr=(2.6, 2.4))      # altura del corte y de la planta que se repite, donde no sirve la de siempre
def subir(me, n, a, h):      # n plantas más
    T = bmesh.new(); T.from_mesh(me); T.verts.ensure_lookup_table(); techo = set(); visto = set()      # tablas y tejas del alero: cuelgan por debajo del corte, pero van enteras con el techo
    for v0 in T.verts:
        if v0.index in visto: continue
        P = [v0]; I = []; visto.add(v0.index)
        while P:
            v = P.pop(); I.append(v)
            for e in v.link_edges:
                w = e.other_vert(v)
                if w.index not in visto: visto.add(w.index); P.append(w)
        X, Y, Z = ([q.co[i] for q in I] for i in range(3))
        if min(Z) > a + h - 1 and (max(Z) > a + h + .2 or max(max(X) - min(X), max(Y) - min(Y)) > 2.2): techo.update(q.index for q in I)
    T.free()
    def parte(inf, sup, alero=False):
        b = bmesh.new(); b.from_mesh(me); b.verts.ensure_lookup_table(); bmesh.ops.delete(b, geom=[v for v in b.verts if (v.index in techo) != alero], context='VERTS')
        if alero: q = bpy.data.meshes.new('p'); b.to_mesh(q); b.free(); return q
        for z, dentro in ((inf, 'clear_inner'), (sup, 'clear_outer')):
            if z is not None: bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=(0, 0, z), plane_no=(0, 0, 1), dist=1e-5, **{dentro: True})
        q = bpy.data.meshes.new('p'); b.to_mesh(q); b.free(); return q
    S = bmesh.new()
    def suma(q, dz):
        k = len(S.verts); S.from_mesh(q); S.verts.ensure_lookup_table()
        for v in S.verts[k:]: v.co.z += dz
    suma(parte(None, a), 0); B = parte(a, a + h)
    for i in range(n + 1): suma(B, h * i)
    suma(parte(a + h, None), h * n); suma(parte(None, None, True), h * n); r = bpy.data.meshes.new(me.name)
    for m in me.materials: r.materials.append(m)
    S.to_mesh(r); S.free(); return r
class Suma: humo = mastil = ()
def junta(L):      # [(malla, x, y, humo, mastil)] en una sola, con los materiales de todas
    S = bmesh.new(); mats = []; hu = []; ma = []
    for me, x, y, h, m in L:
        idx = [mats.index(q) if q in mats else (mats.append(q) or len(mats) - 1) for q in me.materials]; k, f = len(S.verts), len(S.faces); S.from_mesh(me); S.verts.ensure_lookup_table(); S.faces.ensure_lookup_table()
        for v in S.verts[k:]: v.co.x += x; v.co.y += y
        for q in S.faces[f:]: q.material_index = idx[q.material_index]
        hu += [(q[0] + x, q[1] + y, *q[2:]) for q in h]; ma += [(q[0] + x, q[1] + y, *q[2:]) for q in m]
    r = bpy.data.meshes.new('manzana'); [r.materials.append(q) for q in mats]; S.to_mesh(r); S.free(); e = Suma(); e.humo, e.mastil = hu, ma; return r, e
def piezas(reino, casa):      # -> [(nombre, malla, extras)]
    a, h = CORTE.get(reino, (2.6, 2.65))
    def una(sd, w, d, fr, rev, n, torreta=False):
        s = casa(sd, w, d, fr, rev, torreta); up = lambda L: [(q[0], q[1], q[2] + (n * h if q[2] > a else 0), *q[3:]) for q in L]; return subir(s.fin('q'), n, a, h), 0, 0, up(s.humo), up(s.mastil)
    o = []
    for v, (sd, w, d, fr, n) in enumerate(((61, 6.6, 6, 'frente', 1), (64, 7.4, 6.2, 'alero', 1), (62, 6.2, 6.2, 'frente', 2), (65, 7, 6.4, 'alero', 2))): o.append((f'alta.{v}', *junta([una(sd, w, d, fr, v + 1, n)])))
    for v, fila in enumerate((((67, 5.6, 'frente', 1), (71, 5.8, 'alero', 2), (74, 5.6, 'frente', 1)), ((77, 6, 'alero', 1), (70, 5.6, 'frente', 2), (73, 5.6, 'frente', 1)), ((76, 5.6, 'frente', 2), (80, 5.8, 'frente', 1), (83, 6.2, 'alero', 2), (79, 5.6, 'frente', 1)))):
        x = -sum(q[1] for q in fila) / 2; L = []
        for i, (sd, w, fr, n) in enumerate(fila): q = una(sd, w, 7, fr, v + i, n); L.append((q[0], x + w / 2, (0, .35, .1, .3)[i], q[3], q[4])); x += w
        o.append((f'manzana.{v}', *junta(L)))
    return o
