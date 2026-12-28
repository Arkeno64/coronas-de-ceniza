"""Valdmora · Aldric foot unit. Blender 4.2+.
Run: blender -b -P UNIT.py -- /path/to/output.glb
The empty palm markers and articulated mesh pieces are included in the GLB.
No weapons are included. Optional heraldic shield is a separate root object.
"""
import bpy, math, random, os, sys, base64, zlib, json
from mathutils import Vector, Matrix, noise
from math import sin, cos, pi, sqrt
UNIT = 'bal'
NAMES = {'lan':'Lancero','bal':'Ballestero','gua':'Guardia del pacto','cle':'Clérigo','exp':'Explorador'}
ROOT='aldric_'+UNIT
rng=random.Random(23)
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
dest=os.path.abspath(args[0] if args else os.path.join(os.path.dirname(__file__),ROOT+'.glb'))
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
groups={}; group=ROOT
palette={}
def material(name,c,rough,metal=0,kind='fabric'):
    m=bpy.data.materials.new(name); m.diffuse_color=(*c,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*c,1); p.inputs['Roughness'].default_value=rough
    p.inputs['Metallic'].default_value=metal
    palette[m.name]=(c,kind)
    return m
blue=material('Indigo',(.025,.072,.175),.88)
btrim=material('Azul gastado',(.045,.11,.22),.87)
deep=material('Azul oscuro',(.014,.033,.075),.88)
gold=material('Latón dorado',(.53,.32,.09),.40,.72,'gold')
steel=material('Acero',(.24,.27,.30),.43,.78,'steel')
sdeep=material('Acero oscuro',(.095,.11,.13),.48,.72,'steel')
leather=material('Cuero',(.15,.066,.029),.70,0,'leather')
hide=material('Cuero claro',(.25,.12,.052),.73,0,'leather')
dark=material('Cuero oscuro',(.064,.029,.014),.74,0,'leather')
flax=material('Lino',(.37,.29,.18),.91)
brown=material('Lana parda',(.105,.077,.044),.91)
thread=material('Hilo',(.40,.27,.115),.88)
skin=material('Piel',(.43,.24,.14),.72,0,'skin')
hair=material('Cabello',(.058,.031,.016),.82,0,'hair')
eye=material('Ojos',(.48,.44,.35),.45,0,'eye')
iris=material('Iris',(.055,.073,.057),.34,0,'eye')
mail=material('Malla',(.18,.20,.21),.49,.78,'mail')

def put(ob,m,smooth=True):
    ob.data.materials.append(m)
    if ob.type=='MESH':
        for p in ob.data.polygons: p.use_smooth=smooth
    groups.setdefault(group,[]).append(ob)
    return ob
def mesh(name,v,f,m,smooth=True):
    data=bpy.data.meshes.new(name); data.from_pydata(v,[],f); data.update()
    ob=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(ob)
    return put(ob,m,smooth)
def ell(name,c,r,m,seg=16,rings=10,rot=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=rings,location=c)
    o=bpy.context.object; o.name=name; o.scale=r
    if rot: o.rotation_euler=rot
    return put(o,m)
def tube(name,pts,r,m,n=7,closed=False):
    pts=[Vector(p) for p in pts]; v=[]; f=[]
    for i,p in enumerate(pts):
        d=((pts[(i+1)%len(pts)]-pts[(i-1)%len(pts)]) if closed else
           pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]).normalized()
        u=d.cross(Vector((0,1,0)) if abs(d.y)<.9 else Vector((1,0,0))).normalized()
        w=d.cross(u).normalized(); rad=r[i] if isinstance(r,(list,tuple)) else r
        for j in range(n): v.append(tuple(p+rad*(u*cos(2*pi*j/n)+w*sin(2*pi*j/n))))
    for i in range(len(pts) if closed else len(pts)-1):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,((i+1)%len(pts))*n+(j+1)%n,((i+1)%len(pts))*n+j))
    if not closed: f.extend([tuple(reversed(range(n))),tuple((len(pts)-1)*n+j for j in range(n))])
    return mesh(name,v,f,m)
def loft(name,rows,m,n=24,w=0):
    v=[];f=[]
    for k,(z,x,y,rx,ry) in enumerate(rows):
        for j in range(n):
            a=2*pi*j/n; q=1+w*(.6*sin(5*a+1.7*k)+.4*sin(9*a-1.2*k))
            v.append((x+rx*cos(a)*q,y+ry*sin(a)*q,z))
    for k in range(len(rows)-1):
        for j in range(n): f.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
    f.extend([tuple(reversed(range(n))),tuple((len(rows)-1)*n+j for j in range(n))])
    return mesh(name,v,f,m)
def ring(z,x,y,rx,ry,m,r=.004):
    tube('Borde',[(x+rx*cos(2*pi*j/32),y+ry*sin(2*pi*j/32),z) for j in range(32)],r,m,6,True)
def sheet(name,rows,m):
    n=len(rows[0]);v=[p for row in rows for p in row]
    f=[(k*n+j,k*n+j+1,(k+1)*n+j+1,(k+1)*n+j) for k in range(len(rows)-1) for j in range(n-1)]
    return mesh(name,v,f,m)
def smooth(pts,steps=3):
    p=[Vector(a) for a in pts];out=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(i+2,len(p)-1)]
        for j in range(steps):
            t=j/steps
            out.append(tuple(.5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t)))
    return out+[tuple(p[-1])]
def box(name,c,d,m,bevel=.012):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c);o=bpy.context.object;o.name=name;o.scale=d
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=o.modifiers.new('Bisel','BEVEL');mod.width=bevel;mod.segments=3
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return put(o,m,False)
def limb(name,a,b,profile,m,wr=0):
    a=Vector(a);b=Vector(b);axis=(b-a).normalized()
    u=axis.cross(Vector((0,1,0))).normalized();v=axis.cross(u).normalized()
    vs=[];fs=[];n=18
    for t,r in profile:
        c=a.lerp(b,t)
        for j in range(n):
            q=2*pi*j/n; f=1+wr*(sin(5*q+8*t)*.6+sin(9*q-5*t)*.4)
            vs.append(tuple(c+r*f*(u*cos(q)+v*sin(q))))
    for k in range(len(profile)-1):
        for j in range(n):fs.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
    fs.extend([tuple(reversed(range(n))),tuple((len(profile)-1)*n+j for j in range(n))])
    return mesh(name,vs,fs,m)
def fy(x,z):
    profile=[(.68,.234,.137),(.72,.226,.138),(.84,.206,.125),(.97,.181,.119),
      (1.08,.177,.119),(1.23,.215,.136),(1.37,.229,.131),(1.43,.15,.10)]
    i=next((i for i in range(len(profile)-1) if z<=profile[i+1][0]),len(profile)-2)
    a,b=profile[i],profile[i+1];t=max(0,min(1,(z-a[0])/(b[0]-a[0])))
    rx=a[1]*(1-t)+b[1]*t;ry=a[2]*(1-t)+b[2]*t
    return -ry*sqrt(max(.015,1-(x/rx)**2))
def lion(cx,cy,cz,scale=1):
    # Heraldic relief, expressed in the local X/Z plane.
    def pt(x,z):return (cx+x*scale,cy,cz+z*scale)
    def shape(n,coords):mesh(n,[pt(x,z) for x,z in coords],[tuple(range(len(coords)))],gold,False)
    def stroke(coords,r):
        tube('León bordado',[pt(x,z) for x,z in coords],[a*scale for a in r],gold,6)
    shape('León torso',[(-.023,.044),(.009,.047),(.028,.015),(.019,-.007),(.029,-.029),(.016,-.044),(-.005,-.039),(-.021,-.009)])
    shape('León melena',[(-.018,.08),(-.027,.092),(-.035,.082),(-.048,.082),(-.048,.067),(-.064,.061),(-.058,.051),(-.045,.049),(-.049,.039),(-.035,.032),(-.033,.018),(-.019,.032),(.006,.048),(.001,.068)])
    stroke([(-.022,.039),(-.048,.031),(-.063,.054),(-.074,.06)],[.009,.008,.005,.003])
    stroke([(-.017,.013),(-.043,-.009),(-.065,.009),(-.074,.009)],[.008,.007,.005,.003])
    stroke([(-.006,-.034),(-.027,-.054),(-.048,-.054),(-.056,-.061)],[.012,.008,.006,.003])
    stroke([(.014,-.037),(.038,-.06),(.026,-.081),(.047,-.083)],[.012,.009,.006,.003])
    stroke([(.023,-.012),(.05,-.002),(.062,.024),(.055,.045),(.044,.04),(.045,.028)],[.006,.006,.005,.005,.004,.002])

    if scale>0:
        # Engraved locks, muzzle and eye in the relief.
        for k in range(4):
            pts=[(-.025+k*.006,.075),(-.031+k*.006,.061),(-.026+k*.006,.046)]
            tube('Melena grabada',[pt(x,z) for x,z in pts],.0017*scale,hide,5)
        ell('Ojo del león',pt(-.043,.071),(.0028*scale,.002*scale,.0028*scale),dark,8,5)
        shape('Oreja del león',[(-.031,.078),(-.036,.089),(-.023,.085)])
        stroke([(-.056,.053),(-.064,.046),(-.068,.049)],[.003,.002,.001])

# Lower body, shaped boots and gathered fabric.
for s in (-1,1):
    x=s*.126;y=.014 if s>0 else -.023
    pm=blue if UNIT=='bal' else (flax if UNIT=='exp' else brown)
    loft('Pantalón',[(.36,x,y,.068,.066),(.42,x,y,.079,.074),(.46,x,y,.075,.074),(.50,x*.97,y,.089,.083),
      (.54,x*.94,y,.087,.081),(.59,x*.89,y,.099,.09),(.67,x*.81,y,.107,.097),(.77,x*.71,y,.108,.10),(.91,x*.65,y,.093,.09)],pm,24,.065)
    for h in (.46,.52,.59):
        tube('Pliegue',smooth([(x-.066,y-.04,h+.012),(x-.025,y-.077,h),(x+.023,y-.077,h-.008),(x+.066,y-.04,h+.002)]),.0035,pm,6)
    boot=steel if UNIT in ('gua','cle') else leather
    loft('Bota',[(.035,x,y,.066,.071),(.11,x,y,.06,.062),(.18,x,y,.063,.063),(.25,x,y,.071,.07),(.33,x,y,.078,.074),(.40,x,y,.083,.078)],boot,24,.032)
    loft('Pie',[(.008,x,y-.064,.076,.141),(.027,x,y-.064,.077,.145),(.052,x,y-.07,.074,.141),
      (.079,x,y-.066,.071,.134),(.103,x,y-.043,.066,.106),(.134,x,y-.01,.061,.068)],boot,24,.01)
    loft('Suela',[(.002,x,y-.064,.073,.14),(.012,x,y-.064,.079,.146),(.028,x,y-.064,.077,.145)],dark,24)
    ring(.029,x,y-.064,.075,.142,hide,.003)
    if UNIT in ('gua','cle'):
        rows=[]
        for z,w in [(.12,.048),(.21,.055),(.34,.065),(.405,.053)]:
            rows.append([(x+w*(2*j/8-1),y-.067-.017*sin(pi*j/8),z) for j in range(9)])
        sheet('Greba',rows,steel);tube('Nervio',[(x,y-.087,z) for z in (.13,.22,.34,.40)],.004,gold)
    else:
        loft('Puño bota',[(.351,x,y,.087,.082),(.37,x,y,.093,.086),(.429,x,y,.089,.084)],hide,24,.025)
        ring(.421,x,y,.088,.083,dark,.003)
        for z in (.15,.21,.28):
            tube('Arruga cuero',smooth([(x-.057,y-.04,z+.009),(x-.02,y-.064,z),(x+.03,y-.065,z-.006),(x+.06,y-.038,z+.006)]),.003,hide,6)

# Layered tunic and shaped torso.
loft('Túnica interior',[(.68,0,0,.234,.137),(.72,0,0,.226,.138),(.84,0,0,.206,.125),
    (.97,0,0,.181,.119),(1.08,0,0,.177,.119),(1.23,0,0,.215,.136),(1.37,0,0,.229,.131),(1.43,0,0,.15,.10)],flax if UNIT!='gua' else mail,28,.025)
for s in (-1,1):
    for k in range(4):
        x=s*(.025+k*.044)
        tube('Costura acolchada',[(x,fy(x,.70)-.026,.70),(x-s*.035,fy(x-s*.035,.76)-.03,.76),
            (x-s*.07,fy(x-s*.07,.82)-.03,.82)],.002,thread,5)
# Outer cloth wraps the shoulders beneath the front panels.
loft('Cuerpo de la sobrevesta',[(1.025,0,0,.186,.13),(1.10,0,0,.187,.131),
    (1.23,0,0,.224,.148),(1.37,0,0,.238,.143),(1.435,0,0,.155,.11),(1.45,0,0,.092,.081)],blue,32,.018)
# Surcoat, front and back with bound split hem.
for side in (-1,1):
    rows=[]
    for z,inn,out in [(.75,.025,.209),(.82,.024,.21),(.96,.014,.18),(1.07,0,.174),(1.24,0,.205),(1.39,0,.185)]:
        rows.append([(side*(inn+(out-inn)*j/8),fy(side*(inn+(out-inn)*j/8),z)-.029-.002*sin(j*1.9+z*4),z) for j in range(9)])
    sheet('Sobrevesta',rows,blue)
    tube('Ribete', [r[0] for r in rows[:3]],.0045,gold,6);tube('Dobladillo',rows[0],.005,gold,6)
    if UNIT in ('lan','bal'):
        for z in (.80,.88,1.12,1.21,1.30,1.37):
            for x in (.052,.115,.173):
                if x<.17 or z>1.1:
                    ell('Remache',(side*x,fy(side*x,z)-.033,z),(.005,.0035,.005),gold if UNIT=='lan' else steel,10,6)
# back cloth
loft('Espalda túnica',[(.76,0,.012,.217,.128),(.95,0,.006,.184,.118),(1.09,0,.008,.18,.12),(1.27,0,.006,.216,.132),(1.40,0,.006,.18,.11)],blue,24,.02)
if UNIT in ('lan','exp'):
    for s in (-1,1):
        rows=[]
        for z,a,b in [(.84,.13,.205),(1.00,.11,.18),(1.15,.135,.20),(1.30,.15,.218),(1.40,.13,.19)]:
            rows.append([(s*(a+(b-a)*j/4),fy(s*(a+(b-a)*j/4),z)-.038,z) for j in range(5)])
        sheet('Panel de cuero',rows,leather);tube('Borde cuero',[r[0] for r in rows],.004,hide)
        for z in (1.08,1.17,1.26,1.35):
            x=s*.17;ell('Clavo',(x,fy(x,z)-.026,z),(.006,.004,.006),gold,10,6)
if UNIT=='bal':
    for z in (1.09,1.17,1.25,1.33):
        for x in (-.13,-.065,0,.065,.13):
            ell('Remache de la brigantina',(x,fy(x,z)-.021,z),(.006,.004,.006),steel,10,6)
lion(0,-.183,1.255,.76)
# Belt and pouch.
loft('Cinturón',[(.958,0,0,.209,.178),(.97,0,0,.211,.181),(1.025,0,0,.207,.176)],leather,32)
ring(.97,0,0,.211,.181,hide,.0035)
tube('Hebilla',[(-.041,-.19,.962),(.041,-.19,.962),(.041,-.19,1.03),(-.041,-.19,1.03)],.007,gold,8,True)
tube('Pasador',[(0,-.20,.965),(0,-.20,1.026)],.004,gold)
box('Bolsa',(-.16,-.16,.936),(.111,.072,.13),leather,.018)
box('Tapa bolsa',(-.16,-.195,.961),(.11,.022,.065),hide,.013)
ell('Broche',(-.16,-.211,.94),(.008,.004,.008),gold,10,6)
# Unit-specific secondary pieces and cloak.
if UNIT in ('gua','cle','exp'):
    rows=[]
    for k in range(13):
        t=k/12;row=[]
        for j in range(31):
            a=-.12+(pi+.24)*j/30; wav=(.016+.024*t)*sin(9*a+1.2*t)+.006*sin(17*a-2*t)
            row.append(((.23+.12*t+wav)*cos(a),(.14+.055*t+wav)*sin(a)+.025+.045*t,1.43-.86*t-.032*t*t*sin(3*a+.6)))
        rows.append(row)
    sheet('Capa',rows,blue)
    for j in (0,30):tube('Ribete capa',[r[j] for r in rows],.005,gold)
    tube('Borde capa',rows[-1],.0055,gold)
    for k in range(2):
        rr=[]
        for t in (0,.33,.67,1):
            rr.append([(u*(.19+.01*k),.16+.028*k+.023*(1-u*u)+.007*sin(pi*t),1.46-.065*k-.065*(1-u*u)-.02*t) for u in [2*j/16-1 for j in range(17)]])
        sheet('Pliegue de capa',rr,blue)
if UNIT=='cle':
    # Hood shell, mantle and book.
    rr=[]
    for k in range(11):
        t=k/10; fac=.98*sqrt(max(.0001,1-t**4))+.02;row=[]
        for j in range(33):
            a=2*pi*j/32
            row.append((.13*fac*(1+.08*sin(pi*t))*cos(a)*(1-.1*max(0,sin(a))),
              (-.084-.026*max(0,sin(a))+.022*max(0,-sin(a)))*(1-t)+.16*t+.007*sin(5*a)*sin(pi*t),
              1.603+.148*fac*(1+.08*sin(pi*t))*sin(a)+.012*fac*max(0,sin(a))**10))
        rr.append(row)
    sheet('Capucha',rr,blue);tube('Borde capucha',rr[0][:-1],.005,gold,7,True)
    box('Libro',(.175,-.11,.915),(.105,.05,.145),leather,.01)
    box('Páginas',(.175,-.137,.915),(.09,.012,.121),flax,.005)
    box('Cubierta',(.175,-.147,.915),(.106,.012,.144),dark,.008)
    tube('Cruz libro',[(.175,-.156,.88),(.175,-.156,.95)],.004,gold)
    tube('Cruz libro',[(.152,-.156,.927),(.198,-.156,.927)],.004,gold)
if UNIT in ('cle','exp','gua'):
    rr=[]
    for k in range(5):
        t=k/4
        rr.append([((.11+(.11 if UNIT=='gua' else .19)*t)*cos(a),
                    (.095+(.053 if UNIT=='gua' else .073)*t)*sin(a),
                    1.487-(.085 if UNIT=='gua' else .155)*t*t+.012*cos(4*a)*t)
                   for a in [2*pi*j/40 for j in range(41)]])
    sheet('Manto de hombros',rr,blue if UNIT!='gua' else steel)
    tube('Ribete manto',rr[-1][:-1],.0055,gold,7,True)
    for s in (-1,1):ell('Fíbula',(s*.102,-.14,1.405),(.025,.012,.025),gold,16,9)
if UNIT=='bal':
    rr=[]
    for t in (0,.33,.67,1):
        rr.append([((.082+.055*t)*cos(a),(.073+.057*t)*sin(a),1.488-.065*t)
            for a in [2*pi*j/32 for j in range(33)]])
    sheet('Gorguera de acero',rr,steel)
    tube('Borde gorguera',rr[-1][:-1],.004,sdeep,6,True)
if UNIT=='exp':
    tube('Correa diagonal',smooth([(-.17,-.073,1.42),(-.10,-.145,1.32),(0,-.15,1.19),(.14,-.12,1.04),(.19,-.06,1.00)]),.012,leather,8)
    # Hat with turned brim and feather.
