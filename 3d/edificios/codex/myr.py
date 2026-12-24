CULTURE = 'myr'
"""Valdmora | Generador arquitectónico independiente para Blender."""
import bpy, math, random, os, sys
from mathutils import Vector
from contextlib import contextmanager

TAU=math.tau
def rgb(s):
    if isinstance(s,str):
        s=s.lstrip('#'); s=tuple(int(s[i:i+2],16) for i in (0,2,4))
    return tuple(((v/255+0.055)/1.055)**2.4 if v>10 else v/3294.6 for v in s)

# A single mesh per building. COLOR_0 carries the surface palette and weathering.
class Mesh:
    def __init__(self):
        self.v=[]; self.f=[]; self.c=[]; self.mi=[]; self.origin=(0,0,0); self.angle=0
        self.cache={}
    @contextmanager
    def frame(self,x=0,y=0,z=0,a=0):
        old=self.origin,self.angle
        ox,oy,oz=self.origin; c=math.cos(self.angle); s=math.sin(self.angle)
        self.origin=(ox+c*x-s*y,oy+s*x+c*y,oz+z); self.angle+=a
        yield
        self.origin,self.angle=old
    def add(self,vs,fs,col,mat=0,wear=.08):
        base=self.cache.setdefault(col,rgb(col)); off=len(self.v)
        c=math.cos(self.angle); s=math.sin(self.angle); ox,oy,oz=self.origin
        for x,y,z in vs:
            X=ox+c*x-s*y; Y=oy+s*x+c*y; Z=oz+z
            self.v.append((X,Y,Z))
            # Continuous, deterministic variations keep adjacent surfaces consistent.
            n=(math.sin(X*13.1+Y*7.3+Z*19.7)*.38+math.sin(X*4.7-Y*9.1+Z*6.2)*.42+math.cos(X*31.2+Y*23.4)*.2)
            dirt=max(0,1-Z/.48)*wear*.55
            k=1+wear*n-dirt
            self.c.append((*[max(0,min(1,b*k)) for b in base],1))
        self.f.extend(tuple(off+i for i in f) for f in fs); self.mi.extend([mat]*len(fs))
    def loops(self,rings,col,mat=0,wear=.08,cap=True):
        n=len(rings[0]); fs=[]
        for j in range(len(rings)-1):
            for i in range(n):
                k=(i+1)%n; fs.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
        if cap: fs.extend([tuple(reversed(range(n))),tuple((len(rings)-1)*n+i for i in range(n))])
        self.add([v for r in rings for v in r],fs,col,mat,wear)
    def box(self,x,y,z,w,d,h,col,mat=0,cut=0):
        # z is the bottom. Chamfer corners in plan when requested.
        a=w/2; b=d/2; q=min(cut,a*.45,b*.45)
        p=[(-a,-b),(a,-b),(a,b),(-a,b)] if q<=0 else [(-a+q,-b),(a-q,-b),(a,-b+q),(a,b-q),(a-q,b),(-a+q,b),(-a,b-q),(-a,-b+q)]
        self.loops([[(x+u,y+v,Z) for u,v in p] for Z in (z,z+h)],col,mat)
    def lathe(self,x,y,profile,col,mat=0,n=12,phase=0,sy=1):
        self.loops([[(x+r*math.cos(phase+TAU*i/n),y+sy*r*math.sin(phase+TAU*i/n),z) for i in range(n)] for z,r in profile],col,mat)
    def beam(self,p,q,r,col,mat=0,n=8,r2=None):
        a=Vector(p); b=Vector(q); axis=(b-a).normalized()
        u=axis.cross(Vector((0,0,1)) if abs(axis.z)<.9 else Vector((0,1,0))).normalized()
        v=axis.cross(u); r2=r if r2 is None else r2
        self.loops([[tuple(c+rad*(u*math.cos(TAU*i/n)+v*math.sin(TAU*i/n))) for i in range(n)] for c,rad in ((a,r),(b,r2))],col,mat)
    def gem(self,x,y,z,r,h,col,mat=1,n=6):
        self.lathe(x,y,[(z,.015),(z+h*.28,r),(z+h*.60,r*.8),(z+h,.008)],col,mat,n)
    def arch(self,x,y,z,w,h,trim,inside,mat=2,th=.09):
        # Extruded semicircular portal, opening represented by a recessed dark panel.
        r=w/2; spring=z+h-r
        def path(rad,bottom):
            return [(x-rad,bottom),(x+rad,bottom),(x+rad,spring)]+[(x+rad*math.cos(math.pi*i/8),spring+rad*math.sin(math.pi*i/8)) for i in range(1,9)]
        inner=path(r,z); outer=path(r+th,z-th*.35); n=len(inner)
        self.add([(X,y+.022,Z) for X,Z in inner],[tuple(range(n))],inside,mat)
        vs=[(X,Y,Z) for Y,P in ((y-.055,outer),(y-.055,inner),(y+.03,outer),(y+.03,inner)) for X,Z in P]
        fs=[]
        for i in range(n):
            j=(i+1)%n
            fs.extend([(i,j,n+j,n+i),(i,2*n+i,2*n+j,j),(n+i,n+j,3*n+j,3*n+i)])
        self.add(vs,fs,trim,1)
    def gable(self,x,y,z,w,d,h,col,edge):
        # Ridge runs along X. Sloping roof surfaces and layered eaves.
        self.box(x,y,z-.07,w,d,.1,edge,1,.035)
        self.add([(x-w/2,y-d/2,z),(x+w/2,y-d/2,z),(x+w/2,y+d/2,z),(x-w/2,y+d/2,z),(x-w/2,y,z+h),(x+w/2,y,z+h)],
                 [(0,1,5,4),(3,4,5,2),(0,4,3),(1,2,5),(0,3,2,1)],col)
        self.beam((x-w/2,y,z+h),(x+w/2,y,z+h),.045,edge,1,6)
        for t in (.36,.72):
            for sign in (-1,1):
                yy=y+sign*d/2*(1-t); zz=z+h*t+.012
                self.beam((x-w/2,yy,zz),(x+w/2,yy,zz),.018,edge,1,5)
    def finish(self,name,mats):
        me=bpy.data.meshes.new(name); me.from_pydata(self.v,[],self.f); me.update()
        for m in mats: me.materials.append(m)
        for p,i in zip(me.polygons,self.mi): p.material_index=i
        attr=me.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
        attr.data.foreach_set('color',[c for rgba in self.c for c in rgba])
        ob=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(ob)
        me.calc_loop_triangles()
        assert len(me.loop_triangles)<=8000,(name,len(me.loop_triangles))
        print('BUILDING',name,len(me.loop_triangles),flush=True)
        return ob

