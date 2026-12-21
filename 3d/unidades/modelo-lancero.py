import bpy, bmesh, math, sys
from mathutils import Vector, Matrix
OUT=sys.argv[-2]; TEX=sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def lin(c): return tuple(((v/255+0.055)/1.055)**2.4 if v/255>0.04045 else v/255/12.92 for v in c)
def mat(name,rgb,metal=0.0,rough=0.6,tex=None,double=False):
    m=bpy.data.materials.new(name); m.use_nodes=True
    b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*lin(rgb),1)
    b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough
    if tex:
        n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=bpy.data.images.load(tex)
        m.node_tree.links.new(n.outputs['Color'],b.inputs['Base Color'])
    m.use_backface_culling=not double
    return m
TX='/tmp/lan/tx/'
M=dict(
 steel=mat('Acero',(170,178,190),0.85,0.32,tex=TX+'acero.jpg'),
 dsteel=mat('AceroOscuro',(70,74,82),0.8,0.45,tex=TX+'acero_oscuro.jpg'),
 slit=mat('Ranura',(12,12,14),0.0,0.9),
 blue=mat('TelaAzul',(34,66,140),0.0,0.85,tex=TX+'tela_azul.jpg'),
 dblue=mat('TelaAzulOscura',(22,42,96),0.0,0.85),
 gold=mat('Oro',(222,170,70),1.0,0.35,tex=TX+'oro.jpg'),
 leather=mat('Cuero',(86,52,28),0.0,0.7,tex=TX+'cuero.jpg'),
 wood=mat('Madera',(110,74,42),0.0,0.75,tex=TX+'madera.jpg'),
 stone=mat('Peana',(58,52,46),0.0,0.9,tex=TX+'peana.jpg'),
 dirt=mat('Tierra',(86,72,52),0.0,1.0,tex=TX+'tierra.jpg'),
 shield=mat('Escudo',(255,255,255),0.1,0.55,tex=TEX),
 flag=mat('Banderin',(34,66,140),0.0,0.85,double=True,tex=TX+'tela_azul.jpg'),
 flaggold=mat('BanderinOro',(222,170,70),0.2,0.6,double=True,tex=TX+'tela_oro.jpg'),
)

parts=[]
def link(bm,name):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def fin(o,mats):
    for m in mats: o.data.materials.append(M[m])
    for p in o.data.polygons: p.use_smooth=False
    parts.append(o); return o
Rx=lambda a:Matrix.Rotation(math.radians(a),3,'X')
Ry=lambda a:Matrix.Rotation(math.radians(a),3,'Y')
Rz=lambda a:Matrix.Rotation(math.radians(a),3,'Z')
def ch(bm,off,edges=None):
    if off<0.002: return
    bmesh.ops.bevel(bm,geom=(edges or bm.edges[:]),offset=off,segments=1,affect='EDGES',clamp_overlap=True)
def box(c,s,m,rot=None):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    R=(rot or Matrix.Identity(3)).to_4x4()
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@R@Matrix.Diagonal((*s,1)),verts=bm.verts)
    ch(bm,min(s)*0.22)
    return fin(link(bm,'b'),[m])
def prism(p1,p2,w,d,m,sides=4,w2=None,d2=None,rot0=None):
    """straight prism between two points; sides 4 = box, 6/8 = faceted. w,d half sizes."""
    p1,p2=Vector(p1),Vector(p2); v=p2-p1
    w2=w if w2 is None else w2; d2=d if d2 is None else d2
    bm=bmesh.new(); a0=math.pi/sides
    lo=[bm.verts.new((w*math.cos(a0+2*math.pi*i/sides),d*math.sin(a0+2*math.pi*i/sides),0)) for i in range(sides)]
    hi=[bm.verts.new((w2*math.cos(a0+2*math.pi*i/sides),d2*math.sin(a0+2*math.pi*i/sides),v.length)) for i in range(sides)]
    bm.faces.new(list(reversed(lo))); bm.faces.new(hi)
    for i in range(sides):
        j=(i+1)%sides; bm.faces.new((lo[i],lo[j],hi[j],hi[i]))
    q=Vector((0,0,1)).rotation_difference(v.normalized()).to_matrix()
    if rot0: q=q@rot0
    bmesh.ops.transform(bm,matrix=Matrix.Translation(p1)@q.to_4x4(),verts=bm.verts)
    r=min(w,d,w2,d2)
    if sides==4: ch(bm,r*0.45)
    else: ch(bm,min(r*0.3,0.02,v.length*0.3),edges=[e for e in bm.edges if all(vv in lo for vv in e.verts) or all(vv in hi for vv in e.verts)])
    return fin(link(bm,'p'),[m])
def band(z,w,d,h,m,sides=8,c=(0,0)):
    return prism((c[0],c[1],z-h/2),(c[0],c[1],z+h/2),w,d,m,sides)