# Anatomical head from MakeHuman, CC0 1.0.
# https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md
HEAD_DATA = (
    'c-m~eTej_}t}I%i+@~QP0?M-6`MmY7!UZcLL?834pUgF!cDF(3t%(2q-~aue@_$Nmpa0!|*`<vC?Ej2i*Z#l%#kJ}K*V_E9wc@<y'
    'Bd)Ezzf0YlZsT2j#ih}8mmBVK|E`U>bX)8EwHDW$Z_-PhxbOT&-&@wa*73~q(D=QQ*A^}fi$@mzTyLf0n#G6PsJiAgu1)8M8?SZ#'
    'obPyMTV2<7!+oWG*Uq1KZ7kl`Vp(kJ_k3Y7$B5snt?9mj_w@dK-r7sod}CQgtXOgV+%o)J$LEzjbQ?c?xWyxL#b(DN`-n^KdL*ti'
    '!;4H^a>En*`u1n7u9utxo6zF6<ujj%N7mS%b8Y8(4Zg^?mTRtj$+mwUIrB}<^5T&peQWlWONndU<Kw2S+ydt#zqLGXIdU!e%oeZd'
    'RbSUB(Zl1*z3E*>#cTE%@7Z^*Sa1BjZ_8I(5(nPqD}HX|&$Z5L1-H$76<!-ymOAuvg_|&UtY+?yRSIng=BiUtWOMLU;+pB}+T`YO'
    '7gE^U<ccl)oEEzIrsC*vsSTd3)@=VA^Hr*+R>7Ivp{UNWwNz9Pzdd8~8sDTYt}|Yw_|T<BWmNEzbL!g0dc`3>yTc!=y-BG!UZm<8'
    'w_uI<fa?74O5x*j^~ztf&D&<E#nrUTwLmSdiAT1jFQ^4;IUy)gQ*}wxuFwtDny#5c(;8Hm4tbqx(H=mt>ul9NscGZ)cF6_n#s!0V'
    'tH$G6+vGLe*YujkbzW_UQZYT!j7r}^E0(557Ha4nT5+4@YEtV@Y7VJITQVdTlCp~Kn|daW`N|zy+=LpB^u6*nd;t`|tok+I6269O'
    'BcI5lwFeZ3p2#idqIj!%q+YUws2tU+52s}Mj8_?5_sv1c#C=0Q=c`g^7u1wAwDV-uZ~<oSPj8JHx_|36XXn?o^XmM%@5`slqP3<2'
    '6sLT;_Mpz;{Ji)*mwv0#062JaRnzC0thwP(rbWQd)eYmSy&HwP&pZsaNi>hEfNLdIWmEWuQNZ9A-P5jXI3fk|HB0~dz`18^>oDo('
    'a};qOG=Q}!jY&njYdAl$Os!hwX^r=vU5_+c@)_H6EV<U?xK?yH;A<7>u!%J}$1RSQ_f$CY2;oqrcCf8?8PEXo?QD$o;}bp}htX*|'
    '*I<>U*v}_yT&vJ<E1#*OjB9P@N$5Hy_&sSqlheUtzFq1_`gCJsB}V6zXj$U(iu^EZ{5*sElW$VD;SzlgSqrQ1InK+)&kY&uV`u3N'
    'Z<w@NbH%U==Q~4c<>MG-bGQB1OS5C3aSi$*eIqL{PrE@0<ZD{zB`jttxXLGXSd!HGpHuo>gR6hsHeQ<i0Oyv=0G*?VEqB^U`F(|w'
    'Lci6d#L9+k+U~S5`Z*jRJ0VUe4%fDp0cqGPoULuLp=H3;-)GZcEPCG8cnwN(=I?EM!h!)R^0tcNt>YTSdu}dtfpcfa>j~vI<+GQ%'
    'agBEQXe?a|SNUASNmx3urQr%KLS4GjJg!*{>8mBL#h2eFHiUQg*UqK*bBj3TI1B#%`TQMHuzvmw&*k_H@1Kol`ZLe^bBzx?#@Buy'
    '0!^ip-08Ag9OPpwWSa(6bPqjz^rFJrO=qiw`AKK%{2R?re93Gw*ynW^DTh@)YE{<^-qz7mAz?!%)CTR(jvYT%L!SQqQ+xuY!PCmn'
    '$P~tl{P3gsIxI;=oLTrP15WK+&|q=_&Xs{n*l-_H*LWqi<XH4S25oLS0Db;HT={s#rO4r&K3W4<)|Fv$m4gNgGo^u#!=bQmB10g{'
    '<dtd`DtIpWrbiV~1&0id)WNf1=i*J8-g1nB51(8}xfG)zxSmTn2iKx-Pmwf{)wKzScKi2=XT4S){TiY?BE&qdjZ_9Kh?N-!&O`r7'
    '`d7HQz7+}{+la5~5Rjg>(NY_R3D2V~{kjXh2_2{tChFK@V}8%^#8&2kam7hrnBhk|DJm<ITk@$-Kd-g_hPX3w343Rv<ap$aj6);O'
    '(lWk+CF(PNO$n)E)**1c;kI;>d@3bXzx$fxyKbX(tMLUb1OL|j^<w=x7CO4M(yfej+$|%QK|8g++v<2cA(}Vnv#mpDOgkOZw_~@p'
    'qa9y&79|u@n*0;k!HpQ<eT=T%9!z;mk7IaZ8tH=pWp_>=6!Ff30q1cJ1pX}@V}=s5hfz7Mx}NFAXZHBKHc~TnsgerEGM!asbY@(8'
    'KV6#e=4kG<DhF{ObeRot`jTIHeMMXgUA~^Xs0rZ#nuHeN#~kr#bCe8|aBZ*96(fDo0)Nwrhac{ldO61)mU~5B)0;f9<4T6*KE^OU'
    'Ez+nwap&(L2$=!0N|WBgxj09AXXHx(+M#`_%>A|4(4BDvjz~+d(hnV9Y<R-4JdKS3S)??*WY97gv(&mn%$1ZqkuMkPJH+Sbq&&}8'
    'IW<uHoD|Rz3G8Pr2<sIUA8!bI)8S=|N0bY$O&rE0S71~u3i7<(rT&fKA95r!)4X1A^k;GUeiY<$Tws1nsL*3$o30^*n8>XhYp=t&'
    '5Y61*`F^kV=fL61kFJSr{i3yWmPV{qdt6Y1%_!^d`ZqrAEZ}$T2vV9+dD!-C=@F^ac+4pKjAt%on?_+W(0UJ1@HBf!8_mdc`0=-X'
    'Ove$#kSy(4nMVJ!LF)8rM`<u>`n>DouV;#2FbePyukUUAo1Fi=mGf!Jza6>ljN0S(_H(vlN3VC?;=cOhs@6}lo<GZOlvyhMRf}t~'
    'iZ<xTN0@wGas9Zst;XBUk}-p0GwWyR?=4jhD^pA%`QA(BFzFH<(f=-;KujOpsEfa?JTkE)-SD#9KX2(cRvB|UPiOruwYu8BUc0wP'
    'i+Q8l5Kcfk)MrC*9QvoAJ!?A6sMhP}znr)&PlMx&eZ*~DUX;V2jVt~4w_e|?Fd7Zv?QYL5UYG2<rDvY1cvmD^<C=1QN9f`VIehav'
    'QcofGFby@Q#{$BAncm>_D3W#ran~fE79x+xnH6IOSZ;wg#NTIy7<Ki0$N07LK)4L~Yq)C^CV6$Gpr+&-Vf!v=0BKTt2<dT|r1+Qs'
    '_Nojiugx2mhADSAHYsikq0{m0;&`Q=WoBr=#j>qcX28`ZQkF}nZ=%MCC~e9TAN>-a-FhStU1I7R-eZGx?3q72?o`EZ#euM)obfDB'
    '>BkZ2aaeS0XN4_m>&qCO(~=np=(nR7K11Cz8(WZuK87TG_pF{CJ-u)#_NH&`+x5Wl$cW(bMBn2IPa@LL$C$}bY~}~Tm%FZNrl5E!'
    'LaOuGkEa2ZG{Wy6indHXP3@o9jaD*4J)sy2oRFT6WIAt$nI0t*IIF`PAj{NNes^aw44KoOY1*@Kc*_-$(>dMpLS|*MC9(j$Jvo|5'
    '7i+?evh>Qh%n^e|id{}w2%XzXQ&zZV5quuyl#!jo#q;-)9yU7`Y3HlKu3Kb*dM1IOXKjU-+4mbGei6_o*3z-ce4WS(3*b-Y3m>_0'
    'rDom>lIwBsjvn2aYr>_tD?*0+nn)6y*gd@z2-uE1S=X5>oxX46lDnmGMULjIb;RC1!-zt$v=-sOiT7St!y=`4BFuljr=Yxc?C0N?'
    'xKaKmb$jMZz|*$y@_JEtbaeXWX^UTr+Na(D>z3i^HMuxU6+e_;I~?{iLc%ul)$7DTn~{P%dPdibW*2p?7Wz?^dVX%&dE9zzJ1up*'
    'V9zTRr?y9puBTUJ6ybYFv4_$Gb@KRGNJO7cT72?ocF2*A^l18K+?U#=4<<@tQ{)#|=bO|>RGkPtpSb8jS%q9!D%Hx<9#Yuz98Bav'
    '@BeTTq?88LBkBmpCg#~Hohh3MrIgpW+402UPgZ==2ZZEgIe-r=(Noj5?7ZDf|C_AsRvtagkHcX}89p11XfcZIeP-}8r@c<<J+vdu'
    '0^TzGl=E{L*)8hn*tp|Yr@p1MBDH&54}Ey6_&INo^4uQd0Y!x0{O367mZ#QPx!V>c|Nc~)7+Cm#Hp<#?qqP_m*Ob=kboL=XxoH!Z'
    'HbkqZ7)&WRsEOCeP{>h3JdbSuh>u5k?tDN^<Ak^Dc$Ex;j{sqf8@AN4N^N)*3q#*6GZcDFBzsy>FUt2TP=awOcg?ul=su|FIt<jr'
    'ci6lmk-1(xrY-V_?Wud$fi<zP$t_bha7J!m_C3;~9+nC%k|cF!vGQ0uq%OX#zBOVwOAviCEYy>eKQ9JF4TIIQm{%yM3-%=g4C8G!'
    'aGZwTT{W#54w!8%@R3y|!{fuU@yIsois<OM2}PwlS<H+0bDZB**00jHnXy={%Cc5x;mX3;SgOfti}!7==F^SAf>)T1I@GIGoeA~`'
    'yhhDEttz68a9L{B>?+IeyM}hECdc$RjVy8+*F~A-!q$oKFpp7ance0QDDYkK?4w3_j}<h%5*TLNd8|TYySDEv6rVX@bJ9`SwB3tl'
    'Go7_12LhhJs~UI=CRKwh*>|4cTn~IhKC|Ik?;)Kn^8~x{XvM2kl}@ba)Nxs~nhFoj?;1WKm(1kn|2+%FBu8&p%?zD)gN;D9$@9ps'
    'EA-d8=a+9P({A&xQd}-0f!CD1s<Wy0;5&ThTe2>|zJwaWdCjb9`b_Zm5cuNRVzdhDc5&99gIT94SR*7b^+)xxek%7z#ppfTW|1PK'
    '#cG=4JyacvXO^eFh?>YopNeJ1jzzc)VX2mNkF=eU;jdZzHQB8iDeF2~>JKgp+8|DpntF%%;IOSnm1VJktAYw?t*Jh`UK3xpYu;Cx'
    'R*Ds?=}lL*{cT8#WjtR?kxKe@_L#JqDv&#iU3ffQ_ChgRe|?kuhWVC}&NE9c8FIVZLj_tE@XkJR*RiuxN$u*{#S-7(S)gG}^Q<(!'
    'p=a)Wut*l$@TkDNR>CK@>`AQymE+sz5YNmj>?#ST!?GdmTw@J;;_EW63a|UhAC$42j*5il{W^Sk3er&RyWk5_rW=2+4n8yAg*Cu!'
    'c$eqv*u}dBc2*HvZB41|_WR}PhO&)4*#C%13$Md6&rw^UI4m6I-15dnL7T4i6nEChwnbQJ!}2I>bp+vBDzdIJHpI`fNwk;!(<pTd'
    'DS01T_^>8Y0=2SN4P|Fb=h_zi{2K0E?a#FiYl;1-PabC?*>qk0IL+C>GuR)3sQxI+_SgHKvC_A?l)8#m2=2wmQVjAjHxU^6L6UNJ'
    '0lyaeTBC76e&G&<S+mEmESht)s@66CNi<<}q2~E0T8~J6pGR8Sw6dva<64pTPzIgyNO{#Kg7n{o%0k95V{{K1)odm?IvvzF-se8g'
    'YfPL(_rVdG{x>;tTzRPAHhvNl9k=|Zj?mLqqnkV(?&z4XENz=N#$D6|kMBhXr1P+6kWGhxm*mJELFXmPb@~{UF<FOA4Bes^98#K@'
    '@`EYqI6f)sP*Zb217sW9X2E_!dAF6_#5BvZ#xbZ_i&epX#=e(k&ozeE@#;67okygys)u)(8O$?;hUOcY&aCubYlMs^mdYFrPo#x|'
    'cYgP8e(9c*@PKl?ihQx}MUG5L%tm9O8P?S^upRXMFkNzf^f?RkY;m9Ud?s~KU+~lZG?0boTB7?kw>dOWiAka?qivYQpT7=h_)&gy'
    '2nfB*e}2)!Jt)~p#8HXc%@op~BLi*xbaouuGyd_>=)OJXOchsTZ(cW(qcgYh5F(rHw){DCeLUe`XEy>m$BsxnjqIJJNrYUPzA@`R'
    '@zJC4zcd}reOyZACxy?*u(s!rvW5U1XP;tB^&H+(&HSz{HsnOP<$T!F;6RmGkp<}XWOCb^DYf>~BsJm`p0ki?4<)&9ZKaLaJWdQK'
    '^4bv|ws2xsmd$?;M#1UL4vdn|bnIqk&RAJ(lgjK*KcxThVvDKk6aLf6kgj*83lX0z`>k2y1=iE0*cgh(wKX$!H-3U7+v!{k%|37m'
    '(?hMSw?pg9$2;HiXP(bimhg?U4`F7{OFnrGO)5dKGcPu&Hw*1j2DmCMd3_8Y`lZ<wLz|fST_(22AE*8P4H7^tlj)=N*GcmqfiJYZ'
    'Y3q&q2&=hM3_JB@=`CL`ABLmv=>Zpd!1SXmd&8ZLAI!Go;L_M=gc&d&&#a9v_RC_AGsVWC3xu9!{moA42usd*!I6G?Q=+r|#(}N0'
    'KY5m0u7i@vgQXVx!AxKJSZb*rf86(5M8(!eLi*U-jP&qbP|5wz9zs1@I=x1<S|WE`pN8p<8u3Px@12x*TMzKHmQ#MV*$IgATc0|I'
    'i~@29HCyE>8w`#g3%#1#I5}F=s4ue7(VX*o_`U8qw^lSQy5U)*v~hY1)tGBSvVDSu*$}Dv_;pL$Qs8H&m($n+HX;OieQ@V-MMdeB'
    '%w!vQU*C9_EG=scm~Kb;(}a#7A$=c{ix!c}d>Y_cUO@Nt&CdLGx`#)y$NoEZwhNLiJIBrjb5|7^_VFYD#!qMGiEnc|x2CUPp)wjY'
    '_NJn*t*)K}ckJRq`83l-wRG-goXwkZ%ffTzY(k{%>l08hRg016R-Y*lHv4tlmu}Hbw$Zf?H`vo><s(~U%(IQuG!Q)_7g1soB9Buj'
    'zT<9>EXht@i)yHO?xvJZ$A?+{d0fY<rPptgrr5FmY$jbV9Nes&p9s7D%#+ouc-H-=q5mj=+)R!#pcvFz7DYPS))tmRRl&+Ot~+KL'
    '4)V-}r$%y=S<-V@%*CMy*3!AL$}q{ojcrqD!P3!{wQD#`C5LH^NfaKxlH&?T@yNJLgh~6SFAE=?;Ub0mnC$wuSlFb~QL>NeZ#~UI'
    'HjcNDNklfWvJJwNm`qVagG3f55H+!Nx~8|$4B5VkQ*<oB`kV7w6pzQ1a-@?^3>qt#ZAO({<7iSS`Ht)exycL^(jPCD3-74@dQL?)'
    'riD5S7c-x!8Tz{?eUEIZX|x7ksqlo}^BHfb@1#h-<4@1xBiqt5OIC8c9L*QcJXh0HdU(qhB;kEp{qoQK=Ar-Q_<W-}ms!f|&-|y3'
    't*;O+cdntjdnA_nOB>C6-0c?(+ufha7H-=S_w;wfdhotzp}8;!IV3)KEly_5>L}Y3Cvt<M=L~Y;Kng01w+%{q2U=_*7|2N|^c$Ri'
    'e46xpcOJez*a!GUK*zt&#l$}QC~;}OLnpVFE-L(GW#bDRj9DX*GoFFJjwpB5$XSi3I`VNIO<4VCmM1fgZcgNmkK>`ULa2j*W|gyL'
    'i9LX&?<;)fmJlNgXQd;TQ*#=k6$}D(*pHsmQOyc_6vN*y{hvI1w3UuhpSl|Ma=>34^C>AVU5k%<W@T|OJKV+bOb<?I%d?9kHY}Z-'
    'p?9otGE?FhH}!Cv`kn82R{uuqv5MKZ%LdnB(Vug6GuyUsUXHzq)%SNC?@msKptW>lU~te+_EZllG-=(2bE&wq(PCC~(X^bhYHUTV'
    '7?FQ+6^-qtby2M(9E4R}YcPu~t#HRPp<8;!kSLd(|ENRavIVh1@GAnVBXU{7=a;W&*EnwBs}!4I37>994v;l=*jTn>aOo??64F;h'
    '$=}#IG27#PHe7QyiY2TD1X0Owe<sLb1`6t3$C5okVSE?U!z~+WYK174(UHkZd<mSuJ7EM#Ox=fs!8bYlS>o}usp3*YLrM0eBjpl}'
    'Nzpx**)I4B#bZMwXyoD_{kPCerL{--@5`BfEm$c6^qj56p7p2FiUzZr@Cu`!EdquXnj0FTaM1rc;{~0jH8E5w^4le|>7KX}n1LuY'
    'vK_Y;mEX))2}^g~w$u@Lm5OKPNM2#dO3$1b%S~R2bj_1nCP>GLnGq;GBZJP{!i1N1lpF5pZS+94cV)~l_$G1R{^`{(y)a09dXX9)'
    'xBK5(N^4v!1YiCpmhUZi1I5_q1?bHd6u?UY$|yUqQAbeJScz@3M~i6(Q|_`&p`Z-3ino73i)u_soD-lKr7<;97t<d*#}FpQC<jjV'
    'c4=1MoyN`ylJpEpK)Yl9qhtxmjROE<Zw$6%gvexd3;DT@&YzCX8&tr_u1}SrzbVtce@0k2D1ZK}%4;)02(j*x?TL-kqhp5_c~T&p'
    'dLfM1MOezpE4IhNODZG%O*hSZ!B6s^0g>n;>lZsAb8SEEOV?m){tfbYgfxzY$r?Mup+2JBuI^_H5|-5v5KH0SSrKT?unH}k((fSI'
    'e<}k<C0Z}iAU>^C_%1m;xuKbQ;re^xj$yDNke}{%=kz(27_|V)uB{U&)c-<fv3Qj-js?D>v$6OIaI*f3Y$v+hG^&3r|92&(i~BP%'
    'dcvHzv^*|pH9Bgi7h7l`4yk`3zzlKaWB!?@vsuDP>dKs+n5Dvkwz#&Q2`qRN*I)Ur<;HY+(Ji8m`^=mZKd%`PaHx^Qx;l^8|Ai}v'
    '(qYbA-pc#;Z5|KIe#~)u(ZAnX{ZDfIgOCXjt$5%A_i{leVk!{ZoDd3U55M*7EP>=(9NR>YxlrDD<=d9yg@(oTl&BM6{ujfyXc^Fj'
    '`hD)5=tM?JGh)|0iIGd}WWtE`?~@$MS4%<<^c`2wmQl5j?fRjg-b6oT$-bsrhx-C380p%d7OQU|90+2TupD2h?Yo39FLI+-X~dAy'
    'd|D;(SKr7gyDFA3_7$f>8gMpDRDG>l-*l?7e{;scupX1QmK{^WvCQ^K_;KgP4}ij_^*<>-E}SBZd1pGqosJQ{k>gZx(2fj#rs;Sy'
    '8mPLycSNQbXOop=9DCM^SruJkWxS37Y>u3#qOGnl%ASF&qb7G<ER1o;cbv@_Dqz?<>lYI?tA+F8_t{#;IA}N6jCnRm-n_+<@a%w|'
    'lq+(4yZ-`&EQbGbVr_-`t8l&i84TXL#ia#=5Sc8Wad0i#(T+erFoEA*243MTWj)e$WbZy{S^^e~+XWq6Y@ds<qRJ$HcYK=n;sd<l'
    '-#LH&J>K(x7X;WXg!PEN;{0)wm64%|L~DZ8-N5I+$P%GKlDH&ogn-S^PSq0^tHi17F$a1sC4lGc?f7&C?(rA4;aj_o9;2U*x;T7D'
    '&6U(>Mx(ru?#M}Sq}n@r;BRSDC#rMU(AhyMtBmAqMZ?h3ywbASt}i%licpo@id4y2?)^^<XGhAZWO1}KbTC^FM52rFsAsClJPduy'
    'TFl_+d<3>fE))5M+3bn3(9xbPEec`I3_|<(6>u+)Dr!J@OLN0|3);#&XIV!BfZYVB(tJWWqU`Mv%?X|zZk-4<*Nu&9*)mX@dLe)|'
    'r*e`zCY?Kq-fc-#F4_VP24qrKlwPO^Yj(OTaHu}efzODv^ab!^Z6Je?ooc=qvvrJX?VLZ~VSG4()B>V_W~7BD+p-+`&HYA^JvOu`'
    '*D@APQ;S$Fktpuy%y*bN@^edx^FHIyIBfmM%Flhx|3d3^JWm<WTO9esqcVxr^0gPfb4;mezpx@~{Qm}Ub1%X}>5iS>2_<nGgQ(mB'
    '{zLxZEuDUAi(%g!T)E9hA)UZP(NX{G!1sR9_A#wLc9{JSGa<?Rh7|F+F=L&HdB4*9y$H-s85sf8@ETB?Syi6U9bWklmMIXG5_veT'
    'EX<BCFF&d12p<D=CAw7k+Q^bGf9&iGS8)O?Nh9930TLJ;pV7-rxQKM$Kf|8y`2+g$Jv0K;C&K6+H?8Q~@}mONNefH4!(#gdEPdWN'
    'G=S%vxX0I517OgQyFYuldo3U^E{00YKsTJx=zTrsJuT}+(fiKV!UX@LheE3BrxpCDHd%@A%a57~=z&){*7#zB6Y)PTDioSUu3(nT'
    'dm@W)+jl-A`bK)lpWWi&XR0&*;ZQI=Kw<ni;IcPt;lRw*@%400zM*{NUB3G~aXrRDTgnI=Paj!SpKx^IIQU4PWv)0x7TrhZx7GAD'
    '5wQhUMV4*4BZBq$ncriKQ<Jb0d5+Kh_B&ahbwH~30F3cab}IM8-uhd_?5ZlpFZGr_D~cX9AQSuobP1>cgG_-sGKaD^b1KahOVL|;'
    'y7a{(W<QroZt{1|3mu#F4^qV~$VV1Q2YnDc)qq!KSxCDT3%orV5O+FeEcdlQAv!*c9F9&r$zG9x&#|xLM==i_>f>1SneQ1AfHHi`'
    'aMLZ$Rs-_&*pCSc*Q_Cy@^nRfMnDIc$(faiZ)3ijHbA<b!w)4JU>j)B3|Wg`x_5tPKS95oXm>qwve#j#^84XPwdlI^r-U(?pQ)n&'
    'HpLUVXe+7q?e!`zHX)iLeLp2>Cj>BsDiDn%yigkcf?zWN_pOnyr?GEDL_SevuMc3rhy&@cM9=8wUMe_-!(Qzt>l+X;aqLP?0ktqv'
    'dquGLq^&O`QE2?I`xk>>4}_~}(RzJCkf(JjEMkq^|GXFi*`f12aSMVt`zA`*c#M0T4bGN)ygEu~e_KIsZYF}GXT+={YcMBc>deA6'
    'I(8OkBw@tu0-}8jk8Yc1aBC3fBW6U-3l@7<<CAUl9HbLsD_&$FR2q2_3<k~7_H&L{{@93R@-Ui-5ci>FKP^tT?JDOp<EM6*`}yE+'
    'N8|~N<Kx=)#MucCVSK+dpRNc(qo3D|ZOjD22fQ07RvnYLPZudLU;^Ck4k!IX?|_!Cooy_QXuWHbQeh?_C%a!Ju*wtBiMNG0xlp&6'
    'YhvTZ1j9iR3k<724N&V%9S$}}0ln)99);D3eO~J!a2U$pN2)zhvYBdMM99qo$q|A2gG9O>xGFUJUl?YbmM6>*5*Gl-a#X!J(Eu^S'
    'yE1Q{Sop}PUl_%IQ0+0Vuv*UP3g^xEbI)`UHvw+$$O*5-`xbHL+dpve7>#}5;>Et<KuzEINKPS(<KPMWjVm36i@VbO-)lf&_Dt__'
    '+Hs+Ae~s*mtwMPOP+(#oH=;hXU2fOhg}T)k34kd15}jp(3k?@?o2k%B@NFVTW(~Bn7iAeylRYJg-GD~HO-hf^{y>uN1VA5bIwAn='
    'O5DYPln4bW`?ovmIddcIm@P?A*h`AZ#HXg9(iuj|R*r_GOcUB!DuB5}!oHr<@-RPeosHMVU-ZrkzYJcB>{~~FAv)65JJ#38zJW)M'
    'OcJjyMh_6fJmYyhczv!vIwwy_1H5~>DU~$>5tbzQB2ykn&8+zlAY?Z$1bRLlgS-zk8V`uRs3zLLhNpT^qc`gI2@l??!1Is|O*R?j'
    'vQT__Q~uKI;ZffpH1#RB$0qTO<>d0Vf>TgSmL6VDYrJV0)KDjSy<gouCCSji<0-v5Z~M#N;zEan-g`<k%5Z@a#>RtJ>OY-z#~7q6'
    'Q@92)7Fh&tCg6SK8CLd_P1!o!mNjRNh4OgZ?^lJAJ*V-K*^5d;;9<kJXOUDm*8@PmSr#XN<sz(bP0*D^9~d2856zDe?tOtBDDg#&'
    'eE{r=Js+4|@TAr$f7wlpUO|KDPn^({;>hY<2+?fh;(d{6FP3t^RYU{b-s+4vz9%KC0~R?I_P`S-_&9dfR63{jCje4*q6dkCX@Wgx'
    '=loV*i2o+~Zf?pa3z!6M1W@;Ut}!JGjNp|J9aK&ez)#C|vMCXJm%_EPF@YV%I2|*!Oq(=+RtTe>#e4cuaHVH^`ue!xjWD|7@38+W'
    'G3YyU`q?%f32QX>gSbG=TLDX$pwP+TL5-Fjp*+F`39<*wWmcNS7$$o;DJJn`NksGv|L~YjQpj|rV2nk2R;X%rlqW*!hDY!eItW!f'
    '0nXbVjX^<~0fkx;?4+0ZgYN8ipgRRxP{tv&IgZeUQQ7~(SN2K3XgV(a;lU!9CmQx&KYg(yx`FB@_pWoUXVT+-<$3X$<*y~~lb_z;'
    'Wn?aUph<G}koCuJsZ%}HNadyjqV{Fri_H4qk@AR;vL;cXt7<E_lykn7pheTeW1ETBXMjPu2-{$+ng5K=%|Pn+@{HVYP;VmRyOV{@'
    '=y1;o?D@oYH)8a#8z`#}#@3e!!?PZQ045ygSn$gpU|;IDv7uCQf{B<H(@9(B>1PlKyhVr6<)g{|%uX4@wf->u5hFR$(}`~*G<IYU'
    'OUY1h(D+vZ*Jq0Z&j{cY&uLGxIC$IBz%Z5YZk@*!Rxlf#Qq<Alzh3sa{nMg-T-J1I8gC;HME)3K(wk)gqG^T;JdtQEoc+<yl=TW7'
    'oY~uEl_x8#$V^J1Dro?S_)JBW0u3ajnJo#nHVcV5cF$az@VP^vAMOmJg6pU{Jb)|Q)eb&_$8i{&3V_j2`XWMihxVQiN0z=0^fEc='
    'W`OFv*Xkb*8Djz%1(0LQa~ed=_kjUh67pMbV&kvl+4khV798^I(<CsK1T(*&4+<vWA9ix?boxGyL8m<)iblB3PA<%(OzQxSyZvU+'
    '!oL6F8BI9jN1l=b4Bn5E1t(|adm<zw3!Jq%#(`%$Ax23o%2_>!8$UDes6PCOj{2u|{1r>$_kfc8g1^v#Gw9mH@3XaaybNNS>S6O;'
    'z#GxhS21lLS}4myMna%>1Ia^c4}l{A;-m0Wa=^oR6Zl3XeXY<~82VHmNN)R`3Rw?^J!RIQp2zq**~DDuZrOIvp%6mwxAbqkv>*9;'
    'dP>{oelKe0Y(VESf*CAPJd`bPK=ke$wEtTCSP=V!ITLl9e)L(9KYH8-2rS4m=hL)~OoD@g@!0C|mvqw|q)nCtpxyV+wVAb!j=3WC'
    'Z_R|!YJh={ddMfrTH}I*fCENl=Dcv{*n<NI>_ktgfRTAWm#Fa5LpCCJ$DztRZzs#mEqBFsXKK3^!h}N}Q)_FU3VwB#NYSR{5i(pM'
    'PJyI|IJwY9vcB-#Q;zKckD-w8{Qh;S9aKUq=hiQN6-8_RA^2_NfO2=Rw>*3uzw7aUt+&;=*#XdBa*WBSvwa%kiS|T^+&09dS(@#G'
    'RZ&o;{6vXd|G|{T{LAb@oc8mY^`Ff_Kk&?1CgOj1caoPTi30_X&T)phtb6H_KjSuNUhxk4v9_OG<rG;R|C}ls2!Ogg*n3SU2YyD@'
    '5so**lLI!4giGk0lk`D0x7PlGqPWAeEYE^bz<ka>lo;YeJh2k}$8==*Djg}mEKVd<LX>Kr*vwePcUZ>pfa}&D-F2yhbA}RY3Hq6x'
    '=(@+P!hH=Nka9T}x6WCcNP|k--e9Qg0rjLpM03wG0I1OaQa1eMk7Pfz1H^SFcEaseKoJN&NR9}0jz>F21n&rS_U+;KY6QqLXW}}u'
    'Gq-~T%`{mkq2k6U)yi|;Hbv9OnwNdsECIWr5iQM2DymwUq<9KC{05W+JW=@?EgiCZnHtcXF=`qqn4NfV-Vn7VJz<qGMlNyhN1&<S'
    'TJ+Ie*v$-;{C$zVAK=F-4S>v(Jx7`EKan(eFtRui+L7}gPcRDy%cGU_EbRlf2vO-^cFIA5#*w1|Z0AdOEosNAjLCF~c8)B41MH<M'
    '*+CldR|ZBrj~UN`4Wgdg<M=0Y(~1i6$Tif2?_E%0Uqi<)1zw{^#A`c|zALQ-I|X-tIzZWrx)9oobig>4J0`vO#1PPeq4hXrmSn@I'
    'aP4fct$Yu62BnE|YUJ2}yX1-P0<77)1?^7}tC4SSkUT6A!YfmC!^x1Hg%@(7J8*hdHY0R{1^qgVe@mWK+6ZXn`;8!JWXN&Z+do9n'
    'P6k<jS!UYLwVho;mB2u{mR0>mj_jLLgBOtNS#@7H0hv7~60!s6XJ>u#qH*KXL4*CwnG@9VdRfTbW*v)1fzi@Vr;p{M0eW+P7#O+G'
    'wf$zu8u??xotoJ!+a~fT0|+2T&t{J(dtw*Ne2&hL5NnW>I;nW;!UhbaS?9`dl>@B<aEm9bNR^NL*x1~h@$?Df_f|}rCBj^<bYg0c'
    'S*|2YYV5gM?EhZnftx0{CZV?L(_2BFO91-jsdHlZ0AB2Y0A+$tIIMa46EGX>8|Dv~c2i3^ke{-EKL}N7_7^v+3p~A!UrfZ>_b)}c'
    'Wsq{mR$j)ei|ji7f~#K&Uc5=p%dpr<eAE8OtN%1nSbrM#S*8Z`X&$Ow1*w5c+JI(VUhBXdRSGk5vmM-}_CR<LW~ib=_%cgKUvh*N'
    ';BWn@8Z1uiPC{EH<O-V6)K8v=_{b2h?a2N;T|%vKum#l8Exn?~3E@tbi6`^CDbGj+x2Gz|z-R(?CmXwJXQi%Vxb-2q?yNvY=UJAb'
    '8>?zWJgE<&kZ1q_UX#NN#C?EXu%wo+z1a_E?u+cqfO`}BJ@em#BdC>-!im;966zbk&VBxarHCtOQ^^blNU0pNu9N4+2I2P-W59pW'
    'lG8D3j3zcX0Bz5ww-;8rfhH??YMppUUqj|+_j`6*GGeU_gno)3i9&)HB<r<<BaIW8$)`w7zh(7^a%)Bt&4s2OEznuYsV+hSv~FjZ'
    '?v;Gf(NbCG!*D~;$+++f%~<gU>6J8UYVpN4PtPM)*O9uCZ_Xjvg*sZMIeH`T++yuI!@t4ihK&%fW&mryO+`nAt{kUh?+J+HM^4WY'
    'hYd-&<X!5-FuPtP8b0dZ;@cwkd8QDk%d#JA=C_%k7EyN0LNoiU=06^G^7F!JPXdqZ6a!dp4*gZ)bKc>yUthn9^>g9VlCrwe*;<n='
    'H<=1pG;09o**R8TyM7HE?0KY3ZG&L5&!q0ujQ;+!#;U`v#foDhB+ezO+4ZL(&lbV9KtsC{e8V=|ujv1*fAU%j02}AK)3XypBYF4|'
    '1VQ~!Oyyhdw^1l3XFD>)p6slHJ={6f)VEq6v6gRtID0M7BbF`woA$ya%sJ`Bg*LPtBu8SOM6bh0&3Xz49F$sMv3*8S8{y<`u_V00'
    '?9w142^+9xg6y@{e&k_3_=c;HyB)mlE72p@&|)Ie><`4da1r72W+M`FdaGAt*^+i?v1N^=mItPX){@ywf2c+Y^|ld=r9W)M30_LQ'
    'KUjcc{i?)~Q;0tKDu_Bfo4QC7QxM-}QiVAQ!gTI8<fRd?4IHZa7dH1pzy2Vgvhqe^Wr1@gQc?r&k3pW3y|*|y<vO1C!;l9MpUcFc'
    'BTNP)pb2H#O?bKBr^_sIB^6$nhVh_KF}t**uYP!@FX|?fIyCvaw(`bnC{TZT$q8VGp$hi|i*K})fJ>aM{DGuKlR?66VRFX4s4j|P'
    '8fB<NXay+pNGy+``fvx~Vq$nFPzDAudpezqAb<^|eOU;#DQ0JYkl8;hh%LOV+rN|exBZ8cs|8kCLN~{Ge&&qJ7R)ku?8d{;NR}T!'
    'KA)}l$5q{cx$QZV+b8uq8mn>u<(OW!n{6a>*ZAu@055Sp5Nbs5Szw-C4~<F_%RL$ediw6PYivn;*n`PaN-yTDxF*`jSiK4(?Wf8~'
    '4hZydWrO;lg`M#FllfGXPv{cx>_Z##xBceaoD_ZZ194_o4&xTA)&$+?^zoNZ=rYUTTKNYu#U~5KIXA?1%ho|fn*9+5KkUj0kjkEG'
    '`-gOKJkY?R9l%6Xe@G6*tc@nS(Uiqup~}$HcNAlC&qDiEpj3?n+87MTCXk4a^~hHtJSouhpKgra*KaHDBYHx2bT~54h@KF(F~IS*'
    '4hy%r(aFha1*daV5W4jJfK>@Ga-tC+EAxy(SPIG7(M6}`yC4Ik+;?BZ6KoaJ3JFd~OeAc=d;m?zQA~37r)IC)TE}f~)m8liaBCCI'
    'np6JMP~q~Ner1Kh11Dl-slT#nk8<Z7kDmX`NwPUTqnJvJIzDsG@)QdyD-(Z5KdRa)+F}RJ<1#YUhB|3B18vq3kdl48$*Q6zk}~@#'
    'Z_^`j1n~PQ?y*zY3w_4<q%``^wY}?8DE)<lT{$yXD^n12*`HqjzUcKD<hH+Q8LCqh1Rm&R(zXDF&z}CZ{X@hvJ%5bps0HPBOI5E|'
    '0&1+W9ysIGNWn3H3;cApBBqXld4F0>D?yhx=vwPTtWHm10_HMR=@N7K0Pbrhz2#j8z5A$%vCxPU!Kkl22`ojsXgszmzqM)l1l;A8'
    'i`6JWYYo8RzWu9AG+@**oBb3oZuF?0a3T}3m5c-x4qHld7ZDe}J)OyO&3^{XYNlN;OD{tNa7DM|ZD-SU1v6;1WP)c^*}#XKNIXRA'
    'bZkS**#fUW6^m}qpd90C=Yl<em`o1<zAycJ>+Pk1>n9X=^bl#p0Oge(s*`Q+QA#@+J?r{nTY&3ZEYVV#Er-up#yi?d69P_%gi!2N'
    'ou(jjNm%tpl*&0mIbR(0Y~_H90@UH`-|F3jQ3A;OOtmz%^a83ckrtdV(!PN-loO6l@G~!rM`WxC$&L}3{!BfyEa`AyJPD%C(PnCo'
    'p@J607aSkq#6I{EoE~(v9edt|5(t1Qvk>5ntvkjJJl#%b5gH?8GfPm;$%2c_^{0{9nT+_-Vc(0$Nj$O*bq>|Gl6}F~B#JCLi;LuB'
    'l4YSgYV11!cbD*SA_LhT;2E}lO*3RC`}zgy`|ijgx1xMzbmbrOm|h?mNHJS}E+vE&6m!R^KR$Q+OQx_JfF6@9uW$J@F)3ctZFW#}'
    '-UMN!U{*;PK@F|OH<vk5wA|l52De0YnFg=3VJO@aAM)$&!;n^mo1W`W<YF{9d+v>s^a{h(BirPirK^rXjGn34o7sg>7KCM~UeiE>'
    'fhhrN+OPjnA8JTZf*5gJvb?_9kFRjn{ZS@tpauEF)ustb!a)o`)z@@QI_E_~i9V<xA_eJj1nvZ0dNj<xz*$J;dzJtpPaue2i0kaQ'
    'ViaW!NQIer?rhruvE9YN`Rl7rn2(1#WN5a-VkV>~2*gdXLySUb6T+Yy6M0c0JZ|ZFYMe~SMQi8C;h|&j0ant0L|0W=IZl-kNMYin'
    'W~f9Ij)<r)SV>~J5i}8do<`y`z$)KGhAj0S;uAcwC#Kc}gWxS~M5|18g$%NK_O?mmI1@hxw^fqPBoYf$X#+PGXc?r2fXp|tBfoHz'
    'XGeDIT+5(YRgEti^^w!pI>dE{Z+j`%W%XHx0<GoTPqgFWpbUMU^I5&|ST!vFLj_cn`-z`RR*qV9t-)w!g0in4svWnaixeepSRH>T'
    '^jI{qNTT`+tG&pw6k(7*^ekI^#;~>7ELJw7cQar~W#C9As190}-TzH_j%ds_Z<$AP&UI1B6<(0)e6lc?q*^WzeJ>3iS`saG$(f<i'
    'FUx?H%@maJr$xLBau7w)%zlu<K(SC?+xNjtOpnA*e;5jH&=V6nxGP2H>h@1(febs}yUhR*`@D?rQnqD`0Gc?~3FH=;WCG&VWgm#U'
    '$`8IV6V;z9Y-t&Qaz^HeG*Guv9aR#zVI?mGl9(~}slv$ka4!QZ9d&l?{$=a=j}5EeX|~LlECW30{B!B^b;E^=FMco+0EBv*VUdM='
    'W~zFuF5t(LjK%}*WRiSkj`8g7=p;4C)Y13Wtwt+s%c#CH`LG<n(jJf|Qx^v8bjCp}S7ENaKC`Z@j!giP*5uIWOH(}Ley;x%3}$c%'
    '+}I?CrJ2ug0>)-1DN7fQsrizG7nceNP6HT;6PJ02&tpPu_YCDULS|qB%5aT5cXJVi@87yNB*%AVWC$?0(Efb9hJWyX7Xa$U1K3Z8'
    'Vgnt0K1`)F6cuf&IhxuyN;Lq8vT_Ks3Au=!#X0lYT#bHgy-jzUGb96NX6^mYaMR#SVU_fe0Qs60w034|7yHQAHr<{Ckif`TuF7&R'
    'At2Rjxs!~A$P5ESlRFD1b<hQiBEnI<Nto+mjU3T{5FAv=6^g!uY>^S4JZMCZ>8uHbz@`w#Ax#uf+STa=NsFwvXn?tdsUDV{ALKJ}'
    '^y-ZaC!Dx5ZlMM}=fqqw1L~8>Ht8Hw9vnW&aYN@|%8@xV&}P>fF=?O&dyfCM%m9&uA#1kAzKaHI%PbLB5iEs5emJI!lixSYc*_J_'
    'V;dZrLC@kQ)u+>I05xs@<#V$R+^4JnPwpB)%b!#ekvTW9*dDUa#dJUU6qDgH;Y#76x7vSR!=qKT)ud6)S{I5_HIc5s;eG31xNj%B'
    '<qxOvjZ?DZ$`S{7&)Upu#L0(JZrKJ=7$I#;SGD>u4Uw;QR#NxnmXUZKq%1Y{feleIlhN9ratjHdfs>aV>AmO^;*q63<rdu4Kopoi'
    'MwGk_Y_RlS%-Ok&4&CF8J_O6MMv;oi`4JPA$%r@UiJ9?1zrXHiQiYmWM8V{3*)C(9pI!fO;~Lbb5lA_^%g!Y%B;5M5;pt~{kt_61'
    'dFt<Yky5caFGDl}N`te|%ZorA5SsDGW3THAO&(lNH`Gf=K6p~loc5I27a&9dlh+@#vGB1xhMavTFvq-`$w7h`;~H;o@uylM-P4n@'
    '<TwN#XsKVu@FIUIX6h^4IY2MxVD}sXsKYdj3aG#t#BAMh!*@n|0jzz?0AVWj<8}uKl3!LSVQL22b(E*QB)Xpg(i;(!_nZkhr|feX'
    'H!xOv#zM0?(8JMDpPW#BQEEQ-Ww9O3GI9)v#sbifwb~o)1k?|Pg3^16MV&0p=%c<GP-LSjhK0rtn(O?7q25M7*6tcxS5lz?^1K(!'
    'a3v6nU6GG4(*BH}exUH7vM`yN0G$=?Zi`Ig@pe|in4*~tIO@lMN?hlJ1qC;f*Hn=ceD;Ao@^w4T2dKW0e`*0mw<V4!X>TBWI@oN^'
    'Dw}edi1{q3Thuf!?~3wx&~!H0XqYhdA|4`UZc7AvForA)nD;D46Zgv+_di=rM}R69T6s%1#qGa*;0?%H0@KE+0#dkVb;x_rCmdDY'
    '(X3O`?}=lNbac;t-AO00LU`vxR?taRv?D|0nV<iF+CHa`h0feFqLy7ZE22h~hE|P8iY3r4HNAF3&<5`Ko$IlHe{EoYxQR$!x*r=H'
    'F&mDV?z({Kf#hL-X3HjXQAHF7GvR$9jRmvzBNKuP<N^j??_w<K5-0@FNxO1LY%=2kFX|b9W29Fq=2g=<m@ZZ@w3)1AMi33wBIH`8'
    'u~sOf0$8=4lznrBHYn(O?n9ZXRU^VSKnQx$yv-dd%rNCTo}CWpQi}?~QE?*`GcrJiM(|7Op)W(e^5$~l$K-N;9jzp2j1JYj4f*5}'
    'd6bdKlJ!k;`TzGn44srY*hq*Npxt&+5?}+L+yef2WE8qC?N?+y1~UCArCzbk9dqHSjs_<d7TEVv!;zY7Mn3EW3;7zMyv>O$KJw)q'
    '@6m}k_Ky~03v;ppEF<|?iywOcC|J`eqjR<}RVG=)I1XQ*eO`e>4a$Q@0(PX13aZsTM<W)X%waDdR+R;~a0?`o8-+;@OYB#Hhc`0&'
    'KMDR>7W0j|Z4xjLm@l4FYwITQW9ix0oKVP|KVgfJUW1K!1<=qt=SX)6!-*c1qqlU$g09Dq+{(6)wF02sP@MObVpzf_Gyt2;2MwFx'
    'OV?ordtqK%KZjwZ&@AXt!r!P)yKflC5!2s>-^qGw@wXomt;$qVLiJ1CfGP+^?N*MzOlGPIX7N|j_{|juOzJngpyv*R;(~UBQC6B9'
    '=qTX%dk(TMI8(qDd9W~-1?59Qcstr_xM`>Gzy!nmfUCf22l18Dd&eb1qW*MgPq8jyoO$Go%POHoKir0Z7|<mT@NZH|t_1d9AUCjp'
    '&%RAHY5AahVJ{zC@a2$Dtl_hn^J^CG)Rd!pIs&wN;Jf#nU*E@Pj^!1Yk6wOZ<p(R>xg3-HWu0a9bkI1@S3noC9(sb+Byf&F%=9DC'
    'Sz3S(bWBiMzF5a^Fz)*}{aB!(mjT|;q+VGao)MZFJ=3DA(rH4SC6~U0KXQwB5%p$3f>gzaSMtlqa-m0Xn&GQVCDT`!B6d5hY#*LA'
    'A|k2LC+yg;^py%bcf|{#+{YhCnng;hf=adg_cg+{8R#HqHk2%|ml^mnW{zJ@u$|l>0Ul|_Mc4Z^3Y(9bz8SuX{!4jY4~GHW3d!Ei'
    '5CRVKOuU163#P$ehdkRGBtT#aU^|llVou~=3cA^jRm~rR-oO;Tmz_r$(uB719Ex27HIWFE@9yiSN|{;cZ<i{+*<)BJ9K4<sSahY)'
    '*x?CuHVJKcyV?JsG%YGUsD^Z<8(cu}+UD`s>LNLJe6w_5X(tgzX8LoLhIb#RD@uhfgR75$WY0GBufIF;KzQ7EVmdb4M-DcFkx**4'
    'oe?HJ-@Rxh>aR02p$frlc*H4B)`qKT6<|YI$9A4n%u6TC-E!Q81)Mo_y9Ul2ermlu8BqQZCeL^8kS4%3c=ju=;Jh;|`Z;rtdt$f*'
    '9RHaowc=#q{c`H+>)&8YV}iY~>IDPY=g5S9sEUco_AN}k7;X^(pfH$ypm5=*YyM-snGJL*G$g<hH;q6$n1-Csm>igaCg?7Ej<-5H'
    '^*ea@Mxu3paCR88tC6_M`7Mu3m;)}pM?1cF*Mr~Iv$a%>nMjHp3#M`+J8NdZv|Qx>kp(nI+9+J-EUoQuOaZ$2lnp>G2UNYMgWc4U'
    '6%8WmB|!=0-7xOd_d{5NXt74M<bti_5)Gz2B0sS*Ez`;2IRUio+1>_!V4}p51aIHycm#d`|422xtRU23<8G?rOrjWk)0xqo!L9CS'
    'hRB28$U6<?o{hV!2i2Bg?B=X$Dw%Ds*ZN?IeNf&Hvz{lF%#>EBP#8J&`i*$UM~8xxW4&xM%Y#9Zoy1Y#V@2?PyomG%V9=1@pE>e6'
    '#nsxu?Ug}1pND`pSv)2?hYJisI>D4F_+g&JRv(ynlrX~f)C{VuAx!U>J;~ezL3WE(&hn*mA7M}-YG;lbeUmD${qda9Tnhrg4@=~s'
    'MJ3s=yqV&G&j%m!wqT}+LK|aP<uyOFB$&&X3EDF`>R-^Ocx{WkmIkK^#p0IsVv;`>10p^BEktU8D|AyNx&(%<&}moo>mG<_sBlk&'
    'zuWQ|Zi%6^nNI12iJo%9G6lH?w$bY!)Uc@xD$p8x`l{XF3*tB?(ed2T&w_@squ$e^8X`V85E+ESC;^>5q4%c;yAjhE4^Hr^mG9kg'
    '>{G>rCymMI@z72YT9h+?M}1~61%grz<vw}qSXK1KOi$J>1c>NG^i0lND84tpvBpF7MOO-g7Y}ItoaA_CvsJd4Orncn=Io)r`fmH)'
    'J(f1{HKs=%UoKNutaR4DzhXIu@_me@Z{ZFzKc1<jhF}^BFdfcdOe&bspYsh6K>mt0>A6#8k(=4beI(BPGQI_x6SI+Z_6`lW!FrkD'
    ';hrQ3vp=-93c!I|>KU{lIaAQ&^bj9TaPAc}s6R3|J^1SiCb?&~`p5fTXa;`HD3Ti(T$|a>KQ|udQMUEWI?shu<%sl0>YWZsTcBKc'
    'LYhrt)iJ1?{&)nS4@Y-SGFVUOq+9dDYdkiI<^WKdPj$x-0%C{L8m#^!7oJUy3nYkTqYpk?ju%)Z%Ou#RypmNIeWBapO;Xa;XMC6e'
    'J6v;=Jrmw|ie#5^o2inHWp8jGygk_qt`Y{$l0=R10a}WVw5J(^Qb%XdrTt5}Wt2)1nEKdmm>o<(d0Ib4Um#4FPqM6Zh<nAJq%*+0'
    '0eGP=4_-#!Ax}uyB>UFdvHM2;h{Up*Bv~t9H9aB66PjUtiOim^=S1qbFw33>iz*H6qbDTsKaAW3y47>TK7gC(>iWwSGFSic!bZ+c'
    'tbrCs^h-P)(%%SH(AIVsjLbEm@2WJ6KW3!5DoAGWz>;>$VA2Rbp1vUAb_zP7PIQo;jJw97+Wo5;I{V?r{-yaV1DZ8CyXHpnwV{DH'
    'Sr3)xZ)|h2%&;SnjwXe3S2|5BD@_1GlnkWTgk42+yVF-#17-`n#*a|{-m{)`GgJoff&K9o(7r(T#~+^)YXtk4NURev(;W~1+d%!x'
    'g@`fY`DUT`JfN^XQq~}3?Qc4HZj?zT)9blJ$o>p)ag@jCSKNjCj@jQm#4Py@3Q{-0`b4bk36`Ke#OUqJ7LQd7xdD{q){~Kk!i6}`'
    'jH3ns6p?`P$L&RUz&5))^&2XS7=p=Ew0LkjvKlipQ1Gu+sqrV6Ly5gq0iavfeii};IN#|GjMyy0h~KkW$6Z6g6K+!u&#%H1GoXmF'
    'e{hnY_VO2p>FgOv!68Hwy4%w<LFH-S8qDdx$rh@QUnRgTGEW);YEY5Op6WJgXmGg3c&bLmvIe-164G-GCY3PS>yKGL<prY(Gm#P|'
    'YV!q<aTlB;U!Q?sg-Ux;TXFaaq?B>{<j{>W{JAlA#`W7y>{(0EMl!`5j@nbSM}peG4Y13TCWUTrlBs02e$kj9@0yuXPQIEUZci&Y'
    '8;V}+LmOR!dg-VCBh)}x(4DVXe=Jwtb%Dp<?vgwBnmWGMpOQ`6&wU8Ez-@HGP6+`>&52i^gS(T6s0O^@nOW~ipjbl#<XNHqrwt1Z'
    '`4Ro>o57@4aWc837dn_=LRw-aSjnnbexk(Z_`_sZEv?jk8hDsL#vte0PthT$7!>GFmfhp^*(BgSn;%F>YL!r1kIilnETq{V{oD%@'
    'WQM8s^4INQ)5LztqOA9W8ONU?N#X(;gV#3xxCe&n*2A$kD}6`!>?i6=wsnVR9ynqBF>xKmIVS2(yqz10HseC<ybQiPoW~2^h`zOV'
    '1~R#?e~MU)u)v716R2`F9yE+kjKl<**DL<E3^>o(y)mgi;sx`bTOmc+uA{V^!h!i;BhW=sh+lTq|Hz&DX}G7Ctdm_D#AA<}pz)Yc'
    '&#5svcwS<rb?mGI&H{ymoPSSfnMw2#>w{f}+2w~H!?fN7rb>jl^@DY_vl!f5=yQP5ugO;C$p#5uwbVbj_lR#-#>-vEbc3Me<3R@G'
    'q|64=nm;(&7{-sD-v<G?k~3vtEN|DukrPZ0hHq9DR%&rkgZ{;lOBfZDLLT^)TAD!q{y}jzf`g&Xn5e_HiJ0a<&3M5?{10}~i|;yq'
    'fde1%Oi{&xOZ?csBuwS-^X%;pd8^1EcLf|$|CbMT+4{o=+kB57oWJapU>#*ma-SsnTum4SI&}3Py53&)Urt`(vo*jb&u46^|K9e1'
    'J2%Q6`VLo)Mh&7fq8BBy8X@QNFYX~`NE>PLHb`5yfWR7CVir3bKXDD%OpYPPBKFbsOB~PuTT=9-emB8CJipYy8HAVUMLX8|gP9pC'
    '&kX~_T`#&M>4?Ur!QqT9X5W~vzHPsimk2#Fr4CT{>f+i2ocIp#v*=<bs3iI}V}_kmdoKdgHZFT7`OO;SCTop%2?iRQ6~19i29kmk'
    '-D}RDTH0VER`}pe{9=$*fJiX##(uFrBOVGc8-i=#9VV}&1cJsmNHzoPVg1m^hGQ6yBeo+>!qNs0t^{#P=hEv@Z;+N&FR`4woahRf'
    '9DC^uyuKn=9IT~9=ea_ok-En_VZbjD#>2rH8p__G+^eGa8XV<20g^v(R4<p$MLUIp;@;Ok+HmNnID;i>=@_I52_)(ykt_#)N)sap'
    'DRV=twqGpK$V<ksJ#`aX(D+r2&Et#fE{SfF%e3%QT-(%;8^mQnR2y^h`{xL+;JXiPL9`z>ap|sve`VbWFCk)hzC-cBE3{9$kacGA'
    'l8|QYu@?aXy?y~Ur4gzYeG!7z@x9_O7FTq|FBu15jvDcYdLZnljKxbQ8x%<6$9xXzp1PzrNnvh{myDpbnBZ<az?G%Oqu1Gl&P!?N'
    '002_7N{rtY2AUA{eb$BO45SBWd_j{fZcN?rd89sA7+glbZTKMd7ZlV?D@gTCn>wlI#2m87Zo1g0p;5R6rnI%RB}9*%fJybebkh&?'
    '{P{2VOJt8+AShT-X?(G*2-du4{cLiBxfD*E=?hLz*@O)?{?w)fV*Y%^oZ<ICx(S$5jp}ru#?)UAsB<2u%Xh7y7}bUxr+NG!KhLPZ'
    'e2pZ+>jQb0(<HT~BZBrA=c?B^{Krq8PL)-4xN)$i`bcb=tT3lPrP;~PzUg;kuM%96>~uyEyq&QBvCJRC!?<AO5Apn>KO&c?u(h=G'
    'KTrD-r{Mxq*KRuTh5eUAgKa*4ealVb(kka!Ioc5;xi9Mzz^^WRD_3HOiyPKH>X0$m-{>y^P`68u$Z3P?qjPUtuYqh&r2}?Bynfua'
    '^bt%rtYj~lRMEykhOLC<(gV}cwuf>f^rH>}evA6d<R<V4Z^E#qdfa478#)MD46?oPc}zKN)Ekywg4i#cLFlB?x4MXD0+AWCv<7J0'
    '+vm<+hN@-aNH+N5jUI_n26x+koGByX+ioPi)LjJ@W}|&$=>>(ehDMwvokfP4-C+-;z6<%!>3o+CxxEQ<T;T@Oh<w%BxI`;Q->e9o'
    '*X`jcjqwEIFWJK-6)Ap9*%oL7=Pnjej;w`Q1RB6Xa_~)t&&88khzzjNYlopk4qpKahAcmPL&ZEC^=un!TN)u*341W<N0%z_W>{2n'
    '-UUutQ|5m0JeKw|x_#bd@j~N#Ex>+j(WP#D9FVX1OXL$=WD0eDZy!bAP~<{qAV(Mu3=T~>Bu(@58*E{XMy@g)PHv3ZxmVxR7|uPK'
    '#AteKD5XLcVH&_rY@}seb(fZ=k}iysuvJHmko=v)CIxRX8Y$!FgC!9c2%>?Nbz)<Zs(6v4soSqHn41=}&wm};c)3L%x^bFl7Z{|a'
    'sIba~A#)uyS$9{!13Xhkg_U4WL;={r%n^XBqzH-9B$A8abj*iV<f;;U6k(L+<l@l)4|2N9rLfw$6e7VHi3$`QjU3lsz|USfP#7a;'
    '-}j_dEKtFwfwt6Rokt!BZ@bHUSn806MEpl30Y-mMT91p5#$$su&){UeF7yRKVwl0fR-n6GSg!piP7B7{JBF-in|Q7bDlVq9B4mJW'
    '?lJIMm@_c~5$+D^gDD4rY0n*{5x*J$&)dWx4dQygWQvLw{dL$bQyyPX_<t4FXg9g!gNhpi(IcGzYI`^wo9D)u8rjGJqgeg$gDw>N'
    'r|e!OD)vTsbO<72Fi4-IZd){@w|@Db+TvmkPx1_BX>x3;$pNIFJUepbg@<a0>fJjSS%y?d*RjVqc{*lo|4?l_Uo3S6%0RF5hz5b5'
    '(W!tT*g!`il5`{WI<HV&!RIl`COqqJo-y0JI1d>H4CO;PUIpHjU3@CMoa>arfMKfB8~u>4-yzrsj3ZtAtx6LHF8138tvHQRf#O!B'
    'bt7rTj_Hxx=fMNQB+MS*cAh#`N?=AR?LxIvDbei)4n$EF&|HB3fs0U_n#_#hF=?c!D#msa(*yp;_`QQeF+`EtBSn)G^60(Vi`Mtz'
    'g*>Q@x1EsMnNbUeB9v78IQV{G!WV6uld*1szG-#lh@7z26EXh^jM`6<ge{IC#@h4fRB~}`bl%AG61>d%v$l<Q0cXhX#4@*0uAu>r'
    'u1GI2OX+N!XO?3WW}OVE6vJg*7U42O(ap|W3#;XJ^-zcm9l$n(n=^@KKt(s`q6U`D1=Ab<q;p#!H7Kt$jIndUZ|yvF*69E?An?hD'
    'E;x0;2zD;f#j-(<G6J&m8gvpaBropzQXuyd)ADS3TOozsi*j5d><J29U>SYy&RL7tt+RcLq9&H$n2xAYKju6m0lL}hlAGLUPZzN|'
    'wSI%V9WhuUSJS8)>u1wX2p|!3B7cs!sndOMa*akK<S{Yna*!CUhbVQ=SV92fVKe*WZn%-28IEQhI`;@mCx-QQS_zo+8FaN?lm&F+'
    'dN^m77hMErVuYDK8cc7ZayO3Fb-f+A#Bmh2eyROXZSO|6--&qSU{*XDO-6z?r&mI3P>V3p=T#XoT$%+1$BuT!y(KFPj(=Yeb15ul'
    '2?iVv+gw-%3vCjRfey?>K?w21q@kJ>da<Fy%xR1?w$un1sl3r`)x+<E9NS=Ka2Dvr9vB}-#Hk6sInkJv3SgF26{|wCob$>i0LFC4'
    'G#*WiDJa)X6+|+Kvis&f8Bwwf;72-v_k6*^f|6u1pZ%eghFuOTy0>hvt^i-kdzxkF4pfr|BL$P0uN|ZNMLEa`HN|d}uIDk8gO1}-'
    '6wj~j#Ha%%p+1)*m>Y?*u8f>@EYeLv0vCZ6n;az@K+L^m%#P(V$V6e5zJN6TtSq{Ym_1EiA0UNZbQj(Ph*l(do-2SNG>~$4MfuQq'
    'hWX{L%m8y2Y-#B&Eht}Y<3d&D0^$XnlB2%1QU<sZ_sGdD16vN1hfdiqoh}-%Qmt!kkeT4<OP7aRsz{GOdDU34(aROoDS8=ye(LMm'
    '{Q5+uehS{8ft0D}y=`m?H~?F_>|F65o|~iKmD_P6tlWbR7cJc+z=^C+Te@U4OsEeuX&ZAs4-1|bY9%h5;W!TkH_YBFz_rrtv^pup'
    'U|r}lbBmJ#4uT8gu^3Gsg}Zb(I|0|w&c-#e&X*vLNK*{}h&EP0DSEjUrHU#KOh`+YP-6bi*jU+{6xg6zA)#xXTU*r`u1}n3UE(GJ'
    'y3I4SNbEeoHA&x8J`H%2ZPN;xPza4bR8qC^qr{+=+uL3!yFTS+V<?Mm);Up(ldVE^V1D2-ZYgz4)rQ_#b15l`A0hgRj&7?)`Xvah'
    '_QQCl5E?eu23PK)MLn};_MPr6CN;a%lr?J6LHU#T34(7yD6}0DS2o0@Yj>xV3y$xjdMUFgq4c)fUzq@LM6XjyaW5h&#&0Q(D(FqR'
    'yjQrSa-88U&?I`9$N#<{f`3pH$52?MQi?0u592PPs#;|~35*Rq@NPwmB=GLY6}7DHRpLDYbEGMVui~(7AYNu{EiUSSX&blpMV9~~'
    '%bCEQ$<os36QIwqt8!5&V_-V(a*2&MfeN$F!PiqJzk*16bM@+4N>!46o6@(J2z7&FWikE}71yq09cQwrinwtC*R#@4RcF55LfxBG'
    'Sv3N*gSnx~kF8>Q1F~)%>>jDk+$Scbsx~W`%7=r#XKAyDE?Ps4RHMh$NHV<($(^b38<|;m2S%$3u11Z}0Ib_|fD8Hl924f95$}fz'
    'f)fHt0B)C6Qa@puy{E0;w3v%_j6zeEj5F-)bG#|klgC>o7;s6~T^x9MJy0x807h?goC~Nz3}wb%nZ&lD^TWm93d+;HgFAS4t&_=V'
    '{Uh(j0J=A<peiW4O)_Nl-{*bpXTOG4AH1mrJF(uR&z4Jn;{|C&5_Flg>qXV<p2Xe(2D}*T)xsQY52-GSQtK)#m4Jv|=dMmw52BgU'
    'q!_Bm3Q&Ty&JtfGbJ<2;`_Zc0lRcE5j|Y}4=2SA4gJ42=99BL++H_8d64q(Vz_+fdmdVD{NI=%nq!_pusNvR@>V%oUuz(jipNF4o'
    'u?gKSz0mc7_^MrXS7q*^0kn5(nV6m$Kg{kyAR$Eqq+DiQDr3^!vF>x(pB@dST(5(mm!EIW|2(j0oyho(Q3F%Wq)w59VIwE=mesT5'
    '9xw08sk3;rF_dX)_Nq=)WYh*zspTc~X`33~>OfU)0~1l=IaCG@hrrYtQwOy;iRY)1Zt!ofph2_JA*h20#ekMLevp1k1;v6_m*lo3'
    '5?ek{ufYP%HoQiD75f9%z(z8*sjVre*?vA)T^ay9mM@rM(ZC#}Fual#bhm|*stqPI{YD3%b;&df85^LZHcaBa)v|y~QchjfLCBe_'
    '8?Bf9)4yRZ%davPUU2e!*D6L<#}4x?Y|)#pK+*1biQKB#keca*Nf2$r164(34PRkxoeHGr{mxk2TOg1Eq9uVxFqBj$;y5M)t2$vn'
    '+`Rau*v6{rZ&@_BXnc#g)Sny&8k(zwz36)*L3*C22znKwrH3i5g|@v6dcToqsTq6u?>Z=7T?UOU2xe_(>p`cZXu#CwCX$@q4E@`+'
    't2sg`qDjrEkQcDRMx2j}WAoRtcb+#zl(e?ILT9juthQ6gWWB5K*kO6n(WcG^^tf+{7@^+>j++`>ND8(mG-F$88l;Jv;QXt#{jFYt'
    '&A2qnOAH(1^~zN2Wh`nNUt=mjWo!uTGL+k@boVe5b)pHS8F&ON{G#)lf3hGqj}{JuDd8e7CRhdrjl>1XX6y=Wpjd9uV?r~y4NJMC'
    'ABelG>w!G;eZj#|^8q`IHztv6tL3(hpL+5TuSI$m^f^*Jt9XRq|M800UcSL;Wxmzg#-Bo|IfD^S-E6d$nAhwI?X1io3Q+WK)_=VA'
    ')MNz=r3R*k`ew}-m?2E5Ek&K#TAXc@tG`&_kG%DHbqQw`GYEppZkax8Z*t7oN>eh~v0t``@V=dSkotSc28{$TPHoxzN0<s^T}9rK'
    '4+OF5R{DgsBakMTN-!U30PY(2Ed}zONg?>XE8B&|aT5WDt*Ly>_;Imqmkhnx+{?9)+f(gl{>El{dVBs%oY+#?kkr(m7`aT^@&nXp'
    '4>40BWKvla5;G_qQfA%jA1zFW2=h9&GeO6M<oNaf?w?4<%j2OY=f5t15_HDBfU@6`mQHn0di!~WTIeRx_?lWBIa<3JSF4qNfJteA'
    '+upJhoFMUXy4B3eCSk-MW&KG$=)_P+_;<|X+mpna?KdE3rTs?Kx9C6~z5TaKbTD}%YwbULa_QXN+7I>)^oK*c%2sKpww~KSRRn<g'
    'njL?=kREj55*6%;>h@2VSTkoVU5Qw*s(q!hoVmJ#l2$uG-q6)}G}UZm&dCq_mKqOhFB&k~Fl=hgoth?$4KdYb2qV0~fmzdMSX$cx'
    'mrM4wv2SC9qx*Pc&NG9A{H-Zak@Bv-@fxaaX;6$tPYZ9d|KWVjY{F!|7EOsahW<03uz`SmjDA<@pIHKADMyB9<EK&T1R~mzt$uyz'
    'Y<cgb2<EujiNQ6H!8Qw2eH6IYLI!ixTgq~|6AW^YS8SR)qs_aSlZlL8|MhAvWklR1D}PfR^vJ@2aydMF9_EnMk!2cwn-L_IY_er>'
    '{CGkjM^hI_)8X!TbroE;X@g_gdu|9_0~{X}=T2l(f5r)_3OIHDX-KuLM6a;}7s>GC++^$Dg2uYYI+}IC2LmR&^r`jZ$#*21WhWQ2'
    '8)V{>owQ018PK;)vROL1EOrI6tQvicu_}*2QJd`tCGc|ImzLReW^FK<{8T%dl;9#OV0w&V+-k`FufMyGGOCiYaDv$rSY<<-ZSrzg'
    '@R7?VGe5Anzv&n_0`Li@(4uC6$}UKhK8xOth2a|_qO6y$71s}w(cLxA(ilp2=4+=Os3FE+2p%etH>y-Hifi?3k~BOTmHTaP=XPkM'
    '4^`W2$#0qi3{R~O8D{1-e50J8w9GZpY&8SmJe`du62n1_z`bHB!h=!x*sGoyd6Jp~UE`T#8@wwj<#(7=LwJLi;)GO{YS;rbkr5eP'
    'BVXi#ov4M3rrZH11122MVeO}md5P<S2{KE%g!u5WgQY%anaH9#N?cLT&WFhfK#BOFoVn--b7qaOePkhoe3SzjuVYUswj2T-#4~If'
    'm*jwL2Y^x2aP=aSIRfLVUfWjC9)78$qn(Ct(X6o5C%nnh|7Hw3XfJD~_e=k!il14~Sh{4u`2SO5>hNzy&S{XX;cP?@P`m8*(A(8G'
    'AQBgP;yv7ee!IbCLCE(GqJbgj0o-u64bg$ktD03I!SV0$sMSdlZKT#@uNw_WMXkK4hrY2Xt71YhL(9g_tGalAHS%gzm%u3~`P*>y'
    'YQT=1#ZrKQT>SZOfY~Y&_hCDUK0Dy-RQ2Nr16E>`ojwsLr&%yJ6=Au872T}zZisBmn(1umEVY;2>h^JHFqklm%*T0-%!%O#VRl&='
    'NdSQb^IlEm@>(G=#C0r7qq3x*7@uyu0weu`DDj(~3Qo!F%)*sMwn>wp*NDF|(bA%fLnrWZ?34nH!a~893i=u)w25@)tcGazEW?P<'
    '2uN2|WkTyq09nXQ_CL;HK_^w!cz3NtsZs9FH4TeyT9E3Eo5R*u@h!qkSXF6ckW>fQQ>N*P!bG<oIJ0ewS0Vt<JQ>G{FYOENQMl@&'
    'H4D4_jH)@2W8#;}(lALS9wC~&i=xu+C;sOFvV799t#K{j<SQ>-H+{<J_PwWDQ|k)<HnN&hF`S*>qeVNdF$dJ9#;yl?7u!D=2q0HG'
    'Ldu@=F*WlL?ZaCguoF`)1BY%q6`Jo(OChw%?87A|YcvoSrJ3E>fI2pr;pFNunb%_bOI7h(V*v1&iUyDhiO`UY>RWR`&4fR|B(J)B'
    '8mD!}j$@n=FZ-eiFH%-lQHu363tylN9ZAv-@0f!+dR1KqrTz2|T+_vA1W3(gb&kVD!{qd_Kg5;KiOpFP7#~BNM1^)+jiH-Bc&o0*'
    '+uR@e79Nvz?#OMG3oYF$Y_|qfHq=6oUYYa%H9v?`(gP6UEKE*HlaU7GwCa|)jJUuAXC7R_iPgKaNU^XQlLkoXKuZay6ot?}!=$TI'
    '@%Y&U1CJ|QgO0k$MIab(hU*^~5JNDQ29pUDn<X5C&h%C97}c=gn(2FG*L~eD%JlsV(?FlWD3*Z-YGAGcyB5iDAzz&P1Bq)Rquw;?'
    'G6OiPMl#@zmFL8I59))}e{+oA?0Mj6#M5$A927J`;(9lgs{r=;4)j?Qh(@1*ru9L}gu2v)Zy%1+1u}HW&V}2HQ6?1k`1b%=8=%6t'
    '<uFcy1b(L%93V|j&OicoELkm@whZhtchpR46;M$L=GKWWrJ}Y1(9ukQ<(^n1n;X8*cR+}k=6t`3!FL6bh_YF;5z7w@^RDzF@pY}o'
    'c#^5zU^tcrL>qIAciJ=f$#;-u(D9ufsH`<0g<MiIYn+55EWyFL7@STgH%!5d0__fCr1OOgxAi?JepNskACt+Jd78KioGDk3<R~Lt'
    'p93tA^p`%``fz(O<R)`EVF_B;biWVg(g8$1C<n;UN}$GYbAXMYb?AXT{vnG6&zvR{f@rXkBS&*nAfc?FeVS^UbFjTyv~L`_OAwzR'
    'r~Ev|SyK0chv^ave>*2im|hT}wH+fDTbZ6A%<L#?Ho?MN*ZXD9s5#@@0%EaFuu{7qDoV(Fk1?BbMc7w8AWjFW%fp{Z((iLSs_bv$'
    'NDOKqxl*JfjK*vu=+#ggQkEUvn5F8?ymR2g*$qW&h6GtfDLu=?En7-JJ-ZbYDRmJ+^jYEkH<P_1)lgKbDGhCR))%<#1jbR+3K`b1'
    'DJMNR`Ue0<&%tq~5vRZ|sYr*hFA%x=`50n2RFi1UvrA($@r*VK*W}P3B<=*>!OYk~obIClc3Y@Y9Bu#5djqN86zi!v3S<|0GVYiQ'
    '>lln~N+;bB&`=y`on<KCieM|e@GavG$72ANuV}>o><0#I2BK88WjG1$i4EPhM((x&6rA%V^PQrKLLTVEn2Wohr~d_>4e4^Yu7PNK'
    '!|J%eY-OKu0vxt*C@Fql<-brkU~Ewh8wkD&xDG>k0UyDkQb7{oI%xp6?2gUbnqeJ51u!sA4ladHP8wLhF(sw0XMp`rGCc^-s)3<('
    '0XB4M&dxyyb>1CtzuJQqpsamEahD;7Hqf*ksq0l~^an^{!7F)zdNr&&g7_RmabDi!AZdTUE9{n<Eg)#?1n>dJ+W;sWb8nXkYiaZj'
    'OzvUt_IyXd1N${5(R3U;KvP$AF}O|T$Y$7+9VYG4L(>p~Ql=UStm&1`9*#<jvDrIJT@^=#0|n0Urbxs=;X3xhU}7Hnkh2<8Sb+Zi'
    'yvtbR74Pgh5e+S25oyl*m!IMAJD>2GpeN8kexwCfxGzP*j+5JC0NjsTNUbfn<mjP4{tU(Tn=5>%DlZ8Dg=3-SJOYEthYEEQRz1Yi'
    'hfMTkb^wWCFxFSLR!oEpF_EjZcK1$lvCniJL#Bhv4z|l*{k^sI9Cf3njEQm2QZQ}TS}~k{<WsH}lEXD7I{o5eaF`PP=`|SG2IKmf'
    'T<h_zy~$mpD;dGyxl*)y<YMWl>irp#y_LU6E%3k%qIwy?K}_|6n+L{gN3No5`T4A8v_KI!=AGua69cJ7a^`|YC~%p~4#pY29E*Cx'
    '*jd#3nqnHaI1vr#ibF1jxA0aPe0P_fb^tUt;?w)P6W=WxI2syVb*Q%(`?W#6BVK|Tl2rxD;Y5+?kzKn6wbEsUd(omx$unI%8Rpku'
    'nDwr}W|Xb`%D1yi5$;D)6P^Mj#WQ_x%&+X=!c%+kT~?@BH27s}PMjBqI?n-{y;MyJFSOd5k&EH+I2J{X+btCR4h|^KTw(!d?qzO6'
    'VOS+p_)-=vd?)D7UWc$KHS(?VjzFp!|2=LC(oPjw5dENO_iU1yF!9bPEBtAYx`BJR=-L0@5ns;uk<^ZDHo7ksvMtO>yVxUvD2|57'
    '>}%!-arF6~S1b0c!6%lebjm^-I4TxA{vi=I*bYZ8z@-4<4~<wG4?`pfmJej{X<@h>6&jC;pV<KMPt3*$d4QMat_Fb?J8+h7d>^Aw'
    'fcTl#v1^KBKSZ~{mgpF8O3WvWk_T+e?Iiz;>x)K?t%|tNme(er?i3^y%jgrJmI7zsO#{H&(&<DUSdj?2@V5fLvij2tv7YqNV4DP>'
    'G&1rLSQT~^V9G!6%wT_;0#{^`bP;_`>FM727U<Soi8w)`@HK$^InrqsTn1o3H00Nu;5rzWTFQhbJSvi;7mDaF)G69sSJO<C09K4Y'
    'mCfK>cDR5;E%=LfEdr3Xzeu8(MS74#g|iI)2!L?ElU_o(%_!BlxMLF)yZ>_uSbnZF4@XWGdQjI>_!dSIV0SXjOx!?r$?U3iuUj2W'
    '`@vlQLMV1mb=;MCuu8y2f-b3$)LAcIM)*CK(6IT(D4#-Z9_<f!<rYllU~dC))|QZq2BLP#jG7)hbMA8k>2@{&T(k3wG||fXsiJ{?'
    '|D|T)lw6_%@^sGx$e$pWNyJ|+t?|<M19f#l{2sjb81?8+69su3Vw{6G%Xr>UUT}2*Hv{TB=OuWsKq8u|Bo9IZ_@{h@${eupsMRgW'
    'upEhlHM6BPyX_#hGh2yx7a)@pRaNl94M6*uI#nYjYMcU-Y*nZ>$fOA!T<H~*5uT*3baVwXMWRs;?g#iM)sNGiHx)>FEy^pu&d+#~'
    '2B>3A^in=*cuHQOP)8QOoHzXe<#ypML6c?DT{#zjsm=n^%YV9bKrk8p0+j(ma8=-%35OK{^-@F2l&!)|D)w<8hbQ2EHtS04I|F|R'
    'pGAf4Ak1*puY}S#0BqN#6bXw;2)!y$;YB|b%_oV|Zo~pz0CyKSm$8b<p1AX2>ain0dieugZDK2c!4}L`%4(#SE&!K`e7r02u|>V|'
    'S~)cC?9FQO@eC<L9oT=;y`)T-0AAk8vv<xuPK<|d0U-!Ae*y%3Yowqrgj5p^2sfLdsuN+BfG;`o5_5sT$y*v?rpB3|1zxs=fKL=U'
    'iqTf}mpz3z08`4NkqYW#bq%;rt~&c>7ChW@^ppkW_BKMwjXwjEtAJ}w!)3PdJQ$R@b550Nv;uobFo+4&OeLj$GoDZIhVC3~pOr=p'
    ')K`f@JPEx<4EgMP=OLVg1Q%wDv3$x(MHQf7qK$2s@l2r;sc!<iuB9rVPz3Gw1!I(7Fn<sY{SL}WYz5>OvZ;3AF4U?12al>xA|%q!'
    '=*d+;^sPo}F1eYDjgk$Z<=U&x2KY%o_>tPh2bMoJv`>C<gI}O@>OkMt>>$`oeuJsLOJpGBF{rT-qt_sf{nnPJfbiqOL9EKy<BG<&'
    'DiIkj5pSG=t<V&xU6<Px%K7hH$PDaQ&+4BhP$qgPw<s};Zt$D{MinTj5ukuA70PWJ`wJ$F$I2N?rrhROaGw$jk1A_yD2rA9z|v1A'
    'afr(^Akbxt9*v7GuFkSfX~LzR1S<p$j2x?G{Dm)y4BF)t)!t*-E0I=Japo}qu+lln;_QGAJPlj`LY?V6j4)#A5=nV3A{>$u-aq}F'
    '$Dfo7(s&awi1kAZ25$}ncx3Y4dEn4XHGAq>3Uq}+RnD?m<<Y4i4OCaZwjRKlQ`#rR7RV1%HD+6zH7FgcoaqoUWr%HpH5+wSN2WX{'
    '(7A~nc)4lp$L85)P$K6+V5Q_BOd11y70|*pB4PmIx|ixNCb%&ZihTXC!D{<fqi(>q6(L>fB|uJ?eqq~_+gNab)r>~e4+)@Ny$=c?'
    'rf9c-(>om%-=uC!CLFl5PL?52Sai~F`67C|?>`6*6CUyr9kDaORdK?Zmz8`nKR-36>OhRb&h9~CMAO9S7Kdj&mAO-Y??kU|78$=1'
    '0J!czERloobh8YaQ`kbbw$6`1I(6_jUjy*QO}>R`yU<rw67ia7rUp3T){-WN7^qRlC~Et5-a;O=rm8RB99;&9a%sPv;wu4KDVhdV'
    'JI0?u1!f9&Q|m7q#R)9i<c)Y~Ka!N~b!~HZ7d5SVWVv+UY|!|$;&KO!-qtwh*D&=zsOo$otCSb#iF{V1Wzy6`E<s8(v#S;%yMyZH'
    '7}@cM%E(DLX<}6BzJD%FW%fJ93f#$4&J;=`Nu`Hj85&+`1+lk-$!KaquCv+N0d8_)7->`Fr+rCt%XKy4X2z*ea<mgP{Z?{fbCm|J'
    'g#ew9J1JmIQNZ0*`3{XV9v=J^RS6!&!AVXrggnk8O=;D9kMnt(hx3oG>j0x)n!UX692BDc%ZAp-8sP505KkcK-&IIx)3!RdHgIc;'
    '<{FIZ*C&|rGLO`>O$Y{6N9==jJfL^KAsSbFFl{jZz>5<T^}JyHyBlbmoEmxHIJkEw4V18nDPi<l6<o5Uqbpgrar7>D2Ps6`xrrPZ'
    'spIdlp`OP)ec}Z*oeg*fO0yr|gJ%N}&e?UuaV8(+)oAU{WV|~(zmls&Q403o2i;lRGbdu9gC{4GZ_$xCQ{q06grj(o(UGyd?67Mi'
    'vH9wcKDs1pnsmbY0sVXnobUKQxU1pKC4X~qtDJdz8AF=n22*1RFh&iBHjkX{QJ8%pj{gw!uv^pt6t^|#+sRMqm4u!v%Lgo%z)M;!'
    '8?o?PHG<NqDVfgH$8AkO8;0r!)WHU(Ii2CQDS}4I67{pPg6W1PBiV@5KD9CxkQENTJaXnPAfZM}g)Et(a1Hz++b;p^1hnynut{_<'
    'Rb~|VxV=+ssj}KKFgB>Oms4rLXWxlRRdu+L&aphFeDR6!Jkdrt+tra39~nc!6FMS;`b)w=K`c6$1Jp>}IP)-o0eKk!Dbje0F`19x'
    'PLZQ!fCp-+pQmxKe_*uhm|vAJ5PjTEwco5rE2=dkrmuntTu@A3v%wDyN~8C}OIz@tl}ev&U%O}b9$N^(9(**r4l%L4Cmm}|-)fc6'
    '-6_!|DH{qsTm6ugui*aD&ju47p{e27xbOvlZ+92H{T6c?`BnyLC<Gc>ne-Y?!ax-xNC@cwdsr&3cZ2!+`aplmd{sII*rof4-e@UE'
    'AJp4l0zD`DmOoJI?dQ@~uSzAdgf6LE-AEaD6I8I>TEnWl!gMRmOq4|jg2Yx??qYZ1i$M#Rlb}S}y6zBCo~q|i+!?cMIcBV-46r+T'
    '((Q0<Yx_w!HF9r-<1^LW*e3E61JmwDYpUmuU5pFXS@QwpUKk|m6Lnc7OXxs?axR65oPZmEi8@ZcbT`sXV{<n~_H*L5Rt&)iji*=o'
    '9JR;XuowVZ6G1H6a#u<8N`ie6u(M{H0C|jn8>my|1egGrOoEXyQ6>yH9qa_&1nTt(#xw!k)aDEL5|yS0;nK|hV5@Xtt5!mCYI^6F'
    'qtO&ET!_$@$KgWCjX!{_m$D2mp{W2C_=vF9Q!M?bA;5a}PqP#Y>@}U5T{WAID_rtsT`uLoWQar-In53#D$6-|qF+=reO}CH>OT(Q'
    '0ox~8TK3|+-y~d$zz5L$q#j?L&_+Je3w`q2*3udW06@6c<iRw~7Iwl%XQp;jYLPx|SrKD=G65l>&ZGMOll5iEmZLnk6Y>{fdKk<9'
    'eCI!f%W5R=lNC{!l^feMLI@$GrO4jCyTj?etbdWY*vKb&-`e70DX;?Shl-IoWDMPqp5zgZ?G;}#muBs){K<9pgBBSl+!IK#X(}EO'
    '_f`Y6Fi`==hZSnD$iDu?xAKGB4<plsaZNHPv#wYf#Q;nx-rm5p2^_}MpIYel#|dOgCc~O5w*Tg=5Se6b2ABt({J2~9bm5DWVr|Y6'
    'lU~|!RJD(8Cj5vPtYy>QcM%(E#_l>>*3|9WOaxZ>!sgvZoe5K{Z@yFUtdV6;j(RmQ4&OxoQh8oKhIq|fm~Ey~@R4rX?2~~XanJ8d'
    'qqG_HmKn$6A~ug%qx?x0d*>)mh~=-h%awhZsyc3btw*G<bUJE8y6i8Lc3|T~Zr7b)`u&3g3jc&Wb3|I&bWF+=(XAwWmM_-w;xycT'
    '*1sC=mubx!bAoaIBy^5s%IT06zPcyUUVr;V_?CG{nKQ74`m<N~gyi{p#|HG}v>zGw6)ic-WG>8-zG}|V`C+$ZNbmVe*1TWbJMPpH'
    'Bx~*SH}&?HZ(s*dj8lv445Ke6oPk0s+5eh^B5Cs-Zt7W?5h(J;Wax8x=!9Lnd<npV`Br%2=jnBYTbK8(lVKtKq@$hb_v11g{sHz?'
    'N(b%}^1UR>W`Io4w)nn05#;&`yrdcl&*v8|5#TbfZGq{>5g<mmERcqlegy$35bi+h<b6VGe<pu@h*<m0^v1r9N!YMGl7K$V^$+@W'
    '{Y@#Jrj@jU?e1LEU*3ZqUQ=<=@Bv}OrWR(u`6Z<aJfh=+PpYJ4X5RHMMSqA>neW#!Ze)<wT>Woe?wS5Y0r~EX$q53PXZ(O<J3lAN'
    '5ZmP#qNV<WR7iME0;l99Q>4U8w3<X8X$I#n=Gsio_RdJC(p_0z^+y^4!*`@rDj^D;gC$L=HB!Aumfy`YuSO#Eu6(Y?%wvDew6~VN'
    'KZHxIw@UKO&*M12mFzP=XClb9*t(3lwc59-tpHz_da-h69W~(ej2SsHPJiSrW_OC81PuKG<Q;L=Q=!{|G}WArCNJ*F%EWsH*eU-e'
    '<Z04n;4zX&g#Aydi<SsL?@0(s*<aiEa{mOpzHoW&qxWBR?-+5gXG~#VA!hBRlYs(v%L|Vs=WkC{A~$PeZtb6J=JAn}|LqUgyk(|P'
    '-%|I~dSh1!54JBaTx7Wljp35>{F~_fjT7j10T+<Xb_hzp<PlrjvbOvsTaUyFzM`J#$u!nq=Z^bn=BWvd%FAhIFyU(wEvKtmbNmD1'
    '4}f<+djG{mm@DotGoB;7@>+K$tGtshR(8M>2JHDBoj)ms#s|%qV8o74>6!bqWU52EXN?wijJQ}S_5{0PDif7i7*#{Pj0~?IadKHk'
    'fxHqtdl6`L#^C*K|9jtmeLFuMOBk_frQwT$N?206=KuJSCQxPzeIh;5XJ{d>b^U%m7?{K*TfT<QyWvpW!;+u(9Y6t%ZrB16*4(}W'
    '2&+|lq$hY*0F{{R>q9Px<aLn(^Sd<8k6QOfKX-w7cWr$!K|>?@copBr%nS?+Gx=1Y`Ocf>8rR0Yi9?j<`ZxG2e3J7pPy?+gDqQRR'
    'Y~D4D>;Jg)*SyGYJN!F7jV!E7zQ9W_lM~i(TO2=Kt>%TB4HM_PXN~=T`c!+q8>sLboo}dQ>pR`|Kab9--wobhl)#;VinYdpeC_hr'
    't-J5gCX3m#|ClC1I@+-P!Dt4ux{<od=l^v6fZ%^A<a=0Rw#6B)RuY-41@`tZ3gqYA7@4NGGn)P5jd%>@(=tH=0+S<|m~q%r2JTEt'
    'ISdk*2HVt4m4tKDjO%U@lpbfJ_StCiC}?j}B;-xIXH;mLUeclkTkJiInE2zw7$<DUnx!vTo~e#K6|WMWmc<$X%+*R!a%ay>79Mgc'
    'W%tqi69H7yfQa;Pp;<dYV9Q*b;b2>x^{SRk?HRY3#R>Hif+KL`rU~EDS$x(%*7aV#(4{zd&Y;qV?G^`SV_KzxTzdOWn9{Eb{mGHv'
    '?Ct%0eu^ucnsvQ%rEuOLC#bYl$~VDj)6Q!(?@i?24=}13^g5BmdQFc*9gg0Fv~2;!wuVINo2i2n!yvFI)8(i4lE?=}5>A6dOK(nt'
    'U1fCm4Ajth3@wr|W-~B|<{K*f$)I|h>zzgE3loj&v1!d>W)g<GY{O<1dUudwZtEinRrrO%M-<nzuj$NhY^yg!TbizC96Gz*$Y<(*'
    'k&SygxM$_<$P8C;pym8^U7c|>?=zJ6nt4{kZft3_6OejF68Ygk(VbZqS0GRK=^NdXIFCEwHDpw4A9_Xj3awIXZ|fg&X@F7}0hVPB'
    '+dv3B4z;~c5{Sm~w0rGd^|t*3Jbju0&@yezm#<zkHEZgq(>bVM_>#$Czd7~3!l@e7yT0_hbN=3m&yoNUt60-(4yc`pnnph_;bhn^'
    'BV8C)B;f6KUY$wz896B&pE}apdB*igx95CMBO^?a=CjwQos^5;b}7M=G2>y@3N4_1nUE6ryaZ50-rMf>XVbo<{^UXUN*bLTaxk$H'
    '!gJm*!kO7UG8+q!8t3V}m=B@U#nFg;N~I#~4c@g=Xtog!uY!`jN6*hCC(b9O8Tl(sr#<{UoaF`R8vkgA%kuvAq9!y#XovFO?-}tv'
    'Yrxi)$aS4}x?!Wz&D7Nd_jjij)+V|1jST8wa%aU78!W1ZssE}pC4$G7mt3Ag0%Sl3Q(!G5>Qdm3d4^N0bC>*I+#JaSltRn;zw7G>'
    'tFxRz2L^XJSfp3Mh@@3a<Sx*;mCzRcs0N6B0!Ua0Hs|g5aIxPAs5mn8T=AC2%(S&D=ljS=)m)49NNYse&e(wC+QW&O*7*(%GZQOG'
    '+-6WrZ?Qs}N&96jc+>i!rV_%uzWJzm8%yh2-+yug%<^Sf4tRKN2lLBO6ZaHFw!is<)Vd?DgANljaU-Eg`Vj2BFCB*76Gz=r3^tQz'
    'uE;vk4Qzk<e~fiQezj$`v>wd}r3t1DRXs9kuDJf0IrE8)Je4mTDKBEH_fGE=w3*kP9%sJyHp_m_y>DdWHAF#T-Y{RE)D5Stt)GAS'
    ')Dx#1tjQ4&y_7CaznGnCOGrW7*p>b`jX(;ipCus0)5u~p9DqjaoA(!tGt8${GE0hWgBUsQaHc4nxZaeJ-s;YqPlO><;tWv(27oYf'
    '!rS$&Y)tETg;3Ca7HEm!4j6Fb^R2&6s76Xr(m=mJaiajjozWJzFKnfYpt?BAEe+s7d=PN;E9eP7Ib8rrGUU0o$H99~SJpn%my%cU'
    '-XQbj5H}%?sI6ZVU|hN^WB1j>GVePhBqGCL{ntdjgcuEtJ|jlsAU^{QF}?r7PCgwc{3iA|QagB~b`rdn$e{_TzAQm|o_aD4r#SOL'
    '9&IA|&Dw#G^`A>o^TRx8g9y;CZO_y%i*jOFZsSdj563z7@MDDCm4~GW$2iq)h8eflA~0nb%wcD&T1%jmaQ)1%xHi*eD|{qVUkz{l'
    ';RUeI`8Ql-L=;vH>sjR6gVeW6Ui$5XgHZUhw$I#=5Jqtml6QrH!<K$>C-Lti>U=m0)JeO29ii&T#C^qMCbyWG>S^dc`b(CTiAS5<'
    '&F;pPSJh!raIW~a5}+?OwKbiEHT_mc25ma^_9%JF9{}^yE><J;@EM30vq)Oa46K={ZTn6uGepgZ%^cy+pP^VYT>UQ}*{w0Xjsh&h'
    ';;LulWBUvqfx4ZydnK;lok#w=NUWJ}!bxJwm#Q|B(>Zf=+LBuMFxgx05;Rk9MWS&7n!o8>URTUVAmx7clK{Cp0nzj&-`Zh%j(kd)'
    'rs~7{vo726BJt<G#5W&#t@S#uBd$^;FY3u;RFO5znpppmgM~d^ooH?4qd-=+d~A8k{l+ojIMSrmF9Ad3cw05{`y|;T=cv)~YcA9>'
    'GACdpL7bmiKe7)R87rN8`<s1tve){V^&@w%GYMrwfs1tvDwKLbnc)>`KgcnE6946XAd5me+Lr`U7|W^JGcdEX^GAcrR9YqTd^zW1'
    'NzaE8xtx3bn@g@(n3Vt$O{bsx#Kg1qd#5*5(##2ON%4M{t?t8HJsUqM3w@L--k<yX1DYy~JJomh$;8GoVqdjmP5EwBw-NhvkU#x{'
    'Ba(tL6_t69&C$7qX$p61MXrn=FHL25)p;$E<p)wybG_4)1^B%<IP@(&$QYv;fVxJ4RXH*s?%NC;=J=tjo1Q$?2m=;YW+63&Cb+sl'
    'TXk7E-!D<H@nn5sm_6O3@7kbFb&OfqQ~O_a8n)KH#+e;s0_TD%zz$!ek_RMVs=dY&*t`8G_yP!V2t+C$qS*?=eoPJT4rDf|j*J+&'
    'r)o4xdOhD1GRD*GuY*y(T!-LGor}uf*f_!rOO7~dE|K!86~QL6)>RF5;sx4m$Oyf6M+#nB%UhCDOWZSj_Ra}T1ztdJvGt)Ix5&-0'
    '4L8{m$}iFjn0I2;g-6VLf~yjFIWAF)F1LV;pFE;=$_gK@#5~TF4gomX5)Ii{@Y|8CJ?|j{@~5<z*L2Ps!Vi68!z{Vg&+>e=;qcKC'
    '@KKAwc(yZd6=oM`_LZu-`Yo|D&!%sR?VLTm8dqph)!eu~nCl)XAdU<dGtIrkWTIXa7hX9>fm8$?MQ5Y9QrK0eiMR>tAu{*T>97oY'
    'rz91&QCy3`zF`UT6O2(<|HnE_d;>6F0Roi2;V~=BBX2@uuY}4p*S!wy9ch)?My4*-kpPw!PYgh9PsE*(E-Oyz)<M4LojB*b)uD8`'
    'Bd?i>Q|vpi6Hhx6iR{2vN^8rOFnJB4)HCJK+FIwYJwp2ki^{G#JQkyZ%}jB#js#F~_}%#CRTzUsw&p9JLTIc26)tv+1!Q}S$mTNG'
    '9@J21Y4i$=6jAc?%a3fod}R<AdF<beNSXide{p<>!|?Ihz8J&lym7KU#@a1{O&xjq+Q^rp6a26#Ihk=*Pil8aYRZ@qj@sL)hEirl'
    'HkT!v&DE!~2NJ_&+Mg_s8>dWnp$E>;zk(^8J`<LDN9N_o_WFgi$8Eqndc;Dd1dQA(5rA92S>1weHP-ew-AAU6*H@Q4y}`Hfd%dlF'
    '82j7cxkW$*IGY5&y_%oMoITRIyaKH6-C+ick5*uS86{$7(9MRKSi}xb&;%F_FZ*y3i5`TT)N7d4lTmKx)uv~!gDZ>TK~bKCVzW%%'
    '_U|n;;^GV1xs%;qX<fxoM(YEV4Kx-gqGIcjkM<va-^m}_QZZmM;`Z*~Tomzde>^2u+{3-|AJ4NLSDbH6tgc-2wyirvXs3Vw3e(H$'
    'z~7y@jn>uzN>Q3lqw5GI^z}{jcz5m^mOF-|o*6v5t=|}%;KQ)nMF``s&v~Q$?6<MexV8kbTh5}5Oh9JR&@mC!CEoe#&bl(ol!Gcq'
    'dhzd9GLZq{ieru^Q?R*_I%_9j^)@PZ5&kUvBXZxeAoX7N0qX8)Ml{{Nxm$Fo?IHL^Cc3!_QSiIAjF~aB=PIqDXo7u2ueWJE;?6UP'
    'up*I6kIU86q9O+AH4y#IpdlV8{`X~wK(JV<dG_&p4IZ*GEA-l;9b<YpsAx#&!MMh?cUZ1r>o9gUn`zM7HMASs^OM-G)CXJu>7>|m'
    'p;(S~UkYaQJb(+lQmt96Fz#+`CUMEV(?N4p9X3)Ze!Bkg_FO~s<}}PVFptMy^okwHN?u=OhC;oEwx;52SSwuzw$sQIL%OdF5nD#p'
    'hsJJgF^?h8N=tCn%>4A*=`&K<c)yOB-+fJ;X;(v?w;H=LoO<DUO<99%Mf%a$%^R<A_7d!TE!!qu`yJg4F&nZxaK!J-+;{sm-`E{D'
    'BlY&MNnYnoOm%!xgFUugf<q?5*6A(A>#ApJlhAK{jXx9EXay!6Jb?dVw(O8%Uh}EnHtT3k%9jf}32JlH%4EMQoDg51-_n}5-{wva'
    '-%*7?+{K!=<05Bz{L+tB<`LI5z5`V_EX$ghrviy7roYv`oSlAi{PmC8vMk!1JL)n{uAE~%uvDXv<TdAvW$1v-#IR!i-XEf^i~`)l'
    'OUljcA9Q%jaI?+KPIvQ-qrqpoh;HQ>Dkk$?QlBzW{KPoeE0<yQ%5l#!sDxMe;eYlA9O5-9`|`ynZbE)gnWTFAmMOjOtUa%p{_p$8'
    '9^f15X2VayAqDD&<FnQm;N!#-%Xz|j#@Eg8b?(lOG!p)nuvEfd*X3|a7vDZ*7MccH?&;B-K5;fA+<hgpiU(q-;2MC2J@Qs&+LR(K'
    'HLq)qG(m&kea36&|1k#E=k{CDWk$FD`v<;Xvb8x*qn|H}f)8I+rh33GBnd{?33RUCX~pP~-)tGCcBadbH|AyQekSc<7^+TE#so+)'
    'y36ZR#EPUT`#)xfVr6jUd8t@|?Y;reh1w#|rA2T0NA9jvE5(rpmy#(EPWjamKU5%s;Qr)Cn(2qMauHWA?=(X)VpL<56blu0mlGBd'
    'JJ+Aghvn3CK04pcJU3?VGPX*ujJaExwXQqaOCExwGM@|+wSI+f=4)Y{8fS2iRiK$kq=~>Qd%O08nrD^Le9rCm#?Lc-;8?z;Mx;?{'
    '&^lne0iBnrsOY)>yD!WP7~9*k9Ro_3ksXq(nWAY9v8rXg4c>3bi58c3-v8MaLdM%;eI-!GiZJ2V{$r5(p*S>aG`?kQDau!*4z$;N'
    'PhH2SAEAiAst`|{@<jp(ayh;*7fQm;MB;*@om7M3OS9Ahfw#I+14^sh9-g&X|Kk6wv?dxvt*36-i#0GWw#@0cj{F$x{c|O9?r_CN'
    'DDUHWjP+h&@a9CMUQ;PI;_&}LaPC^8!`%xy1&4H2M`4aH`AGo#MU>JNhIvMD%C`sy{H(Sjq#YvG%+xSGZ`ns|rYQrUS-(bsJ-%!*'
    'p~u)I{eyH~EAq&O-%R=)tUw8h4BPeVoY$bQKQr`xP1&wfVd-%OxdiXO+_y&9!QwoMizJ6V%(TEXA4o0GQpHoYkJoX(YyGI;&Y)-a'
    '({++FZOJ&c7bFJsF3|z|jHNH(>fI9UI5AnCw$6&wH05tjz&yelF>vNN$fk_fjx1kdtL0=&uU&mVURzTsk6wq1u3qY2EqB`o^IL$n'
    '2slD#r8o3Cu50SfaHiFDZLgZ?bMi=G(wz^`LGUwCiB_OX#R+ZAZxeSWRJ&+oYR+XjgKH`G;M-I}s2kDlyS*qrQh7d8rtkiT2WGmX'
    'ZKuO}kG+Z0%X2$X*t-I4FLa3g#*xN%^FLO*P^aU#l?PsHz`l=5#L$)54TC$=xX?{#=TW}$={xfWX&hUV`FcVFw?oP0=-h=Yob4Hc'
    'oKeZ0ao&sU2KC!<y>U4DW9HTsM;gP1ug{kBcC&Q#B;@`bM{Z}$M2e+6zlw8g-N+m<`)I05$;8TO60y?!I``bw=)dERNg4pgsTM99'
    'Pv0;u=Y|tP%D#PT<i(N?{jUY(%n2g0g}iwFLB(IY|524jI-Bod2Q}Ztf8MB!MN!tkZmFLZnMk(X9MP3$zFnQ>&$Yd|?-cJyf!CY5'
    'T0m^P_KLZxdXCiJj2$BMpC#YJ(|DXeiKE_OF`0Q~*0B|`*_AW1XQgGkh0jY#!?F*fwR(-DauYWu%faMt9!B@_j_6b3$=!VqZ#zyQ'
    '`El;wFZO3{wJ0#~=KS_|-<gM^GCzILgz?^%(1**X7C2lRdAt6TQp=%_>&H|Rl^OQ%W2a_rYX8_%*YRb*3afI`#deZm==t~CsH?xR'
    'DWsHtrp&>v(9l!fc>mBTbY>WKPMM<yS2`2yxA<J`8>ao4p)EYkvnvlWV?^e7b4F^TR@K9|D%bO|6bg{9Oti6MWptYYR+?$7^5#{<'
    '{0>sS4Ss841(&?p*w*2#4(AR&G&#jVP2c2PjmlScR&O$>cfVm`H4;fWi>*jbh*Xo>^?Dv<tgzYfcb4xuKSW`1imMEFTH$xY>;Vds'
    'Pn)6muvp^l^4-SzR>*467~hRZ3H!bCb|j?U9$|ZNMB@B}yDt~)3cfO4d-)RiHOv#@`?KG11gjQOpYcb_IsjDiguEh1A#K_@6Nud7'
    '?0Jq_@~`a_Wm=i~E|+bdEk?>d?`JafqMwl}AT888HUt|W(`p#ue5Lq=oIBiVzR3xPrO|^Qkr?!exMyvCCp%aF>^%7maC(289T3fT'
    'ezHRU-bu9cedPm>6LZ|dUd*`D#Rimfh9Ry%AuI;*TxsxK0m)eG61Or%dbs#lMIQ5W-*5=bJ0r1BYKS8&Ha__8#6H;71P>JD^fzDO'
    'B^ley`CLfCg6crEpNsx(ezb>n|BTC1{VtisI4|ZS!Ck2Vr}J&K%`9Z=@+WHhYg1Ek!0r2wh7#BL=eyU7TWP0xm|uKYAa|8GFt+h`'
    'M=!p!`Eoq18mgU@=zHQ?8DM8!Ss+0D+o8Jen!?(3Pq#ULb{2gD<th(9Q@S1S)a(fL6aV$)GyT1ri6f3N;7>xvtriQ(F6<-0Le}b@'
    'BEzMoOTh}UpswW?xZ(39RQG*oGJ-=HOGMXaDp+Lcdm`l`W!C4l)FYXwbK-nEd&V9}(xw26VA<C>mrq`4t=Ce<R_>m76)O-DN+02-'
    'mJVcY$Wcqcph={t{Rh+L<RxaC2_j{D>6&SD=9hHLYUEr0;z9dJxxd8Ai7zz*!gqX#UJ;vc44pJT1X_m;J7s+Wiq^;oupPB@Y63zf'
    '-p7oz$O+B(&P+G=4<OWs(qNPShwV_`mhfEvqM?>R{_%ZTB6*e*AV|}3`ahrr^B?GwA1uZ37w_v!%$B(ZohbHhUzvI@VmeoEe=`7P'
    '&aqPsrPBYCQE-?2H=|&iXZ%6v%1ivXLf9*?{S!p0egWR0bk%<|JofkelgBaPmYOk0*B6!2|9<pgq_$u(d$a8fJsE+cX3q$i4eq1='
    'yK>>~jL+?uyzKi^pZ0)8#4F(A`d}#Q{=Yw{ue{HCE@g_|>JMMNOW{Sq{pi+rE9`na9=&r5F*Yo;`^qg?dOjb$bPF+|nD|?CTYL3<'
    'J$mW>2MR#HIrrg1&6P20dg&H|tan-5SFZ9#Nn3bZjh9e}Vb%N3`^tQHTD+&e_u)$@<lx}0h?nknZL$y8?D-;Ws7i5p1>s!_SGsf6'
    '734p?e^nN0T+oOS@p$=;mwK1(_~)gehzorXFQFVgxxyI#ydP|}Ss%XC*^j24HT>-Cg=^vHZucI_j63}U(}#zbweWL1L&JJ8(EI+C'
    'fz;XVHilRB!vWprw-&r~bukV57Tk9rO<zqcv>?1TZ%tgWS7clXeWf86eW5WIp{BQ=R2c6%!Yk`puAo1B>7Jx`BD}lRePvyC()ghF'
    '<E489<57y>P4@r+#~j_aT)K3QUQ`edAkWnO+4+_RgX2xROmfv6uA9PasCPa!ui`y88s48!$Ap-V|B*HDuJ{+=xL_u5ulN^vdGT|h'
    '#J#NiiJoau@JgXzjWjQc_TI&V4mQ7VXAJXG6v2=8?(3+bnN}Oq16@OBRJ_OuMgLz-DfkjiUB=t$$rWmt5z<EQT%Nr@7wIuoGD&sL'
    'h3HU8x%Gf&saRp(eL3;Z6d7K21kW+ODnd{2>77yT_Jk_K54^_D?p)p<VD(oo4E%ul!p-#ljUQlQ^#t;k0_2v6{!lC_Pi}7{A0P<$'
    '3nbQ8-Cy86t&3a2x*(e*M_&Cxec}<Y2y4eeCG{X$SUZ-c$M~==d@brhJYmdWBTJy^=MWNF`^&$uge4!ge^E?mEkCNAEWmd#37Dpl'
    '?^HcUeNFvo`b9yciRt=9w#L|@*!NrURj$qXmpSf2IFFR`+cM?HM5)YAxPiNyDy%3HUj2&q@jz%(biv)^N>~VC3#W;P*d8Rz?&7--'
    'A;i1BA9x5of;$r+SuTshe8%k(POevA!b;2I4E!SQLr7|#8R5=zr7dJCB^g{D?#nPiQgR{I=DrNcO;Z&4?uxB5%)XmTf=Dpx0C)=g'
    '027WRCw^gOq1??GJcAhlc|x8&oF`a>=<HNLGAtaBirXc!3NcI#rJJ0F34kKE@Gffx?V<m(l=VP`;d6Y+wy@&RJIHe04>E=fBnMe('
    '{N||$zo6yNYR4>L*!%Dv&ksB<<2l3xPrrp^#RzVDM?FMe4t}8&dm{8$_VVs~Z}b_Z#11}sXFMG3rGd~J;9f?G+&&AmrgD?+=<ofK'
    'yKQ0b(cfFbda%0C@B3cmimq6<=r?v@%1@^EB#od3NHU|-#8kT93W}#f3T%y|QWDdfjP$=UToQ;gj#^I47-t;%K=fKO4)x)E6p#zV'
    'ERO!xr|5I|Qu5dBnbc`$mi+ZX;b<&zt*nPVY}hJLdjD{BLY3y1*i+hTDx!D#l5}l&j#{zxus?06j=T1iSPRL1_?&f-_6_?MYQ66^'
    ')wBHz^=M&UX<M&A;L*Dumo5HgP`$7j@IU^pkR*fKKP>Z@JIt|Q<Pe>U`NjOnr3fC7e2!8sZCJ!GPvE0EJd>0&O|?-uft{AM;7uwr'
    '2m|A{0~<2wJ=uy%sj?toiG4t+_!v~f7if(;3QIuGneF4ag&cbH70^AY>2k-5B^qVZw8DD|hAK=4&kC@EaxE`P#=CjnHMVGBWae!c'
    'umE8v&!mb)gT;kqB{sx`FpII`1?YwYKZ4m%q`ZWT4&_hozf_8-(IO&G)pOhjZ{W`xCD8UTiC9xw_4ouTDs)vjLb8+m_O2ioff=aA'
    'fv8(z2TLsaPF7o}37>*u_zaiKz^{e1L6QB?B%#kiXOQg<UqJbTf~NyBoSmRpK&RB{nqOQ-fMydV_yS)Ze2J2RFP3VixX>5)GE4Bq'
    '75dQLq&`8{<CmzJVh0ukD1<;j6od$l87zesPqhJxCKMx#SkZk~4Sk?pw!848enJIO>HU&Q0%?OU?w3--Fba;p;?Id5Vr*9+NabUH'
    'QF^x>X^A)%vGgu>0R^IWEWIo(5LEX03LN!<<H8)&ss3m#phdHH;4N)!Fw0}sa0F36A<RGxqH?3x<TNm!*;HY2=2|okCgg_46XI0|'
    'TE|;#52Awo!hGmE9DM<rQ0Seg90Z)RD|z5`<vHo-^U_RGH{sYiYDcfgYrSj4Jb-adK(X5Z;#EaCQvPZsh*I+m^yyhbn;dWT^YO-<'
    'V7BMfmlWWnJZc>+W}pwxKl;Qz-*v^lG``20T`T%zb$+1Q#-YL{$|L0M<0U8bF&*%5?}06@UDZI~Se)z2pX6g6KghA<f?FYlCws%5'
    '_nfzmb;;Qbt_77nIx0Z0S3n4(J%zgVf#(>*J#-Fjo;;B8lmauZU@S?GD^}WhW4s#!o0=nfvEZtdbOGHcemHAakTr4&X$vZ2d>9Fj'
    'z?=>I0tXI$g)e$nT{IKJ8lpMEmz)t$8eeQ26!{LG<2}?)jg>Qj=jgY14@`_Y&~M5)_z&x=`{$^n=@-U#G_G3*-$Mzhai)Kvhb!vg'
    'C|F<6XM6mrhyTK#l{GJyU^FLdUg|T|J+(ePl5Fd2kDvX)oL;%yA%B-l6@|axrr4IGS|iuNs4hr>!c2LL*5gczvw$TAI|R<of-=yr'
    '{=m~iH+tAP;hhPmF)0-Kh0^mVn;?JP727WtDzzG11Ask_ywaUgYoLcLy+>T`7myafc?8CQ0808@Wh}ibO(B;EwucuH;I4be*kC~f'
    'Vmv}D6wrlCYwY*S5wkxo!4s}?je@@(sX!V5Y&N%FJbZBkD7~vswnunF!CHh1LEUfQ#t!Z`>=R`n(&Vx)F#fddm4}sn`}+u@oWkLf'
    '9VX&VzAv!x!Fhm5#Du8H1kb?6?l1|-ABZqdg(&V=wq;tOt^7A;4Jtk-0j@8&dcieRr#nLDLciS~FiLH{vmU$$<F!)i_A74m-W@o#'
    'E?m;$J;YV&77Y%<d=I3cxPjLl-h&ISqIKXbt@m#Kb-IG{RfnX*y`+Z2cF{i+lX=++O2NcSJsN6z;SVQfx}}9LCAh$i<s}J0OV(XH'
    'lG~G4<9|(ZjOLBeqL)|PXd*hNrMvI!;}zRtJM@ubTd?w>^!9@%zHyrdEATz4cARif_6mG6>fKavF~O2IYsN2>QY4`smR<p(KnIv{'
    'fmeLnxg~G3et)ra>z(@OJ($Hf(tZ5v)+}w1_`ZONLC|Zb`lBAf9Lb)s1Z}%TiXbi$d<DxS*%C_>ix*mPuO|cm-@(FVA3>SB0I)Qy'
    'T~A1mzRA!<SoGwvQOTu46ahz#{fKu-NAgd3#Hr$}MXnNGvVBmaZO(vcbjJWkHry%*76_j37!~LwTwgrbSZ~b|TbB!gc#ZgMbK@%f'
    'HEK0Cl8c%91#fnWSGIJ|T}VMC97YNyaL5`_a(Q)JaX27U$g|*Q)QeK_H4sW9^6pm@Q~UxWyLAmJsDmO5BI>q9MTb4U0uqkD3L^lh'
    'lSJZuhx5VSfzo%a37Uc}Uv6dXJOlF`((JZHRg)t}t$2@$#(;3_9Hr|aDehlYeK3byIzo0)ysPe8FD%orMN>$#Ua$i!oD`gFg$8Vl'
    'ha*FeN!R<83`J;&X_Wypp{x!F8pepxH(k*Jm0#`O`f0G@FO+uBn<eNi>Odc;LJrJ6=z~^itwy*oYXz;T_zdtgHmoae<p~PR0KSJW'
    '#SIhvKo9Q|Nl=Ukvkh*N*&eM<l%hS(2S$!xcu(g1c|2$LD_NuHPzvN$#6Jp41y}#10Qw+VjP=8@!roki9w>$RzpLb^4)lQv6I;8o'
    '05P5#2W~d`>z3;F9bRu7FDONI1b{RgFIFgJBm2Km*M8)%%{H*|4z3zl55|dKc#o@!Eu#llvI`1}!z^$!hX;oeqmPZ2n))EghxLV#'
    ';ckNmX#PSe<mC{Brs_Z+rY=gV-?=SPspBt{9?XE+YIoGPJzStr?ZoyvFJ}W^RqmvarliSUF2SWJ+-?AaHbv<JdV!`e@3ZwgYA9aN'
    'wFM9hw-bI*VE@-Ul`TU{8<gLm7k=SO#aW|2nz8ZBkg)|cd)0I8C<in6s-N_2VA~aAsgJzi*)GidSE9Oov|aFCe-wMew($#JQdW}|'
    'pb5S#QbVYHfIbC1B^N=4pbrQ4PHYXj0%?sAH_r!3@wu|C!BvXAfkfZ>>Q$`;HzFK=+nNjXgE9qM4BNqtlH|@F;;DsR6utvG;Mb)Z'
    '_W@)y$Cs>2atB{v)eX!W=M|SK1>?H!a?c|jI$Fk@ai;MFBvpqTQGf0T8{R`NRZrJ1d`V*hatLw+n1hh0m_?4NKhovk(E>`cpOkv='
    'CK1iRZLjIdQd|iYN&PNqj@_zjHkN8duc(2Mis-|Y%yRigLNC$;Pb7(;TtPFy>QJvc=mq-UcX=r0h;WlQFy@oG1hfKZ5E|=kb>O`X'
    'D)6hKU-(izL_g3UtOs2lfD}wCgzNOloe5wGqzU>-ISB74j=tdrYXyZ++QAK!Ryfw6H;_%9`>tBitEP*v+cvH-7y3D^T~VJp*dO)I'
    'eKzr4MekX%^$TC>%7UT&Kn<9@H05Y{cZ#v!u~4GT`MQs{w%KDGD4pPv9=aSfG~69ig0RP^6@8G_dRLI1Q=?<epbXl(RG_f|9!aVh'
    '*S9NLN9kQ1f*fb98<)5oA-}qHpe|hTQZjOkkU1OmaL&*Ve1V;U@|?85FTA(3bMra|{Ic15zJ)QMetgGSgd{-emCOnN0MNSnc>k{z'
    'j9)0-c#kyORbxO2<vD;eSqG%Jqy?ld#<Fk~&0gQWAtY=;vTW6J|8@BTo^exDyko#Gyf?is;o^<F4++9ui2pj>G_an+uBc1gDmk>{'
    't{>fc!Ft<a<%ZFntOd7DfW|^eUlf->oP>X9gH3M9PJr9;_W}A{r;tUuaGptdy2b?H85|N}1JFB2b&j~r{o?jrCAa3gB-dR8i=qcf'
    '?NoY)O;L!<0YHCUx0{NIzTdJA0C*@TD%^z;9Dv%F?3kT53;Xe118ZVS1GS*GZ2z`+Sw8B%?RLELwU1x7?v6gNk9dY(13jXj3ZCC3'
    '0Y@Cg$Laa~b+_Wh1)}G7oL3bSdWfFm7cN3cdp^JY8K{r6=X3l*eQX`i@3H|j+v3vabNrg953L_i_%0WOoE=&=koOP2)@62O%iOF7'
    'oYZhtilRf+7T3FwlLC|3w8Ayiw;$z6+PuUA$rtV*^w#7Hs8I2KfOo-jg!>3izA#7#hc85utmT^#+{l8#?&?}xO8`DYs1@AR1rH!d'
    'E_}{_F4^FA#f@)$fGe?eQBJ%N9McdsEVNJrHSJ3YT$c#HTve-78JAeY9W@eWWlgxxd=GhSn|r7D^k9xh%sRLOC8xz4qx7yaq4R1+'
    '!T0!b#QY8Zx_>yM=o?D!YE@n<#DF571^k1z9WO|Yr^q+w_zJx=ynuT~-PPj?yzu_)=dGp-+rv9BFav{~@hS!=X5hUmJ}xdn4qx78'
    ';}X<9NoaohF8Fi42v3OSYkOSH>lS(W;+?nwm^oQWFiUTERJ^`iXO2YPO~1a*XAf|LOqNzV_RNsU3GJXyxS!tBm-h7Q#?7|*3zuud'
    'H|WKV0R%<h&3KEO`Z@IF8_ovo0q(Hn%7iaQ@eO*lA4!1)lRhDZ0?+J%Yq;XOJNg&ADtkqHh|VQZMQs?~l!ye8kRwB0L5r9fiAAn2'
    '%+?0uflc3dXHx*WHPpcp2ukWdo32Qe^~jeGo}i1j(O5a$gcdwCmWmZ-qo`q6p|RW+)dVK1fmEPt^CnR?xENCg@u0Ndw<jDc93~Z0'
    'wrNf5lo<CJh2zG)$0c$*A@2l+o8hbp>>uIU7qBO=yALnxH8bFDgpCl>TUc_1@rpQ4B3eRAs^Bon2U=9(1u}16UV4&AoLC5SE>QIN'
    'lr8}aw;^h%6cBd^2m_Xz{6W_)_X7r57(^09NAGFQ8vI#qX@_`WJ-D~M+cDpx4o$IxTJc`f?v88Ljf&t#(Cw*##?c()b=OG;9x3pe'
    'A%Sheg_p}+D1@M#n#{>}Cf_a7HVk;z;1A?P=(w1k0hb!Ght2`$`k|0VnJfUElg)RFPCW%mG`K;VMOR-s_MZ08K~^VGRKdFNZjt_t'
    'jOd6ML-5YwscvH{JG$N8x?}IS7KhkI3Hc0n>$uNfa4a}cg6niT1`Y0J*w-NB(b*H!#;jb`Nb%bIbp<<EO6as@&}{&Jz>!?pXcz4x'
    'CH-EOSdB^(5v`@k7of1A8}QA)KT4D_ttWabz$~_P+XPO*(aK$@w`*JCj>lhj@oDRlmkmVo93(=KjOOA%EnFz6VqrB>7F4fDAX7n}'
    '?EQwaghfob(?T)ok|*)bE6KtVZe;M5TB=9*e7oZN@kq*8wnAuP=f{OV_Xs4+MJg8Z{WiCNlLxuHOkew9Nes#)a7GInpdLzzkyN>~'
    'I($M3yc|8E1U6MlQVm}mkjis#UpV*-8&i>5aQl4sD0tJ0>k1Rnb4(SqqtGiuoOormvcc8%+K&c*qzqy1ZZ8+w+~m7EBlV?xIFwMV'
    'V;1#^X8}ZRLnT96;ZwY>2Gp=el2-cwIiSebgC{8Dr$C@5R?I2I(hBMxYpa$ZcVOjE5)_@Ep$zIRaDVgIu=W6IBz$);)kC~)j8~u)'
    '^fZFE5XLLlgQaUd91n`jIjiWjfMTV9qN$&U2sq%$41=FITP)t%75Rd2zsB|mzLED9ulCa$gsjJn5yWb-L4u*c>e!>C`rwp_(0zhF'
    '&aRD>(o&)eGLR%~<OO6k6)GcQ1@sF?p=IrvWG&NM5s3s=!RAC_k#rzo#S@A0Nm0+Kr|AbeIVTz$;<NyifR&~#EpocGioI6inIiJ#'
    'Bo>(fz(Q)TTbPlp!4J$hu1PK2Ju#R=At9H!hR@I@Tz%xh@gi&pQVJzgCGbu}As(va*8kA0Nxoe#3@i_v^r&6bmnPn)e6`{jg)=6+'
    ')Z`p@X9by*fD3egh^0DTne=Q^OOxs<4D%>+U5h^3?fVXQXSjkv$%)$O9E_qNFFsr>;_d_`_93MA_+Uv>2~4c$I)<PUc;P(oO;L1O'
    'Wke5M6WE-_4<8e_IpD1oqy<et8odF%oi7QYvNB9|vrqxq2<-uE*SS<Uv_Tvk(k}H8qM~TObE^T=KO$!jcfbR8RnFmk!X5&y0@$a>'
    'R(+_E0<NC5f(fVEdQ}HFfUI?(AfS#rEWt8!cCG{m4!*L6@E7Oo)^0C(xJtso0Kq(mJKzCxqh9P}WbOm8gL?16Jfshhj{(4r*;oGQ'
    '0<VDrH-*#S`%OuN^?+~SRX)@MaLuc4mqrVU4f62ejsf&wegQg(vY-#>MAu){gOZ}UxUV83I4Op@xcq_L!BVuq!xs>XIZL1?wZwzP'
    'hgrhmnW78Hk2p)9u=a{|-1>d8RWo|uRJ(Qtcod`7%l?X+2Y4v!05!Qg-fvY0sL36ixUVmdKM+hlL&43R({>w>10~!zI8%3mZW%kZ'
    'm#V&utf2b?KV?)6qDyij9*r}#)P$yqzE+%~N8qH0!sS;W{B|cmx5=+j4TrcyN=yP(iTkd;0lD@FW(K+T>&ax)C}#^ExXO`s7dFRT'
    'SvA)AQYi+!_;Gpd(hn^F&1}XH6i>%}%zjPx<bKP-7S&4OLpmaI0b>RvM}ZDbK7e24TOFHnD*`8APkVL1Lmmk70?xZa#bv7+9-|rD'
    'YjDnCJ7`d4FY70W@~Z%W7y1Br0?Xtro}b0KFm?CGj_EINV^GY@SyKTxgW(O*1{llL*l$Wp^|3Uz0qBnV!*j6N27v(urv;)1`Cm1r'
    'DtSJ{5YdiYMP4YO;1LF16?drQETAGq6cDSIV3#0$k(@3T=4=Jeb@Ji11gfyhMLQ2FiYgWV(ZAv2Si(Gp?yL$#Dm1AR5b;__8e$qt'
    '!WY5~s38V;bdRD(LpaaB&2c5|F@36<RJ~AL#35)+@ekN1{4vcJ%{?P??WjiQFv8b?%gMP#sVoZj5q%7^iMD8ymPBs#TMmPyJyE%r'
    '*m#5Bti0Q*!X<Np^a{RUm^<^H0wDqkM%0HD&2vK9{^pprld-@4lKI&Yj?xQ|%bOkHC}pEzl&(5L9tisijZ2&y^jFp_#)GRP<c#UD'
    't)v5<+hVlXsS-`fmdM~|HG~uKs~wJLl&X?EFg?d7sw59MNR1rD)kx7C0U<TH4^7Iw8oqO4He%?#mfj3@VneWuD7jvt8l;BEFH#1X'
    'ZAZ*D)THW#HScgD(VG05sI};0^2>D3-k1hfvrL^4(?H&loeN2W{V|EGxT}}qh?VpC{&^P@QYajvl(WT2XMoiEjTmn2%)b1}BZvkx'
    'u?qU=2rZ5c84U%BFBeDi0}j70$*K4h@eZeyi%!;`mm*9&i4Sb8<ZFwuUYj2z9f%gJ@H2A>B^yV<o~ys2Bqsz?E+Wb{KSt~q#j<8d'
    'udOWAmI=>EF$MD>2_q+%iNu(!>*L=wqi1`5^EOzodY&VeWtFQ?H-H-bBx&162l5$b6Z5M0B@>)PCR?5QNdl36ee#T=L2I*oI{?ln'
    '*cA@N)J)D%EL1(&mWTyTXTVcL?s4q2r}B{v-@L>DgE3r62o{=cM$IwE&GW8lgwSKin((~Eag2jws9nw_s3#jVC)7PF@iArGHb+8h'
    '#iq(?UUMWiPeu4~%aC=0l-6J=Dn)b6RV&fGm^FTku`znn`~?11^dJTEanDGC=_b9}WJu@7jU3=UBx$*2SY12YL?q#Y|G7#TmB`Ay'
    'Ud2x*I_+4>)7&WrvjvZw*Q8}N@3uOMs{oR-i*W22$<;YxR-;nVWH45e)YB+9EOPo_M_dCxp7BWgje{*w+BvUBrF^YMlaBAyu<#m0'
    'L{WIG$TenEE)7QH8mydSSI<bUUZQfxX_9N_SB+{AL+^MbT}4D>S34&}vq>WM8kK8ZiJ1l&h>WTJl1WJ}R_<FHa7pJf7+Nx_cf|lY'
    'dB8MlF*$6~v94SaY=|V1BB&+YvLlKX6>pG;oIEMiq8~N~LZ0~sMU%4_K})94*hoK0$;q*cW^5S}s*n#Q%|ulSTUIVDO5>!IoE(a{'
    'g!F^RQsvsCH3K`V8J;&b-{X;Xc})(xx;Xu!Bq=p_R4#canrt>nI=R32H?{#)E`5oU)44#|>EYH|3}A7Em}V>((WI>CnjAJn5=kG`'
    '<jm~IFnw1Lkvpt(K`u*TN~v<`f?6Y-238|oTQkd#ITUHBT6>&c%28=ta4#%Gv8oJgmPBNTBqO{Eq;?grS4si}*y3VQk_%3AOmr+n'
    't|1MPn7E7`W$<OyfsC*51ER?*9#gOJ116)8cVFQRC_BYuEskX+;6Ls?3j;!x#Tt#ed4`fY%5^Yyxo~+g_SZG=V-64oH0?MX76-`6'
    'i|?dXb*C7RDzrI#k{_eflE1J>mO)lH{6KVg85lm?q+@hRS`itfm(QcR%1$$yuKK1GRkCt~DHeG{x=QjSG_Go#48k|O6yq@VN^fM~'
    'E@J};7E}$%!O(YxTQ5$(g8dk~xZ;Bv5%=5EP^+d?J&T4IWLwV8QHagK@D3dz*Rn~D!jaM>t=G`ZQIKmn7wk=$UI9DS&@Rb4{fE93'
    '9W&=b%YE(~n|N|Xlhu-TMnj~N@1-eML^zIZ*IXA~g)b*hHLRE+a^LdU;<chR=Kh|Pv^D2~<Ran3)z)k{^I8|IM)&p9OStCO{`jn>'
    'm=@1!j@cU5{G<$1{58N$aPy5DZr^%OUH}uyM&9ticf<t?Z=y6W2m<7-_zE9{Qtgp|I8qwx3HQM8SCrDEZ{G&^PzbL;kSI7OD4Y**'
    'ax4-S4C0#*&_%42u=UE^y27%{pS176=DNZr3!4elS)GBHK(ey`adVHTTf(p~Q%-~{wiRKH2*A`#W1p<NQ+pp_Tb0RmkG|dI*}M)3'
    'wt!G0#@vYN>^lO07;xnJz@qTe?+pI=DVq#lQaIE7xm<=&Anjm8N30nlr1@@yme};!A4aKR89YhhMQ)S{?5Zk*x3t>Dj)({Ji`F^c'
    'WsN?rmX!EekZXqC<Hwj8Bg)`&sXjwbzyo?$_We_~<OA4^oq(~ymvM!EA%7O!0#EoVd-aYt%4)d1sSFnb@W+$<;e9WzbLng7eFr<Z'
    '%DR0zqpZvO)bzvt&ocOaN~dKaX*^)8z?nZ~Oa9o}SD3=5(t{kg6mH{0S#|tCK`=TW(5v1UA1p(}3jA!1J~V5TO^1;cgst;|0?9N-'
    'kW_fUa5M3w%Lc>ZhIb+e2bC>^ul<xEl&{*|uS`mK1ePv@sJTAO2cUHrW_ldpE0lRG6t78yrP7<J6J3TEKnqtg3Mf^;cR>UoU(vh!'
    '{R$Z^3}K;QV7Rn!cOcw}!gFV#1EbdBRJb3U6<;s8QXO(P>BJaoQL$x(L4vUs>5<HkyQbykG6o3>rG;gT=xKw&gRvIr-3>}=xw4bT'
    '5i>(<{$?3s8gM*NSy#NlW~@W3#TrowRDra{s=e+fH4s%mPgeN8668r`^0l7yp^mjU!?$^kC)U^u&tYy6T4O7`XQ?oBR<Og%^}JC='
    '?G{jh1n=}3W7(p=v6dGegiklwS7q|^UR+gNUQq@=cp}iKY&gn+!3SQ8^qW4D5f-t=6lZa`s<^z0P$d{Eqvgf2<4CAMa&j$BMLun='
    'DrF2-nSw)mmQ}~6G4R}Lv1PF7eqt@suNt@H+*U|zl`%whWZ8^xQfd#>4W<G?H$%C##uR;l-%JU~yv0hERS+YOb-@MFbiQJaUZ%+='
    'Xn3_xOCwqi=)hgy{&J0&H>i-Bo%Cstq7V|cQWuk569vo`R;hr=X#>BBR?Vef?a{f}7AxF*q_&{HQkCJf**9#n1|q|;bCe^(i6asj'
    'dE$Aqgtv;%d;(5RGK-hlLXML=81K6c7AF@F-iaF?PJWnA39PruBLl8>%M%cA5@-)qdLB#+dqM9c;kOk<F%zspcx^@a9E`LTUK>E!'
    '$RbZSLR%3&f-c2hp|TaF3P8xb0oVj-!LTaftN~1o>jM~Tf?sR4fxSdkGvb<@=z*dZC|h&`!k+mAq?$Z0fRq*>Y7!Sj=n7yqavl3u'
    '3`Qp}l}Gsn8n2q^9PtRU3|JWQOL~c=M))+LMlE8Z5#Xy!yQB42svW!^c&$g2F#?M{x>NNJ0E<0Fl6eB8%-Cpz`V&+d9Qg!9M@yez'
    '$X+>+5t2=BZh7jeFGT9x>4j@tH+VWqRTPjJ`=txyq8<~0jXc8J)Ml!jM7kUKB}YplbKZ`?&9=Kt(vhnXQdtEvXWTiepH%>Dk2DHG'
    '>I<~4!pWCTF6uEyxUDA>c8~ydvY|C%-T_hr5dpSWL)+ngh^J8q#s#!Q5w?UB6u=GO7{aqwb5Jzj0fp$LsAlN!)A()?b_3tToB-X0'
    'EKFn<Y1N0Fl8+Dmxm@LJQAQ^b_-W{BkDz>Ts3hrDR96Ysumc{12^@*MJ_=FBq&-pY03+v)v0C$zgn|#?C4uZqmSu1V!5X294vszV'
    'O5sPa1b}D|J`X#PHKkr$K$s2tR#zgUl}A7(0&p=12Q(g@%dierO2`_XKnPJI0GoFNoDGPvh9PeV%R!VLcp(ZbrV7qS_&_U>K_<74'
    'wsxZF6r;5WWN7i1uybl0uY^@e{YuI;4fb5@I1x~0`3F%HeF2Mj-J%jOtH1@PPI8lSQwLNyr3*X`FmgU|(r`m)E}fhz9dGs%m|fvX'
    'M(`LT8VMAs>1QF(FqbRlY|;Lroy_h~fQ@;B_eUTqxxx>fhUq;RpCE_n=~F5tMI(E0g5~$pTqc)Q%7~pHV-9s7f0NVcIX``TCI)TO'
    'nkfd^qm`3@(nGLjxX&AQrmC-j*5LZI<jqudsYnMDu3t($d4|A8ge#8XQnKv~I;+?L=*XXA)1M?<dF&@p<i{W<6yFQLt4*FmhnM2I'
    'P+Gp>w_}1q8(-hK%eNpd_nL2MeO>Qs(&>9sU$&1d^{wdou4s7CN1o6{tS^svAu)Wfl%>`88oavjwWBc|yYDi5c<09q2(UR<M%+P*'
    '$+CS{_#8Iyuh+Jo?xQ&kP_&&=Cy|+5Mp4>Xsp@zQylIo2vW%)U&3^2okF2$%nZ2c{ROZ69+@!$tWa+Xgnzkv4F({GLzIy0zLM5zE'
    'z|tz9UThYyu{#)_(p1o=bZ+K0TVqEOKi}U-aRFb@RgCvYN9y%RFk2k+ED7BS0WpS=g4_bc7z8pU715)BJH-9VAZ8Hs6rBB&yA1MR'
    'J3NrBl)O~u_<5I;E6<_Sp`dOlGK{{f@L`1mv?{D2B`D)NX^li~e24E+i$Xv_MH~_SPybc;#lI?DRf2p_wuUKb`3Ow)&?Y6xNFJSe'
    '2o7;>D*13+gpuKcaXa2dm&2nUup7mjB8{*qvU(j8%tNr}HCn4mwYi}AOs#`(HO}W!0iG<gW#vnYXZ}*d5O8!d;qkcBdZDcbvI{kK'
    '*C=X|{M@8u8z#;t0=_71r89K8W;PC}2!)A$#7t-)bE$UfCSC?pFNZjS^=h7T1Q1G1cT0D9lz9m+EgDjFOcEb}5IQw|ha?KgtYJhD'
    '6Glu-QUaG6xOusPPDYof33EnwE-`M1@(6JOA3=VI8pL^b0qCz=EHy@TZ7_UENQ-S|Y0ob3unQ}~mOa?ezJi&xzP17&mf8xTj{}*N'
    'n+}0a(Fa`<4SmX6fJd3w{1Vm{6R!w_rXZR)O3{7eyRwuaT?*aQkraCj)2C|;%|pd^y999^UML*WlLXMT3X4?KOJWUPlmMua@fix='
    'u*L|)lcFGVeK<H^PKDW#_Z;V&EJ*{x;6f?^#Zi1uFL}VM;N-3YIRPsHA*pHYfpf_*QJxwc8wwmmP^URxm#CcufSaUJX}cJXe?YN;'
    '4Za4CaP<J+@<a$>=MC0k=kT$>GBFBnPH@|n6ZPPGMGq=9I3acN^n<V)xjRz>nH)8gWyReV{p8CsW6^rW{3xhY=AWvn*f?-81;E+$'
    'vj9$~a$(R4(wE>cADKST^@pp^JirQhs+hUnBo3}*qHy8z+rBe-wAoN^l8qhEJ@FFSGjb{EFp}FHw7>##F8R{Jh#CUfj8U38C3J-`'
    '&V2WLrTfGO1}w%p1MlhBB18Ys70StzmLZv&kq!C$Z)rE)VV5?p)ymo9b3>YQp%F9`I#loHE9KCz?I=U63pi?QP~E|FSPwKr`dzI|'
    'k`KuI*c1eQ-yMW4gjdQC+VeZ%px%hOpooQ~l{ttcYsFz_yNt6BE+JR=U4F}GzgIErj_UxE(>CT1V`}hRnd^y2;hx+iMV&#O-Rwzr'
    'H2Nwx0|aRBT9&t=TvPZ>t{aNFJq|Hp6d9t&5EtYi6ZVY{w$3bzpUj95ol&MuQ6bM6jm)5VhTX4F{&j9Gc`y>pwt{L3+4wsSvn>vC'
    'ewgA-dtFFtZWUY!PzZ!}#|@YENEjiD?-RN}!=+4s3Du=!vX+~?|II}wWnq8J4(3G#j(VZkeM0~jv*a5qNLqqMukB<|5#b|EWOWUw'
    '%1Fanft~tHs4Z@VZ%g2Fq<%?D*~EkBrU6rLYg3|MLG=?I9=IA%4ra9*fnFQgO3i(ek9dX>Fad&kUbTw9q-J2QSw>8AsTm0CdqZU!'
    'zW$e<-fX4y)zB7FHn_Jj;#sSfI1iX;pjs6}S|N6}Fq4oT`NT>a4f$G+9Dqy2@WulCrC6j&Om5bTy0p_XyCfeCf;wvu4zy!<IVReY'
    'j;CD(owu)4ZLG(A><-2rF)YP*dlV%b;wZF(bEWW+LVam!D;g%hjc{Z2oDC|VSSD#!s6nwCipI(wF-&VZsCko1Gzf>EPfeJGuNZ@2'
    '>Wo8YaJ)4&3Tl!?>Wg@7WC58$z6aEY2YqM8PpRrf*Q6%6h8>cdGF+uyNcf}xH=>rMl;@P}W9mS&q$j#eyJ#Dh6N6%MdQ)Hlr4Y{)'
    'C$|drfPL}3F<+yhgPXAf=C!MMBVLYR;H>~fIkkrN86j0kYq<&XTXso8OorUbZsE*1LUNl>>O4{ZEtt|ONCl%9SD+_lM~=2pQ6)Y('
    '4SIr_Z~93B$PR*NRM?b>Nlt4xWcx7&gR^&R{wlJ5$ba$yBnAyKk(Y!~^*Ca?1lX((FGB^oyqLKJk(iMo2KW55&r8Jf(6Cc;GUu_B'
    'M5hYti&g2T^9dzZ;#?}*(W9l#TW700)~sT%h$&@G=Ot^%OUj(iRgzvMebaVJHzgS`<j%R$Sw#i(UZIu4AtGl)0YeyUQCj@>2zT)a'
    'A2<<D(CMn}(32LC4s>gkLWTmw`W!}y6a{b<1%XY30x9TjC~&VMh)Xs&gg)UX!0Z)H2>L%bv(LEw;SrRsRnniG1EZ^eN7aC$SW>8E'
    'm+^Z|`n61#VSMK8ul05+7`@SCZT((a5lz@#>V6S;q)ba)mL&QT$&F~WAU}_F%gIqr*sW+z^10i~Sc}qYnfYl@iqLUec#l|I3b?)a'
    'm@#Js-$QlT@_c&2skK?7p-Xlcl{jf}=QEUpWXBM+`_ui6k7zJ1Kkw3IkbZhLyt07agmhRdR&!M_?7?RL3>MHaPd;!m^zo{h1$;Do'
    'C%Sq##Zf^GFS?Qia*X`E3F$M<3pIQ8$T6?kiPHXk^tGf}Sw4GGW>vtGFqhEzd?HmqpY?5j&y@?Orq3x8Osjx#ST?V6C2>uypEwH!'
    '?I;A}{T2?F7FQDe*Sn(wHkZ<2bV12jSVq}ZFCIq5GWHTNnr}q(DqxmTzV_-GjPflh*|@-fNy-~l0#Z>B!sSKR4Y+=Pc$xG`PY77v'
    'AHH!VfjGPKWhuh?>bj?>zQ`cNkF!VNsso5BEv`qIPYU>xEli>eie?aM?-AV008K>FqIk*BJ{7jfkPioBFl0kvT-5=cjv`{n1D}lX'
    'MSL-iX7w+cjefuku~E9Co~CPA!0DlAuX;ugaBb6wZU0RwTD)K2saEC}=_J$=j+7Yfkt4Q8mijtFHrMHDy46tT*#T5PynL2?7hnyn'
    'F42_~ynmWNv;_rD^yL2N?o80*N3dkLeVXS7R(uoQT5olOT^BgTbmLVMW`QP1{1HGekk4LW6c<4}LMrO;1a#s3`ZZx00}--^hhL>v'
    '5drS|YcDDG1mN+<VBN6U^VZege=1vqMh_3FmDE@qzdJ{GX<%dnSy$QHmLSl1=OaI*PJm-Vr5hN%=@&}7N{YbMJK?HLXO%KHPm2lS'
    'aSB(GHf+<bI%UKyo;BTDHsK`oJd*gzlWrR$4Yn+xZ9>em&12PO3-gUjyVX50PxxTZD43sqNj<Dlo0qvz{xO^or4RteB<Ojd&I?u4'
    'Sq4acS_)TO9|+^zj|2pL2@U<wfWvYFBNj6cv4Hh9TqIvwVmKqD(;^4-OoOURND-k?fZ+f}7wwn7CZxDOE_z2G)}y*R#)3xE!r}!s'
    'X)_#h5xysW^Q<H6UL%D9$96q|am)86a9aBl7_Rax1Ny2VUGab@pFjfLk5NL4JWhayIUXZr@<5H>Q-fwlg{=u+O2bkXVYcEo@Dq(|'
    'Sa#qko++5aBD_=ap4Kg?qf@^)v>Yc^*;%I7X*Do5?3)+y>QUk}o&Z!dP9j{`1h0r<<0}fO5&fbE313*kWfUeRe>I{xu2)!=#i)=R'
    'b&M4>=!tiUU!W8)Q@K0v7w8ET-MWIhZy`3YaaDmWj9)0_>cUKM2H_zp{9yiig*YvrHv9rNz`Ijkg7^jQAuhP&%+W8D&hukfUtVP5'
    'J{#6$nx|=ed<JtF;YXUSZ7}D@J1yM0ij#4@ge}~@X)><E($^yG5)Z3#QOo2^Gd$J=pv@FcGR5#L|NgkD9VKMaw@A;#s<=p<0t+}W'
    'NB(Q_cV^}+)(&8qw*~-^>?d?pE13ps+jDJjLscTIWxqASHw(S130?~TFDzR`!V*TBa;FNnhv;|kVv&X|kC&~NmA_t4H_ae7TPO|W'
    'Y+>L47>KuxT>Q)`2iOZP2B5w%EwH{f^ceBW261#;wvl8Huw{TZBZCkgiSSX&FiFI>Dw~psz6KJ404+KKY`W#Lj4~G<@yd|i&)8;6'
    'l83I)3&`L$l~v+>ZkI;1rMJ&~RY9@Ww?F2)D@(Uvaah1acQP_^qg6GHAIQkVw0tO_4Y9ih;2}`}0mQNf3|5f@!-a!gpJ{v}G+*Td'
    'zsP8Zst-u>D#|GdAR&U5z$!h;Y5b<8f<^Zn_j`&;8^^;H)FehGyCg(DoU~@rQxG(`b6J8*GaZG$nUtYkxNw}uah<#T5(W>hr*W)j'
    '{ynG3!*L!4et3GlPJvhDl>)3l6gq_$+S|--h}3(Iz5w^ITKH@U@rk$$ral`|PF@OSNF8njLQp9L>5yPX@P&XcDsc`xwTS94@Da|~'
    'O2&s*1>i-<1UfPU82A3{surbKs*`!mUccM*T7g${6~YMy&C!!9s=z@iu^J|4f+ybN3Sic$F%SW@R4Vq9`Gq%ArU{jZKzLlKz+kE-'
    'B5LHOyjX$eMTnnx_t5o?Ow1c?x?ZEV#kLvV!fRxlaR;A}jBA*<%MfIs0@K|usyR}+NC4h~^VZto5{m;?&sdEX=w_Bld;l>zWlCc6'
    '?8qu2v6dG{K~POmNcEzPb<8%lcr48XtK<hwrOgGPLs`yQ1Ddg+MTJQUI!Vn=(MK<!lraDeh3saL#C(qL>tRp%ev;sjgJ_6Nsx``o'
    '=}v3o*K~7O^qCMOv`A~_Wi?%+Af_ncNLeb|IsOg6!UBNe7#lq@*d*z+s_DRNpG*n*=4=8sEoPI|s1K}?*@H2gf)_2ckcw46hoyk8'
    '#m(d_k3yKqu9B5Ea)!tD#sFITxUcS{FRL-{ptNz=q<>9LRY#gwMRcH@w8a2*dV}+jNx(d!)urS<R!M|c(`-Zm=4~~vmKF`Q`7;+a'
    'I#tgP_u&l=h0<JW2#9-Svj!aZ4Wf5AEJ$#`G8ZAimBZRPVQ}%4b1$;x!33|g{Yu2K%FdLpv=i&ym)yq>U_@)Kx4U_OKNnprmQ8G1'
    '>?n&FSY<FLWGbr!sPrwBgkk1$g72bxN0i*kI(s~nBTeeC-d^0AV805{pF9fQySbDj9v-ov&dO1}WG2)r1(Pm@EYR3wl_U-ku)0;v'
    'S$?<0*hpX5Dq%A!OEANHS0je-*C<F|`+4xzj*deRC<cOElyZa;W)@g&H@vsy1<oe@b&%D^s0L`SmxNkFlzm+IwCzjoEF$sIw67aE'
    'rM!FzUyHebBoLS-y5df4N;#Dx=cYfVhqZhS51S_oc79+k;Tz4BAMx*&*_8}}36ZQ;R|(Wi>3K{Y=D}rR-ttq5H<VuZuyU1R#3cP{'
    '*|SY~MRHP5$w`F;dPM1}WBw9-H4S*AbxgEo5{@z<5+O5lF<F~lU!t#Oi&SU!UXP6<dOa7*GvDLmMY-=}#cZC?(*$m{l;d8=t}a!s'
    'QdG&x$;qBKQI!lt!ihRsDBUF5h8d;I6qhhJv*aZ6FjJ;-DDvy0B+#;@V3oGXf+LB@zv?H~QNTxrRkq;lEC4^0lw1-WmaZvF=)9m^'
    'q<wn;3;0Md(z+)W@Hm6vZPvr|ZlN{v{3U=?ULz9*7Z9k`W&0Qzx9DzQb0H9!yi~)FipdMHETQPmpBvrwgn}Lry+H6JeyQPcf%ECF'
    '0of}3&tRDbIu(>5+%LGfYgG!|c0W>3I2>Ku5g&d(aWl@*;exj=Uw#{!8;*)<=jBazoTGH6>DlKKrx`u5`oiPQ>`$Cv#?Q%T`$!Wo'
    '^*xR(>X%Y+65Ni8AVyGMXU=|KDa}-5ssY~k8r1=9w6?TxF>*vwL%i`%@A=eAwi%DQgbEs~k>K1G$lM`=@yMhzcCsUZ!8L7BMhPR)'
    'Ft^t~MX%7rAt6Fm9Ie6>WnNj7B|pjs=bx#^+ssY(l-SILWvp$5hjE^?jeB`G4cI`4vYp!sI)yEhINQgIl}i}gE77t~q*rE2b$-B&'
    'Nv$!dIbPe`NWF=z=_-lA9a|<7zhip^7<6o6hk}!f0Np#Xog6{oqZ+xuc-!7?e)GEB+ct#~X9(Rhq~qZt@6*)?uu*#`bpjEt|0s<h'
    'B1?rF?boOUH7Rtd79A3tI*bH{waDp5@|BYMB39v)>RwO^L*pav{u18#8b1h*;>suCD8?l?Ho1g*z-Fp?y*t%%bWawm&3&=w?yplg'
    'wHz|gmU^R7@<y%ho>GEHVN+Kr7Nvwqm7)CMwld16qPFD^j#m~ZhjN=@e0VO3o0qKCY)bX5BS@sJg4z>Mv(=>1R!HTOMyfsFO%+w0'
    '@}p1D&PT@wj!NCV<xqNVj@!D=w+eZTlRCf&(dMWnJiKj7+)D^h=pTw$yAe@n@ncGODUIB3sjF>m$|qaX2a`&V#zsg9ic_i!;%XI8'
    '%&_O{hf7$1N2iQW-Qpp>P@cJzv$@@00YOVWQ~@7p<3HphX@gQgH8yhMw#v7ysE~*(;3HY7SZbw)+N&h(<h;D5`VOj37x0m=!tp=+'
    '`-IB3=ckOG7LRn?JysxDfWI_DoGmOLYor>5*3+_zdfp%9nF0`xgoW;v#ek=mGbFiFIf~(Bs}wa+@aFW3>QwxBQYhye8wB#9oLro3'
    '?;_lBW(Z5mNy>OuLyGAB_fW#<6!a$5m-c`X`kDME4<*0E0rwWsj0ZL>TbHhHY}{k_{6^f_UoLlaM7(~uckmI97LqWBGG5FyeoEi?'
    'n0t$EebrSp#JyX`CW*)s-IFXi{ri|ZgZdyrbYg(A_bcxJNvqP5D@#j_L+LeFmKL2xsoj)q@Fd2`lcYVAh$>~zOr4S>Aayhf`kA~U'
    'ZT5@>VlmR+ROhf*B`cS2g6K=FldHRW%@4CV5RQu#P4#T_WNr0<dou^1ddD|I>?)7k&OE>>$)p;wk#9=8MrQMVp@JTa+2{A}J7fAy'
    '2U3TuKxriUQW8jDob%O7rG^Ep#y!)KTBmp_1}x>wu6VRHHfHePdHzsXY80FO<z`RL@P5p3PMzYZhUi^-#x_^8y~oM~K&7To6;ciC'
    '<)XSp#Y?5+PpTx9s!;CTszH09c67blT|?}fln+#OxCe;7OWG4vKJLdpFiRtPq&q1&mrWtu2KT2a$ZWEvsS`W;M@ed=)|fcG3igzJ'
    'N3BWIGR>^n$f(5Kf7WlG|ENR3YCVc`v6`z<wizpTJ&&+H5=t4JKHVyNO`Oa_Pu<qRd9Y<eor>*9-eG}`(Y|k?=%vAjC+t;Ix7WFv'
    '8n#`Fxu|5x;W4|UF<^;7_-_9+{{324-sW|3H3_qIB>#^6WDu&b-JCjIphtFO)^VX&SKf0b|FS^l59u1@bv}}1WWAr6LQ8^5d(Cr;'
    '>>-pT;)kuISz#(!-qE?Y;E}8-+MT#v(XQd6NBayNJUB4Hma_nn@hE0^RpKx|Y8c!Dm;=KZ0m;x%B8bo`jHAk^TVB?{4J$4lXtL+6'
    '2qDnJFs=gLM9eg;QyY|)DUDyJ(4rd;Ufq1xFV!{hJX#Ivj#DU)t(92gzGC3T0=r7s^yxd5!ZYpQ-3<Z&-?&#|e|ZygOLbMFlWteN'
    'z86wgZCF&NHR2+2RRW7o-^w&y2WiB<o2o!e*5%G2VnI<h2%WZ@$XN}m&TE0A>z^7I54tk*T=efItnoU>eaO2dChmCMWEH|TNEbxp'
    '2R7pHQj6&(sM**oxY>7Ju8}iNTrROAyeR{v<0_2gtVA%^m6N9o0dvIu&HF8K%qD5$f{atfDl3uE<K~W}Wjc}i=A{(~!>(4Mk{_EJ'
    'rDam3?xA~PL6Tebs_(2RO=T^os^M%flRaJT!ZaEMFC94u-U}<9bFp6}AuTU5>y#iu%llhi!kVYb&dX!T^DXT%m+NE}6mk#m(v~A4'
    ')?@A|>$~tpZYgmOLWOsUBy2G|!^zZW<}sJ>CTQiQwx@yS8ZRovt}J~}oZd?63njRe_W3DR+#$I@RRgWQo&nlZZJm8>W2T9A`S8ch'
    'nnscNrieU}+pixfy@_^V-#Jin`2ZRP+Nyo8L>8(l$iu2GdFqU7Bpo<-ujGqWUi9@~{<u4wT%d7}?RD{zoF|sBQwebezcD>ZTGh7G'
    '4JnJ;R&nOAQdYC2{BC<k_BE$!gOSnKRMppuy2;b&LwATLZXTyCMf<y6<O&;cG4G{LL0C>mMsV}e#482S(hWYce>sDDbFM$+^E`4w'
    'cq1Vo+y~?#P?X)1FDe&Yb23jj3MelVFWga#?1hvx*dCb&bi=dOP9>dbL2)v-`M`Mum7dLa6qD<WX-Dztj1+gyeMbUDDm>?}Lu$QD'
    'XQ!k|@Pp|}W%}|Li=9J>iLsm`Z$CctP5S>Kc$WS$AQ8jLnFs04Cn0v21BnX>*pY-d;>vDY4`i@83P?YCpc}fwRo(qS_h?vsOrFFR'
    'oT_HvXJ@t}WN2}|l7~5tkOAp&uAEnIFh7z{1C3nFBuE&8T#WnCJN(v(efXX8CjtM%>3`e?eUz7-u<3Tqmvy8&%BaK#NIWEG?Wvy}'
    'j1EGFBpFJigb)aIa1eQfc$<N+NeU0X4FXPQ@G<ETKfxslv!3!Qz0CNdMw;e=4|KiBBDQ;*FqxZ1>ikkl)1$A};|xz*K5z6aSD)Dv'
    '`f7^;a5HBNQO*zYRG~%q_qNJCfe1uX`?3ny0*Br8E=I~d;cgO5UcN4%(~G{6dk5R%UZqDzHSpc4YMO(|kqw|CM?ic)U+T*5^r+%p'
    '$p=ahZg=`%=v|Cnj{u~)q;qihp^uL~*m@TQ+aEOfCe@dS5}f0$=Xw|Y(Ia58Dxmk}eox7z4@4b0=;#rsqwtlNdIXgeeX#T{zT+d{'
    'eh7K40gb9PGB`gtLVY?cZTg^9YrN3e3N<HcHQWLlv5@!(5fII=NWfXENLNsS;D3KA$V&x?{DN{Rbo|EDb*1<Ne9CuO0Nu+UZ1t?8'
    'XG0(0Q;lMvbj1gPjss|21vEVQtT_z2Fs)em_)LIxP+SlPrANY*ZveTg0%jn@5~*Gb!R&A~rVpxH12Au``k)CcuM%SmA*=C$<_)w4'
    '1Q$POg3+r$(ysumufX50Li2Ax8mR#KuZTcs0kDU43!s00z?IvG?*c#ye$WiP2VD6IXn23nv<krrfZpc^O`v>@pjeHH@gddC4}jt0'
    '<N+{CAQvoX0JQTA$tzw35Df@XYDU)r!cc3k`K&2Sp9PH=TjEr1t1M`h93@`YTmZ7G@<^oBBHlR|C)ttfP5gj@MgT6aSdFc)bcB51'
    'YH0)oYvmI@Q>7SjAp`B;5`N4NEO&&F#&|(u8k;jT3P6w%%UHZ+jv{<B#3b<H(IveLIxqxMJm6BSLPbBeoa08mKb**!v)Rb^U}zxB'
    'qe5}&3T7e;PR;yYVkWX+6D*Mj011z3nsL&Azf^&q#Cq{aT+J%+E&;^kFsXvc*IqtSDGTu0B-g86xJCkQyaFz}3WTX5G_C?ryCR6L'
    'Dr0mMpaw?WOUn6Ueo$GB>LomOjmj-|Sg>1up!LQA3JJBKmBj)sd^M@Dk>Fg4s>?N$c$X{MYg4bCXmV>5Ea0M33mOFrPFCZH4`L%m'
    'gU8=5y~!jG&0uhkSVN5&NBhyLR#T4jc(nf6&=F0bTxp$hrR!vhFgzD%32U7S5M{FftJgGPGh|JsL1!sq?J9!)D#A{yf=w$EqE-t1'
    '&T5WID@xfAF=gaxfY(?}p-Atp7k=jN8_P$@ErHZt0kB??HKHm{Lj_uVML=Uk?u)9N4tlLpR6!wAMuy5Xt^5GlD5^4E=wk&Xb4d*M'
    '3>i=<2L~%JKWk+8UBxP^m+UY5=$-+AzXC|UR!W8atp*m<`paF@1x%eAd~jSq_<SWH1-^0xka?x+y?}|TJoEVo+lTP?D}DHtkGJxX'
    'Yha>UR?Sv5Yf9V8ez9^<SKU9^B&on;(*P8yz`Uu3x=}$VG1*7Wd*>Vc0CjcOfY+dP0KvZsUc&_>CWN$*_R+y8;3EYOFt&l1h8|`6'
    '#>Uq$Nx~nl1P@~1gQ=%Juwd30n=rMhLsAv>ctl?o%oYPQr-K{xfd;4%^EK@F9*?+;{KAfCt|Z~XhpMI%pv+^-0d!TP8qg4{(Ojus'
    'vJwZtp;VXFD1dZT-URWM3V5>C7*HVusOmSxSO5|1e*0Y%kgYioWq76TMfHhzb9IWk<Z}p3eX#mRbH2uI=sW<($x7AG?YiFk9p{TZ'
    'R1f$Pt5#pc(Of+cn(BshHx@uzHT936b<oKPlSG}!`ymP%VX3Hr38I(<t!o&1q~I3xieifsud@IEfh)Be&%WR7j~<zSj!FwkYx1bH'
    'bI_TUgB`#adKa-Y6o=vo1<o+t^m|;5@QW)VapMtNP|pf$SWnc|zFFrInjBBfQdh|l3+NAL6F^2)sx8ttOi7jET{=uQ1X{Mvq2S%1'
    'FJ=P9`AR$nAx~A9L@JF)u+~>u>#3RmlCRRGsVhtY5Wp4S!4){hRbar4(QJsLj7MUdQS&u2soou2US#OON354&Nd&%yB5F)Q?3^sD'
    'Jn)L0M|UB=5y*PWPt|4Popz{^E(IK{D`2f`g%yZ%M{|wraR7;7O(WF0@?a(nx)Ov*!ySyAVrKy-P<cv1jA!+J&10TF<_e&uOD@n`'
    '!|=5DAPU(R_W=93K4rgYY=P?Pw=m6um1-jkIqe!3wFrNTu5m|%QXX$zb+>p_qyQ>`(joBB+LSyVm0+D4!4{#xwUa+dA)V(4<ccWZ'
    'O8C|`9dL$rp}hK0|LB6n$fOCvhxTZ(ob|}`<`~u+kGe<3{*-tmND~cU)p#TgKx5MYDo6P<Ha5vVss_#}XIK4oYh<gQV>67|efMxO'
    'alq0bL>In=_l1C30nS|k$Qx_uXXWtS#pNTSGnS79o6IZXup#!2efA-w;Yh<AGB~<)Pv)30!;}m%bC3=B8$s#CllI2=H$wv*5r|h$'
    'Qq80xp-ERRO)0gSK+f0ZU#fR!l_IVtLNm^h@voiiq-r3b6p|iuONQiMq5_1KDi^z%HZ5M$+`F|C+<{HT_`i&-=FEW>!s4k2Jg-2_'
    't)1v3x;yJcB_X;t#JRHwiO0x(TvNhM01&U|h<v4$f&h9k1KFZW>T}h&fI_h5yIxuxWLF>X8asl$AkYQSU6JLEW;&}0Km-W)Oq?A{'
    '08JGtffyDlS?%lrC7Y&Q@ONN5zGjmDFauuW2Z~VERB^_E_EZH%8!W(T1|NyKEI7ea+mJ87)2p1B{!Kd><M0uiRL?|_#fE?$Bi7@z'
    '9u9?%G;5U~m*5lAvGKd&CS8LHT77~dE+s-uj}Myr%YqRfXj!`6H+tp~*Q{4#uOA)sF{vZSN&S1}44tnvkznzIuV*5y`uO!h)4=YD'
    '4y6RsG=jft=2<{?ZhE9rybJN$iMm5Sz=l}jMwESUR8z*Jc#RnI_)3x&fEQ6fET1aKPT+sCXJlE)V*q1B0mddy1@uJ}uyXYbQkdb@'
    'o$EuQ2*J>GkX(AC8Nz}m5GWBng-lzCX(}jCJraGPV-aDL3a61dJ2?@GGF7T>PUQj?9MSw4F-jrb^nAQOBcAa{bkNuq2e5zWz~*~A'
    'G992E08FqVjaC(4cV$$#I*m<Xn19(-C?wDht8hatGdL^`P%;koz}mTDB`&+>m@`Wfuo`YmfDmbes}PG$A?po6;|)>b%?Vn#1rbVQ'
    'a24V{LpikSAWy>d2DG^9KzN|G)y|Hn@}qZIdi;UI(g7M$fv6cD2!9r<g%F$kU}yypn{$wf^#OC`yucvYeqDhdfC3|P@MYzVYCuTw'
    'XxUduBK75EbL^kiJ6nC@k-$XV!n^!PIjYb$XV(v^+G65_O;VF&;yVn!FVBs~>d9g$d+<XSJ*qJVtR{?2ln~NO1z2Yt6a!-PrM{9R'
    'Cm2U|K!nNY12WmL6ynB%k5x?<wM*=aEER}Ww8m-{AAR+<m5;>DEa0P;Sia-ySz)~-ySW3U*m_ih<d_N|a^0FF7LkaV=MVN>;aaJ`'
    'dQBgw-b%#a60Mc~t!juciml=OXHE+h3LRrENRE-iu;Am}#eb7I$>Ux-<gv}g#Koq$9FLaD;I<%@s_V7>#40j%xQ@mX>t&P2)*}*X'
    'T^JPk1a&1f#G@oENzAE}R1g73Voj3T!n`AT$y6#{Wj$5|_6|X3#u7nmo%3^IP5A?CAOfq2dQl1)KP=;Sk5X<-=E%Ehuzb{m?y?!n'
    '3F24~mlg1qb#Mccm>2g0Oay7u4kuH6#S$Cbr6_jQK6>aO4R%d!ffEKdGwur73kCtO*?BH)=k(yn*(E5{Lu#qtT|r7yT(p~fjZNy^'
    '7WGo$)NLaGcHBKeM4kEV8+w=1DcZ8{tdbn4eNF}J6xW7%0dxY&n!86jpn5e_fhc)dR`rtY$>r*!sEa*sP~w1`(Ff9(ox;8?1Ws3}'
    '?vZes3&=c5Lia{=U_<NU5YcS%<Kbx@vQc0way9%QK+9S08y^_A{Ei-77{v9~I&*I@2Fm^IH)jwFTf&gsS4X)Sl5D!kasgi3)V@Vs'
    '=nm=}N2Bxcpj_Q0$TolJNCI%=e)kPxacxLHcOL)`gM~E>6b-EsxH~A|BW0P{e$8}t?imzN=#W6N=3$(m3+tb++v+CE<eEEvvzRP6'
    'ZQzmMZP;!N0_pY;2v{Ub1^8HtF_5Dv;52)p0(Ua99|^R6C`Phy4SQGHBgk?{3W2mkC`@igtmgdI%kFV(OYgq%F=XPD%o7Po%tkaH'
    'Q@2GaiAkvoNEZO!RQOEQISul|3f~~G_HfV%bQQgXEOoyG7*>TNQ=MKp8Vm5fA(5xCy;<N-`RJ#o%S0C+v?MhK1bV9m7>hUv5nXZ^'
    'wV_&IZ&kS`vN!0KD5X7J^kIh@yLR+-i4HXmLtKEpN<(7Tin%}(#v|?nY76>1V61|^q9A*Nt&|g)v$bOSuzMR7Oq}V)rs77`jJnKe'
    '6lY*}fb(1QP;_DAoM^2d&Gw6guXiO-o@~>K6%J3XAkr#uj9fJ<ks%ZOk8dSawGRQRr~)#{mFR>hAT0oD;i=CKfMZ0;RSA5zeuDUr'
    'v%=kS0f`TJICU$gL6Rjo4Kfjt8$tXEOr;ilDfVqK4bo@;`BVYh<Y}nC^Frd0YJT?(LSx5Lep!=*a9Bjbl70*1B$sM7TIg`lfTU^5'
    'f&kCN3QsqaOt)7UB`7tSjl$^`*eZ!KNglshf+&#w(?I;}%ghzqz2B+dctqZG5AX&%tT`49pbe;blBfO9i$uZRIF&+-t4&&Kd3w-$'
    '1fd2gB;G`-(pxFfgygv%&(RVSU}#@d0f)rw63ZiK>U@O<db8A<%Hq*t80I7<3RoqEF@DFzYB)!J_l=HXCCLAt+O?4+sWoeAnY@7g'
    '=d2AUC16T}7A?-7F0h@=K5NRDR)g(e%a~qv*a+YY>&mC!T_o0|SUJwm(Suf$3fhECyv5h}NCc~o8)Pb`$hE-6M^McR_weH#k1SAG'
    '!<jj}^D|yHgi=ogHdJ80xKu_4R=K!?b1&D%NRX(>waP(nXNJ&N7xUz4YZjF-R6;2W<Hch?dX0~CIByziMGZ~KSNU(1x~`*lIkM{B'
    '3Lhw_F!RyYRT6S9@?IRHiTt7vr7MnK!6A!EJ@y3N$gD83EnB7#om(A>A-l(X!`!25>LsIJ7_F8zCm>B!z(Ul;e1TeMh|#VHP_Bz<'
    'r<|gh4e?_=QVI(QK>)5)geq5|2DwT|Hw64v;eS*BR=7#bl<+hv&Hv0a=*vru7+Zp?Y+q~anOej1=66^045CTFUie=WK$a~jynX{i'
    'ftXv`HV_!**RYP47PbrcTIVB`)_e^u=&0iYzQ!ii2drnm#un6H72vhW7M!?o$7{?es{@b=@EQcL0>dgIJ}Uy05wEI{EdHzr2t<^X'
    'f{Q8wrz-rP8&v=WBC((%AfOQ~)k*@Qx#}j-CQDVr;)N!gW;IH-h}T&8V#aQ55qxcPVkUcSKF7z4f8n-3$1)xW>AQ}wvnHciMJQNB'
    'U`0jDT2%;I>vZg#UDY%nBR8|eF`pYYT0v(tnuJg#Z)tH~s|#8*geDPWRTaF2>K{Eqyh7d1`>5JjZ^2)>4yGK^B4NGf<2=%AYq@;f'
    '#1HllKay{DJ~BVD50p846r9J_N<1=;O%~L6ByOUcE+RDQ)=j)z0p)~2@1v2fOLTs!y6Tl1l<v?*zKgNj`BA0q3CEYBteAWwYEas9'
    'wd~RveF#4ydFIfg=ySEAw+)?Z-uk&Ctr4zuQ3E|kO1Rv-KaNuJ4q`R+bL5j(9o<*==lmp}Av$yYxMj&-XVT&6a}bng9~}?Z=h(&O'
    '*=f5S(A7$QOK-YQ$t_D>M{>~m+`UKwUX4rr^<ZCnY$<o6oy$lVcF%YAbYhT?6KS?SCq?-jcDgHyC&9Yt9*}FQ;4oTO62+;~W-}R('
    'dLV~GB3EZvq`Vvy=g7pU)iNpnyLSbJj#R|<R{;Cy17YmwUG_n}QO`D)dw(t1qZCx%Gk2S9X@mhRi5$ohtpG_QibpPSxgJR}hJ5f%'
    'DFhs&EfH+ee9oqHf~0Fai!OJ8JtcG|2q^%dy6L;oi8s!_RJtgla>@Io4o+Z14YU6Yft<tbMqOrFT^%wJ!pcV|fPB#rqt0CMFuO|X'
    '@G3+ifJW~s6K(AwF5u`cqiLh5)KUkAQXP^Ga{)8Q*7<f7%Qz;=MIUsv0N4eD28&421prp$*RgR6@TW2|jd(+wywJQ?@Ld*Qeq|_A'
    'GyDL|BmAj`gIwdeaZ?=00UyVt#<TGz=gAO?a}ytVO1SGc;cgFN=Aye~g-K}W$}zD;R|^iPoO;!*cd5=D?_^t^B|Q1_@T~1jrv#j_'
    '`9W-bL#3U3@x<oYRXPLASNp6A(S_2VU_mj{;hqhMQG`*68OIyj6x9^%jC8@?%!W#bHO~%(Hm}SJy&v8z<-7b!4o&r__uHOI0_cd@'
    ';YL?EPe1d^0`ln5K3tUMtg2ae7q8Oc4!ff|M!lBrSGvS2J3_+_+!)#Ek(4M^pOLqrdBAL#E97ursTLL^6$GwBi>4X{+{mXF8i4Dy'
    'y|a&A5Y6jxGYjkcDZ-R{5>jS!N>R!(%BOl#jg{P^pw!}_Wc0h#L`y2dtWu@2rvR@7wYlDH^{G&vOpBLo`zR-X>J#r7Rl_DTbG<FD'
    'O>s2nM-$0b5^Qrc7F8KfD04qFgX9E;Qx(39OF2U%oWw531spLgRVnlOl)SoCiD<q9zKy)k$icnE<Q1?piuP+1YFpCw4omPs^)LlF'
    'sZKr4yieatc}B`@Q}VsD6;s#WFV8DbfvUiGP>m~8SEcg<45lL9wYsko6$rP$3g-S%6(bmft*Jk15;QPGFdpO8S>957P#=%<1gMo#'
    '^iUo%#Q9dL<#kHD85DSvVoDIf$q=0fn0kHAz-t6uroE?lh1`9DRK`{vDHl(WygZT4w78QnfAM;RFWca})_7YAG`!|(33*guC$*=c'
    '&rP8z0CNO~L2aDeiLjTEwW`G;HgoFLJjE^R1WQ{$NJujm^#eM`CLg(gvrBp7e9&Amr+AwaD43{6Ivz^+^CNFDZDcY5)oCLm>l|vg'
    '*5Y*vYi1Gw4{^UBllT<nY?jo_XMKXJyd1GTRKCmYp?uufcXqGD!f8vL=3Gl)LX0jk(%>WJkwE4T1~Ma(y9$xC1Gk_nLYN5N+)+EA'
    '1-eiY7UPY&O83)+I>2B&hM{yo3v{6lFiemdbVuy8T4Ug2;WcqbY=3_h=EJ{KFY;9|YM+su0!rd*9f9$V2y1GsqBRC9Fqo;k-su_?'
    '>r-6=-(@HlG;^iNP-}{2qrR>_RJO*bKmMh9krL>QKsS7#QjX$v#9b+>x3XRkhLKxNG1O24L+}p6N!%Lfi<SKn@?g)O8DaqFj$qM_'
    'p#82GeFpJv&l_7~h!}$?ogp04i(L{>KvgmNl@Y;=9!BJTJ=XEC02!Z)K<FyW|H_PHjP3<&kh!D+ny3PEs4~!5@y%{%u*$<GRWGWf'
    '38At{^^8?^a_VH|YHi1)W0eY`5dVAJBsNX)L!(0>z?$lz7x8p!Xo%|q(<CfqH`K}N^gx!B#ClUh;xnIEIbsfg=K#@+A9pSkE;^NR'
    'v9cOyunI}8z)PsiJ*Ab^+z0%dL<a8&xfukF*Z6_t?4iJ5<&6XMyrE@Q-q<ANBtU)Yp)$rtI?o>-4fY$;FRR31dib?s`n`u?odUfn'
    '=1OxhnO=Uy^t)%2AZ${-aVZ+wC8pm>602M-roWr&_%|5Zvr@h}=3IcQ1uRkt3!)}D{SFOaz1YkSeMpx_freI(>F=H){99AXj+kaE'
    '8WNu=Y*BO=n*OHbQ2)QHGfK1-SG8z|_J<lZ+L+t_ZoI=7lek{}>^c=)F(E(*fk}Q0v$=v&67^3va#8wa-R@pZ9sd59&XuwAN3yp5'
    'fkqOLCw4Axv744E8)&(V90@=*fWTu9db9wY0edCuy8W!?-9OL^U%GFoX`Rn&>pyw2bLOM3tu)MF4{)_jEG;;f;VuGOd0O-H@6&8$'
    'f+FBC;M{}<F2A<_@yX_7Tg#`&-XdE?pV8&}He2aauuDueS9|{OPIXhJt1vwEpFchswo1}>)y`tiDz+M<`>m*cOflGMhQ9T0tbRB{'
    '|70x=9|~J(2UfuQ07t0Usu;{3`10Lsb%*M+dU%^eS)np&3b!DuvZu9XG=?M^)}9!(*$l91B+;9Z)htlyj(q&kfo=-?z+}gQiO45i'
    '6}^Dv11;PMNHmP<=0l_QtdPjNi~7(2OenMT-3n9mL#~B3;-rTuiH4!t{CKd(hLh!o@}Ss_lup0!?;}?a0gCzY*f{yghxZTn9sXbl'
    'z%&YmBAqK^ehq@t`Nk(VTkBm&FL(NGrJI)-f*6!Q*joQS&K3hL@T@TeudkiXxIiH)t2zTYUE{kxbniV7k70#FF$&hAdBArop&BF#'
    '2XeUbWTjl&Uvq|EE7*gLgcmp?bSRhrKk3|U<wMuo%r=}GU0(ZN^MGqXm*@Q#9<aP@II6m-gzGKRa?>!H*^+8IY2CtXV`j$nq3dX7'
    'JHii;YyLIAxI*P^_CtJ9&kt4c3Uowfvp8OU4DyHk5~^3fbOW=U>38oXWAR3MU?JbXUTvv^%%f0zKEHQqMJ1i@w?Z@^3#Ju0V}!0^'
    'd^i1oTist^G-ix*&5e?Vz-w&gVaX4)KCIRC@lGkYO^ReK`0?IM5uRk_dF_F>-j5D&$-^UiVC;<7wc0*PGTsVe+oJ97#R}zh+@c>K'
    'IIq!~eV(yDSD0eVAKrPHAjB9S|IRhC`}oHD@B>%yo3UcRK=zM+p~J)T`{OejSl6s3%ml$9@^$`bg2ilUb%)&hQDl<_j+)wJ*T*~c'
    'HBK{Ibn4sW0*Ye~uQS<tv?Fh7`_Qaffvb4JlfCl5jO_Z5B}|cPFP*war^0i!ngu2__UKdy1L0mqCLN%)19|91o_xc)b#@xbdXo8>'
    'VC}1c*9d8Mx@6kUxYuppnTlVNL26J)p?4B;_@v9L{-pJeycKH8uqtra@ny0Q*|mV@?EHqv_Haf5_KhEGAFn^W26gt2qiWDQ8a{j0'
    '63c>o8G(FJP$om&A+qbXhg^kLFig#H?2@ZA?XKrOG^s(Aj<P7SG;vzR$$NO+89g*q4~PBUO|IJ0cJ+E@wDF;84Rx+etI8*jKzzW7'
    'c3#>uU<vS?<T{v&<7J+7URpU2A8@S<ebR$ehmUx4(z%I}u53-9&U&8xn?HBDtUr%qxSE+tEAMB<JDN!kx^ZVfBp7t<dZs940tm{0'
    'X0NSpi^RdBaO#Xm6x2z5($*H?f|3}P#tji!ypsvK#?r4^C#}w69KARs30`S^dU0w))K`%&vp6@)FMXk^o!77K^l<m$l)130C#4^q'
    'mueOsA}c^QrE`TO3H^9fg1;vfRz9i;TnsO3{Pg0G;hMBpX~N>vK-|gXWjZhWLb#P$k}OWaxC{}wn!D=J%_pVrxO#Ce9=Y<z=*2l<'
    'VpsE6i*qwP--U=Q&dn#oB_m>4FfPL+y(|OWTr88+;m1tn<_C_K<wYz@)$QImUaU)L!~^grHEn@hj00Xr`FJKf$j9bNj=3e7p{QE%'
    '@uPC`#t2*xuv3UQYDPP1piYs1hhMqIrHv|Xf7JbQ{nXZ)acR%G`5xYPj~!{L{dh<4-JSS+p?Hh~EB;A|+^V-+ELO>Z|NclF)HFNJ'
    'OXs$t`{*2?qa*{t8(@Z&JbLe+AESQ}I_-zLNB8p#<jQKYWlp-Jb6X+eDZ#5%{mZt(v<M(i@!wk6igX_b&_nJb1tsI47@nXq4(h@o'
    '!A9U7u(R2qjo{>7p)+05x$rwKuRq|Drjx|aEF?>MbP3|SyR6Pf;G^&<GVSw66Wn`5!dYyg+19hTk57i++N+uEXb`NedFTFQXgn>J'
    'b`vlq)?)8ZMwiHw`?mCsG;{Vxrfp_$8c;b9&J%0o;*ExBDMYV;<+Ob(#A^suw5Jl_y3Fo8nij2q;soj|oT^@V7uBPUX7ibPGGBWl'
    'C;(8k?gKE3Pb%jD650Pc&;^K$#8uoxQ*^Y2p{CQQh@)@$_CO?TD@q20kVMpg&%mRLuo_#>G!T;`C666QBXEmeuur58wi=knzzcid'
    'y8%lKoS49O0pAnuZao^G#~TMLhwu26IRw*yQ#C$Ee9$!Da8pMe#+uX(6%b;3Jkx)q_zzJIvUQU*P5O9g+Yux>@20qBg$<L9MlSj8'
    'qk74A-_FiFc~{XSEBV=cR4>`OuQaj}8%=Oq&3>(ZHLgIFN!sfE(`xRLkA?^|gD4*ooa)gyf{}Nu1e+2^af$}9Kc=+!wX~W|;G=N_'
    'InUO_%K!V{%%U?R2%HG!4){BUq1R5mT8T%VJ{n>Kb?ap?@Hm2}M?62#!Hhw4O>kz6p?&$9sC7il8^${S+sY4$X1X7UF*E)c{7Mbd'
    '!$|$xkmmoik}y*5Y7`$|2z~AKtM%yAhT6mpN=qv#du&dcXJ8hYt^+@4Rv)IAB~RvSU1?Z1{a#-ydD<Xrs+2)UGToScwp-s$O=fPY'
    'DC9c1%%y5nziB1Gx_HM;?=TxWDbfFF-Arg6fombJ$24c~0o`zbb|Fl7qS&q<;0&b@#J;y%>)+LS0jy!`2wsc03Ntu}bAfEo%}*;o'
    'm^j^&q5mMKi0~JxO#TwOCsEAigrfKn)@Ow(pX>?8_7^!%CLq|5$Nm>NPfps{R_oE3qGYKf%xTrFd`{)`FLIt7I&1`l3OP?U;&rUn'
    '`^!I5gUr>Md@Npj{#wqr&eH1E_sh>=i#-sD?aLWqWdXFb)gbi?*;9l`=IGptZv6?gpJ`~>Jv%6$h5@YBoy;X<qzv=4CV2i{t;lY|'
    '`iBjJ8s|cgBdmyRT9a6C-Q7ywiL1#a_z@BQvQgOPQBTTwGOhO2itL&T$jHjR2SY4n*e|%G40BtPhlf3UD#Bmp;<c|<FbmGcIzX7a'
    '_2@ihggJ7a98eY=R#DC!89Ino5@PRUI@55h)`fu3t>k_Om7`40sR)0lDd4t3WWs|r9F=46Y>>AE4ni|XkKwMdeX)1IDrMN12VVb4'
    'Lm{O7`(I-hIVdpblE*8^6&OzlD1i|2&V;L(%FR*49_UiI+Ox)Bo<6)T05XQTxWsi`h}ZCd(v6Kw5B!-Qx-yzH0LUGXK*$21$BmLK'
    'E-^&p2jZlPu8hPY93mh4HMkmeAjWY}kTH#fB<|~ZuJwT-ZrtL8SC{q#LKTE!L-+7f9D*g!4jdp10cha?+?#GL0vP}iZq#9IqZ32+'
    '{A+w+Lz_{j2(!r1_KS*quD`|%4kqvboA)m`z(+!x4=_{z8u3?i5=Ha?x+~_Y$h!<Gj}DzEK=A^<+jzafYQ6n&qXWBc)D}T4x+?Z7'
    '`s5`<ZGqK_IC%+<3Ciq9uwwZx0P_Tyw?KOx!=w4zCa>s}*C~)@Bi-5q7_WGrOF~BQEx~xb14dhq<efX82iR*1R;xIk_g~}nzKx>{'
    '>};dg=G{l&PZ58ESf{1Vk&FX&uklMj{$G%U!zCcqg6$@PuJjcjbQi$4CTQy}m}evYF4SfQ1u}2&cpFP}X3$3t5~7@5e~mgUeYd#?'
    'egSuF50{XnVg`>r7~Bh3m8-=du{yU$faDQmwj4!HLA!^DQDYoJbE(uyy$Q#4cc5AEx0ptw0Pse|pp8P88zWf5r9nXILTens6$Qnw'
    '%#g&Z1)s9MT;hYp`Xmv6cLmb}!c!}Vs~HR=%^M2}5S0JYW1-c~ZX}uD@~ML*_kxom!@j%IppS`hWz=@<YwS6d#yNyz7{V!nWAg6='
    'B@X!zH_?PKRIN5D!SCb;yy{yM#@?loOMCA@X1l<g5q&1OTjK=ZPw*{>X0R{Fi{o;*|Nb|yXkfwtcqJsBsB=v1=tozu=)l)|`cVQ2'
    'Md=$07EsJ8{tdCqO6XP&iEMjiiUrhAq%n+34dC+!J#Z6Bu5bYj;P?{-Qdq&gkHD~GaOB_MOB0C}p!OlQ4-E$%=$hlO*D;V2^o8*4'
    '@-s4y3KE*$9?%Eq03~L$GXcodWY`3I578@G4Vvoy6M7kh$k9-8Ag7`kz~oL68T-EbbA==(0Y$*J8*wU#yZwWr#GuDPt78WYqe_Dy'
    '<7%8gj)%kHfoK&(+~gOfHPOO&Etv5&x^+~BvfLgqe%et&{zm6_osH+LJb)UrzlJjIgwMUi3ijSe>>aUr?8&_ozmRqsT}D)!?g%Ce'
    '5%F~-^oJ0J<F5nL!Z}=I?|&UumdigbZO^|BW%3dUT}SSTfjbFtpyB@OAQi8|&|k)s5Ok1><M+>7^n`5WDwjdczYe&#S1TrrcHo@r'
    '(o03^b+VU#&(*D7nB+q5=^uM}mCKVe4RM?2a%#_y<Is=Gf2JX>L>+xB10%!Ntn&_su|8j}N#?%X;s{3^_SbTC<E!(U#51tH-Fti2'
    '-#G7PJIk+kU9`kue73_rBh&GVcXIS)M2W|;aVunbU)GC$vQ(6aCcw}de_hStZn;RVowWkQ*0w&y(@MgX$A^HbSLu5RD!w7Om>^`v'
    '<v)bDZ2VVuHlZr{0jOnhZJwK2J!p!7s>E<9!RLf<B^k4H6iOhwulgHZ&Klz;ND?op$V7-A=#unMS^-s8=2>*fBvA>^g9*yE(qIk~'
    'eVIT@^7e6b+H!DG0m;Kbfv@n~+aJ+h3e<S23B0{qAV>`bivFF;qw(vzfM$1}nhv}Wrm<i?jDYA~F*^b_8gJvZoEe;i<TK7_I~(e3'
    'KgR$TkZkR#_2SBV?z-ZaIk)(R_;JC&?OUJn*wbhjqN8bToqH49G3uwgIIrEfj#=0HdsleyXW{ccSgRBVKqn}hAZ1VH=4mY}f9Hru'
    'iox7ts?6jB2mpFVhOTv{Wcgj=eXR2*ojcwW=AVCUxrx6l_G;1L#u!q%>l-jJpl<1*Ak%2*N8&moPly3LdFI_}C`DCy??dlWzD9$O'
    'Lf_eA@VVpF=X}PgeF=(OwX3uSD0|W66ViaudE}N4SKtXJl#fcM)wsmmp1j5nc$e*#*UH&&Mqq2VD&Wsi(3bzdbuvFX_jnKac4t+L'
    ';nbWfn<)y&`$xVu&X7S@*1%~kU4R_B;|e%pHB$sB;C}du>d^o&?};-3Q`V&@2Z1-lxV^JV_os|7hIhcU>$`4QpmI^JgkxghA1Uzy'
    'fMj66M?;to?f`tWEdcUyg0BcjvTBlsV3XGvjc@=CbePm!!*k;W4wP#id<Q`aK1J!yphuw3NN}s#WiE=AoRAK$4fQ8T@&Y|n1GGp7'
    'yCCkP(C`X)+}2GH_W>qk@Giw~$2=;F>oho=k}n){PjpI1R&H{Nw4BINZ1p|x=YX4!GZ$<Z%(cNE^;}yWUb=T#=bsQHD{f!B1nh(Y'
    '@M@{`X~vKPMGB~NSnCdXtB0vX6w#vxj&3MN&}mRe;jxZFW*ywr=(Qb%-5M$I-TAfh17zb)+M<WB9LIuKdAd=|oG8x(VR39k{+NoM'
    'EV169q!7{9C){u#jG7$)Sw$)VE6^6Swama1xPzYC(+z+XNQVo~r2#~m5s|O$gDhdy!&qsd9PGvTPrU)s{IQ<_8PPXdvmj3tu=~cY'
    '7bBi&(VBYz*0^*UsHpKqn0s{xw`2tIRbhDO0X__$T{Z~G&|U-h>=nfUIcompHSzUF+Z6N*%>KLh%-JJD-n#CcFjk3xq^FJmjgl|+'
    '+%_=gX6o=TGWXmct9zL{kn#`p;dmBe$+eCr9_eyW`6)N^nmjjhxaP2fy~pMkP<l%6piDV1?<wivCUm#Ncv0il4u#;g-sBH?luf=3'
    '0_+A&3O1c=n#XFz{P4mRh)nGub_gAB+}t2BrPYTptl5^dUFMIt%`|8S9Z@A`n^yMqF3|+iU_!H?bpRX7-H;oJ3l9+yd2Pq1`|Tg>'
    's~W<Ek}m%O=2Uv%I!TYtMZcrp<;VTCwHv!><1_MItkzL@)C{DJ)amwo_^4iTcVn-7W3oL)7UEIIw|;pU_lgNn->3?_1wpz$i3ur1'
    'aKS1iiC4^}qOXrIKU6!D7@!@)o?Or*-qJAh$ik&VBmkyWk5=w2J@g~<&PT8WwmcG@hxFsL9v~3JwSR*~@Ru>hKxFJyRJE?p_A5pd'
    '9|F1VU={&Ppkef*<g5{1A=CjF2ENO*YC-&DLIao<UGgZ1M&!t_ywY?wXhTnhjZCVmyA_nRZUq=SE)1yJkOJJSvafxM=Q(;^L$f=w'
    'c?B-+?pB^(^XoS~@NP`ZE3IyS9{;jaFc7+#s}-B{8g3l&Bx&KVt!1gI2{5&50v^+(B-a)LuQPh-S{sfSv*TK0xO9U7{c^X%hIgZx'
    'xzy<c8TyKbbM+giZD~2yDqq7m#2T=5U$cn1WyV^xF2mKsiwSRh&Xco5e5TCP8M|(ACu_g8CHJPV(cRNxf?oY`-Or<-+(iGr4QoRs'
    'mGk;3BL+OpwQz7~@R3&)zvT%jIretRF&cPebxPxryIdtnuKOxwm^-C@l<0B~JFtQ_+V-`wNwe9WKL;loE(~Ki3QVGXovGRa=P*C|'
    'QI2UI<nk!yq!n^<fV`GDsbA;4J3K3~l*U*Q06M<dW#eTD+?_vB;CoUa67ihq{kyYejFwLh4H+2t%}AL^F45Z!8}2t<YG(S76h@L;'
    '^898uTqGx&?PaDV$*3gPng?8f$mR!`gPVe)?_XCHrCjJ(2WjnWFriX#2$-;a&!Jm`A2T2St!^m|ehvz{_i^p!$bfs_GlWnaG0%>5'
    'E+A8Wbn&RVeEp}8F}d{LT`PVTW5(b{*M|5xB6LTBiHSC!@ty4*wuYsnW<Z$Q%d5n2HJ>~6h=s?39}&7ELW;#1yZl@w6A7K$+KZlg'
    'jHt%=*3YpDG*YK9VXappWu2Qro`kg;0t*Iz%!jKR63Xg~`SG(SWH$k~3E4eYkmvCeMEk5T(QO5J5_UjX>mDp>gHrFm4mte^jGePX'
    'N)sq;!0o$&iRTK8HTu{`?-!12%&dXQKcT?SUkBu#D{MH?#i(inHx<ZprJ2O1jHh{DqWS!YW<4^c?fyxz+gcJ0rL=)ZCZQ&==CmQn'
    '&Yn4v@_sDQ)Fc2u0r^uj$Cu=9tm572@!YSsnjC%89?|sbom)+LQXPA(s=le>dbO%n{hmLn`ua=#$yV#LYnsA>i8|w6+0wFT{QJ8{'
    'vYPF^Zj5jzr=%@4d(W<M+t*Ro546G&xCAPXuf%c^kZC2m+z?GNtjR~_ksiP#C?81%T?v!qyOA@>3O!$PC6CDJyXQ~3<I3$ycrOvd'
    'WF(U4mhfKFboN#q=e5id&N(=%MDUK8#I6l$dJHD^^0``bI>y_Bb#wb%lZ(ne8xB+KaBm7JAEO(U=eCZnzCtY$H(qQH3VaMpZX}v*'
    '#o196q7j+*^=^GFHAB3wt+~yg>LApO;FH!<FrEmbnB%=jEyf605MrdY{lvz`9R|XVD*?Ag5p51{1n-;8-*XI+vs>!TT!tNW+~EB~'
    'ozZ2RJhxj^1`u)zDP5@*ajvopl$S}xi+$Cm8DB*PqMj(tK|Pc!b9*gsl1FZ_r;~m9(fRgj_Ep94vu^&|)=<*dJbdAv(?rBoo^zQ_'
    'bB)0(4HxFTQkXI9;j{McV9m;oSkdvgA2Facbmcx9U`KA38saR)r7CQ24{|2gL`0qfAD^%Z*$8`|(_I$`-`2ZF7mGPO#aeHLQUNIv'
    'a#(wXDl9{g^%2<kk<Rb1I-vZF`L%S73q(<r_b&x)g7!NXQ@{Jy1I1SOP=3%OgFku<3CY_XY8OW^bdC*D>HzfZELa745c)pF0B#!^'
    'pxwYi7T%fxV33PhjAp2vIH29Wi-LK@?yk^8-^CXV=>>uIUHF3|vPj3lLcVQiJm9C%iD?k|cjg2+fmQ`wZtrqFva+Ec_&4H)+*sKy'
    'KL}H^WHg*sb9@)-@$DG+T0%X})xb5<`0$Cjb=&TRdpx(XUgI_@SjLA9^(4O+VtRtn{Cv2}G~5fU`=eMI2nYSBn+9>u*Gi;8ko<&r'
    '(g12daQ#oOaOxIN!QkVDG+6UtaZVbjo$+y*4XO1Z_g<~tF3Lk)@6U~h@{1(@+=$$Hlsgq~Iq=hRKJVL;*|!m#sB?RQgZk`?ioOxi'
    'Iltvm3UAQheQk=Jb~#idIxj1wK3zK1h|ViTR6Cf{Dzsx;A)Yj}FA5m7qf5}*FmWWh##l<kc~X4kh?`hz7*7&~Ygf5i<2)%fax`}5'
    'CemV~Wr@foAmjVjV2b9s{L>VL{Rd#;2s?-~R|nf5EPCP~ZfnlJ#%MHp1DD&oiP|<&bpf2mdK5r6kMdJIQTja^2`~6~+}U#C&|(WV'
    '-P?$k0iB~D>RjM^#;gJ9H3Z)S#!J96a7V>I1$!>Id#4RN8rFlT|8zqcU8y@zPG`HUY6L^~^QfW){Te?In5@_{t^7dXxcADBtKPu~'
    '7%X`fd5s^)zQ++SU!nF7>m&>?Nx|r2g*pxx&^1WQItNj+_C&z_A6<4wzdI;J@OX*tT9mC$?us-$k~no`sMKGWGw^wj1$PB?zO@9Y'
    '95BI;t8+-IjTC($=f4#KsxPbg{xy+-@|%4llFo^S*uy17t}_FvAqnwz+S;hqtWZJK3{Z8zc?}?KoodFr0Pv=6ih?m2nCA3l1=LYs'
    'L8Fj}2J!ROp%?`uGhQ*W_f8-i1p_k*{idmY+QU;l6bbm_)kPr&jl#JZH_UdYhgm($wft}&hk_SYVS*|-BA{OEhVl#C+GYj!G{D5E'
    'Vi3b(1-@38ID<M6R+4}O;{|9O%-$!|xoTweFzCkC8W|Yl7c%55Ce-0WkZ9U(QT_eIHZ!hPx;*LTvWKD$Y*Qnj0qSRit!X=6FU8s9'
    'Nsmeo$}xjt7SK01v4EsA3&^PlMM}{noj>W9#X*MdH8L_eoEAiO>nFED(v}sY`7yXOfiP7eVLSmCgi}#!@=jW7P_=l4j{EPA)+h~6'
    ')4|#m`4BXNt@Klb)^~R<ual1=VIWZ;d&{@rv>&D-oZ<WShw77Yt&<Dppf8AQ4@?WvLS(r_)9U%SM5>p8$cH9YmnTrJ$oLTPHBYK4'
    'Vz8n@`Q)9I-|`{cY??p==Nh3mp@Z;?wSj0~xti&>Mh5pu2S-+#fG)!-&(AFC?q%bXncJQ&>3sHh>v!yAuuABQ=7K?9M)Sj|!07_v'
    'ue4D5n+cXl_wRpQ<CoXAwVG+I$x{0k&M;bv28bxD=rfWNK_1<hO4eeeOFPf*1g}FFNTj?KQtl}D*HHmw!z9;HprM1kyV7Kb@Z+Q4'
    'SVzGu4>Cb5RWaDiA1GNife~h-pgG6G%GV`OB9#hjcN7xqDERRaKzly_u!#)^LThQ#0tFt0)jLG<wM(v%xQ@t0AK<GDZ*rYx22Mf3'
    'Iu$N45()OwuU%H>x_%3Y&PTX@dln^B<-q9~tE;Qu!c`oTYdV9=X($9b=a#6v@{QRIE@z{#MnOD|%GV8jom&ADj>6RIxk=x$D$3*C'
    '^z~Y?*0`|NM;U2DDELuDDMr<J7(l68>|y|wUMS3isNO06)~);~FyVp6IQwQ*zZhK27i#LTl)=A;K%<w!C@!*0!+2=mwVTep2CYG{'
    'kroK?Xe{Y^m(Mehr^i4;b%V^$^vfIkp!$;6i4mdJMFDjWagl3)`Md*hAM$q$s_1X=lR@ybkBTB9K^HliFx9W6OGe!*jR~(8IcF}3'
    'r7w?)$jaM<by-d39!jzT@Pkvy7>=H7S$OlzyEO*5q||K+bX3)nF<Cc>%y|8A?POJ=Vps%5esCeNC$*p*>b*MGQkX6;o!7tIO`R-V'
    '(z#lhutG@$!)uW~Xq#)Te7FQbIcG1EUNSVnjfN><4)C(70qL&iZ?rwSq<T=qqm9s+C@MOS)}X=H4s_VkB{ZP&`y}!5<EPb((bl=V'
    'AJzgGGe>;<ONbg}0-iuh?*ei+dimL{4W9mUl6V5X4LtOiLGb>!;}l*uDBNR}C#W7#v|g_74c*?q#fp9#R~y*nMjuX<k-)t3Zar#X'
    'aAsA341Z5!lk+piwRM35Fy@U?0Dk`QZ19Nq{`#n1>e4PoDNyC$39LPG<s`rv$Z!wIlG9S3hW0e%1oWMpXrPEotY3~i(1la4mDNT;'
    'aB7rldnpwd)UU+RwAQZK^ICRb_j9C_El&Hy{k+IW!y{XM_9#CNtI2!Chhf0;)70=c+86u88BY}YxR;)l(@_j49Cfmq1SN7U@pKl^'
    'aYvLvLQ}9x+<Y<pyiN0Ht-*qRpWl9SqI&8F*~e=CW50nVpX^wJov>aj9(b}7vI~`pfQwQbqi%-A3o)=B)J43;?pEa{h8$&=?4?z;'
    'Vm!SYpV{52jKz4emzI8JcpPw_?9rtU*<l~72YH9jv!7EyB`1IPQpi>FNf9DQKsQw$qlf{0;r0ED8S|(mZ>^m-t(HBrfk)VPPpl}6'
    '47QBYjH!8n?TQ(rDdoC78W~$G&n`ZKB~jDDJPP>uvpDMg;YqYBTAed>s#~~?x<PI1G4k0FBjZsA+V2J1v}*S*cMwE{`2$A@hF|7Q'
    '44oI@(ES`XA2CV;tgej%gTN~9v20g<tm)^zK)fJ^4!T~z_E=w|4Z_Fl9&BR5kLc#sTSB-4pM2nT^@BkCzNS^UY}Xj-(BWPdcz(>{'
    'ZR>pUAQxK7=g+Qr#5{To>X=ZSO_04-JK@nFIoE!Ee|!J-w%IlJ@7>y5@xeWJzP1+f(wzIgHsAh%o(dX#gxJ2Zs;_RK2mMZR$%6!7'
    '$-SQ)HqU+(yO9PSG2ZvbZk&8*^2pZfFOLvrEtm&8fCkioE>;3nA2cFN?CIE6t*G;}c6@DXswX54E0qKH1I>Jw?O6jB-S>P}sy~2c'
    'KQ<<sfJf@zM}zuUcCI~?{!Ihx`eRj3y5tMvlPoq39%*^99b+tLyS_PPo!x*O$LDi=b1TX6>{UST`9X1sQ1WGtRRekwxl!Ar;~@<G'
    'nCwmn3gmp~;aWXlxM5#M6BJzisKN__8g=;^;O$k3A+0%kIXB38ExWwREsR$MSKUP0mujf$3VF2W-6ySb+?(B$H~29Y;#~HqLxr62'
    'C2i}qI&HqOJpD1<44(ULO`ynGpz-}K^5nGlcdZ4I<y6=Ub2cc+%2bdWspB{JB=d34+8Na7k##E{dU}HDb%^N5*jr}!_i3shANM&~'
    'K3OZDwO~*RK1=#!XMn{Rw6d^9CTrhzZV&Zu25rC3w?gbrk~6wwrb}iVdGocMZun$)=Uokxk^j8=v@Y=kDRr0%+9>Bgc668+t#W@{'
    'O*d+w=pE(;b;>Y!v+J?4dmr@Q?3+iMBp4^jCw<s5Sx7iTn}7z456qC1O;7-jnS=hD)3Nfl#}s<wzc{X#TNqxJHz;!|1`wuD$|ksX'
    'JAq^Mpg-lfR}b0`$B6SIcGme>Hp~K>tWR%e+&$V(S9*A2DLCFUdu%&DLY?c!QfSjHlqArQ;l;94_h}0+n&q^4oZ08ILUY*!3{T5a'
    '>Ocaz(E>a_N^%V6Y@5(wt-WoX(4(V}Ck;VP-S;~2YPe!as7qiF59jDJIn|SoraV75mu)XwxmMq5>J&iTX5CKh=2*}cIMw3Uq~>IF'
    '?TdGE{Kqujmp?$Zg3{S>*aJL}k7d)+;3K?I;Yrr`+;VtNbt-s$VwSR}Df81Kz@Br!9Pc`}<X`}iKN-?Nz;<TnC32As=0QT1mw@fc'
    '0#jM}b1q|FcZELe8J9F=DJ=d_j`O(Ct6;`>+iQQtjbDW=>e9g*iIE!#u5v6Y5nn#STGm&JVC3dt<PzkKXIpPITi>~?OsXJoGs6W>'
    'N)~tz^!5c$_rN6*mmrfro`kt^@W)7DZf0sw9PPZhIs4Y>B$+*TG--WvXOw>9_3WW4k9+P2j`;n#a<QaIx_tWDN673GAZ;he4VJ#T'
    '0^JWexfzSMn)?D42l`(3&yCu-=)2kPky|InklUe`LP&k64|R%&`2qW%-l&%yhp&0l<QiXBvjX>8*^ePOtl%x${@s$@qlfp7pF6p$'
    'iSeF4o`$W79J@sBn!Wr_&Zd2v<pg5|eT0DppY6xWWNRDkP34Z;JMg?azLPMXHcvb8m)yAt%^2>VTi($un4;16{ZZcXi^aM2-2H|J'
    'qyw*U0ht+pr*S0~g`FEJ3UIQKJ{R41zjWuGxEQF`wM&dS!N}wDl?R=RRo>iC&0J|0CC?Op;AVWv6#H5WCOc&y*7#mFOo)t$buQ~l'
    'V-+bq_8*_{w#@$cV^N0JUwgjK&!fwEUh820xeYj%vV4EMC>)*N??!@?B?naZ>vx@QIkDy*WB<7=eAi+2_txq9Yb`iG3Gn`IuA4<~'
    'yAfM%Yhx?h@LCD3mgZX_oSa5K#Itw*r6Q>H;kGUj+T{)D;q3~asV_=c!;!l)F33=T@4AIlub(!o8$hL-OD`Us^XDf2$)mS#nh_N4'
    '_xY1@Z<j#_h9AV|PNCWa9n7y}EhQnTX07C<mDjF3iYMNhv{tOVR(0BGvDrN8!rT_#rnWYZvIkhj?(IifuQ%x|uT?+0;5T(~^}0g5'
    'T<Tdn^{_H*RbB16tX(RW@QS_5s&-LV)-DA$@4qg1cy=|tE`xVlnXzgib`4h=>Ug?)Ctcug)|#X0+-b~s7w>xiQZUUJ))WPM{<{2K'
    'N}b-;3+wWCDcE&cv#iVCrA*px8LxcJV5LM;-+x`aE+wW@myQZ`=hmgqZmWoO@j4?=!JV;Y90?=&+GWkM?!j4D;w?4q&aDf$J=RT2'
    '@w$A?cz9o{N2aP+UhVixNxPJ4v&7r}mm+?_yXo8&vRKZo(KCYn3l4B0>iF(%J+|QNqzs*<&#u2N85p?W%}Q}y6fabNtxK2kck+LM'
    '!vVCCuN|4&D_~C-2eb!3L2d`dK#boX=Gycu#3=$SnT0e>M?98s8cd(H2tFYI7ym@L0Jg}E@uGu-us_RsHyY^ts{}M^v0fG;t1Fd?'
    '_$FT^7b=y2R~J2%pmrGjREg3=dmr`VGl-V8a{nIeiTN~`x|aT*1`CQxKmdlxJb(*`ReMxeb7cWmD$3D6{<mk;h^oC__}~Bj_kUlk'
    'D6;'
)
head_v,head_f=json.loads(zlib.decompress(base64.b85decode(HEAD_DATA)))

