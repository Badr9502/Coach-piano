"""Allège déjà fait (simp.json) -> couleurs, squelette, animations -> lior.glb
Usage : python riguer_lior.py simp.json lior.glb   (avec le module bpy)"""
import bpy, json, sys, math
import numpy as np
from mathutils import Vector, Quaternion
src, out = sys.argv[-2:]
d = json.load(open(src)); P = np.array(d['p']).reshape(-1,3); F = np.array(d['i']).reshape(-1,3)
u, inv = np.unique(F, return_inverse=True); P = P[u]; F = inv.reshape(-1,3); N = len(P)
B = lambda p: (p[0], -p[2], p[1])          # glTF (Y haut) -> Blender (Z haut)
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = 24
# ---- squelette : nom, parent, début, fin, rayon
OS = [
 ('bassin',None,(.14,-.02,.15),(.13,.12,.16),.13),('torse','bassin',(.13,.12,.16),(.07,.44,.15),.15),
 ('tete','torse',(.06,.47,.15),(.0,.72,.12),.13),
 ('brasD','torse',(-.05,.38,.24),(-.13,.37,.42),.07),('avantD','brasD',(-.13,.37,.42),(-.21,.38,.57),.08),('mainD','avantD',(-.21,.38,.57),(-.28,.43,.70),.05),
 ('brasG','torse',(.21,.34,.10),(.31,.17,.07),.07),('avantG','brasG',(.31,.17,.07),(.47,.14,.05),.07),('mainG','avantG',(.47,.14,.05),(.555,.18,.055),.04),
 ('cuisseD','bassin',(.05,-.05,.20),(-.12,-.50,.22),.085),('molletD','cuisseD',(-.12,-.50,.22),(-.22,-.86,.21),.055),('piedD','molletD',(-.22,-.86,.21),(-.21,-.92,.36),.05),
 ('cuisseG','bassin',(.18,-.05,.13),(.13,-.52,.09),.085),('molletG','cuisseG',(.13,-.52,.09),(.12,-.86,.03),.055),('piedG','molletG',(.12,-.86,.03),(.27,-.92,.04),.05),
 ('dos1','bassin',(.08,.06,-.02),(-.08,.05,-.33),.08),('dos2','dos1',(-.08,.05,-.33),(-.2,.0,-.68),.12),
 ('bas1','bassin',(.08,-.15,-.02),(.05,-.42,-.25),.08),('bas2','bas1',(.05,-.42,-.25),(.03,-.55,-.58),.12),
 ('gauche1','bassin',(-.05,-.08,.12),(-.36,-.2,.05),.07),('gauche2','gauche1',(-.36,-.2,.05),(-.66,-.3,-.05),.12),
 ('droite1','bassin',(.29,-.08,.08),(.38,-.38,.05),.06),('droite2','droite1',(.38,-.38,.05),(.55,-.68,.08),.12),
 ('avant1','bassin',(-.03,-.1,.31),(-.2,-.32,.36),.06),('avant2','avant1',(-.2,-.32,.36),(-.38,-.62,.35),.10),
 ('notes','torse',(-.3,.8,.0),(-.3,.95,.0),.0)]
nom = [o[0] for o in OS]; k = {n:i for i,n in enumerate(nom)}
def dist(A,b):
    A=np.array(A);b=np.array(b);v=b-A;t=np.clip(((P-A)@v)/(v@v),0,1);return np.linalg.norm(P-(A+t[:,None]*v),axis=1)
# ---- morceaux détachés = notes flottantes
par=list(range(N))
def f(i):
    while par[i]!=i: par[i]=par[par[i]]; i=par[i]
    return i
for a,b,c in F: par[f(a)]=f(b); par[f(b)]=f(c)
rac=np.array([f(i) for i in range(N)]); flott=rac!=np.bincount(rac).argmax()
x,y,z=P.T
xt=.545+(.25-y)*.0755
dent=((np.abs(x-(.41+(.93-y)*.075))<.045)|(np.abs(x-(.58+(.94-y)*.075))<.045))&(y>.36)
fork=~flott&(np.abs(z-.055)<.055)&(((np.abs(x-xt)<.034)&(y<.36))|dent|((y>.29)&(y<.42)&(x>.42)&(x<.64)))
main_g=(np.linalg.norm(P-np.array([.55,.18,.055]),axis=1)<.075)&~((np.abs(x-xt)<.017)&(np.abs(z-.055)<.017))&(y>.1)&(y<.25)
# ---- poids : distance aux os puis lissage le long de la surface
D=np.stack([dist(o[2],o[3])-o[4] for o in OS],1); D[:,k['notes']]=9
W=np.exp(-np.clip(D-D.min(1,keepdims=True),0,None)/.022); W/=W.sum(1,keepdims=True)
E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),axis=1),axis=0)
deg=np.bincount(E.ravel(),minlength=N)[:,None]
rig=np.zeros(N,bool)|fork|flott
for _ in range(14):
    S=np.zeros_like(W); np.add.at(S,E[:,0],W[E[:,1]]); np.add.at(S,E[:,1],W[E[:,0]]); W=.4*W+.6*S/np.maximum(deg,1)
    W[fork]=0; W[fork,k['mainG']]=1