def footing(b,w,d,stone,edge):
    b.box(0,0,0,w-.04,d-.04,.10,stone,0,.10)
    b.box(0,0,.10,w-.16,d-.16,.025,edge,1,.08)
    b.box(0,0,.125,w-.22,d-.22,.030,stone,0,.08)
    b.box(0,-d/2+.19,.10,min(1.18,w*.45),.33,.07,stone,0,.035)
def windows(b,w,d,z,h,trim,glass,count=3):
    for side in (1,-1):
        with b.frame(0,0,0,0 if side==1 else math.pi):
            for i in range(count):
                x=(i-(count-1)/2)*w/(count+.5)
                if side==1 and abs(x)<.48: continue
                b.arch(x,-d/2-.015,z,.25,h,trim,glass,2,.045)
    for a in (math.pi/2,-math.pi/2):
        with b.frame(0,0,0,a):
            for x in (-d*.24,d*.24):
                b.arch(x,-w/2-.015,z,.25,h,trim,glass,2,.045)
def door(b,y,z,w,h,trim,wood):
    b.arch(0,y,z,w,h,trim,wood,0,.095)
    b.beam((0,y-.06,z+.03),(0,y-.06,z+h*.8),.017,trim,1,5)
    for x in (-w*.22,w*.22):
        b.beam((x,y-.07,z+h*.44),(x,y-.10,z+h*.44),.045,trim,1,8)
def posts(b,w,d,z,h,col,trim):
    for x in (-w/2,w/2):
        for y in (-d/2,d/2):
            b.box(x,y,z,.19,.19,h,col,0,.025)
            for zz in (z,z+h-.10): b.box(x,y,zz,.26,.26,.10,trim,1,.02)
def leafroof(b,x,y,z,r,h,roof,trim,sy=1):
    b.lathe(x,y,[(z,r*.95),(z+h*.09,r),(z+h*.32,r*.85),(z+h*.62,r*.48),(z+h*.86,r*.17),(z+h,.015)],roof,0,16,0,sy)
    b.lathe(x,y,[(z-.035,r*.98),(z+.025,r*1.02)],trim,1,16,0,sy)
    b.gem(x,y,z+h-.02,.065,.24,trim,1)
    # Raised leaf veins follow the roof profile.
    profile=[(0,r*.95),(.09,r),(.32,r*.85),(.62,r*.48),(.86,r*.17),(1,.015)]
    for i in range(8):
        a=TAU*i/8
        for (t0,r0),(t1,r1) in zip(profile,profile[1:]):
            b.beam((x+r0*math.cos(a),y+sy*r0*math.sin(a),z+h*t0+.012),
                   (x+r1*math.cos(a),y+sy*r1*math.sin(a),z+h*t1+.012),
                   .022 if t0<.62 else .014,trim,1,5,.012)
def dome(b,x,y,z,r,h,col,trim,sy=1):
    b.lathe(x,y,[(z,r),(z+h*.13,r*1.02),(z+h*.43,r*.90),(z+h*.72,r*.61),(z+h*.92,r*.27),(z+h,.04)],col,0,16,0,sy)
    b.lathe(x,y,[(z-.045,r*1.01),(z+.035,r*1.02)],trim,1,16,0,sy)
    b.gem(x,y,z+h,.065,.25,trim,1)
def column(b,x,y,z,h,r,stone,trim):
    b.lathe(x,y,[(z,r*1.55),(z+.10,r*1.55),(z+.16,r),(z+h-.15,r*.85),(z+h-.08,r*1.5),(z+h,r*1.5)],stone,0,8)
    for zz in (z+.08,z+h-.1): b.lathe(x,y,[(zz,r*1.55),(zz+.045,r*1.55)],trim,1,8)
def lantern(b,x,y,z,trim,glow):
    b.beam((x,y,z+.18),(x,y,z),.018,trim,1,5)
    b.lathe(x,y,[(z-.19,.045),(z-.15,.10),(z-.04,.10),(z,.045)],glow,2,6)
    b.lathe(x,y,[(z-.04,.12),(z+.02,.04)],trim,1,6)

# THA • bosque, mármol, cubiertas en forma de hoja
def elf_tree(b,x,y,h,r):
    bark='80633F'; leaf='518D62'; light='87B96F'
    b.beam((x,y,.13),(x+.03,y,h*.72),.095,bark,0,7,.05)
    for i in range(5):
        a=TAU*i/5+.4; xx=x+math.cos(a)*r*.47; yy=y+math.sin(a)*r*.47
        b.beam((x,y,h*.42),(xx,yy,h*.74),.044,bark,0,5,.02)
        b.lathe(xx,yy,[(h*.67,r*.36),(h*.77,r*.60),(h*.91,r*.43),(h*.98,.03)],leaf if i%2 else light,3,7)
    b.lathe(x,y,[(h*.78,r*.52),(h*.92,r*.43),(h*1.04,.02)],light,3,8)
