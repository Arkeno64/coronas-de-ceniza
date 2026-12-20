# Arma la prueba del mapa 3D en un solo HTML: python3 3d/mapa/build3d.py [salida.html]
import base64,glob,json,os,sys
H=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(H)
b64=lambda p: base64.b64encode(open(p,'rb').read()).decode()
uri=lambda f: 'data:image/webp;base64,'+b64(f)
tex3=[uri(f) for f in sorted(glob.glob(H+'/tex/*.webp'))]
texb={os.path.basename(f)[:-5]:uri(f) for f in sorted(glob.glob(H+'/texb/*.webp'))}
texbn={os.path.basename(f)[:-5]:uri(f) for f in sorted(glob.glob(H+'/texbn/*.webp'))}
extra=('var TEXBN='+json.dumps(texbn)+';\nvar ASSET_GLB="'+b64(R+'/kit/assets.glb')+'";\nvar LANCER_GLB="'+b64(R+'/unidades/lancero-aldric.glb')+
 '";\nvar KIT2_GLB="'+b64(R+'/kit/kit-capital.glb')+'";\nvar KIT3_GLB="'+b64(R+'/edificios/kit-edificios.glb')+'";\nvar ROADTEX3D="'+uri(H+'/camino.webp')+'";\n'+('var SPR_IMG='+open(R+'/sprites/spr.json').read()+';\n' if os.environ.get('SPR') and os.path.exists(R+'/sprites/spr.json') else ''))
page=open(H+'/shell.html').read().replace('/*THREE*/',open(H+'/three149-gltf.js').read()).replace('/*JS*/',
 open(H+'/logic.js').read()+'\nvar TEX3D='+json.dumps(tex3)+';\nvar TEXB='+json.dumps(texb)+';\n'+extra+open(H+'/map3d.js').read())
out=sys.argv[1] if len(sys.argv)>1 else H+'/mapa-3d.html'
open(out,'w').write(page); print(out,len(page))
