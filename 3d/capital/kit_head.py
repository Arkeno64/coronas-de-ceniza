import bpy, bmesh, math, sys, random
from mathutils import Vector, Matrix
OUT='/dev/null'
import os as _os
H3D=globals().get('H3D') or _os.environ.get('H3D') or _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))  # carpeta 3d/ del repo
TB=H3D+'/mapa/texb/'
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(c): return tuple(((v/255+0.055)/1.055)**2.4 if v/255>0.04045 else v/255/12.92 for v in c)
def mat(name,rgb=(255,255,255),rough=0.9,tex=None,metal=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*lin(rgb),1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if tex:
        n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(tex); m.node_tree.links.new(n.outputs['Color'],b.inputs['Base Color'])
    return m
M=dict(
 muro=mat('Muro',tex=TB+'piedra_lajas.webp'),
 sillar=mat('Sillar',tex=TB+'sillar.webp'),
 gris=mat('MuroGris',tex=TB+'muro_gris.webp'),
 teja=mat('Teja',tex=TB+'teja_neutral.webp',rough=0.8),
 madera=mat('Madera',tex=H3D+'/unidades/texturas/madera.jpg'),
 oscuro=mat('Puerta',(52,36,24)),
 vidrio=mat('Ventana',(30,30,34),0.4),
 corteza=mat('Corteza',(92,66,44)),
 hoja=mat('Hoja',(78,112,46)),
 pino=mat('Pino',(46,84,50)),
 seco=mat('Seco',(98,86,74)),
 roca=mat('Roca',(128,124,118)),
 bandera=mat('Bandera',(200,200,200),0.8),
)
objs=[]
def new_obj(name):
    me=bpy.data.meshes.new(name); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    return o
class B:
    def __init__(s): s.bm=bmesh.new(); s.mats=[]
    def mi(s,m):
        if m not in s.mats: s.mats.append(m)
        return s.mats.index(m)
    def add(s,bm2,m):
        idx=s.mi(m); me=bpy.data.meshes.new('t'); bm2.to_mesh(me); bm2.free()
        for p in me.polygons: p.material_index=idx
        s.bm.from_mesh(me); bpy.data.meshes.remove(me)
    def done(s,name,uvscale=1.0):
        o=new_obj(name); s.bm.to_mesh(o.data); s.bm.free()
        for m in s.mats: o.data.materials.append(M[m])
        me=o.data
        uv=me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            n=p.normal; ax=max(range(3),key=lambda i:abs(n[i]))
            for li in p.loop_indices:
                c=me.vertices[me.loops[li].vertex_index].co
                u,v=((c.y,c.z) if ax==0 else (c.x,c.z) if ax==1 else (c.x,c.y))
                uv.data[li].uv=(u*uvscale,v*uvscale)
        objs.append(o); return o
def ch(bm,off,edges=None):
    if off<0.002: return
    bmesh.ops.bevel(bm,geom=(edges or bm.edges[:]),offset=off,segments=1,affect='EDGES',clamp_overlap=True)
def box(c,s,rot=0,bev=0.18):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Matrix.Rotation(rot,4,'Z')@Matrix.Diagonal((*s,1)),verts=bm.verts)
    ch(bm,min(s)*bev); return bm
def prism(p1,p2,r,sides=8,r2=None,bev=0.25,sy=1.0):
    p1,p2=Vector(p1),Vector(p2); v=p2-p1; r2=r if r2 is None else r2
    bm=bmesh.new(); a0=math.pi/sides
    lo=[bm.verts.new((r*math.cos(a0+2*math.pi*i/sides),r*sy*math.sin(a0+2*math.pi*i/sides),0)) for i in range(sides)]
    hi=[bm.verts.new((r2*math.cos(a0+2*math.pi*i/sides),r2*sy*math.sin(a0+2*math.pi*i/sides),v.length)) for i in range(sides)] if r2>0 else [bm.verts.new((0,0,v.length))]
    bm.faces.new(list(reversed(lo)))
    if r2>0:
        bm.faces.new(hi)
        for i in range(sides): j=(i+1)%sides; bm.faces.new((lo[i],lo[j],hi[j],hi[i]))
    else:
        for i in range(sides): j=(i+1)%sides; bm.faces.new((lo[i],lo[j],hi[0]))
    q=Vector((0,0,1)).rotation_difference(v.normalized()).to_matrix().to_4x4()
    bmesh.ops.transform(bm,matrix=Matrix.Translation(p1)@q,verts=bm.verts)
    if bev and r2>0: ch(bm,min(r,r2)*bev*0.5,edges=[e for e in bm.edges if all(vv in lo for vv in e.verts) or all(vv in hi for vv in e.verts)])
    return bm