W[flott]=0; W[flott,k['notes']]=1
tete=(y>.5)&(np.linalg.norm(P-np.array([-.02,.62,.13]),axis=1)<.36)&~fork&~flott
W[tete]=0; W[tete,k['tete']]=1
top=np.argsort(-W,1)[:,:4]; M=np.zeros_like(W); np.put_along_axis(M,top,np.take_along_axis(W,top,1),1); W=M/M.sum(1,keepdims=True)
# ---- couleurs par face
C=P[F].mean(1); cx,cy,cz=C.T; n=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12
def df(a,b):
    a=np.array(a);b=np.array(b);v=b-a;t=np.clip(((C-a)@v)/(v@v),0,1);return np.linalg.norm(C-(a+t[:,None]*v),axis=1)
lin=lambda h:[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4)]
col=np.tile(lin('e09a1e'),(len(F),1)); zone=lambda m,h: col.__setitem__(m,lin(h))
ff=lambda m:m[F].sum(1)>=2
jam=np.minimum(df((.04,-.03,.2),(-.12,-.5,.22))-.10,df((.18,-.03,.13),(.13,-.52,.09))-.10)<0
lapelG=np.interp(cy,[-.12,0,.15,.3,.42],[.07,.09,.10,.05,.02]); lapelD=np.interp(cy,[-.12,0,.1,.3,.42],[.28,.27,.245,.2,.13])
zone(jam&(cy<-.03)&(cy>-.62),'3a3044')
zone((cy<-.05)&(cy>-.6)&(cz>.06)&(cx>np.interp(cy,[-.6,-.5,-.38,-.05],[-.19,-.2,-.14,.05]))&(cx<np.interp(cy,[-.6,-.5,-.3,-.05],[.2,.21,.245,.28])),'3a3044')
bot=(np.minimum(df((-.13,-.56,.22),(-.22,-.88,.21)),df((.13,-.58,.08),(.12,-.88,.03)))<.085)|(cy<-.82)&(np.abs(cx)<.32)
zone(bot&(cy<-.55),'6b3a22')
zone((cx>lapelG)&(cx<lapelD)&(cy>-.06)&(cy<.44)&(cz>.17),'1f5257')
zone((cx>lapelG)&(cx<lapelD)&(cy>-.1)&(cy<-.0)&(cz>.17),'6b3a22')
main=(df((-.215,.38,.585),(-.29,.45,.72))<.085)&(cz>.575); zone(main,'8a5236'); zone(ff(main_g),'8a5236')
zone(ff(tete),'c9801a')
cou=(cy>.42)&(cy<.52)&(np.hypot(cx-.05,cz-.17)<.075); zone(cou,'8a5236')
bord=.505+(cx+.2)*.36                      # bord incliné du chapeau
sous=ff(tete)&(cy<bord+.03)&(np.linalg.norm(C-np.array([.05,.56,.15]),axis=1)<.135)
zone(sous,'2a1720'); zone(sous&(np.linalg.norm(C-np.array([.035,.535,.215]),axis=1)<.068),'8a5236')
ruban=ff(tete)&(np.abs(cy-(.625+(cx+.1)*.36))<.022)&(np.hypot(cx+.03,cz-.13)<.15); zone(ruban,'1f5257')
zone(ff(fork),'f0c766'); zone(ff(flott),'ffe08a')
me=bpy.data.meshes.new('Lior'); me.from_pydata([B(p) for p in P],[],F.tolist()); me.update()
at=me.color_attributes.new('Color','FLOAT_COLOR','CORNER'); at.data.foreach_set('color',np.repeat(np.c_[col,np.ones(len(F))],3,0).ravel()); me.color_attributes.render_color_index=0; me.color_attributes.active_color_index=0
mt=bpy.data.materials.new('Lior'); mt.use_nodes=True; mt.use_backface_culling=False; b=mt.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.75
vc=mt.node_tree.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Color'; mt.node_tree.links.new(vc.outputs[0],b.inputs['Base Color']); me.materials.append(mt)
ob=bpy.data.objects.new('Lior',me); sc.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(55))
ar=bpy.data.objects.new('Squelette',bpy.data.armatures.new('Squelette')); sc.collection.objects.link(ar); bpy.context.view_layer.objects.active=ar; bpy.ops.object.mode_set(mode='EDIT')
for o in OS:
    e=ar.data.edit_bones.new(o[0]); e.head=B(o[2]); e.tail=B(o[3])
    if o[1]: e.parent=ar.data.edit_bones[o[1]]
bpy.ops.object.mode_set(mode='POSE')
for i,o in enumerate(OS):
    g=ob.vertex_groups.new(name=o[0])
    for v in np.nonzero(W[:,i]>.004)[0]: g.add([int(v)],float(W[v,i]),'REPLACE')
