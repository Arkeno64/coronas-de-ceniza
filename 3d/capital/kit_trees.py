# ---------------- trees ----------------
def tier(c,r,h,n,rot,droop,seed):
    """abeto: capa de ramas con borde dentado y puntas caídas, dos anillos para que se curve"""
    rnd=random.Random(seed); bm=bmesh.new(); ring=[]; mid=[]
    for i in range(2*n):
        a=rot+math.pi*i/n+rnd.uniform(-0.08,0.08); tipk=i%2==0; rr=(r*rnd.uniform(0.88,1.1)) if tipk else r*0.6; dz=-droop*rnd.uniform(0.7,1.3) if tipk else droop*0.35
        ring.append(bm.verts.new((c[0]+rr*math.cos(a),c[1]+rr*math.sin(a),c[2]+dz)))
        mid.append(bm.verts.new((c[0]+rr*0.55*math.cos(a),c[1]+rr*0.55*math.sin(a),c[2]+h*0.42+(0 if tipk else -h*0.04))))
    ap=bm.verts.new((c[0],c[1],c[2]+h)); cen=bm.verts.new((c[0],c[1],c[2]+h*0.15)); N=2*n
    for i in range(N):
        j=(i+1)%N; bm.faces.new((ring[i],ring[j],mid[j],mid[i])); bm.faces.new((mid[i],mid[j],ap)); bm.faces.new((ring[j],ring[i],cen))
    return bm
def pine(name,h,seed,tiers=6,w=1.0):
    rnd=random.Random(seed); b=B()
    b.add(prism((0,0,-0.1),(0,0,h*0.5),0.06*w,6,r2=0.03*w),'corteza')
    for i in range(tiers):
        u=i/(tiers-1); z=h*0.14+u*h*0.7; r=(0.48-0.36*u)*w*(0.9+rnd.random()*0.2)
        b.add(tier((rnd.uniform(-0.02,0.02),rnd.uniform(-0.02,0.02),z),r,h*(0.3-0.1*u),9 if i<3 else 7,rnd.random()*6,0.06*w*(1-u*0.6),seed*31+i),'pino')
    return b.done(name)
pine('pino_a',1.6,1); pine('pino_b',2.1,2,7); pine('pino_c',1.3,3,5); pine('pino_d',2.4,13,8,0.8)
def leaf(c,r,seed,sq=0.8):
    """grupo de hojas: icosfera subdividida con relieve irregular"""
    rnd=random.Random(seed); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
    ph=[rnd.uniform(0,6.28) for _ in range(6)]
    for v in bm.verts:
        x,y,z=v.co; k=1+0.2*math.sin(4*x+ph[0])*math.sin(4*y+ph[1])+0.14*math.sin(7*z+ph[2]+3*x)+0.08*math.sin(9*y+ph[3])+rnd.uniform(-0.09,0.09)
        if z<-0.3: k*=0.85
        v.co*=k
    bmesh.ops.transform(bm,matrix=Matrix.Translation(c)@Matrix.Diagonal((r,r,r*sq,1)),verts=bm.verts)
    for f in bm.faces: f.smooth=True
    return bm
def branch(b,p0,p1,r0,r1):
    b.add(prism(p0,p1,r0,5,r2=r1,bev=0),'corteza')
def oak(name,seed,h=1.1,spread=1.0,nb=7):
    rnd=random.Random(seed); b=B()
    top=(rnd.uniform(-0.04,0.04),rnd.uniform(-0.04,0.04),h*0.55)
    b.add(prism((0,0,-0.1),top,0.085,7,r2=0.055),'corteza')
    for k in range(4):   # raíces
        a=k*1.57+rnd.random()*0.5; branch(b,(0,0,0.12),(math.cos(a)*0.16,math.sin(a)*0.16,-0.04),0.04,0.015)
    clumps=[]
    for k in range(nb):  # ramas principales con su grupo de hojas
        a=k*6.283/nb+rnd.uniform(-0.3,0.3); d=0.3*spread*rnd.uniform(0.8,1.2); z=h*0.72+rnd.random()*0.3
        mid=(math.cos(a)*d*0.45,math.sin(a)*d*0.45,h*0.62+rnd.random()*0.08); tip=(math.cos(a)*d*0.85,math.sin(a)*d*0.85,z-0.05)
        branch(b,(top[0],top[1],h*0.45+rnd.random()*0.1),mid,0.035,0.024); branch(b,mid,tip,0.024,0.012)
        clumps.append(((math.cos(a)*d,math.sin(a)*d,z),(0.2+rnd.random()*0.07)*spread))
    for k in range(4):   # copa superior
        a=rnd.random()*6.28; d=rnd.uniform(0,0.16)*spread; clumps.append(((math.cos(a)*d,math.sin(a)*d,h*(1.0+rnd.random()*0.18)),(0.22+rnd.random()*0.06)*spread))
    for k in range(3):   # relleno interior
        a=rnd.random()*6.28; clumps.append(((math.cos(a)*0.12*spread,math.sin(a)*0.12*spread,h*0.86),0.25*spread))
    for i,(c,r) in enumerate(clumps): b.add(leaf(c,r,seed*13+i,sq=0.72+rnd.random()*0.15),'hoja')
    return b.done(name)
oak('roble_a',4); oak('roble_b',5,1.3,1.05,8); oak('roble_c',6,0.95,0.9,6); oak('roble_d',14,1.45,1.3,9)
def poplar(name,seed,h=1.9):
    rnd=random.Random(seed); b=B()
    b.add(prism((0,0,-0.1),(0,0,h*0.7),0.06,6,r2=0.025),'corteza')
    b.add(leaf((0,0,h*0.68),0.24,seed*5,sq=2.3),'hoja')
    for k in range(5):
        u=k/4; a=rnd.random()*6.28; d=0.12
        b.add(leaf((math.cos(a)*d,math.sin(a)*d,h*(0.45+0.42*u)),0.14*(1-0.4*u),seed*5+k+1,sq=1.6),'hoja')
    return b.done(name)
poplar('alamo_a',15); poplar('alamo_b',16,1.6)
def dead(name,seed):
    rnd=random.Random(seed); b=B()
    b.add(prism((0,0,-0.1),(0.04,0,1.0),0.06,5,r2=0.03),'seco')
    for k in range(4):
        a=rnd.random()*6.28; z=0.45+k*0.13
        b.add(prism((0,0,z),(math.cos(a)*0.35,math.sin(a)*0.35,z+0.3),0.025,4,r2=0.01,bev=0),'seco')
    return b.done(name)
dead('seco_a',7)
def bush(name,seed):
    b=B(); rnd=random.Random(seed)
    for k in range(3):
        a=k*2.1+rnd.random(); b.add(blob((math.cos(a)*0.14,math.sin(a)*0.14,0.12),0.2,seed*3+k,sq=0.75),'hoja')
    return b.done(name)
bush('arbusto_a',8); bush('arbusto_b',9)
def rock(name,seed,s=(1,0.8,0.6)):
    b=B(); bm=blob((0,0,0.12),0.3,seed,sub=1)
    bmesh.ops.scale(bm,vec=s,verts=bm.verts); b.add(bm,'roca'); return b.done(name)
rock('roca_a',10); rock('roca_b',11,(1.2,0.7,0.5)); rock('roca_c',12,(0.8,0.8,0.9))
