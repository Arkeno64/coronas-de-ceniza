import json,struct,base64,sys
d=open(sys.argv[1],'rb').read()
L0=struct.unpack('<I',d[12:16])[0]; js=json.loads(d[20:20+L0]); o=20+L0
L1=struct.unpack('<I',d[o:o+4])[0]; binc=d[o+8:o+8+L1]
tex={}
for m in js.get('materials',[]):
    p=m.get('pbrMetallicRoughness',{})
    for key,holder in (('baseColorTexture',p),('emissiveTexture',m)):
        if key in holder:
            ti=holder.pop(key)['index']; tt=js['textures'][ti]; im=js['images'][tt.get('source', tt.get('extensions',{}).get('EXT_texture_webp',{}).get('source'))]; bv=js['bufferViews'][im['bufferView']]
            raw=binc[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
            if key=='baseColorTexture': tex[m['name']]='data:'+im['mimeType']+';base64,'+base64.b64encode(raw).decode()
for k in ('images','textures','samplers'): js.pop(k,None)
used=sorted({a['bufferView'] for a in js['accessors'] if 'bufferView' in a}); remap={}; nb=bytearray(); nbv=[]
for i in used:
    bv=dict(js['bufferViews'][i]); raw=binc[bv.get('byteOffset',0):bv.get('byteOffset',0)+bv['byteLength']]
    while len(nb)%4: nb.append(0)
    bv['byteOffset']=len(nb); nb+=raw; remap[i]=len(nbv); nbv.append(bv)
for a in js['accessors']:
    if 'bufferView' in a: a['bufferView']=remap[a['bufferView']]
js['bufferViews']=nbv
while len(nb)%4: nb.append(0)
binc=bytes(nb); js['buffers']=[{'byteLength':len(binc)}]
for k in ('KHR_texture_transform',):
    pass
js['extensionsUsed']=[e for e in js.get('extensionsUsed',[]) if e!='EXT_texture_webp']; js['extensionsRequired']=[e for e in js.get('extensionsRequired',[]) if e!='EXT_texture_webp']
j=json.dumps(js,separators=(',',':')).encode(); j+=b' '*((4-len(j)%4)%4)
out=b'glTF'+struct.pack('<II',2,12+8+len(j)+8+len(binc))+struct.pack('<I',len(j))+b'JSON'+j+struct.pack('<I',len(binc))+b'BIN\x00'+binc
open(sys.argv[2],'wb').write(out); open(sys.argv[3],'w').write(json.dumps(tex)); print(len(tex),'texturas', len(out))
