import sys; sys.path.insert(0,'/tmp/lan')
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import random, math
from lion import lion
W,H=768,1152
# field: deep Aldric blue, painted look
img=Image.new('RGB',(W,H))
px=img.load()
random.seed(3)
for y in range(H):
    for x in range(W):
        dx=(x-W/2)/(W/2); dy=(y-H*0.42)/(H/2)
        v=1-0.28*min(1,(dx*dx+dy*dy))
        px[x,y]=(int(32*v),int(62*v),int(132*v))
noise=Image.effect_noise((W//4,H//4),40).resize((W,H),Image.BICUBIC)
img=Image.blend(img,Image.merge('RGB',[noise]*3),0.06)
# lion mask fitted into field
m=lion().crop((180,150,880,940))   # 700x790
m=m.resize((int(560),int(632)),Image.LANCZOS)
M=Image.new('L',(W,H),0); M.paste(m,((W-560)//2+10,int(H*0.40)-316))
outline=M.filter(ImageFilter.MaxFilter(13))
gold=Image.new('RGB',(W,H),(222,170,66))
# shading on the gold: lighter top-left
sh=Image.linear_gradient('L').resize((W,H)).rotate(-30)
gold=Image.composite(Image.new('RGB',(W,H),(246,206,110)),gold,ImageChops.invert(sh).point(lambda v:int(v*0.5)))
img=Image.composite(Image.new('RGB',(W,H),(92,62,20)),img,outline.filter(ImageFilter.GaussianBlur(1)))
img=Image.composite(gold,img,M.filter(ImageFilter.GaussianBlur(0.8)))
img.save(sys.argv[1])