group='cabeza'
mesh('Cabeza anatómica',head_v,head_f,skin)
for s in (-1,1):
    ell('Ojo',(s*.0323,-.073,1.588),(.016,.014,.012),eye,18,10)
    ell('Iris',(s*.0323,-.0855,1.588),(.0057,.0025,.0057),iris,12,8)
    ell('Pupila',(s*.0323,-.0875,1.588),(.0026,.0015,.0031),hair,10,6)
    tube('Ceja',smooth([(s*.012,-.089,1.606),(s*.032,-.091,1.613),(s*.057,-.08,1.611),(s*.071,-.069,1.604)]),.004,hair,6)
# Hair and beard under the headwear.
scalp=[]
for f in head_f:
    c=sum((Vector(head_v[i]) for i in f),Vector())/len(f)
    if c.z>1.664-max(0,c.y+.05)*.65:scalp.append(f)
mesh('Cabello',[(x*1.016,y*1.018,z+.0015) for x,y,z in head_v],scalp,hair)
if UNIT in ('lan','gua'):
    for j in range(13):
        x=(j-6)*.009
        z=1.52+.015*abs(x)/.054
        tube('Barba',[(x,-.074+abs(x)*.13,z+.009),(x*.93,-.077+abs(x)*.13,z-.004)], [.004,.002],hair,6)