def gable(c,w,d,h,o=0.08,rot=0):
    """roof prism along Y: width w (x), length d (y), height h, overhang o"""
    bm=bmesh.new(); X=w/2+o; Y=d/2+o
    v=[bm.verts.new(p) for p in [(-X,-Y,0),(X,-Y,0),(0,-Y,h),(-X,Y,0),(X,Y,0),(0,Y,h)]]
    for f in [(0,1,2),(5,4,3),(0,2,5,3),(1,4,5,2),(0,3,4,1)]: bm.faces.new([v[i] for i in f])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    # thickness
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Matrix.Rotation(rot,4,'Z'),verts=bm.verts)
    return bm
def pyramid(c,r,h,sides=4,rot=0):
    bm=prism(c,(c[0],c[1],c[2]+h),r,sides,0,bev=0)
    bmesh.ops.rotate(bm,verts=bm.verts,cent=c,matrix=Matrix.Rotation(rot,3,'Z'))
    return bm
def blob(c,r,seed,sub=1,sq=0.8):
    rnd=random.Random(seed); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1)
    for v in bm.verts: v.co*= (1+rnd.uniform(-0.18,0.18))
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Matrix.Diagonal((r,r,r*sq,1)),verts=bm.verts)
    return bm

# ---------------- houses (1 unit ~ 1 house width) ----------------
def window(b,x,y,z,rot=0):
    # marco de madera, vidrio hundido, alféizar de piedra y postigos
    b.add(box((x,y,z),(0.2,0.05,0.25),bev=0.15),'madera')
    b.add(box((x,y-0.012,z+0.005),(0.13,0.05,0.17),bev=0.1),'vidrio')
    b.add(box((x,y-0.012,z),(0.018,0.055,0.17),bev=0),'madera')
    b.add(box((x,y-0.02,z-0.14),(0.24,0.07,0.035),bev=0.2),'sillar')
    for k in (-1,1): b.add(box((x+k*0.15,y-0.015,z),(0.07,0.03,0.24),rot=0.15*k,bev=0.2),'madera')
def house(name,w,d,hw,hr,two=False,timber=False):
    b=B()
    b.add(box((0,0,-0.02),(w+0.06,d+0.06,0.16),bev=0.15),'sillar')                  # zócalo de piedra
    b.add(box((0,0,-0.1+(hw+0.1)/2+0.04),(w,d,hw+0.02),bev=0.04),'muro')
    for (x,y) in [(-1,-1),(1,-1),(1,1),(-1,1)]:                                   # esquineros
        b.add(box((x*(w/2-0.02),y*(d/2-0.02),hw/2+0.02),(0.08,0.08,hw),bev=0.2),'sillar' if not timber else 'madera')
    if two:
        b.add(box((0,0,hw+0.04),(w+0.1,d+0.1,0.08),bev=0.2),'madera')
        b.add(box((0,0,hw+0.08+hw*0.4),(w+0.08,d+0.08,hw*0.8),bev=0.04),'muro')
        top=hw+0.08+hw*0.8
        if timber:   # entramado de madera en el piso alto
            for k in (-0.5,-0.17,0.17,0.5):
                b.add(box((k*w*0.95,-d/2-0.045,hw+0.08+hw*0.4),(0.035,0.02,hw*0.8),bev=0),'madera')
                b.add(box((k*w*0.95,d/2+0.045,hw+0.08+hw*0.4),(0.035,0.02,hw*0.8),bev=0),'madera')
            b.add(box((0,-d/2-0.045,top-0.02),(w+0.08,0.025,0.035),bev=0),'madera')
    else: top=hw+0.04
    b.add(box((0,0,top+0.02),(w+0.04,d+0.04,0.05),bev=0.2),'madera')                 # viga de alero
    b.add(gable((0,0,top),w,d,hr),'teja')
    b.add(gable((0,0,top-0.03),w-0.02,d+0.02,hr-0.03,o=0.1),'madera')                 # espesor del techo
    b.add(box((0,0,top+hr+0.01),(0.05,d+0.2,0.05),bev=0.2),'madera')                  # cumbrera
    b.add(box((0,-d/2-0.01,0.2),(0.26,0.05,0.4),bev=0.15),'madera')                   # marco de la puerta
    b.add(box((0,-d/2-0.02,0.19),(0.19,0.05,0.35),bev=0.1),'oscuro')
    b.add(box((0,-d/2-0.06,0.0),(0.3,0.12,0.05),bev=0.2),'sillar')                    # escalón
    for k in (-1,1): window(b,k*w*0.3,-d/2-0.01,hw*0.62)
    if two:
        for k in (-1,1): window(b,k*w*0.28,-d/2-0.05,hw+0.08+hw*0.45)
    b.add(box((w*0.25,d*0.2,top+hr*0.6),(0.13,0.13,hr*1.0),bev=0.2),'sillar')        # chimenea
    b.add(box((w*0.25,d*0.2,top+hr*1.1),(0.16,0.16,0.04),bev=0.2),'sillar')
    return b.done(name)
