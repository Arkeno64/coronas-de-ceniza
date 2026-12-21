from PIL import Image, ImageDraw, ImageFilter
import math,sys
S=1024
def lion():
    m=Image.new('L',(S,S),0); d=ImageDraw.Draw(m)
    def C(x,y,r,f=255): d.ellipse([x-r,y-r,x+r,y+r],fill=f)
    def L(pts,w0,w1=None,f=255):
        w1=w0 if w1 is None else w1
        # tapered stroke: chain of circles
        segs=[]; tot=0
        for a,b in zip(pts,pts[1:]):
            l=math.dist(a,b); segs.append((a,b,l)); tot+=l
        acc=0
        for a,b,l in segs:
            n=max(2,int(l/3))
            for i in range(n+1):
                t=i/n; w=w0+(w1-w0)*((acc+l*t)/tot)
                C(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,w/2,f)
            acc+=l
    def flame(x,y,ang,ln,w):
        a=math.radians(ang); px,py=-math.sin(a),math.cos(a)
        tip=(x+ln*math.cos(a)+ln*0.25*px, y+ln*math.sin(a)+ln*0.25*py)
        d.polygon([(x+px*w,y+py*w),(x+ln*0.5*math.cos(a)+px*w*0.9+ln*0.2*px,y+ln*0.5*math.sin(a)+py*w*0.9+ln*0.2*py),tip,(x+ln*0.55*math.cos(a)-px*w*0.2,y+ln*0.55*math.sin(a)-py*w*0.2),(x-px*w,y-py*w)],fill=255)
    # torso: slender, from chest (upper-left) to hips (lower-right)
    L([(440,400),(500,520),(560,640)],170,120)
    # belly tuck
    d.ellipse([505,560,640,700],fill=255)
    # mane: flame locks around head/neck
    for i,(ang,ln) in enumerate([(-170,110),(-140,130),(-110,140),(-80,140),(-50,130),(-20,120),(10,120),(40,120),(70,130),(100,120),(130,100)]):
        flame(420,320,ang,ln,38)
    C(420,320,105)
    for ang in (60,90,120,150):
        flame(450,420,ang,110,34)
    # head
    d.polygon([(370,240),(300,250),(250,270),(245,300),(290,305),(300,318),(250,330),(252,352),(300,362),(350,360),(395,330)],fill=255)
    d.polygon([(372,236),(392,190),(412,246)],fill=255)  # ear
    # forelegs
    L([(400,410),(330,370),(285,300)],70,46); L([(285,300),(240,260)],46,40)
    L([(450,470),(360,490),(300,450)],64,42); L([(300,450),(250,420)],42,38)
    # hind legs
    L([(560,660),(500,760),(500,860)],100,52); L([(500,860),(440,885)],52,40)
    L([(610,640),(700,720),(700,820)],90,48); L([(700,820),(760,850)],48,38)
    # tail S with tuft
    pts=[(625,640)]
    for i in range(1,40):
        t=i/39; pts.append((625+150*t+55*math.sin(t*math.pi*2),640-360*t))
    L(pts,34,18)
    tx,ty=pts[-1]
    for ang in (-130,-100,-70,-40,-10):
        flame(tx,ty,ang,80,20)
    # claws
    for (x,y,a) in [(240,260,-2.3),(250,420,-2.6),(440,885,2.8),(760,850,0.35)]:
        for k in (-0.55,0,0.55):
            aa=a+k; bx,by=x+18*math.cos(aa),y+18*math.sin(aa)
            d.polygon([(bx-9*math.sin(aa),by+9*math.cos(aa)),(x+52*math.cos(aa),y+52*math.sin(aa)),(bx+9*math.sin(aa),by-9*math.cos(aa))],fill=255)
    # cutouts: mouth, tongue, eye
    d.polygon([(250,305),(298,309),(252,326)],fill=0)
    d.polygon([(256,312),(285,312),(240,330),(232,322)],fill=255)
    C(340,272,10,0)
    # detail lines (dark) for mane & legs
    return m
if __name__=='__main__':
    m=lion().filter(ImageFilter.GaussianBlur(1.2)); m.save(sys.argv[1])
