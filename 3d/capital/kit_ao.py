# ---- baked ambient occlusion + canopy gradient into vertex colors ----
from mathutils.bvhtree import BVHTree
import mathutils
def bake_ao(o,dist=0.45,n=24,canopy=False):
    me=o.data; bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); tree=BVHTree.FromBMesh(bm)
    rnd=random.Random(5); dirs=[]
    while len(dirs)<n:
        v=Vector((rnd.uniform(-1,1),rnd.uniform(-1,1),rnd.uniform(0,1)))
        if 0.05<v.length<=1: dirs.append(v.normalized())
    zmin=min(v.co.z for v in bm.verts); zmax=max(v.co.z for v in bm.verts)
    col=me.color_attributes.new('Color','FLOAT_COLOR','CORNER')
    vao={}
    for f in bm.faces:
        for l in f.loops:
            key=(l.vert.index,f.index)
            nrm=f.normal; p=l.vert.co+nrm*0.004
            rot=Vector((0,0,1)).rotation_difference(nrm)
            hit=0
            for d in dirs:
                dd=rot@d
                r=tree.ray_cast(p,dd,dist)
                if r[0] is not None: hit+=1-(r[3]/dist)*0.6
            ao=1-0.75*hit/n
            if canopy: ao*=0.62+0.48*((l.vert.co.z-zmin)/max(1e-6,zmax-zmin))
            ao=max(0.25,min(1.0,ao))
            vao[l.index]=ao
    for li,ao in vao.items(): col.data[li].color=(ao,ao,ao,1)
    me.color_attributes.active_color=col
    bm.free()
