import os
H=os.path.dirname(os.path.abspath(__file__))
import base64
sh=open(H+'/shell.html').read()
js='var CAPITAL_GLB="'+base64.b64encode(open(H+'/capital-sintex.glb','rb').read()).decode()+'";\nvar CAPITAL_TEX='+open(H+'/capital-tex.json').read()+';\n'+open(H+'/viewer.js').read()
open(H+'/capital.html','w').write(sh.replace('/*THREE*/',open(H+'/../mapa/three149-gltf.js').read()).replace('/*JS*/',js)); print('ok')
