import bpy, math, random, sys, os
from mathutils import Vector
random.seed(7)
A=sys.argv[sys.argv.index('--')+1:]; FR=[int(x) for x in A[0].split(',')]; RES=int(A[1]); SMP=int(A[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; C=bpy.context
STEP=60
def mat(n,col,rough=.5,metal=0,emit=0,ecol=None,bump=0,coat=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat
    if emit: b.inputs['Emission Color'].default_value=(*(ecol or col),1); b.inputs['Emission Strength'].default_value=emit
    if bump:
        t=nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=9; t.inputs['Detail'].default_value=8
        c=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(c.outputs['Object'],t.inputs['Vector'])
        u=nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump; u.inputs['Distance'].default_value=.03
        nt.links.new(t.outputs['Fac'],u.inputs['Height']); nt.links.new(u.outputs['Normal'],b.inputs['Normal'])
        r=nt.nodes.new('ShaderNodeMix'); r.data_type='RGBA'; r.inputs[6].default_value=(*[x*.86 for x in col],1); r.inputs[7].default_value=(*[min(1,x*1.06) for x in col],1)
        nt.links.new(t.outputs['Fac'],r.inputs[0]); nt.links.new(r.outputs[2],b.inputs['Base Color'])
    return m
STONE=[mat('st%d'%i,c,.62,bump=.35) for i,c in enumerate([(.74,.55,.36),(.79,.61,.42),(.69,.50,.32)])]
CORE=mat('core',(.42,.25,.17),.85,bump=.6); RED=mat('red',(.50,.012,.018),.22,coat=.6); DRED=mat('dred',(.20,.008,.012),.35,coat=.3)
GOLD=mat('gold',(.86,.55,.20),.22,1); DARK=mat('dark',(.025,.018,.016),.4); BULB=mat('bulb',(1,.8,.45),.3,emit=9,ecol=(1,.68,.28)); WHITE=mat('wh',(.95,.92,.86),.3,coat=.5)
CARPET=mat('carpet',(.42,.008,.014),.95); GREEN=mat('leaf',(.045,.12,.04),.7,bump=.8); FACE=mat('face',(1,.93,.8),.35,emit=1.1,ecol=(1,.85,.62))
parts=[]  # (obj, stage, kick)
def fin(o,m,bev=.03,seg=2,smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL'); b.width=bev; b.segments=seg; b.limit_method='ANGLE'
    if smooth:
        for p in o.data.polygons: p.use_smooth=True
        o.modifiers.new('w','WEIGHTED_NORMAL')
    return o
def box(x,y,z,sx,sy,sz,m,bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=C.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return fin(o,m,bev)
def cyl(x,y,z,r,h,m,bev=.02,v=40,r2=None):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,location=(x,y,z)); return fin(C.object,m,bev)
def sph(x,y,z,r,m,s=16):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=s*2,ring_count=s,radius=r,location=(x,y,z)); return fin(C.object,m,0)
def join(l):
    for o in l:
        bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o; bpy.ops.object.convert(target='MESH')
    bpy.ops.object.select_all(action='DESELECT')
    for o in l: o.select_set(True)
    C.view_layer.objects.active=l[0]; bpy.ops.object.join(); o=C.object; bpy.ops.object.origin_set(type='ORIGIN_CENTER_OF_VOLUME',center='BOUNDS'); return o
def arch(x,y,z,w,h,d,m,bev=.015):
    n=20; r=w/2; pts=[(-r,0),(r,0)]+[(r*math.cos(math.pi*i/n),h-r+r*math.sin(math.pi*i/n)) for i in range(n+1)]
    me=bpy.data.meshes.new('a'); k=len(pts); v=[(p[0],-d/2,p[1]) for p in pts]+[(p[0],d/2,p[1]) for p in pts]
    me.from_pydata(v,[],[list(range(k)),list(range(2*k-1,k-1,-1))]+[[i,i+k,(i+1)%k+k,(i+1)%k] for i in range(k)]); me.validate(); me.update()
    o=bpy.data.objects.new('a',me); C.collection.objects.link(o); o.location=(x,y,z); C.view_layer.objects.active=o
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    fin(o,m,bev,smooth=False); return o
def add(o,st,k=(0,0,0)): parts.append((o,st,k)); return o
WIN=[]
def window(x,y,z,w,h,off):
    m=mat('win%d'%len(WIN),(.10,.04,.02),.12,emit=1.15,ecol=(1,.42,.09)); WIN.append((m,off))
    l=[arch(x,y+.05,z-.06,w+.17,h+.15,.12,GOLD),arch(x,y-.01,z,w,h,.12,m,0),box(x,y-.08,z+h/2,.035,.03,h,GOLD,0),box(x,y-.08,z+h*.52,w,.03,.035,GOLD,0),box(x,y-.03,z-.1,w+.3,.2,.08,WHITE,.02)]
    return join(l)
# Sockel
static=[]
static+= [box(0,-.3,-.12,12.2,6.9,.24,DRED,.1), box(0,-.3,.03,11.8,6.5,.12,STONE[1],.05)]
for i in range(3): static.append(box(0,-2.0-.28*(2-i),.13+.1*i,4.6-.0*i,.9,.1,WHITE,.02))
Z0=.09
# Fluegel aus Bloecken
BW,BH=.95,.78
for s in (-1,1):
    for ix in range(3):
        for iz in range(4):
            x=s*(2.6+BW*ix); z=Z0+BH*(iz+.5)
            top={-1:[14,14,13,11],1:[14,13,12,10]}[s][iz]; 
            if ix==0 and top<13: top+=1
            for iy in range(2):
                b=box(x,.05+iy*1.25,z,BW-.012,1.24,BH-.012,STONE[(ix+iz+iy)%3],.022)
                k=(s*.10,-.12 if iy==0 else .05,.02)
                if iy==0 and iz in (0,2) and ix in (0,1,2):
                    w=window(x,-.60,z-.33+(0 if iz else .02),.44,.74,{(1,2):2,(1,1):3,(1,0):5,(-1,2):4,(-1,1):6,(-1,0):7}[(s,ix)]+(1 if iz else 0)); b=join([b,w])
                add(b,top,k)
    e={-1:11,1:10}[s]
    add(join([box(s*3.55,.62,Z0+BH*4+.1,3.05,2.75,.2,RED,.03),box(s*3.55,-.74,Z0+BH*4+.1,3.1,.07,.09,GOLD,.02),box(s*3.55,.62,Z0+BH*4+.26,2.9,2.6,.13,STONE[1],.03)]),e-(1 if s>0 else 0),(s*.2,-.2,.05))
    # Lisenen
    for ix in range(4):
        x=s*(2.6-BW/2+BW*ix); add(box(x,-.64,Z0+BH*2,.13,.16,BH*4-.02,WHITE,.03),{-1:10,1:9}[s] if ix else 12,(0,-.16,0))
# Mittelbau
for iz in range(6):
    for ix in range(4):
        for iy in range(3):
            x=-1.5+ix*1.0; z=Z0+BH*(iz+.5); st=[14,14,14,14,13,12][iz]
            if iy==1 and 0<ix<3 and iz<5: continue
            add(box(x,-.28+iy*1.05,z,.99,1.04,BH-.012,STONE[(ix*2+iz+iy)%3],.022),st,((x)*.08,(-.14,0,.1)[iy],.03))
ZT=Z0+BH*6
add(join([box(0,.75,ZT+.1,4.3,3.35,.2,RED,.03),box(0,-.94,ZT+.1,4.36,.07,.09,GOLD,.02)]),11,(-.12,-.2,.05))
# Turm gestuft
for i,(w,h,st) in enumerate([(2.7,.95,11),(2.0,.95,9),(1.3,.7,9)]):
    z=ZT+.2+sum([.95,.95,.7][:i])+h/2; l=[box(0,.75,z,w,w*.8,h,STONE[i],.04),box(0,.75,z+h/2-.02,w+.1,w*.8+.1,.1,GOLD,.02)]
    for q in range(-2,3): l.append(box(q*w*.19,.75-w*.4-.02,z-.05,.07,.1,h-.12,GOLD if q%2 else RED,.015))
    add(join(l),st,((1.0 if i%2 else -.9),-.75,.1) if i else (-.9,-.95,.1))
zt=ZT+.2+2.6
die=box(0,.75,zt+.62,.95,.95,.95,RED,.13); die.modifiers['b'].segments=5; die.rotation_euler=(0,0,.5); bpy.ops.object.transform_apply(location=False,rotation=True,scale=False)
l=[die]; c,sn=math.cos(.5),math.sin(.5)
def pip(u,v,f):
    p={'f':(u,-.475,v),'r':(.475,u,v),'t':(u,v,.475)}[f]; return sph(p[0]*c-p[1]*sn,.75+p[0]*sn+p[1]*c,zt+.62+p[2],.085,WHITE,8)
for u,v in [(-.24,.24),(.24,-.24),(0,0),(.24,.24),(-.24,-.24)]: l.append(pip(u,v,'f'))
for u,v in [(-.22,.22),(.22,-.22),(0,0)]: l.append(pip(u,v,'r'))
for u,v in [(0,0)]: l.append(pip(u,v,'t'))
add(join(l),7,(.35,-.4,.05)); add(cyl(0,.75,zt+.07,.4,.14,GOLD),9,(.5,-.8,0))
# grosse Fenster und Tuer
for x,o in ((-1.25,9),(0,8),(1.25,6)): add(window(x,-.86,Z0+BH*3.85+.05,.62,1.3,o),12,(0,-.2,0))
DW=mat('door',(.10,.04,.02),.12,emit=1.15,ecol=(1,.42,.09)); WIN.append((DW,8))
add(join([arch(0,-.82,Z0+.3,1.75,2.15,.2,GOLD),arch(0,-.9,Z0+.3,1.5,2.0,.14,DW,0),box(0,-.99,Z0+1.2,.07,.05,1.9,GOLD,0),box(-.4,-.99,Z0+1.2,.04,.05,1.8,GOLD,0),box(.4,-.99,Z0+1.2,.04,.05,1.8,GOLD,0),box(0,-.99,Z0+1.45,1.45,.05,.05,GOLD,0),sph(-.13,-1.05,Z0+1.0,.05,GOLD,8),sph(.13,-1.05,Z0+1.0,.05,GOLD,8)]),13,(0,-.15,0))
# Vordach mit Gluehlampen und Saeulen
zc=Z0+BH*3+.12; l=[box(0,-1.65,zc+.17,5.1,1.75,.36,RED,.06),box(0,-1.65,zc+.38,5.2,1.85,.07,GOLD,.02),box(0,-1.65,zc-.03,5.2,1.85,.07,GOLD,.02)]
for i in range(20): l.append(sph(-2.4+i*4.8/19,-2.56,zc+.17,.062,BULB,6))
for s in (-1,1):
    for i in range(6): l.append(sph(s*2.58,-2.4+i*.28,zc+.17,.062,BULB,6))
add(join(l),8,(-.1,-.35,0))
for i,x in enumerate((-2.2,-1.25,1.25,2.2)):
    h=zc-.06-(Z0+.24); add(join([cyl(x,-2.25,Z0+.24+h/2,.15,h,WHITE,v=24),cyl(x,-2.25,Z0+.32,.23,.16,GOLD),cyl(x,-2.25,zc-.15,.23,.16,GOLD)]),8,((-1)**i*.16,-.1,0))
# Buchstaben
F=bpy.data.fonts.load(os.path.abspath('f.ttf')); xs=[-2.42,-1.42,-.42,.5,1.24,2.16]
for i,ch in enumerate('CASINO'):
    def txt(ex,m,y,sc,off=0):
        cu=bpy.data.curves.new('t','FONT'); cu.body=ch; cu.font=F; cu.size=1.35; cu.extrude=ex; cu.offset=off; cu.bevel_depth=.012; cu.align_x='CENTER'; o=bpy.data.objects.new('t',cu); C.collection.objects.link(o); o.location=(xs[i],y,zc+.44); o.rotation_euler=(math.pi/2,0,0); o.data.materials.append(m); return o
    add(join([txt(.12,RED,-2.0,1),txt(.02,FACE,-2.13,1,-.035)]),6-i,(-.02,-.42,.0))
# Laternen, Kuebel, Teppich
static.append(box(0,-2.95,.105,1.3,1.35,.03,CARPET,.01))
for s in (-1,1):
    add(join([cyl(s*4.9,-2.6,.2,.2,.2,GOLD),cyl(s*4.9,-2.6,1.2,.045,2.1,DARK),sph(s*4.9,-2.6,2.4,.21,BULB),cyl(s*4.9,-2.6,2.62,.13,.09,GOLD)]),4 if s>0 else 10,(-s*.06,-.22,0))
    for x in (3.0,4.0): add(join([cyl(s*x,-1.35,.32,.24,.46,WHITE,r2=.3),sph(s*x,-1.35,.82,.37,GREEN),sph(s*x,-1.35,1.25,.24,GREEN)]),13,(0,-.12,0))
    for y in (-2.55,-3.35): add(join([cyl(s*.85,y,.13,.13,.05,GOLD),cyl(s*.85,y,.5,.03,.75,GOLD),sph(s*.85,y,.9,.06,GOLD,8)]),12 if s<0 else 7,(s*.15,0,0))
# Physik
bpy.ops.rigidbody.world_add(); W=S.rigidbody_world; W.point_cache.frame_end=STEP*15+5; W.substeps_per_frame=12; W.solver_iterations=30
bpy.ops.mesh.primitive_plane_add(size=80,location=(0,0,-.24)); floor=C.object; floor.is_shadow_catcher=True
for o in static+[floor]:
    C.view_layer.objects.active=o; bpy.ops.rigidbody.object_add(type='PASSIVE'); o.rigid_body.collision_shape='BOX' if o!=floor else 'MESH'; o.rigid_body.friction=.9
for o,st,k in parts:
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); C.view_layer.objects.active=o
    bpy.ops.object.convert(target='MESH'); bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS')
    bpy.ops.rigidbody.object_add(type='ACTIVE'); r=o.rigid_body; r.collision_shape='CONVEX_HULL'; r.friction=.85; r.restitution=.04; r.mass=max(.2,o.dimensions.x*o.dimensions.y*o.dimensions.z*2); r.linear_damping=.12; r.angular_damping=.35; r.use_margin=True; r.collision_margin=.004
    f=(st-1)*STEP+4+random.randint(0,8); L=o.location.copy()
    r.kinematic=True; r.keyframe_insert('kinematic',frame=1); o.keyframe_insert('location',frame=f-5); o.keyframe_insert('rotation_euler',frame=f-5)
    kv=Vector(k)
    if st>=12 and k!=(0,0,0): kv=Vector((k[0]*1.8+random.uniform(-.22,.22),-abs(k[1])*1.9-random.uniform(0,.25) if L.y<.6 else random.uniform(.1,.35),.03+random.uniform(0,.12)))
    o.location=L+kv; o.rotation_euler=[random.uniform(-.05,.05)-k[1]*.25 if i==0 else random.uniform(-.06,.06) for i in range(3)]; o.keyframe_insert('location',frame=f); o.keyframe_insert('rotation_euler',frame=f); r.keyframe_insert('kinematic',frame=f); r.kinematic=False; r.keyframe_insert('kinematic',frame=f+1)
# Licht und Kamera
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,.86,.62,1); w.node_tree.nodes['Background'].inputs[1].default_value=.32
def area(loc,tgt,size,p,col):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=p; l.color=col; o=bpy.data.objects.new('l',l); C.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-9,-10,12),(0,0,2),3.5,2300,(1,.90,.76)); area((11,-7,5),(0,0,2),7,420,(1,.72,.55)); area((4,10,10),(0,0,3),5,900,(1,.85,.65))
cd=bpy.data.cameras.new('c'); cd.lens=58; co=bpy.data.objects.new('c',cd); C.collection.objects.link(co); co.location=(-9.5,-23,8.6); co.rotation_euler=(Vector((.1,-.6,3.25))-co.location).to_track_quat('-Z','Y').to_euler(); S.camera=co
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=SMP; S.cycles.use_denoising=True; S.cycles.max_bounces=6; S.render.film_transparent=True; S.render.resolution_x=RES; S.render.resolution_y=int(RES*.9); S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=.12; S.render.use_persistent_data=True
print('PARTS',len(parts),flush=True)
for f in range(1,max(FR)*STEP+2):
    S.frame_set(f)
    if f-1 in [n*STEP for n in FR]:
        n=(f-1)//STEP
        for m,off in WIN: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=(1.15 if n<off else 0)
        S.render.filepath=os.path.abspath('o/%02d.png'%n); bpy.ops.render.render(write_still=True); print('R',n,flush=True)
