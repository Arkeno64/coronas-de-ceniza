# Arma la prueba del mapa 3D en un solo HTML: python3 3d/mapa/build3d.py [salida.html]
import base64,glob,json,os,sys
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(H)
b64=lambda p: base64.b64encode(open(p,'rb').read()).decode()
EXT=os.environ.get('EXT')   # EXT=carpeta: los .glb van como archivos aparte junto al html
def glb(p):
    if not EXT: return b64(p)
    if os.environ.get('RAW'):   # RAW=1: .glb tal cual (valdmora.com/ver3d), con un hash para que el navegador no use uno viejo
        import hashlib, shutil; os.makedirs(EXT, exist_ok=True); n = os.path.basename(p); shutil.copy(p, os.path.join(EXT, n))
        return 'url:' + n + '?v=' + hashlib.md5(open(p, 'rb').read()).hexdigest()[:8]
    os.makedirs(EXT, exist_ok=True); n = os.path.basename(p)[:-4] + '.b64.txt'; open(os.path.join(EXT, n), 'w').write(b64(p)); return 'b64url:' + n   # texto base64: lo sirven también los hostings que no sirven .glb
uri=lambda f: 'data:image/webp;base64,'+b64(f)
tex3=[uri(f) for f in sorted(glob.glob(H+'/tex/*.webp'))]
texb={os.path.basename(f)[:-5]:uri(f) for f in sorted(glob.glob(H+'/texb/*.webp'))}
flags={os.path.basename(f)[:-5]:uri(f) for f in sorted(glob.glob(H+'/banderas/*.webp'))}
texbn={os.path.basename(f)[:-5]:uri(f) for f in sorted(glob.glob(H+'/texbn/*.webp'))}
extra=('var FLAGS='+json.dumps(flags)+';\nvar TEXBN='+json.dumps(texbn)+';\nvar ASSET_GLB="'+glb(R+'/kit/assets.glb')+'";\nvar UNIT_GLB='+json.dumps({os.path.basename(f)[:-4]: glb(f) for f in sorted(glob.glob(R+'/unidades/tropas/*.glb'))})+
 ';\nvar KIT2_GLB="'+glb(R+'/kit/kit-capital.glb')+'";\nvar KIT3_GLB="'+glb(R+'/edificios/kit-edificios.glb')+'";\n'+('var KIT4_GLB="'+glb(R+'/edificios/kit-codex.glb')+'";\n' if os.path.exists(R+'/edificios/kit-codex.glb') else '')+'var ROADTEX3D="'+uri(H+'/camino.webp')+'";\n'+('var SPR_IMG='+open(R+'/sprites/spr.json').read()+';\n' if os.environ.get('SPR') and os.path.exists(R+'/sprites/spr.json') else ''))
page=open(H+'/shell.html').read().replace('/*THREE*/',open(H+'/three149-gltf.js').read()).replace('/*JS*/',
 'var _t=window._t||(s=>s),_sx=window._sx||(a=>a?"a":"o"),_pr=window._pr||(a=>a?"la":"lo"),bgRan=true;\n'+open(H+'/logic.js').read()+'\nvar TEX3D='+json.dumps(tex3)+';\nvar TEXB='+json.dumps(texb)+';\n'+extra+open(H+'/map3d.js').read())
out=sys.argv[1] if len(sys.argv)>1 else H+'/mapa-3d.html'
open(out,'w').write(page); print(out,len(page))