def tha(b,kind):
    stone='E4E5D7'; gold='C8A24D'; roof='478D80'; glass='65C9B1'; dark='395C51'
    w,d= {'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
    footing(b,w,d,stone,gold)
    if kind=='templo':
        b.lathe(0,.15,[(.15,1.27),(.28,1.27),(.34,1.15),(2.25,1.15)],stone,0,12)
        b.lathe(0,.15,[(2.18,1.22),(2.32,1.22)],gold,1,12)
        for i in range(12):
            a=TAU*i/12
            with b.frame(0,.15,0,a):
                if i!=9:
                    b.arch(0,-1.16,.75,.34,1.20,gold,glass,2,.045)
                    b.beam((0,-1.225,.80),(0,-1.225,1.81),.015,gold,1,5)
                    b.beam((-.15,-1.225,1.20),(.15,-1.225,1.20),.014,gold,1,5)
        door(b,-1.04,.32,.65,1.63,gold,dark)
        leafroof(b,0,.15,2.32,1.32,2.20,roof,gold)
        for x,y in ((-1.28,-.95),(1.28,.95)):
            elf_tree(b,x,y,1.65,.37)
    elif kind=='cuartel':
        b.box(0,.25,.15,3.45,2.1,1.58,stone,0,.16)
        b.box(0,.25,1.62,3.65,2.25,.13,gold,1,.15)
        b.gable(0,.25,1.79,3.55,2.3,.69,roof,gold)
        for x in (-1.32,-.78,.78,1.32): b.arch(x,-.82,.62,.25,.78,gold,glass,2,.045)
        door(b,-.82,.17,.7,1.38,gold,dark)
        for x in (-1.72,1.72):
            b.lathe(x,.58,[(.15,.40),(2.24,.40),(2.30,.46)],stone,0,10)
            b.lathe(x,.58,[(2.17,.44),(2.26,.44)],gold,1,10)
            with b.frame(x,.58,0): b.arch(0,-.405,1.42,.18,.61,gold,glass,2,.035)
            leafroof(b,x,.58,2.31,.48,1.48,roof,gold)
        for x in (-1.4,-.95,.95,1.4):
            b.box(x,-1.02,.16,.10,.33,.77,stone,0,.02)
    else:
        for x in (-1.24,0,1.24):
            for y in (-.74,.74): column(b,x,y,.16,1.55,.105,stone,gold)
        b.box(0,0,1.68,2.9,1.83,.17,gold,1,.14)
        leafroof(b,0,0,1.86,1.43,1.20,roof,gold,.65)
        for x in (-.83,.83):
            b.box(x,.12,.16,.56,.65,.48,stone,0,.05)
            b.gem(x,.12,.64,.14,.35,glass,2)
        for x in (-1.24,1.24): lantern(b,x,-.74,1.54,gold,glass)

# DUR • montaña y piedra cortada
def brazier(b,x,y,z,metal,fire):
    b.lathe(x,y,[(z,.17),(z+.08,.19),(z+.28,.075),(z+.34,.20),(z+.43,.21)],metal,1,8)
    b.gem(x,y,z+.39,.14,.31,fire,3,6)
def dur(b,kind):
    rock='686C55'; light='899074'; bronze='AE8142'; gold='D1AA59'; dark='423D31'; fire='FA8B35'
    w,d= {'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
    footing(b,w,d,rock,bronze)
    bw=w-.45; bd=d-.65; h={'templo':2.5,'cuartel':2.05,'lonja':1.7}[kind]
    # Sloping masonry facade
    b.loops([[(x*s,y*s,z) for x,y in ((-bw/2,-bd/2),(bw/2,-bd/2),(bw/2,bd/2),(-bw/2,bd/2))] for z,s in ((.15,1),(h,.84))],rock)
    for z in (.40,.84,1.27,1.70,2.12):
        if z<h-.1:
            s=1-(z-.15)/(h-.15)*.16
            b.box(0,0,z,bw*s+.06,bd*s+.06,.045,light,0,.04)
    front=-bd/2+.12
    door(b,front-.10,.17,.82,min(1.58,h-.22),gold,bronze)
    for x in (-bw*.40,bw*.40):
        b.box(x,front-.02,.15,.30,.44,h*.80,light,0,.03)
        for z in (.55,1.05,1.55):
            if z<h*.8: b.box(x,front-.25,z,.12,.04,.10,gold,1)
    b.box(0,0,h-.06,bw*.88,bd*.88,.17,bronze,1,.08)
    if kind=='templo':
        b.box(0,.04,h+.10,bw*.78,bd*.76,.32,light,0,.09)
        b.gable(0,.04,h+.44,bw*.82,bd*.84,.77,rock,bronze)
        for x in (-1.28,1.28): brazier(b,x,-1.25,.15,bronze,fire)
        b.gem(0,-.05,h+1.19,.16,.38,gold)
    elif kind=='cuartel':
        b.gable(0,0,h+.13,bw*.90,bd*.92,.75,rock,bronze)
        for x in (-1.65,1.65):
            b.box(x,.65,h-.2,.46,.52,.95,light,0,.035)
            b.box(x,.65,h+.70,.55,.59,.12,bronze,1,.035)
        for x in (-1.35,1.35): brazier(b,x,-1.34,.15,bronze,fire)
    else:
        b.gable(0,0,h+.12,bw*.96,bd*.92,.53,rock,bronze)
        for x in (-.95,.95): b.box(x,-.65,.16,.38,.42,.52,bronze,1,.03)
        brazier(b,1.35,-.80,.15,bronze,fire)
    # gold chisel marks on facade
    for x in (-.65,.65):
        for z in (.7,1.1,1.5):
            if z<h-.2: b.beam((x-.065,front-.10,z),(x+.045,front-.10,z+.14),.025,gold,1,5)

# MYR • patios, azulejos, cúpulas
def myr(b,kind):
    wall='E8E0CA'; tile='34559A'; violet='71589B'; gold='C69B55'; glass='4CA9B5'; palm='62864C'
    w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
    footing(b,w,d,wall,tile)
    if kind=='templo':
        b.box(0,.28,.15,2.24,2.05,1.92,wall,0,.09)
        b.box(0,.28,1.91,2.37,2.18,.16,tile,0,.06)
        door(b,-.77,.17,.78,1.66,gold,tile)
        dome(b,0,.28,2.08,.99,1.45,tile,gold)
        for x in (-1.42,1.42):
            b.lathe(x,.73,[(.15,.23),(2.87,.18),(2.93,.27),(3.09,.27)],wall,0,10)
            dome(b,x,.73,3.09,.25,.43,violet,gold)
        for x in (-1.24,1.24): palm_tree(b,x,-.98,1.27,palm,gold)
    elif kind=='cuartel':
        b.box(0,.35,.15,3.66,2.26,1.57,wall,0,.10)
        b.box(0,.35,1.65,3.82,2.42,.15,tile,0,.08)
        for x in (-1.35,-.76,.76,1.35): b.arch(x,-.80,.63,.29,.77,violet,glass,2,.055)
        door(b,-.82,.17,.72,1.47,gold,tile)
        for x in (-1.46,1.46):
            b.lathe(x,.35,[(1.8,.47),(2.07,.47)],wall,0,10)
            dome(b,x,.35,2.07,.47,.78,tile,gold)
        b.box(0,.35,1.8,1.5,1.25,.21,wall,0,.08)
    else:
        for x in (-1.23,0,1.23):
            for y in (-.68,.68): column(b,x,y,.16,1.45,.115,wall,gold)
        b.box(0,0,1.59,2.90,1.78,.18,tile,0,.08)
        dome(b,0,0,1.77,1.01,1.08,tile,gold,.75)
        b.lathe(0,0,[(.16,.43),(.32,.43),(.36,.32)],wall,0,12)
        b.lathe(0,0,[(.36,.30),(.38,.30)],glass,2,12)
    # glazed mosaic border
    for i in range(9):
        x=(i-4)*(w-.5)/9
        b.box(x,-d/2+.10,.105,.13,.07,.045,violet if i%2 else tile,0,.01)
def palm_tree(b,x,y,h,leaf,wood):
    b.beam((x,y,.15),(x+.06,y,h),.055,wood,0,7,.038)
    for i in range(7):
        a=i*TAU/7
        b.beam((x+.06,y,h),(x+.06+math.cos(a)*.32,y+math.sin(a)*.32,h-.12),.08,leaf,3,5,.015)

# UMB • ruinas de ceniza, piedra y brasas
def umb(b,kind):
    stone='38383B'; edge='595652'; iron='746456'; glow='F36A26'; ash='504C49'; teal='356467'
    w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
    footing(b,w,d,ash,iron)
    bw=w-.62; bd=d-.72; h={'templo':2.38,'cuartel':1.93,'lonja':1.54}[kind]
    b.box(0,.08,.15,bw,bd,h-.15,stone,0,.10)
    b.box(0,.08,h-.09,bw+.13,bd+.13,.13,edge,0,.06)
    front=.08-bd/2
    door(b,front-.03,.16,.70,min(1.52,h-.18),iron,teal)
    for x in (-bw*.34,bw*.34):
        b.arch(x,front-.035,.55,.32,min(1.05,h-.65),edge,glow,3,.065)
        for k in (-1,1): b.beam((x+k*.075,front-.10,.59),(x+k*.075,front-.10,1.18),.018,iron,1,5)
    if kind!='lonja':
        for i,x in enumerate((-bw*.43,bw*.43)):
            b.box(x,.50,.15,.50,.54,h+.47,stone,0,.055)
            b.box(x,.50,h+.48,.57,.60,.12,edge,0,.03)
            for j in range(3):
                xx=x+(j-1)*.17
                b.beam((xx,.50,h+.60),(xx-.06,.50,h+.84+(.19 if j==i else 0)),.047,iron,1,5,.007)
        b.gable(0,.08,h+.05,bw*.75,bd*.9,.53,stone,iron)
    else:
        b.gable(0,.08,h+.05,bw+.06,bd+.08,.44,stone,iron)
    # broken stones and glowing seams at edges
    for i in range(6):
        x=(i-2.5)*(w-.5)/6
        b.box(x,-d/2+.14,.15,.20,.14,.09+(i%3)*.04,edge,0,.025)
        b.beam((x,-d/2+.05,.15),(x+.13,-d/2+.11,.15),.019,glow,3,5)
    for x in (-bw*.32,bw*.32):
        b.lathe(x,front-.08,[(h-.13,.10),(h-.03,.15),(h+.08,.10)],iron,1,7)
        b.gem(x,front-.08,h-.02,.08,.18,glow,3)

# TRL • barro, paja y empalizadas
def hut(b,x,y,r,h,wall,thatch,wood):
    b.lathe(x,y,[(.15,r*.95),(.3,r),(h*.63,r*.91)],wall,0,10)
    for j in range(4):
        z=h*.61+j*h*.095; rad=r*(1.10-j*.23)
        b.lathe(x,y,[(z,rad),(z+h*.07,rad*.89),(z+h*.19,max(.06,rad*.68))],thatch,3,12)
    b.gem(x,y,h*.99,.08,.16,wood,0)
def trl(b,kind):
    mud='806044'; straw='AD914D'; wood='60442B'; bone='C8B989'; moss='67734A'
    w,d=(3.5,3.5) if kind=='templo' else (3.5,2.5)
    footing(b,w,d,mud,wood)
    r=1.10 if kind=='templo' else .89; H=2.35 if kind=='templo' else 1.85
    hut(b,0,.18,r,H,mud,straw,wood)
    door(b,.18-r*.94-.015,.16,.59,H*.52,wood,wood)
    for x in (-r*.8,r*.8):
        b.beam((x,.18-r*.55,.16),(x*.88,.18-r*.47,H*.62),.055,wood,0,6)
    # sharpened timber fence, kept inside the plot
    for x in (-w/2+.16,w/2-.16):
        for j in range(6):
            y=-d/2+.35+j*(d-.65)/5
            b.beam((x,y,.15),(x,y,.75+(j%3)*.07),.085,wood,0,6)
            b.beam((x,y,.75+(j%3)*.07),(x,y, .98+(j%3)*.07),.085,wood,0,6,.005)
        b.beam((x,-d/2+.32,.47),(x,d/2-.30,.47),.055,wood,0,5)
    for x in (-w*.31,w*.31):
        b.beam((x,-d/2+.23,.15),(x,-d/2+.23,.94),.057,wood,0,6)
        b.beam((x,-d/2+.23,.78),(x*1.11,-d/2+.23,1.12),.07,bone,0,6,.008)
    if kind=='templo':
        b.lathe(0,.18,[(H*.97,.13),(H+.25,.17),(H+.36,.07)],bone,0,7)
    else:
        b.box(0,-d/2+.20,.17,.68,.25,.06,moss,3,.035)

# GNO • brick, copper and clockwork
def gear(b,x,y,z,r,col):
    n=12; vs=[]
    for yy,rr in ((y,r*.70),(y,r),(y+.07,r*.70),(y+.07,r)):
        vs.extend((x+rr*math.cos(TAU*i/n),yy,z+rr*math.sin(TAU*i/n)) for i in range(n))
    fs=[]
    for i in range(n):
        j=(i+1)%n
        fs.extend([(i,j,n+j,n+i),(n+i,n+j,3*n+j,3*n+i),(2*n+i,3*n+i,3*n+j,2*n+j)])
    b.add(vs,fs,col,1)
    for i in range(n):
        a=TAU*i/n
        b.beam((x+r*.94*math.cos(a),y+.025,z+r*.94*math.sin(a)),
               (x+r*1.16*math.cos(a),y+.025,z+r*1.16*math.sin(a)),r*.115,col,1,5)
    b.beam((x,y-.025,z),(x,y+.07,z),r*.24,col,1,8)
def clockface(b,x,y,z,r,gold,ivory):
    b.beam((x,y+.05,z),(x,y-.015,z),r*1.12,gold,1,16)
    b.beam((x,y-.02,z),(x,y-.04,z),r,ivory,0,16)
    for i in range(12):
        a=TAU*i/12
        b.beam((x+math.sin(a)*r*.78,y-.055,z+math.cos(a)*r*.78),
               (x+math.sin(a)*r*.92,y-.055,z+math.cos(a)*r*.92),.015,gold,1,4)
    b.beam((x,y-.07,z),(x-r*.32,y-.07,z+r*.48),.023,'514130',1,5)
    b.beam((x,y-.07,z),(x+r*.53,y-.07,z+r*.10),.021,'514130',1,5)
def gno(b,kind):
    brick='9B533A'; mortar='BD8965'; copper='B47743'; green='528A77'; glass='71ABBA'; gold='C5A158'
    w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
    footing(b,w,d,brick,copper)
    bw=w-.55; bd=d-.65; h={'templo':2.35,'cuartel':1.9,'lonja':1.55}[kind]
    b.box(0,.08,.15,bw,bd,h-.15,brick,0,.07)
    # staggered courses of brick, subtly raised at the corners
    for j in range(int(h/.22)):
        z=.22+j*.22
        for sign in (-1,1):
            for i in range(4):
                x=sign*(bw/2-.12-i*.24-(j%2)*.10)
                if abs(x)>.55: b.box(x,.08-bd/2-.017,z,.21,.045,.08,mortar,0,.01)
        b.box(0,.08,z,bw+.025,bd+.025,.024,mortar,0,.045)
    b.box(0,.08,h-.07,bw+.12,bd+.12,.13,copper,1,.07)
    front=.08-bd/2
    door(b,front-.04,.16,.62,min(1.40,h-.17),gold,'604532')
    for x in (-bw*.34,bw*.34):
        b.beam((x,front-.04,.85),(x,front-.08,.85),.19,gold,1,12)
        b.beam((x,front-.09,.85),(x,front-.105,.85),.145,glass,2,12)
    if kind=='templo':
        b.lathe(0,.08,[(h,.77),(h+.8,.70),(h+.87,.80)],brick,0,12)
        clockface(b,0,-.65,h+.45,.27,gold,'DDD0A2')
        dome(b,0,.08,h+.87,.83,1.03,green,copper)
    else:
        dome(b,0,.08,h+.06,min(.86,bd*.45),.73,green,copper)
        if kind=='cuartel':
            clockface(b,0,front-.09,h-.24,.21,gold,'DDD0A2')
    for x in (-bw*.39,bw*.39):
        b.lathe(x,.52,[(h-.1,.12),(h+.53,.12),(h+.57,.17),(h+.66,.17)],brick,0,8)
        b.lathe(x,.52,[(h+.65,.18),(h+.72,.18)],copper,1,8)
    gear(b,bw*.27,front-.13,h-.28,.19,gold)

# HAD • hollow trees and luminous flower roofs
def petals(b,x,y,z,r,h,col):
    for i in range(8):
        a=TAU*i/8
        b.beam((x+math.cos(a)*r*.18,y+math.sin(a)*r*.18,z),
               (x+math.cos(a)*r*.83,y+math.sin(a)*r*.83,z+h*.64),r*.21,col,3,6,r*.28)
        b.beam((x+math.cos(a)*r*.83,y+math.sin(a)*r*.83,z+h*.64),
               (x+math.cos(a)*r,y+math.sin(a)*r,z+h),r*.28,col,3,6,.015)
def had(b,kind):
    bark='705039'; wood='8F6D47'; leaf='5F9851'; petal='CE567B'; glow='83CFC3'; red='B93932'; ivory='E6CFA2'
    w,d=(3.5,3.5) if kind=='templo' else (3.5,2.5)
    footing(b,w,d,'657B46',wood)
    r=1.02 if kind=='templo' else .85; h=2.50 if kind=='templo' else 1.95
    b.lathe(0,.17,[(.15,r*1.06),(.42,r*.80),(h*.68,r*.69),(h,r*.78)],bark,0,12)
    for i in range(7):
        a=TAU*i/7
        b.beam((math.cos(a)*r*.98,.17+math.sin(a)*r*.98,.17),
               (math.cos(a)*r*.63,.17+math.sin(a)*r*.63,h*.74),.08,wood,0,6,.045)
    door(b,.17-r*.76,.17,.54,1.20 if kind=='templo' else 1.05,wood,glow)
    for x in (-r*.62,r*.62):
        b.arch(x,.17-r*.50,.82,.24,.49,wood,glow,2,.035)
    if kind=='templo':
        b.lathe(0,.17,[(h-.05,r*.82),(h+.15,r*.92),(h+.45,r*.65)],leaf,3,12)
        petals(b,0,.17,h+.08,1.12,1.20,petal)
        b.gem(0,.17,h+.37,.20,.75,glow,2)
    else:
        b.lathe(0,.17,[(h-.10,r*1.18),(h+.12,r*1.13),(h+.43,r*.85),(h+.67,r*.26)],red,3,16)
        for i in range(7):
            a=TAU*i/7
            b.lathe(math.cos(a)*r*.70,.17+math.sin(a)*r*.70,[(h+.30,.08),(h+.36,.055)],ivory,0,6)
    for x in (-w*.39,w*.39):
        b.beam((x,.16,.17),(x*.86,.15,1.43),.075,bark,0,6,.045)
        b.lathe(x*.86,.15,[(1.37,.19),(1.58,.28),(1.76,.09)],leaf,3,8)
        lantern(b,x*.86,-.10,1.41,wood,glow)

# CEN • felt yurts and horsehair banners
def cen(b,kind):
    felt='BCAA86'; red='A43831'; wood='745139'; gold='C69B56'; coal='6B5544'; flame='F48936'
    w,d=(3.5,3.5) if kind=='templo' else (3.5,2.5)
    footing(b,w,d,coal,wood)
    r=1.32 if kind=='templo' else 1.05; h=1.65 if kind=='templo' else 1.34
    b.lathe(0,0,[(.15,r),(h,r*.98)],felt,3,16)
    for z in (.30,h*.68,h-.12):
        b.lathe(0,0,[(z,r*1.012),(z+.08,r*1.012)],red,3,16)
    b.lathe(0,0,[(h,r*1.06),(h+.10,r*1.04),(h+.52,r*.53),(h+.72,r*.24)],felt,3,16)
    b.lathe(0,0,[(h+.68,r*.26),(h+.77,r*.26)],red,3,12)
    for i in range(12):
        a=TAU*i/12; x=math.cos(a)*r; y=math.sin(a)*r
        b.beam((x*.98,y*.98,.18),(x*.98,y*.98,h),.023,wood,0,5)
        b.beam((x*1.04,y*1.04,h+.08),(x*.25,y*.25,h+.70),.018,red,3,5)
    door(b,-r-.02,.16,.54,min(1.34,h-.17),wood,red)
    for x in (-w*.42,w*.42):
        b.beam((x,.25,.15),(x,.25,2.13),.045,wood,0,6)
        b.add([(x,.25,2.10),(x*.74,.25,2.01),(x*.75,.25,1.64),(x,.25,1.72)],[(0,1,2,3)],red,3)
        for k in range(3):
            b.beam((x,.25,1.72),(x+(k-1)*.04,.25,1.48),.022,felt,3,5,.009)
    if kind=='templo':
        brazier(b,0,-1.57,.15,wood,flame)
    else:
        for x in (-1.37,1.37): b.box(x,-.72,.15,.27,.43,.24,wood,0,.03)

# TRI • nacre, coral and spiral shells
def coral_branch(b,x,y,h,col):
    b.beam((x,y,.15),(x,y,h),.09,col,3,7,.035)
    for i in range(4):
        a=TAU*i/4+.3
        b.beam((x,y,h*.40),(x+math.cos(a)*.22,y+math.sin(a)*.22,h*(.75+.09*(i%2))),.045,col,3,6,.012)
def spiral(b,x,y,z,r,col):
    last=None
    for i in range(25):
        t=i/24; a=t*TAU*1.65; R=r*(1-t)*.95+.02
        p=(x+math.cos(a)*R,y,z+math.sin(a)*R)
        if last: b.beam(last,p,.035*(1-t)+.012,col,1,5)
        last=p
def tri(b,kind):
    pearl='D6C3D1'; shell='A891B4'; coral='C95648'; aqua='54A7A7'; kelp='527F58'; gold='C9AA83'
    w,d=(3.5,3.5) if kind=='templo' else (3.5,2.5)
    footing(b,w,d,pearl,shell)
    r=1.13 if kind=='templo' else .94; h=2.20 if kind=='templo' else 1.68
    b.lathe(0,.12,[(.15,r),(.37,r*1.05),(h*.78,r*.88),(h,r*.62)],pearl,0,16)
    # shell ridges rise and curl to a crown
    for i in range(12):
        a=TAU*i/12
        b.beam((math.cos(a)*r,.12+math.sin(a)*r,.30),
               (math.cos(a+.12)*r*.61,.12+math.sin(a+.12)*r*.61,h),.035,shell,1,5)
    b.lathe(0,.12,[(h-.04,r*.64),(h+.13,r*.60),(h+.36,r*.42),(h+.53,r*.22),(h+.68,.025)],shell,0,16)
    b.gem(0,.12,h+.61,.09,.20,pearl)
    door(b,.12-r-.02,.16,.58,min(1.46,h-.24),gold,aqua)
    spiral(b,0,.12-r-.10,h-.14,.24,gold)
    for x in (-w*.38,w*.38): coral_branch(b,x,.40,1.06 if kind=='templo' else .77,coral)
    for x in (-w*.34,w*.34):
        for j in range(3):
            b.beam((x,-d*.32,.16),(x+(j-1)*.12,-d*.32,.48+.12*j),.045,kelp,3,5,.009)
    b.lathe(0,-d*.40,[(.15,.27),(.18,.25)],aqua,2,12)

# GIG • stone longhouses, timber and snow
def menhir(b,x,y,h,stone,ice):
    b.lathe(x,y,[(.15,.20),(h*.82,.15),(h,.05)],stone,0,5)
    b.beam((x-.055,y-.15,h*.52),(x+.05,y-.15,h*.69),.025,ice,2,5)
    b.beam((x+.05,y-.15,h*.69),(x-.055,y-.15,h*.79),.025,ice,2,5)
def gig(b,kind):
    stone='727C86'; edge='555F68'; wood='70513A'; slate='424F60'; snow='C8DCE2'; ice='81C5DB'
    w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
    footing(b,w,d,stone,edge)
    bw=w-.55; bd=d-.65; h={'templo':2.28,'cuartel':1.94,'lonja':1.60}[kind]
    b.box(0,.10,.15,bw,bd,h-.15,stone,0,.08)
    for z in (.39,.74,1.09,1.44,1.79,2.14):
        if z<h-.08: b.box(0,.10,z,bw+.035,bd+.035,.045,edge,0,.04)
    front=.10-bd/2
    door(b,front-.035,.16,.75,min(1.54,h-.17),wood,wood)
    for x in (-bw*.36,bw*.36):
        b.box(x,front,.15,.22,.25,h-.15,wood,0,.025)
        b.arch(x*.76,front-.04,.76,.26,.64,edge,ice,2,.045)
    roofh=.86 if kind=='templo' else .72
    b.gable(0,.10,h,bw+.15,bd+.15,roofh,slate,wood)
    # patches of snow over the sloped roof
    for sign in (-1,1):
        y=.10+sign*bd*.25; z=h+roofh*.52+.035
        b.add([(-bw*.46,y+sign*bd*.19,h+roofh*.09+.06),(bw*.45,y+sign*bd*.19,h+roofh*.09+.06),
               (bw*.45,y-sign*bd*.21,h+roofh*.93+.05),(-bw*.46,y-sign*bd*.21,h+roofh*.93+.05)],[(0,1,2,3)],snow,0)
    for x in (-bw*.47,bw*.47):
        b.beam((x,.10,h+roofh),(x*1.08,.10,h+roofh+.36),.10,wood,0,7,.055)
        b.beam((x*1.08,.10,h+roofh+.36),(x*1.06,.10,h+roofh+.58),.055,snow,0,6,.008)
    if kind=='templo':
        for x in (-1.43,1.43): menhir(b,x,-1.19,1.45,edge,ice)
    elif kind=='lonja':
        for x in (-.85,.85): b.box(x,-.88,.15,.45,.26,.34,wood,0,.025)

def rune(b,x,y,z,col,s=.12):
    for p,q in [((-.6,-.8),(.6,0)),((.6,0),(-.6,.8)),((-.6,-.8),(-.6,.8))]:
        b.beam((x+p[0]*s,y,z+p[1]*s),(x+q[0]*s,y,z+q[1]*s),.018,col,1,5)
def skull(b,x,y,z,col,dark):
    b.beam((x,y+.05,z),(x,y-.045,z),.12,col,0,8)
    b.box(x,y-.015,z-.14,.14,.10,.08,col,0,.02)
    for xx in (x-.052,x+.052):
        b.beam((xx,y-.05,z+.015),(xx,y-.055,z+.015),.032,dark,0,6)
def chain(b,x,y,z,col,n=5):
    for j in range(n):
        Z=z-j*.085
        for k in range(6):
            a=TAU*k/6; c=TAU*(k+1)/6
            b.beam((x+.046*math.cos(a),y+(j%2)*.02,Z+.065*math.sin(a)),
                   (x+.046*math.cos(c),y+(j%2)*.02,Z+.065*math.sin(c)),.012,col,1,4)
def embellish(b,code,kind):
    if code=='dur':
        w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
        bw=w-.45; bd=d-.65
        # Chiseled panels on each sloping flank, with bronze runes.
        for a in (-math.pi/2,math.pi/2):
            with b.frame(0,0,0,a):
                for x in (-bd*.28,0,bd*.28):
                    b.box(x,-bw*.455,.70,.35,.12,.58,'899074',0,.035)
                    rune(b,x,-bw*.455-.07,1.00,'D1AA59',.19)
        if kind=='templo':
            for x in (-.95,.95): b.gem(x,0,3.43,.11,.32,'D1AA59')
    elif code=='myr':
        w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
        if kind!='lonja':
            bw=2.24 if kind=='templo' else 3.66
            bd=2.05 if kind=='templo' else 2.26
            for a in (-math.pi/2,math.pi/2):
                with b.frame(0,0,0,a):
                    for x in (-bd*.22,bd*.22):
                        b.arch(x,-bw/2-.025,.58,.32,.85,'71589B','4CA9B5',2,.07)
            # Iwan surround and geometric glazed tile band
            front=(.28-2.05/2) if kind=='templo' else (.35-2.26/2)
            for x in (-.51,.51):
                b.box(x,front-.07,.17,.12,.18,1.70,'C69B55',1,.025)
            b.box(0,front-.07,1.80,1.14,.18,.12,'34559A',0,.02)
            for x in (-.42,-.21,0,.21,.42):
                b.gem(x,front-.17,1.82,.045,.085,'71589B',2)
        if kind=='templo':
            b.lathe(0,-1.18,[(.16,.24),(.25,.24)],'E8E0CA',0,12)
            b.lathe(0,-1.18,[(.25,.19),(.27,.19)],'4CA9B5',2,12)
    elif code=='umb':
        w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
        bw=w-.62; bd=d-.72
        for a in (-math.pi/2,math.pi/2):
            with b.frame(0,0,0,a):
                for x in (-bd*.24,bd*.24):
                    b.arch(x,-bw/2-.025,.52,.28,.83,'595652','F36A26',3,.06)
        front=.08-bd/2
        for x in (-bw*.43,bw*.43):
            skull(b,x,front-.16,1.72,'B8AD8E','343235')
            chain(b,x,front-.17,1.56,'746456',5)
        if kind!='lonja':
            # Jagged broken tower crowns
            for x in (-bw*.43,bw*.43):
                for j in range(3):
                    X=x+(j-1)*.13
                    b.beam((X,.52,2.50),(X-.06,.52,2.74+.13*((j+1)%3)),.08,'38383B',0,5,.015)
    elif code=='trl':
        w,d=3.5,(3.5 if kind=='templo' else 2.5)
        r=1.10 if kind=='templo' else .89; H=2.35 if kind=='templo' else 1.85
        # Raised straw bundles follow the roof, with irregular cut ends.
        for i in range(24):
            a=TAU*i/24
            for t in (0,.26,.50):
                R=r*(1.10-t*.82); Z=H*(.61+t*.95)
                b.beam((R*math.cos(a),.18+R*math.sin(a),Z),
                       ((R-.13)*math.cos(a),.18+(R-.13)*math.sin(a),Z+.16),.020,'C0A15A',3,4)
        for x in (-1.38,1.38):
            b.beam((x,.12,.15),(x,.12,1.36),.07,'60442B',0,6)
            skull(b,x,.02,1.34,'C8B989','60442B')
        # Stretched hide at the rear
        b.add([(-.55,d/2-.17,.40),(.55,d/2-.17,.40),(.50,d/2-.17,1.05),(-.50,d/2-.17,1.05)],
              [(0,1,2,3)],'A57C51',3)
    elif code=='gno':
        w,d=3.5,3.5 if kind=='templo' else 2.5
        bw=w-.55; bd=d-.65
        for a in (-math.pi/2,math.pi/2):
            with b.frame(0,0,0,a):
                for x in (-bd*.24,bd*.24):
                    b.beam((x,-bw/2+.02,.85),(x,-bw/2-.08,.85),.21,'B47743',1,12)
                    b.beam((x,-bw/2-.09,.85),(x,-bw/2-.10,.85),.155,'71ABBA',2,12)
        for x in (-bw*.37,bw*.37):
            b.beam((x,.55,1.45),(x,.55,2.40),.08,'B47743',1,8)
            b.beam((x,.55,2.39),(x,.55,2.46),.12,'528A77',1,8)
    elif code=='had':
        # Hanging pods with crystal windows and luminous lanterns
        for x in (-1.25,1.25):
            b.beam((x,.22,.15),(x*.88,.20,2.10),.06,'705039',0,6)
            b.lathe(x*.88,.20,[(1.30,.06),(1.45,.20),(1.68,.19),(1.82,.04)],'8F6D47',3,9)
            b.beam((x*.88,.015,1.58),(x*.88,-.01,1.58),.105,'83CFC3',2,8)
            lantern(b,x*.88,-.12,1.20,'8F6D47','83CFC3')
    elif code=='cen':
        w,d=3.5,3.5 if kind=='templo' else 2.5
        for x in (-1.48,1.48):
            for j in range(3):
                b.beam((x,-d/2+.28+j*(d-.55)/3,.15),(x,-d/2+.28+j*(d-.55)/3,.60),.045,'745139',0,6)
            b.beam((x,-d/2+.28,.40),(x,d/2-.28,.40),.045,'745139',0,6)
        if kind=='salon':
            brazier(b,0,-.97,.15,'745139','F48936')
    elif code=='tri':
        r=1.13 if kind=='templo' else .94; h=2.2 if kind=='templo' else 1.68
        for a in (-math.pi/2,math.pi/2):
            with b.frame(0,.12,0,a):
                for x in (-.30,.30):
                    b.arch(x,-r*.94,.65,.22,.58,'C9AA83','54A7A7',2,.045)
        for i in range(8):
            a=TAU*i/8
            b.beam((r*.63*math.cos(a),.12+r*.63*math.sin(a),h),
                   (r*.25*math.cos(a+.3),.12+r*.25*math.sin(a+.3),h+.55),.025,'D6C3D1',1,5)
    elif code=='gig':
        kind='lonja' if kind=='salon' else kind
        w,d={'templo':(3.5,3.5),'cuartel':(4.5,3.5),'lonja':(3.5,2.5)}[kind]
        bw=w-.55; bd=d-.65
        for a in (-math.pi/2,math.pi/2):
            with b.frame(0,0,0,a):
                for x in (-bd*.25,bd*.25):
                    b.arch(x,-bw/2-.02,.72,.25,.67,'555F68','81C5DB',2,.06)
        for x in (-bw*.38,bw*.38):
            b.gem(x,-bd/2+.04,1.32,.075,.28,'81C5DB',2)

def material(name,rough,metal):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF'); p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    v=m.node_tree.nodes.new('ShaderNodeVertexColor'); v.layer_name='Color'
    m.node_tree.links.new(v.outputs['Color'],p.inputs['Base Color'])
    return m
def point_at(ob,pt):
    ob.rotation_euler=(Vector(pt)-ob.location).to_track_quat('-Z','Y').to_euler()
def area(loc,power,color,size,target):
    data=bpy.data.lights.new('Luz','AREA'); data.energy=power; data.color=color; data.shape='DISK'; data.size=size
    ob=bpy.data.objects.new('Luz',data); bpy.context.collection.objects.link(ob); ob.location=loc; point_at(ob,target)
def render_views(objects,out,code):
    scene=bpy.context.scene
    scene.render.engine='CYCLES'; scene.cycles.samples=12; scene.cycles.use_denoising=True
    scene.render.resolution_x=1280; scene.render.resolution_y=760 if code in ('gno','had','gig') else 640; scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='PNG'
    scene.view_settings.view_transform='AgX'
    world=bpy.data.worlds.new('Cielo de estudio') if not bpy.data.worlds else bpy.data.worlds[0]
    scene.world=world; world.use_nodes=True
    world.node_tree.nodes.get('Background').inputs['Color'].default_value=(.38,.46,.55,1)
    world.node_tree.nodes.get('Background').inputs['Strength'].default_value=.55
    bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.012)); floor=bpy.context.object
    floor.name='Suelo de presentación'
    m=bpy.data.materials.new('Suelo'); m.diffuse_color=(.105,.13,.145,1); floor.data.materials.append(m)
    area((1,-8,11),2100,(1,.85,.68),8,(0,0,1))
    area((-8,1,8),1600,(.64,.79,1),7,(0,0,1))
    area((5,6,9),1900,(1,.92,.78),6,(0,0,1))
    camdata=bpy.data.cameras.new('Cámara'); cam=bpy.data.objects.new('Cámara',camdata)
    bpy.context.collection.objects.link(cam); scene.camera=cam; camdata.type='ORTHO'
    for label,az in [('frente',0),('costado',math.pi/2),('atras',math.pi),('tres_cuartos',math.pi/4)]:
        direction=Vector((math.sin(az),-math.cos(az),.58)).normalized()
        right=Vector((math.cos(az),math.sin(az),0))
        spacing=5.20
        for i,ob in enumerate(objects): ob.location=right*((i-(len(objects)-1)/2)*spacing)
        target=Vector((0,0,1.70 if code in ('tha','gno','had','gig') else 1.45))
        cam.location=target+direction*24; point_at(cam,target)
        camdata.ortho_scale= max(7.0,(len(objects)-1)*spacing+5.3)
        scene.render.filepath=os.path.join(out,code+'_'+label+'.png')
        bpy.ops.render.render(write_still=True)
def main(code):
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
    out=os.path.abspath(args[0] if args else os.path.dirname(__file__)); os.makedirs(out,exist_ok=True)
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
    mats=[material('Superficie',.78,0),material('Metal y molduras',.40,.62),
          material('Cristal',.23,.20),material('Materia orgánica y luz',.72,0)]
    kinds=['templo','cuartel','lonja'] if code in ('tha','dur','myr','umb') else ['templo','salon']
    objects=[]
    for kind in kinds:
        b=Mesh()
        shape_kind='lonja' if code in ('gno','gig') and kind=='salon' else kind
        globals()[code](b,shape_kind)
        embellish(b,code,kind)
        objects.append(b.finish('c_'+code+'_'+kind,mats))
    bpy.ops.object.select_all(action='DESELECT')
    for ob in objects: ob.select_set(True)
    bpy.context.view_layer.objects.active=objects[0]
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,code+'.glb'),export_format='GLB',
        use_selection=True,export_yup=True,export_draco_mesh_compression_enable=False)
    if '--no-render' not in args: render_views(objects,out,code)

if __name__=='__main__':
    main(CULTURE)