house('casa_a',0.8,1.1,0.55,0.45)
house('casa_b',0.85,1.2,0.5,0.5,two=True,timber=True)
house('casa_c',0.75,1.6,0.5,0.42)
house('casa_d',0.9,1.0,0.48,0.55,two=True)
# ---------------- towers / castle ----------------
def tower(name,r,h,roof=True,mat_='sillar'):
    b=B(); b.add(prism((0,0,-0.1),(0,0,h),r,8),mat_)
    b.add(prism((0,0,h),(0,0,h+0.12),r*1.15,8),mat_)
    for i in range(8):
        a=2*math.pi*(i+0.5)/8
        b.add(box((math.cos(a)*r*1.08,math.sin(a)*r*1.08,h+0.2),(0.12,0.12,0.14),rot=a,bev=0.15),mat_)
    if roof: b.add(pyramid((0,0,h+0.12),r*1.2,r*2.2,8,math.pi/8),'teja')
    for z in (h*0.45,h*0.75): window(b,0,-r-0.005,z)
    return b.done(name)
tower('torre',0.32,1.5)
tower('torre_baja',0.28,1.0)
def keep():
    b=B(); W=1.3
    b.add(box((0,0,0.9),(W,W,2.0),bev=0.04),'sillar')
    b.add(box((0,0,1.96),(W+0.12,W+0.12,0.12),bev=0.2),'sillar')
    n=5
    for i in range(n):
        t=(i+0.5)/n*W-W/2
        for (x,y,sx,sy) in [(t,-W/2-0.02,0.16,0.14),(t,W/2+0.02,0.16,0.14),(-W/2-0.02,t,0.14,0.16),(W/2+0.02,t,0.14,0.16)]:
            b.add(box((x,y,2.1),(sx,sy,0.18),bev=0.15),'sillar')
    for (x,y) in [(-1,-1),(1,-1),(1,1),(-1,1)]:
        c=(x*W/2,y*W/2)
        b.add(prism((c[0],c[1],-0.1),(c[0],c[1],2.5),0.24,8),'sillar')
        b.add(pyramid((c[0],c[1],2.5),0.3,0.6,8,math.pi/8),'teja')
    b.add(box((0,0,0.05),(W+0.1,W+0.1,0.2),bev=0.2),'sillar')
    b.add(box((0,0,1.2),(W+0.05,W+0.05,0.06),bev=0.2),'sillar')
    b.add(box((0,-W/2-0.02,0.34),(0.46,0.06,0.72),bev=0.15),'sillar')
    b.add(box((0,-W/2-0.03,0.32),(0.34,0.05,0.6),bev=0.2),'oscuro')
    for z in (1.0,1.5):
        for x in (-0.3,0.3): window(b,x,-W/2-0.01,z)
    b.add(prism((0,0,2.0),(0,0,2.9),0.035,4),'madera')                                  # flag pole
    return b.done('torreon')