loft('Cuello',[(1.39,0,0,.074,.068),(1.48,0,-.005,.065,.064),(1.54,0,0,.061,.06)],skin,18)
if UNIT in ('lan','bal','gua','cle'):
    loft('Cuello de malla',[(1.39,0,0,.115,.10),(1.43,0,0,.095,.083),(1.50,0,0,.078,.075),(1.52,0,0,.074,.07)],mail,28,.025)
if UNIT in ('lan','bal','gua'):
    # Domed helmet and riveted rim.
    loft('Cúpula del yelmo',[(1.626,0,.003,.111,.101),(1.65,0,.004,.11,.101),
      (1.688,0,.007,.096,.092),(1.72,0,.008,.071,.07),(1.744,0,.008,.036,.037),(1.75,0,.008,.009,.01)],steel,32)
    loft('Banda yelmo',[(1.619,0,.003,.114,.104),(1.638,0,.003,.115,.105),(1.649,0,.003,.112,.103)],sdeep,32)
    ring(1.628,0,.003,.115,.105,gold if UNIT=='gua' else steel,.004)
    for j in range(14):
        a=2*pi*j/14
        ell('Remache yelmo',(.115*cos(a),.003+.105*sin(a),1.638),(.005,.005,.005),gold,8,5)
    for s in (-1,1):
        rows=[]
        for z,x,w in [(1.545,.10,.034),(1.58,.108,.045),(1.63,.105,.04)]:
            rows.append([(s*(x+.006*sin(pi*j/6)), -.01+w*(2*j/6-1),z) for j in range(7)])
        sheet('Carrillera',rows,steel if UNIT=='gua' else sdeep)
    if UNIT=='bal':
        loft('Ala del casco',[(1.611,0,-.002,.153,.14),(1.623,0,-.002,.148,.134),(1.641,0,.003,.112,.102)],steel,36)
        ring(1.614,0,-.002,.152,.139,sdeep,.004)
    else:
        tube('Cresta del casco',smooth([(0,-.101,1.644),(0,-.074,1.705),(0,.008,1.758),(0,.085,1.708),(0,.105,1.645)]),.008,gold if UNIT=='gua' else sdeep,8)
    if UNIT=='gua':
        # Closed decorative visor.
        rows=[]
        for z,w,y in [(1.485,.065,-.10),(1.52,.086,-.126),(1.55,.096,-.14),(1.59,.104,-.145),(1.613,.105,-.14),(1.63,.103,-.135)]:
            rows.append([(w*u,y+.043*u*u,z+.006*abs(u)) for u in [2*j/16-1 for j in range(17)]])
        sheet('Visera cerrada',rows,steel)
        tube('Nervio visor',[(0,-.105,1.485),(0,-.144,1.55),(0,-.149,1.59),(0,-.14,1.63)],.006,gold)
        # Dark recessed eye band on the closed helmet.
        rr=[]
        for z in (1.601,1.615):
            rr.append([(x,-.149+.043*(x/.1)**2,z+.004*abs(x)/.09)
                       for x in [-.09+.18*j/16 for j in range(17)]])
        sheet('Ranura oscura del visor',rr,sdeep)
        for x in (-.065,-.043,-.022,.022,.043,.065):
            y=-.148+.043*(x/.1)**2
            tube('Respiradero',[(x,y,1.55),(x,y-.001,1.576)],.0025,sdeep,5)