ob.parent=ar; ob.modifiers.new('Squelette','ARMATURE').object=ar
# ---- animations. Rotations en degrés autour des axes du modèle : x=pencher, y=tourner, z=rouler
ar.animation_data_create()
def rot(n,rx=0,ry=0,rz=0):
    q=Quaternion((1,0,0),math.radians(rx))@Quaternion((0,0,1),math.radians(ry))@Quaternion((0,-1,0),math.radians(rz)); p=ar.pose.bones[n]; r=p.bone.matrix_local.to_quaternion(); p.rotation_mode='QUATERNION'; p.rotation_quaternion=r.inverted()@q@r
def pos(n,x=0,y=0,z=0):
    p=ar.pose.bones[n]; p.location=p.bone.matrix_local.to_3x3().inverted()@Vector(B((x,y,z)))
s=lambda t,ph=0:math.sin(2*math.pi*(t+ph))
def voile(t,a=1,v=1,leve=0):               # manteau : onde qui court vers les bords
    for j,(n,ax) in enumerate([('dos','x'),('bas','x'),('gauche','z'),('droite','z'),('avant','z')]):
        for e,(am,ph) in enumerate([(4,0),(8,-.22)]):
            w=am*a*s(t*v,ph-j*.17); rot(f'{n}{e+1}',**{'r'+ax:w+leve*(1 if ax=='x' else 0)})
    pos('notes',.02*s(t,.3),.03*s(t),0); rot('notes',ry=5*s(t,.2))
def repos(t): voile(t); pos('bassin',0,.006*s(t),0); rot('torse',1.2*s(t,.1)); rot('tete',-1.5*s(t),3*s(t,.3)); rot('brasD',2.5*s(t,.15)); rot('avantD',2*s(t,.05)); rot('brasG',rz=1*s(t,.2))
def marche(t):
    voile(t,1.5); a=s(t)
    pos('bassin',0,.02*abs(s(t,.25))-.012,0); rot('bassin',0,4*a); rot('torse',4,-6*a); rot('tete',-3,3*a)
    rot('cuisseD',-20*a,0,-6); rot('molletD',13*(1-s(t,.25)),0,-3); rot('piedD',6*a)
    rot('cuisseG',20*a); rot('molletG',13*(1+s(t,.25))); rot('piedG',-6*a)
    rot('brasD',16+10*a); rot('avantD',5*a); rot('brasG',4*a)
def cle(t,pts): # interpolation douce
    for (a,u),(b_,v) in zip(pts,pts[1:]):
        if a<=t<=b_: q=(t-a)/(b_-a); q=q*q*(3-2*q); return u+(v-u)*q
    return pts[-1][1]
def attaque(t):
    c=cle(t,[(0,0),(.3,-1),(.48,1.25),(.65,1),(1,0)]); voile(t,1+2*abs(c),1); pos('bassin',0,-.02*abs(c),.06*c)
    rot('bassin',0,-10*c); rot('torse',7*c,-14*c); rot('tete',-4*c,10*c); rot('brasG',-14*c,-16*c,10*c); rot('avantG',-6*c); rot('brasD',-16*c); rot('avantD',-8*c); rot('cuisseD',-7*c); rot('molletD',8*abs(c))
def touche(t):
    c=cle(t,[(0,0),(.22,1),(.45,.75),(1,0)]); voile(t,1+2.5*c); pos('bassin',0,-.03*c,-.08*c); rot('bassin',-7*c); rot('torse',-12*c,8*c); rot('tete',-10*c); rot('brasD',-24*c); rot('molletD',12*c); rot('molletG',12*c)
def vaincu(t):
    c=cle(t,[(0,0),(.45,.8),(.7,1),(1,1)]); voile(t,1+1.5*(1-c)); pos('bassin',0,-.3*c,0); rot('bassin',10*c); rot('torse',20*c); rot('tete',22*c); rot('brasD',42*c); rot('avantD',22*c); rot('brasG',-8*c)
    rot('cuisseD',-62*c); rot('molletD',98*c); rot('piedD',-24*c); rot('cuisseG',-22*c); rot('molletG',95*c); rot('piedG',20*c)
for fn,dur in[(repos,3.2),(marche,.9),(attaque,.9),(touche,.6),(vaincu,1.4)]:
    ac=bpy.data.actions.new(fn.__name__); ar.animation_data.action=ac; nb=round(dur*24)
    for i in range(0,nb+1,1 if dur<1.5 else 3) if nb%3==0 or dur<1.5 else [*range(0,nb,3),nb]:
        for p in ar.pose.bones: p.rotation_mode='QUATERNION'; p.rotation_quaternion=(1,0,0,0); p.location=(0,0,0)
        fn(i/nb)
        for p in ar.pose.bones: p.keyframe_insert('rotation_quaternion',frame=i); p.name in('bassin','notes') and p.keyframe_insert('location',frame=i)
    ar.animation_data.action=None; tr=ar.animation_data.nla_tracks.new(); tr.name=fn.__name__; tr.strips.new(fn.__name__,0,ac)
for p in ar.pose.bones: p.rotation_quaternion=(1,0,0,0); p.location=(0,0,0)
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animation_mode='NLA_TRACKS',export_yup=True,export_vertex_color='ACTIVE',export_optimize_animation_size=True)
print('OK',N,len(F),[t.name for t in ar.animation_data.nla_tracks])