keep()
def wall():
    b=B(); L=1.0
    b.add(box((0,0,0.35),(L,0.22,0.8),bev=0.05),'gris')
    b.add(box((0,0,0.77),(L,0.3,0.06),bev=0.2),'gris')
    for i in range(4):
        b.add(box((-L/2+L*(i+0.25)/4+0.06,-0.12,0.88),(0.13,0.07,0.16),bev=0.15),'gris')
        b.add(box((-L/2+L*(i+0.25)/4+0.06,0.12,0.88),(0.13,0.07,0.16),bev=0.15),'gris')
    return b.done('muralla')
wall()
def gate():
    b=B()
    for x in (-0.45,0.45):
        b.add(prism((x,0,-0.1),(x,0,1.25),0.26,8),'gris')
        b.add(pyramid((x,0,1.25),0.32,0.55,8,math.pi/8),'teja')
    b.add(box((0,0,0.85),(0.7,0.3,0.4),bev=0.1),'gris')
    b.add(box((0,-0.16,0.33),(0.36,0.04,0.62),bev=0.2),'oscuro')
    return b.done('puerta')
gate()
def well():
    b=B(); b.add(prism((0,0,0),(0,0,0.25),0.22,8),'gris'); b.add(prism((0,0,0.24),(0,0,0.26),0.16,8,bev=0),'vidrio')
    for x in (-0.18,0.18): b.add(box((x,0,0.45),(0.04,0.04,0.45)),'madera')
    b.add(gable((0,0,0.66),0.36,0.36,0.18,rot=math.pi/2),'teja'); return b.done('pozo')
well()
def mill():
    b=B(); b.add(prism((0,0,-0.1),(0,0,1.1),0.35,8,r2=0.25),'muro'); b.add(pyramid((0,0,1.1),0.32,0.45,8,math.pi/8),'teja')
    for k in range(4):
        a=k*math.pi/2+0.3
        b.add(box((0.5*math.cos(a),-0.36,0.95+0.5*math.sin(a)),(0.1,0.03,1.0) if False else (0.12,0.03,0.9),bev=0.1),'madera')
    o=b.done('molino')
    return o

# rotate mill blades properly: rebuild blades as separate rotations

def pier():
    b=B(); L=2.0
    b.add(box((0,L/2,0.08),(0.5,L,0.05),bev=0.1),'madera')
    for k in range(9): b.add(box((0,0.1+k*0.22,0.11),(0.52,0.012,0.012),bev=0),'oscuro')
    for k in range(5):
        for x in (-0.22,0.22): b.add(box((x,0.1+k*0.45,-0.3),(0.06,0.06,0.8),bev=0.2),'madera')
    for k in range(3): b.add(box((0.18,0.4+k*0.6,0.2),(0.12,0.12,0.14),rot=0.3*k,bev=0.2),'madera')
    return b.done('muelle')
pier()
def chapel():
    b=B()
    b.add(box((0,0,-0.02),(0.82,1.42,0.16),bev=0.15),'sillar')
    b.add(box((0,0,0.33),(0.7,1.3,0.72),bev=0.04),'sillar')
    b.add(gable((0,0,0.69),0.7,1.3,0.5),'teja')
    b.add(gable((0,0,0.66),0.68,1.32,0.47,o=0.1),'madera')
    b.add(box((0,-0.85,0.75),(0.42,0.42,1.6),bev=0.06),'sillar')
    b.add(pyramid((0,-0.85,1.55),0.32,0.7,4,math.pi/4),'teja')
    b.add(box((0,-1.065,0.24),(0.2,0.05,0.46),bev=0.15),'oscuro')
    b.add(box((0,-1.07,1.3),(0.14,0.05,0.22),bev=0.15),'vidrio')
    for k in (-0.35,0,0.35): b.add(box((0.355,k,0.42),(0.05,0.1,0.26),bev=0.15),'vidrio'); b.add(box((-0.355,k,0.42),(0.05,0.1,0.26),bev=0.15),'vidrio')
    b.add(box((0,-0.85,2.32),(0.03,0.03,0.22),bev=0),'oscuro'); b.add(box((0,-0.85,2.36),(0.12,0.03,0.03),bev=0),'oscuro')
    return b.done('capilla')
chapel()
