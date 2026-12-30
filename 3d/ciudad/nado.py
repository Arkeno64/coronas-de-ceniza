# Blender -b -P nado.py -- nado.png. Ocho fases en ocho rumbos, como tropas.py.
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from vecinos import *
from monturas import hipocampo, Bicho
from mathutils import Matrix

def nadar(k, f):
    w = math.tau * f
    d = dict(GENTE['triton'][k], lleva=['aletas'], paso=0, brazos={}, piernas_p={})
    for lado, signo in [('r', -1), ('l', 1)]:
        patada = signo * math.sin(w)
        d['piernas_p'][lado+'thigh'] = (signo*.10, .26+.24*patada, -1)
        d['piernas_p'][lado+'shin'] = (signo*.12, .60+.42*patada, -1)
        d['brazos'][lado+'up'] = (signo*(.55+.36*math.sin(w)), -.45, .22+.77*math.cos(w))
        d['brazos'][lado+'fore'] = (-signo*.32, -.8, .35+.52*math.cos(w+.35))
    me = Traje(d, f).fin(k)
    me.transform(Matrix.Rotation(math.radians(51+3*math.sin(w)),4,'X') @ Matrix.Translation((0,0,-.94)))
    return me

def pez(f):
    b = Bicho()
    ala = tela('#ca7944', '#ae4624', rug=.46)
    plata = tela('#91b8b9', '#437985', rug=.32)
    cola = .16*math.sin(math.tau*f)
    b.tubo([(0,-.56,0,.014,.024),(0,-.37,.03,.108,.155),(0,-.12,0,.15,.222),
            (cola*.24,.18,0,.09,.14),(cola*.6,.35,0,.034,.05)], plata)
    for y,z,h in [(.33,0,.045),(-.1,.15,.045)]:
        x=cola*.56 if y>0 else 0
        b.M.pol([(x,y,z-h),(x,y,z+h),(cola,y+.23,z+.21),(cola,y+.16,z),(cola,y+.23,z-.21)],[(0,1,2,3),(0,3,4)],ala,True)
    for i in (-1,1):
        b.bola((.105*i,-.36,.056),(.022,.031,.031),tela('#18222b'))
        b.M.pol([(.13*i,-.21,0),(.21*i,.03,-.12),(.14*i,-.04,0)],[(0,1,2)],ala,True)
    return b.M.fin('pez')

s=escena(10)
luz(s,5.6,(1,.83,.62),(.56,.66,.86),.75)
s.view_settings.exposure=.5
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
W,H=3328,3328
for j,k in enumerate(['labriego','aldeana','hipocampo','pez']):
    for i in range(8):
        f=i/8
        if j==2:
            me=hipocampo({},f)[0].M.fin(k)
            me.transform(Matrix.Translation((0,0,-1.5)))
        else:
            me=pez(f) if j==3 else nadar(k,f)
        for d in range(8):
            x=(d%2*8+i+.5)*208-W/2
            y=H/2-(j*4+d//2+.5)*208
            poner(s,me,S(x/54,y/(54*SE)),giro(d),[1,1,.82,1.5][j])
    print(k,flush=True)
camara(s,0,0,W/54,W,H)
s.render.filepath=os.path.abspath(sys.argv[-1])
bpy.ops.render.render(write_still=True)
