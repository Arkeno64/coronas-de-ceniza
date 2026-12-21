import numpy as np, glob, os, sys
from PIL import Image, ImageFilter
def nmap(src,dst,size,strength=2.5):
    im=Image.open(src).convert('L').resize((size,size),Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.8))
    h=np.asarray(im,float)/255
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*strength; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*strength
    n=np.dstack([-dx,dy,np.ones_like(h)]); n/=np.linalg.norm(n,axis=2,keepdims=True)
    Image.fromarray(((n*0.5+0.5)*255).astype(np.uint8)).save(dst,quality=88)
for f in sorted(glob.glob('/tmp/m3/src/3d/texb/*.webp')):
    nmap(f,'/tmp/m3/src/3d/texbn/'+os.path.basename(f),256,3.0)
print(len(os.listdir('/tmp/m3/src/3d/texbn')))
