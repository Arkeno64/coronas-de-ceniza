# recorta la lámina de Gemini en figuras sueltas
import numpy as np,sys,json,os
from PIL import Image
from scipy import ndimage as nd
src,out,sep=sys.argv[1],sys.argv[2],int(sys.argv[3]);os.makedirs(out,exist_ok=True)
im=np.asarray(Image.open(src).convert('RGB')).astype('f4');r,g,b=im[...,0],im[...,1],im[...,2]
mg=np.minimum(r,b)-g                         # cuánto magenta
a=1-np.clip((mg-50)/110,0,1)
c=im.copy();ex=np.clip(mg,0,None);k=(a<.999)|(nd.uniform_filter((a<.5).astype('f4'),7)>0);
c[...,0]=np.where(k,r-ex*.95,r);c[...,2]=np.where(k,b-ex*.95,b)
m=a>.5;l,n=nd.label(nd.binary_dilation(m,iterations=sep));J=[]
for i,s in enumerate(nd.find_objects(l)):
    q=(l[s]==i+1)&m[s]
    if q.sum()<4000:continue
    y,x=np.where(q);y0,y1,x0,x1=s[0].start+y.min(),s[0].start+y.max()+1,s[1].start+x.min(),s[1].start+x.max()+1
    J.append((y0,x0,y1,x1,i+1))
J.sort(key=lambda t:(round((t[0]+t[2])/2/im.shape[0]*3-.5),t[1]))
for n,(y0,x0,y1,x1,i) in enumerate(J):
    al=a[y0:y1,x0:x1]*(nd.binary_dilation(l==i,iterations=1)[y0:y1,x0:x1]);R=np.dstack([np.clip(c[y0:y1,x0:x1],0,255),al*255]).astype('u1');Image.fromarray(R).save(f'{out}/{n:02d}.png');print(n,x1-x0,y1-y0)
W=Image.new('RGB',(1800,900),(90,120,70));x=y=0
for n in range(len(J)):
    q=Image.open(f'{out}/{n:02d}.png');q.thumbnail((290,290));W.paste(q,(x,y),q);x+=300
    if x>1700:x=0;y+=300
W.save(out+'/_hoja.jpg')