if UNIT=='exp':
    loft('Sombrero',[(1.641,0,.004,.112,.106),(1.66,0,.006,.109,.102),(1.70,0,.013,.085,.082),(1.724,0,.022,.042,.052)],hide,28,.035)
    loft('Ala sombrero',[(1.632,0,-.014,.153,.16),(1.641,0,-.012,.15,.156),(1.658,0,.004,.105,.105)],leather,32)
    ring(1.662,0,.005,.109,.103,dark,.009)
if UNIT in ('lan','gua','exp'):
    # Decorative feather plume.
    base=Vector((-.04,.018,1.739 if UNIT!='exp' else 1.688))
    for k in range(3 if UNIT=='gua' else 2):
        direction=Vector((-.06-.025*k,.025+.015*k,.105-.013*k))
        pts=[tuple(base+direction*t+Vector((-.05*t*t,0,-.025*t*t))) for t in [j/10 for j in range(11)]]
        tube('Nervio de pluma',pts,[.0025*(1-j/12) for j in range(11)],thread,5)
        rows=[]
        for j,p in enumerate(pts):
            t=j/10;w=.021*sin(pi*t)**.75
            rows.append([(p[0]+u*w,p[1]+.004*(1-u*u),p[2]+u*w*.4) for u in (-1,0,1)])
        sheet('Pluma',rows,flax if UNIT=='exp' else (blue if k==0 else gold))