Z0=0.07
# base: 12-sided slab + dirt top
prism((0,0,0),(0,0,0.055),0.40,0.40,'stone',12)
prism((0,0,0.055),(0,0,Z0),0.35,0.35,'dirt',12)
# legs: straight boxes
for sx in (-1,1):
    x=0.115*sx
    box((x,-0.05,Z0+0.04),(0.11,0.24,0.08),'dsteel',rot=Rz(-8*sx))          # sabaton
    prism((x,0,Z0+0.08),(x,0,0.47),0.065,0.065,'steel',6)                  # greave
    box((x,-0.02,0.49),(0.13,0.12,0.09),'steel')                            # knee
    box((x,-0.085,0.49),(0.07,0.02,0.07),'gold')
    prism((x,0,0.52),(x,0,0.80),0.085,0.085,'steel',6)                      # thigh
# skirt (tabard): 8-sided, flares slightly to the hem
prism((0,0,0.52),(0,0,1.00),0.28,0.22,'blue',8,w2=0.20,d2=0.15)
band(0.535,0.29,0.23,0.025,'gold',8)
box((0,-0.205,0.76),(0.025,0.012,0.45),'gold',rot=Rx(-9))                 # front stripe
band(0.98,0.205,0.155,0.05,'leather',8)                                    # belt
box((0,-0.16,0.98),(0.07,0.02,0.06),'gold')
# torso: faceted, wider at the chest
prism((0,0,0.98),(0,0,1.22),0.20,0.15,'blue',8,w2=0.23,d2=0.16)
prism((0,0,1.22),(0,0,1.38),0.23,0.16,'blue',8,w2=0.15,d2=0.12)
box((0,-0.165,1.18),(0.025,0.012,0.36),'gold')
prism((0,0,1.36),(0,0,1.47),0.085,0.075,'steel',6)                         # gorget
# pauldrons: two stacked plates each side
for sx in (-1,1):
    box((0.25*sx,0,1.36),(0.20,0.24,0.10),'steel',rot=Ry(-20*sx))
    box((0.28*sx,0,1.28),(0.17,0.21,0.08),'steel',rot=Ry(-25*sx))
    box((0.29*sx,0,1.235),(0.16,0.20,0.02),'gold',rot=Ry(-25*sx))
# arms: straight 4-sided limbs
SH=Vector((-0.28,0,1.30)); EL=Vector((-0.31,-0.02,1.09)); HA=Vector((-0.33,-0.13,1.04))
prism(SH,EL,0.052,0.052,'steel'); prism(EL,HA,0.05,0.05,'steel')
box(HA,(0.09,0.10,0.09),'steel')
SHL=Vector((0.28,0,1.30)); ELL=Vector((0.32,-0.04,1.09)); HAL=Vector((0.30,-0.22,1.10))
prism(SHL,ELL,0.052,0.052,'steel'); prism(ELL,HAL,0.05,0.05,'steel')
box(HAL,(0.085,0.095,0.085),'steel')
# helmet: 8-sided great helm with a low pyramid top
HC=Vector((0,0,1.47))
prism(HC,HC+Vector((0,0,0.24)),0.13,0.14,'steel',8)
prism(HC+Vector((0,0,0.24)),HC+Vector((0,0,0.30)),0.13,0.14,'steel',8,w2=0.04,d2=0.05)
box(HC+Vector((0,-0.135,0.15)),(0.17,0.02,0.02),'slit')                    # eye slit
box(HC+Vector((0,-0.135,0.07)),(0.06,0.02,0.05),'slit')                    # breath
band(HC.z+0.115,0.135,0.145,0.02,'gold',8)
box(HC+Vector((0,-0.13,0.12)),(0.025,0.03,0.20),'gold')                    # nasal cross
# plume: three flat bent blades, blue / gold / blue
for k,(dx,col) in enumerate([(-0.03,'blue'),(0.0,'gold'),(0.03,'blue')]):
    pts=[HC+Vector((dx,0.0,0.30)),HC+Vector((dx,0.04,0.44-0.02*k)),HC+Vector((dx,0.17,0.48-0.03*k)),HC+Vector((dx,0.28,0.40-0.03*k))]
    for a,b in zip(pts,pts[1:]):
        prism(a,b,0.012,0.035,col)
