import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(7)
O='/tmp/lan/tx/'
def noise(n,scale,oct=4):
    out=np.zeros((n,n))
    for o in range(oct):
        s=max(2,int(n/scale*2**o)); a=rng.random((s,s))
        out+=np.array(Image.fromarray((a*255).astype(np.uint8)).resize((n,n),Image.BICUBIC),float)/255/(2**o)
    out-=out.min(); return out/out.max()
def tile(img):  # make seamless by mirroring blend
    a=np.asarray(img,float); n=a.shape[0]
    b=np.roll(a,(n//2,n//2),(0,1))
    y,x=np.mgrid[0:n,0:n]; w=np.minimum(np.minimum(x,n-1-x),np.minimum(y,n-1-y))/(n/2)
    w=np.clip(w*2,0,1)[...,None] if a.ndim==3 else np.clip(w*2,0,1)
    return a*w+b*(1-w)
def save(name,arr):
    Image.fromarray(np.clip(arr,0,255).astype(np.uint8)).save(O+name+'.jpg',quality=85)
N=256
def colorize(base,lum):
    return np.array(base,float)[None,None,:]*lum[...,None]
# brushed steel: vertical streaks + scratches + mottling
def steel(base):
    streak=np.array(Image.fromarray((rng.random((N,8))*255).astype(np.uint8)).resize((N,N),Image.BICUBIC),float).T/255
    m=noise(N,6)
    lum=0.86+0.10*streak+0.12*(m-0.5)
    img=Image.fromarray((np.clip(lum,0,1.2)/1.2*255).astype(np.uint8))
    a=np.asarray(img,float)/255*1.2
    for _ in range(40):  # scratches
        x0,y0=rng.integers(0,N,2); L=rng.integers(10,50); ang=rng.normal(0.3,0.6)
        for t in range(L):
            x=int(x0+t*np.cos(ang))%N; y=int(y0+t*np.sin(ang))%N; a[y,x]+=0.18
    return colorize(base,tile(a))
save('acero',steel((170,178,190))); save('acero_oscuro',steel((72,76,86)))
# woven cloth
y,x=np.mgrid[0:N,0:N]
weave=0.5+0.5*np.sign(np.sin(x*np.pi/4))*np.sign(np.sin(y*np.pi/4))
thread=0.78+0.16*np.sin(x*np.pi/3)**2*weave+0.16*np.sin(y*np.pi/3)**2*(1-weave)
cl=thread+0.14*(noise(N,4)-0.5)
save('tela_azul',colorize((40,74,150),tile(cl)))
save('tela_oro',colorize((222,172,72),tile(cl)))
# hammered gold
d=noise(N,24,2); g=0.85+0.25*(d-0.5)+0.08*(noise(N,4)-0.5)
save('oro',colorize((226,176,76),tile(g)))
# leather
lc=0.85+0.18*(noise(N,8)-0.5)+0.10*(noise(N,40,2)-0.5)
save('cuero',colorize((96,58,30),tile(lc)))
# wood grain along V (shaft is vertical)
gs=np.array(Image.fromarray((rng.random((6,N))*255).astype(np.uint8)).resize((N,N),Image.BICUBIC),float)/255
gx=np.sin((x+gs*40)*np.pi/9)*0.5+0.5
wd=0.72+0.30*gx+0.08*(noise(N,6)-0.5)
save('madera',colorize((118,80,46),tile(wd)))
# his textures for base
for src,dst in [('granito','peana'),('tierra_seca','tierra')]:
    im=Image.open('/mnt/project-files/coronas/v2/3d/tex-src/%s.png'%src).convert('RGB').resize((256,256),Image.LANCZOS)
    a=np.asarray(im,float)
    a=a*(0.55 if dst=='peana' else 0.62)
    save(dst,a)