# Separate articulated arm, forearm, palm and individual fingers.
pivots={ROOT:(0,0,0),'cabeza':(0,0,1.48)}
parents={'cabeza':ROOT}
for side,s in [('der',-1),('izq',1)]:
    shoulder=Vector((s*.205,0,1.367))
    elbow=Vector((s*.315,-.007,1.16))
    wrist=Vector((s*.391,-.018,.972))
    upper='brazo_'+side; lower='antebrazo_'+side; palm='palma_'+side
    group=upper;pivots[upper]=shoulder;parents[upper]=ROOT
    sleeve=mail if UNIT in ('lan','gua','cle') else (blue if UNIT=='bal' else flax)
    limb('Manga',shoulder,elbow,[(0,.076),(.15,.084),(.32,.081),(.5,.076),(.7,.07),(.88,.064),(1,.06)],sleeve,.045)
    axis=(elbow-shoulder).normalized();u=axis.cross(Vector((0,1,0))).normalized();v=axis.cross(u).normalized()
    if UNIT in ('lan','bal','gua'):
        armor=steel if UNIT=='gua' else leather
        rows=[]
        for t,r in [(-.25,.04),(-.14,.074),(.02,.098),(.23,.102),(.42,.096)]:
            c=shoulder+(elbow-shoulder)*t
            rows.append([tuple(c+r*(u*cos(q)+v*sin(q))) for q in [2*pi*j/24 for j in range(25)]])
        sheet('Hombrera',rows,armor);tube('Borde hombrera',rows[-1][:-1],.005,gold if UNIT=='gua' else hide,6,True)
        for t,r in [(.44,.091),(.58,.083)]:
            limb('Lámina de hombro',shoulder,elbow,[(t,r), (t+.09,r-.005)],armor)
        for q in [2*pi*j/9 for j in range(9)]:
            p=shoulder+(elbow-shoulder)*.36+.098*(u*cos(q)+v*sin(q))
            ell('Clavo hombrera',tuple(p),(.005,.005,.005),gold,8,5)
        # Fine wear marks on front of the shoulder plate.
        for k in range(5):
            x=s*(.19+.019*k);z=1.39-.013*k
            tube('Rayón',[(x,-.081,z),(x+s*.014,-.079,z-.008)],.0014,sdeep if UNIT=='gua' else hide,5)
    else:
        rows=[]
        for t,r in [(-.2,.045),(0,.086),(.2,.093),(.43,.085)]:
            c=shoulder+(elbow-shoulder)*t
            rows.append([tuple(c+r*(u*cos(q)+v*sin(q))) for q in [2*pi*j/24 for j in range(25)]])
        sheet('Capa del hombro',rows,blue);tube('Ribete hombro',rows[-1][:-1],.0045,gold,6,True)
    group=lower;pivots[lower]=elbow;parents[lower]=upper
    limb('Manga antebrazo',elbow,wrist,[(0,.061),(.23,.064),(.6,.052),(1,.042)],flax,.045)
    bracer=steel if UNIT=='gua' else leather
    limb('Brazal',elbow,wrist,[(.14,.068),(.23,.07),(.70,.057),(.91,.05)],bracer)
    for t,r in [(.19,.071),(.84,.053)]:
        limb('Banda',elbow,wrist,[(t,r),(t+.034,r)],gold if UNIT=='gua' else hide)
    p=elbow.lerp(wrist,.2);q=elbow.lerp(wrist,.86)
    tube('Costura brazal',[(p.x,p.y-.07,p.z),(q.x,q.y-.052,q.z)],.0025,hide,6)
    for t in (.3,.43,.56,.69,.80):
        p=elbow.lerp(wrist,t);p.y-=.07-.02*t
        tube('Puntada',[(p.x-.005,p.y,p.z-.003),(p.x+.005,p.y,p.z+.003)],.0015,thread,5)
    group=palm;pivots[palm]=wrist;parents[palm]=lower
    pc=Vector((s*.405,-.022,.925))
    ell('Palma',tuple(pc),(.038,.027,.056),steel if UNIT=='gua' else (leather if UNIT in ('lan','cle') else skin),16,10)
    # Each finger is its own named mesh, pivoting at its knuckle.
    hm=steel if UNIT=='gua' else (leather if UNIT in ('lan','cle') else skin)
    for k,n in enumerate(('indice','medio','anular','meñique','pulgar')):
        finger='dedo_'+n+'_'+side;group=finger;parents[finger]=palm
        if k<4:
            x=s*(.379+k*.016);z=.896- .004*abs(1-k)
            a=Vector((x,-.026,z));b=a+Vector((s*.003,-.008,-(.052-.005*abs(k-1))))
        else:
            a=Vector((s*.374,-.025,.938));b=Vector((s*.363,-.043,.905))
        pivots[finger]=a
        mid=a.lerp(b,.52)+Vector((0,-.003,0))
        tube('Dedo '+n,[tuple(a),tuple(mid),tuple(b)],[.0105,.0095,.0065],hm,8)
    group=ROOT