# spear: 4-sided shaft, flat diamond head
SX,SY=HA.x,HA.y
prism((SX,SY,Z0),(SX,SY,2.14),0.014,0.014,'wood')
prism((SX,SY,2.12),(SX,SY,2.20),0.02,0.02,'dsteel')
bm=bmesh.new()
v=[bm.verts.new(p) for p in [(SX,SY,2.20),(SX+0.045,SY,2.31),(SX,SY,2.50),(SX-0.045,SY,2.31),(SX,SY-0.012,2.31),(SX,SY+0.012,2.31)]]
for f in [(0,1,4),(1,2,4),(2,3,4),(3,0,4),(1,0,5),(2,1,5),(3,2,5),(0,3,5)]: bm.faces.new([v[i] for i in f])
bmesh.ops.recalc_face_normals(bm,faces=bm.faces); fin(link(bm,'head'),['steel'])
# pennant: swallowtail, 3 folds, blue with gold stripe
bm=bmesh.new(); cols=[]
for i,u in enumerate([0,0.33,0.66,1.0]):
    x=SX-0.02-0.34*u; y=SY+(0.03 if i%2 else -0.01); top=2.08-0.03*u; bot=top-0.16*(1-0.2*u)
    mid=(top+bot)/2
    cols.append([bm.verts.new((x,y,top)),bm.verts.new((x,y,mid+0.025)),bm.verts.new((x,y,mid-0.025)),bm.verts.new((x,y,bot))])
cols[-1][1].co.x+=0.07; cols[-1][2].co.x+=0.07     # notch
for i in range(3):
    for j in range(3):
        f=bm.faces.new((cols[i][j],cols[i][j+1],cols[i+1][j+1],cols[i+1][j])); f.material_index=1 if j==1 else 0
o=link(bm,'flag'); fin(o,['flag','flaggold'])
# shield: heater outline, few points, slight bend
def shield_plate(scale,thick,yoff,mats):
    W,H=0.24*scale,0.36*scale
    out=[(-W,H),(W,H),(W,0.15*scale),(0.75*W,-0.15*scale),(0.38*W,-0.27*scale),(0,-H),(-0.38*W,-0.27*scale),(-0.75*W,-0.15*scale),(-W,0.15*scale)]
    bm=bmesh.new(); uvl=bm.loops.layers.uv.new('UVMap')
    fv=[bm.verts.new((x,-thick/2+yoff+0.9*x*x,y)) for x,y in out]
    bv=[bm.verts.new((x,thick/2+yoff+0.9*x*x,y)) for x,y in out]
    # front fan split down the middle so it bends: add center column
    n=len(out)
    cf=bm.verts.new((0,-thick/2+yoff,0.02)); cb=bm.verts.new((0,thick/2+yoff,0.02))
    for i in range(n):
        j=(i+1)%n
        f=bm.faces.new((cf,fv[i],fv[j])); f.normal_update()
        if f.normal.y>0: f.normal_flip()
        f.material_index=0
        g=bm.faces.new((cb,bv[j],bv[i])); g.normal_update()
        if g.normal.y<0: g.normal_flip()
        g.material_index=2
        sd=bm.faces.new((fv[j],fv[i],bv[i],bv[j])); sd.material_index=1
        sd.normal_update()
        mid=(fv[i].co+fv[j].co)/2
        if sd.normal.dot(Vector((mid.x,0,mid.z-0.02)))<0: sd.normal_flip()
    for f in bm.faces:
        for l in f.loops:
            x,_,z=l.vert.co; l[uvl].uv=((x+0.24)/0.48,(z+0.36)/0.72)
    o=link(bm,'shield'); return fin(o,mats)
S1=shield_plate(1.0,0.026,0,['shield','gold','gold'])
S2=shield_plate(1.07,0.018,0.012,['gold','gold','wood'])
for sh in (S1,S2): sh.matrix_world=Matrix.Translation((0.31,-0.33,0.98))@Rz(-18).to_4x4()@Rx(-6).to_4x4()

bpy.ops.object.select_all(action='DESELECT')
for o in parts: o.select_set(True)
bpy.context.view_layer.objects.active=parts[0]
bpy.ops.object.join()
ob=bpy.context.view_layer.objects.active; ob.name='LanceroAldric'
bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
bm=bmesh.new(); bm.from_mesh(ob.data)
uvl=bm.loops.layers.uv.active or bm.loops.layers.uv.new('UVMap')
SC={'TelaAzul':0.22,'Banderin':0.18,'BanderinOro':0.18,'Madera':0.5,'Peana':0.5,'Tierra':0.6}
for f in bm.faces:
    nm=ob.data.materials[f.material_index].name
    if nm=='Escudo': continue
    s=1/SC.get(nm,0.35); n=f.normal; ax=max(range(3),key=lambda i:abs(n[i]))
    for l in f.loops:
        c=l.vert.co
        l[uvl].uv=((c.y,c.z) if ax==0 else (c.x,c.z) if ax==1 else (c.x,c.y))
        l[uvl].uv=(l[uvl].uv[0]*s,l[uvl].uv[1]*s)
bm.to_mesh(ob.data)
print('TRIS',sum(len(f.verts)-2 for f in bm.faces)); bm.free()
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_apply=True,export_yup=True,export_image_format='JPEG')