# Heraldic shields are separate, unattached objects.
shield='escudo'
if UNIT in ('lan','bal','gua'):
    group=shield
    # Local shield sits to the side of the figure for inspection.
    cx=.76;cy=0;cz=.99
    outline=([(-.23,.48),(.23,.48),(.24,-.23),(0,-.49),(-.24,-.23)] if UNIT=='gua'
       else [(-.245,.37),(0,.48),(.245,.37),(.23,.0),(.16,-.26),(0,-.48),(-.16,-.26),(-.23,0)])
    n=len(outline)
    front=[(cx+x,cy-.035,cz+z) for x,z in outline]
    back=[(cx+x,cy+.035,cz+z) for x,z in outline]
    vv=[];ff=[]
    for r in (1,.75,.5,.25,.02):
        vv.extend([(cx+x*r,cy-.085+.05*r*r,cz+z*r) for x,z in outline])
    for k in range(4):
        for j in range(n):ff.append((k*n+j,k*n+(j+1)%n,(k+1)*n+(j+1)%n,(k+1)*n+j))
    ff.append(tuple(4*n+j for j in range(n)))
    mesh('Cara curva del escudo',vv,ff,blue)
    mesh('Trasera del escudo',front+back,[tuple(range(n,2*n))]+
       [(j,n+j,n+(j+1)%n,(j+1)%n) for j in range(n)],leather,False)
    tube('Marco escudo',front,.011,gold,8,True)
    tube('Borde posterior',back,.008,leather,7,True)
    for j in range(n):
        p=Vector(front[j]).lerp(Vector(front[(j+1)%n]),.5)
        ell('Remache escudo',tuple(p),(.009,.006,.009),steel,10,6)
    lion(cx,cy-.09,cz,1.65)
    for k in range(8):
        x=cx+rng.uniform(-.16,.16);z=cz+rng.uniform(-.22,.26)
        tube('Marca escudo',[(x,cy-.077,z),(x+.025,cy-.074,z-.045)],.0014,btrim,5)
    box('Asa escudo',(cx,cy+.065,cz),(.045,.065,.23),leather,.013)
    pivots[shield]=(cx,cy,cz)

# Stitching and weathering on the padded skirts.
group=ROOT
if UNIT in ('lan','bal'):
    for s in (-1,1):
        for k in range(4):
            x=s*(.045+k*.043)
            tube('Costura de acolchado',[(x,fy(x,.76)-.018,.76),(x+s*.018,fy(x+s*.018,.84)-.018,.84),
                (x,fy(x,.93)-.018,.93)],.0025,btrim,5)
        for z in (.79,.88):
            for x in (.06,.13,.19):
                ell('Punto de acolchado',(s*x,fy(s*x,z)-.021,z),(.004,.003,.004),gold,8,5)
if UNIT in ('gua','cle'):
    # Long central embroidered panel over the mail.
    rows=[]
    for z,w in [(.72,.012),(.76,.072),(.95,.075),(1.12,.077),(1.37,.084)]:
        rows.append([(w*u,fy(w*u,z)-.025-.002*cos(5*u),z) for u in [2*j/8-1 for j in range(9)]])
    sheet('Pañuelo ceremonial',rows,blue)
    for j in (0,8):tube('Galón ceremonial',[r[j] for r in rows],.0045,gold,6)
    tube('Punta galón',rows[0],.004,gold,6)
group='cabeza'
if UNIT in ('lan','bal','gua'):
    for k in range(15):
        a=rng.uniform(0,2*pi);z=rng.uniform(1.651,1.714)
        r=.112-(z-1.65)*.65
        x=r*cos(a);y=.005+r*.93*sin(a)
        tube('Raya del acero',[(x,y,z),(x+.008*cos(a+.7),y+.008*sin(a+.7),z+.009)],.0012,sdeep,5)
group=ROOT

# Join each articulated part independently and enforce a total triangle budget.
budgets={ROOT:8500,'cabeza':3500}
for side in ('der','izq'):
    budgets.update({'brazo_'+side:1200,'antebrazo_'+side:800,'palma_'+side:350})
    for n in ('indice','medio','anular','meñique','pulgar'):budgets['dedo_'+n+'_'+side]=100
if shield in groups:budgets[shield]=1800
objects={}
for name,items in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in items:o.select_set(True)
    bpy.context.view_layer.objects.active=items[0]
    bpy.ops.object.join()
    ob=bpy.context.object
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    tri=ob.modifiers.new('Triangulación','TRIANGULATE');bpy.ops.object.modifier_apply(modifier=tri.name)
    count=len(ob.data.polygons);budget=budgets.get(name,500)
    if count>budget:
        d=ob.modifiers.new('Presupuesto','DECIMATE');d.ratio=budget/count
        bpy.ops.object.modifier_apply(modifier=d.name)
    ob.name=name;ob.data.name=name
    objects[name]=ob

# Tiled mail, grain and scratches. Images are packed into the GLB.
import numpy as np
N=512
nr=np.random.default_rng(23)
def image_from(name,arr,noncolor=False):
    im=bpy.data.images.new(name,width=N,height=N,alpha=True)
    if noncolor:im.colorspace_settings.name='Non-Color'
    im.pixels.foreach_set(np.asarray(arr,dtype=np.float32).ravel());im.pack()
    return im
def normal_image(name,h,strength):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength
    dy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength
    l=np.sqrt(1+dx*dx+dy*dy)
    return image_from(name,np.stack((.5-dx/l*.5,.5-dy/l*.5,.5+.5/l,np.ones_like(h)),axis=-1),True)
grain=nr.random((N,N)).astype(np.float32)
for _ in range(3):grain=(grain+np.roll(grain,1,0)+np.roll(grain,-1,0)+np.roll(grain,1,1)+np.roll(grain,-1,1))/5
grainnormal=normal_image('Grano de superficie',grain,1.9)
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
u=xx/N*8;v=yy/N*12
height=np.zeros((N,N),np.float32)
for row in (-1,0,1):
    ri=np.floor(v)+row
    dx=(u-(ri%2)*.5+.5)%1-.5
    dy=v-(ri+.5)
    # Alternating inclined interlocking rings.
    qx=dx+.18*dy*((ri%2)*2-1)
    dist=np.sqrt((qx/.45)**2+(dy/.57)**2)
    ridge=np.exp(-((dist-.79)/.17)**2)
    height=np.maximum(height,ridge)
height=height*.93+grain*.07
mailnormal=normal_image('Relieve de malla',height,1.1)
shade=np.clip(.19+.48*height+.12*(grain-.5),0,1)
mailcolor=image_from('Acero tejido',np.stack((shade*.88,shade*.94,shade,np.ones_like(shade)),axis=-1))

# Seamless tonal wear maps. Vertex color supplies the heraldic palette.
def blur(a,n):
    for _ in range(n):a=(a+np.roll(a,1,0)+np.roll(a,-1,0)+np.roll(a,1,1)+np.roll(a,-1,1))/5
    return a
def noise_tile():
    low=nr.random((N//16,N//16)).astype(np.float32)
    low=np.repeat(np.repeat(low,16,0),16,1)
    return blur(low,35)
cloud=noise_tile()
fine=blur(nr.random((N,N)).astype(np.float32),2)
weave=(np.sin(xx*2*pi/4)*np.sin(yy*2*pi/4))*.025
fabric_value=np.clip(.92+.15*(cloud-.5)+.045*(fine-.5)+weave*.45,.76,1)
leather_value=np.clip(.89+.23*(noise_tile()-.5)+.065*(fine-.5),.68,1)
steel_value=np.clip(.94+.13*(noise_tile()-.5)+.05*(fine-.5),.76,1)
# Scattered abrasion, wrapped to keep the tile seamless.
for _ in range(85):
    x=int(nr.integers(N));y=int(nr.integers(N));length=int(nr.integers(3,35))
    slope=float(nr.uniform(-.8,.8))
    for t in range(length):
        xi=(x+t)%N;yi=(y+int(t*slope))%N
        steel_value[yi,xi]*=.70
        if t%3:leather_value[yi,xi]*=.82
wearmaps={}
for kind,values in [('fabric',fabric_value),('leather',leather_value),('steel',steel_value)]:
    # Multiplication in linear space preserves the colors stored in COLOR_0.
    wearmaps[kind]=image_from('Desgaste '+kind,np.stack((values,values,values,np.ones_like(values)),axis=-1))

# One shader per surface family, with vertex patina on all non-mail surfaces.
kinds={}
def finalmat(kind):
    if kind in kinds:return kinds[kind]
    spec={'fabric':(.88,0),'leather':(.69,0),'steel':(.43,.78),'gold':(.40,.72),
          'skin':(.72,0),'hair':(.82,0),'eye':(.43,0),'mail':(.49,.78)}
    rough,met=spec[kind]
    m=bpy.data.materials.new(kind);m.use_nodes=True
    nt=m.node_tree;p=nt.nodes.get('Principled BSDF')
    p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=met
    if kind=='mail':
        t=nt.nodes.new('ShaderNodeTexImage');t.image=mailcolor
        nt.links.new(t.outputs['Color'],p.inputs['Base Color'])
    else:
        c=nt.nodes.new('ShaderNodeVertexColor');c.layer_name='Patina'
        if kind in wearmaps:
            t=nt.nodes.new('ShaderNodeTexImage');t.image=wearmaps[kind]
            mix=nt.nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
            nt.links.new(c.outputs['Color'],mix.inputs[1]);nt.links.new(t.outputs['Color'],mix.inputs[2])
            nt.links.new(mix.outputs['Color'],p.inputs['Base Color'])
        else:nt.links.new(c.outputs['Color'],p.inputs['Base Color'])
    if kind in ('fabric','leather','steel','gold','skin','mail'):
        t=nt.nodes.new('ShaderNodeTexImage');t.image=mailnormal if kind=='mail' else grainnormal
        n=nt.nodes.new('ShaderNodeNormalMap')
        n.inputs['Strength'].default_value={'fabric':.42,'leather':.42,'steel':.28,'gold':.20,'skin':.10,'mail':.9}[kind]
        nt.links.new(t.outputs['Color'],n.inputs['Color']);nt.links.new(n.outputs['Normal'],p.inputs['Normal'])
    kinds[kind]=m
    return m

# Set the anatomical crown to 1.75 m and the soles to ground level.
scale=1.75/(max(v[2] for v in head_v)-.002)
ground=Matrix.Scale(scale,4) @ Matrix.Translation((0,0,-.002))
for ob in objects.values():ob.data.transform(ground)
for name in list(pivots):
    if name!=ROOT:pivots[name]=tuple(ground @ Vector(pivots[name]))
for name,ob in objects.items():
    me=ob.data;orig=list(me.materials)
    color=me.color_attributes.new(name='Patina',type='FLOAT_COLOR',domain='CORNER')
    kinds_for=[palette[m.name][1] for m in orig]
    for poly in me.polygons:
        m=orig[poly.material_index];base,kind=palette[m.name]
        for li in poly.loop_indices:
            co=me.vertices[me.loops[li].vertex_index].co
            n=noise.noise(co*25)*.23+noise.noise(co*83)*.10+noise.noise(co*7)*.13
            dirt=max(0,min(1,(.8-co.z)/.8))*.15
            if kind=='mail':rgb=(1,1,1)
            else:
                rgb=[max(0,min(1,base[k]*(1+n-dirt))) for k in range(3)]
                if kind=='skin' and co.z>1.48:
                    st=max(0,min(1,(1.56-co.z)/.05))*max(0,min(1,(-co.y-.025)/.045))
                    rgb=[rgb[0]*(1-.24*st),rgb[1]*(1-.19*st),rgb[2]*(1-.1*st)]
            color.data[li].color=(*rgb,1)
    # World-space box projection gives repeatable, real-scale tiling.
    uv=me.uv_layers.new(name='Surface UV') if not me.uv_layers else me.uv_layers.active
    for poly in me.polygons:
        normal=poly.normal;axis=max(range(3),key=lambda i:abs(normal[i]))
        size=.12 if kinds_for[poly.material_index]=='mail' else .20
        for li in poly.loop_indices:
            c=me.vertices[me.loops[li].vertex_index].co
            a,b= ((c.y,c.z) if axis==0 else ((c.x,c.z) if axis==1 else (c.x,c.y)))
            uv.data[li].uv=(a/size,b/size)
    ids=[kinds_for[p.material_index] for p in me.polygons]
    ordered=list(dict.fromkeys(ids))
    me.materials.clear()
    for k in ordered:me.materials.append(finalmat(k))
    for p,k in zip(me.polygons,ids):p.material_index=ordered.index(k)
    # Move geometry into joint-local coordinates, with pivots at the joints.
    pivot=Vector(pivots.get(name,(0,0,0)))
    me.transform(Matrix.Translation(-pivot))
    ob.location=pivot
    me.update()

for name,ob in objects.items():
    if name in parents:
        parent=parents[name];ob.parent=objects[parent]
        ob.location=Vector(pivots.get(name,(0,0,0)))-Vector(pivots.get(parent,(0,0,0)))
for side,s in [('der',-1),('izq',1)]:
    ob=bpy.data.objects.new('mano_'+side,None);bpy.context.collection.objects.link(ob)
    ob.empty_display_type='SPHERE';ob.empty_display_size=.012
    ob.parent=objects['palma_'+side]
    ob.location=(ground @ Vector((s*.405,-.022,.925)))-Vector(pivots['palma_'+side])
bpy.ops.object.select_all(action='SELECT')
total=sum(len(o.data.polygons) for o in objects.values())
print('TRIANGLES',UNIT,total,flush=True)
assert total<=20000
bpy.ops.export_scene.gltf(filepath=dest,export_format='GLB',export_yup=True,
    export_draco_mesh_compression_enable=False,export_animations=False)
if os.environ.get('VALDMORA_PREVIEW'):
    scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=16;scene.cycles.use_denoising=True
    scene.render.resolution_x=760;scene.render.resolution_y=850;scene.render.resolution_percentage=100
    scene.world.color=(.16,.16,.16)
    def light(loc,power,col,size):
        data=bpy.data.lights.new('Studio','AREA');data.energy=power;data.color=col;data.size=size
        ob=bpy.data.objects.new('Studio',data);bpy.context.collection.objects.link(ob);ob.location=loc
        ob.rotation_euler=(Vector((0,0,1))-ob.location).to_track_quat('-Z','Y').to_euler()
    light((-3,-4,5),420,(1,.85,.7),4);light((3,-2,3),230,(.7,.8,1),3);light((1,3,4),450,(.75,.85,1),3)
    data=bpy.data.cameras.new('Camera');cam=bpy.data.objects.new('Camera',data);bpy.context.collection.objects.link(cam)
    scene.camera=cam;data.type='ORTHO';data.ortho_scale=2.35
    cam.location=(2.2,-5,1.8);cam.rotation_euler=(Vector((.2,0,.98))-cam.location).to_track_quat('-Z','Y').to_euler()
    scene.render.filepath=os.path.join(os.environ['VALDMORA_PREVIEW'],ROOT+'.png')
    bpy.ops.render.render(write_still=True)
