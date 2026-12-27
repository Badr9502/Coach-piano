"""Lior pour Echoria, d'après l'illustration du PDF : couleurs, broderies, argent, squelette, animations. La tête est ajoutée par src/lior.js.
1. node alleger.mjs modele.glb lior.json
2. python lior.py lior.json ../modeles/lior.glb   (modules bpy et scipy)
3. python lior_broder.py SORTIE_ETAPE_2 ../modeles/lior.glb   (ajoute broderies, boutons, métal)"""
import bpy, json, sys, math
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from mathutils import Vector, Quaternion
src, out = sys.argv[-2:]
d = json.load(open(src)); P = np.array(d['hp']).reshape(-1,3); F = np.array(d['i']).reshape(-1,3)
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
# ---- zones de couleur sur le modèle d'origine : elles grandissent depuis des repères et s'arrêtent dans les creux
H=np.array(d['hp']).reshape(-1,3); T=np.array(d['hi']).reshape(-1,3); X,Y,Z=H.T
fn=np.cross(H[T[:,1]]-H[T[:,0]],H[T[:,2]]-H[T[:,0]]); hn=np.zeros_like(H); [np.add.at(hn,T[:,q],fn) for q in range(3)]; hn/=np.linalg.norm(hn,axis=1,keepdims=True)+1e-12
Eh=np.unique(np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),axis=1),axis=0); a_,b_=Eh.T; v=H[b_]-H[a_]; L=np.linalg.norm(v,axis=1)+1e-9
creux=np.clip(np.einsum('ij,ij->i',hn[b_]-hn[a_],-v)/L,0,None); vif=1-np.einsum('ij,ij->i',hn[a_],hn[b_])
G=coo_matrix((L*(1+60*creux+25*vif),(a_,b_)),shape=(len(H),)*2).tocsr()
GR=np.array([H[:,0],H[:,1]]).T
def avant(x0,y0,r=.006):                      # point visible de face
    m=np.nonzero(np.hypot(X-x0,Y-y0)<r)[0]; return [m[Z[m].argmax()]] if len(m) else []
def boule(c,r): return list(np.nonzero(np.linalg.norm(H-np.array(c),axis=1)<r)[0])
bordH=.505+(X+.2)*.36; axe=np.hypot(X-.0,Z-.13)
ZN={'peau':('9a5a3a',[avant(*q) for q in[(.015,.525),(.06,.52),(.03,.482),(.0,.505),(.03,.5),(.045,.53),(.075,.46),(.08,.44),(.06,.45),(.07,.5)]]+[boule((-.27,.43,.67),.045),boule((-.25,.4,.63),.03)]),
 'cheveux':('d9d6ea',[avant(*q) for q in[(.1,.6),(.12,.587),(.085,.585),(.07,.59),(.14,.55),(.12,.545),(.13,.515),(.1,.565),(-.05,.475),(-.03,.48),(.11,.5)]]+[boule((.06,.56,.03),.04),boule((.13,.55,.08),.03)]),
 'chapeau':('f0b41a',[list(np.nonzero((Y>bordH+.06)&(axe<.3)&(Y>.6)&(X<.24)&(X>-.3)&~((X<-.05)&(Y<.72)&(Z>.1)))[0]),list(np.nonzero((axe>.19)&(np.abs(Y-bordH)<.09)&(X>-.23)&(X<.24)&(Z>-.12)&~((X<-.1)&(Y>.58)))[0])]+[avant(*q) for q in[(-.02,.6),(-.05,.53),(-.15,.5),(.0,.68),(.05,.63)]]),
 'broche':('b98a3a',[avant(*q) for q in[(-.09,.61),(-.07,.63),(-.1,.59),(-.06,.6),(-.11,.62)]]),
 'plume':('2b46a8',[avant(*q) for q in[(-.17,.69),(-.15,.68),(-.19,.63),(-.17,.635),(-.13,.655),(-.2,.69)]]),
 'gilet':('1c2040',[avant(*q) for q in[(.08,.385),(.09,.34),(.12,.3),(.13,.2),(.15,.12),(.14,.05),(.18,.15),(.17,.24),(.12,.15),(.1,.4),(.2,.06),(.11,.08)]]),
 'ceinture':('5a301c',[avant(*q) for q in[(.08,.012),(.12,.015),(.15,.0),(.15,-.04),(.15,-.08),(.18,.015),(.06,-.105),(.1,-.08)]]),
 'pantalon':('20233f',[avant(*q) for q in[(.05,-.2),(.15,-.2),(-.03,-.3),(.21,-.08),(.18,-.35),(-.08,-.43),(.13,-.55),(.1,-.14),(.0,-.25),(-.06,-.38),(.2,-.5),(.12,-.45),(.12,-.05)]]),
 'bottes':('4a291b',[avant(*q) for q in[(-.13,-.6),(-.17,-.7),(.13,-.65),(.13,-.75),(-.2,-.8),(-.15,-.57),(.1,-.62)]]+[list(np.nonzero((Y<-.8)&(np.abs(X)<.33)&(X<.32))[0])]),
 'manteau':('f2b91c',[avant(*q) for q in[(-.02,.4),(.03,.36),(.06,.3),(.085,.2),(.06,.1),(.02,.0),(-.03,-.1),(-.12,-.2),(.17,.43),(.15,.42),(.2,.36),(.22,.28),(.245,.18),(.265,.08),(.29,-.05),(.3,-.2),(.35,.15),(.4,.1),(-.05,.35),(-.03,.25),(-.05,.15)]]+[list(np.nonzero((Z<-.08)&(Y<.42))[0]),list(np.nonzero((np.abs(X)>.33)&(Y<.1)&(Z<.5))[0]),list(np.nonzero((Z>.35)&(Y<.33)&(Y>-.8)&(X<.0)&(Z<.5))[0]),list(np.nonzero((Z>.32)&(Z<.5)&(Y>.25))[0])])}
noms=list(ZN); best=np.full(len(H),np.inf); lab=np.full(len(H),noms.index('manteau'))
for q,(n_,(_,sd)) in enumerate(ZN.items()):
    g=np.unique(np.concatenate([np.array(t,int) for t in sd if len(t)])); dd=dijkstra(G,directed=False,indices=g,min_only=True); m=dd<best; best[m]=dd[m]; lab[m]=q
qui=lambda n_:lab==noms.index(n_)
def capsule(a,b): a=np.array(a);b=np.array(b);w=b-a;t=np.clip(((H-a)@w)/(w@w),0,1);return np.linalg.norm(H-(a+t[:,None]*w),axis=1)
jambe=np.minimum.reduce([capsule((-.1,-.5,.22),(-.22,-.88,.21)),capsule((-.22,-.9,.21),(-.21,-.92,.38)),capsule((.13,-.5,.09),(.12,-.88,.03)),capsule((.12,-.9,.03),(.28,-.92,.04))])
lab[qui('gilet')&(Z<.1)]=noms.index('manteau'); lab[(qui('gilet')|qui('cheveux'))&(hn[:,2]<-.05)&(Y<.45)]=noms.index('manteau'); lab[qui('bottes')&(jambe>.1)]=noms.index('manteau')
lab[qui('chapeau')&(X<-.13)&(Y>.6)&(Y<.72)&(Z>.12)&(Y>bordH+.05)]=noms.index('plume')
lin=lambda h:np.array([((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in(0,2,4)])
hc=np.array([lin(ZN[n_][0]) for n_ in noms])[lab]
# fondu très court entre zones, puis teintes : ourlets plus sombres, doublure, joues, relief
xt=.545+(.25-Y)*.0755; dent=((np.abs(X-(.41+(.93-Y)*.075))<.045)|(np.abs(X-(.58+(.94-Y)*.075))<.045))&(Y>.36)
fk=(np.abs(Z-.055)<.055)&(((np.abs(X-xt)<.034)&(Y<.36))|dent|((Y>.29)&(Y<.42)&(X>.42)&(X<.64)))
mg=(np.linalg.norm(H-np.array([.55,.18,.055]),axis=1)<.06)&(Y>.125)&(Y<.235)&(np.hypot(X-xt,Z-.055)>.019)
foul=qui('gilet')&(Y>.29); hc[foul]=lin('2a49c0')
axe2=np.stack([.12-.25*np.clip(-Y,0,1)*0,np.zeros(len(H)),.12+0*Y],1) if False else None
rad=np.stack([X-.1,np.zeros(len(H)),Z-.12],1); rad/=np.linalg.norm(rad,axis=1,keepdims=True)+1e-9; dedans=np.einsum('ij,ij->i',hn,rad)-.25*hn[:,1]
dd2=dedans[:,None].copy(); deh0=np.bincount(Eh.ravel(),minlength=len(H))[:,None]
for _ in range(10): S=np.zeros_like(dd2); np.add.at(S,a_,dd2[b_]); np.add.at(S,b_,dd2[a_]); dd2=.4*dd2+.6*S/np.maximum(deh0,1)
doubl=qui('manteau')&(dd2[:,0]<-.12)&(Y<.02)&(np.abs(hn[:,1])<.9); hc[doubl]=lin('2c3480')
hc[fk]=lin('c9d2e2'); hc[mg]=lin('9a5a3a')
ph=np.arange(len(H)); from scipy.sparse.csgraph import connected_components
_,cc=connected_components(G,directed=False); fl=cc!=np.bincount(cc).argmax(); hc[fl]=lin('ffdc82')
deh=np.bincount(Eh.ravel(),minlength=len(H))[:,None]
def liss(a,k):
    for _ in range(k): S=np.zeros_like(a); np.add.at(S,a_,a[b_]); np.add.at(S,b_,a[a_]); a=.5*a+.5*S/np.maximum(deh,1)
    return a
hc=liss(hc,1)
courb=np.zeros(len(H)); cv=np.einsum('ij,ij->i',hn[b_]-hn[a_],v)/L; np.add.at(courb,a_,cv); np.add.at(courb,b_,cv); courb=liss((courb/deh[:,0])[:,None],3)[:,0]
hc*=np.clip(1+courb*3.2,.55,1.35)[:,None]
mt_=(lab==noms.index('manteau'))&~fk&~fl; bas=np.clip((-.1-Y)/.6,0,1)*mt_; hc=hc*(1-bas[:,None]*.12)+lin('c9700f')*(bas[:,None]*.12)*(~doubl)[:,None]

def objet(nom_,V,F_):
    me=bpy.data.meshes.new(nom_); me.from_pydata([B(p) for p in V],[],F_.tolist()); me.update(); me.polygons.foreach_set('use_smooth',np.ones(len(F_),bool)); o=bpy.data.objects.new(nom_,me); sc.collection.objects.link(o); return o,me
hob,hme=objet('Origine',H,T); at=hme.color_attributes.new('Color','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.c_[np.clip(hc,0,1),np.ones(len(H))].ravel())
hm=bpy.data.materials.new('Origine'); hm.use_nodes=True; nt=hm.node_tree; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Color'; em=nt.nodes.new('ShaderNodeEmission'); nt.links.new(vc.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],nt.nodes['Material Output'].inputs[0]); hme.materials.append(hm)
from scipy.spatial import cKDTree
pl=cKDTree(H).query(P)[1]; tl=lab[pl]; vieux=((tl==noms.index('cheveux'))|(tl==noms.index('peau')))&(P[:,1]>.462)&(np.linalg.norm(P-np.array([.05,.54,.13]),axis=1)<.2)&~fork&~flott
F=F[~(vieux[F].sum(1)>=2)]; F=F[~flott[F].any(1)]
ob,me=objet('Lior',P,F); bpy.context.view_layer.objects.active=ob; ob.select_set(True); hob.select_set(False)
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.0015); bpy.ops.object.mode_set(mode='OBJECT')
# visage agrandi dans la texture
mt=bpy.data.materials.new('Lior'); mt.use_nodes=True; mt.use_backface_culling=False; nt=mt.node_tree; bs=nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value=.78; me.materials.append(mt)
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=1; bk=sc.render.bake; bk.use_selected_to_active=True; bk.cage_extrusion=.006; bk.max_ray_distance=.014; bk.margin=6
hob.select_set(True); IM={}
for nom_,typ,sp,taille,ech in[('normale','NORMAL','Non-Color',2048,1),('couleur','EMIT','sRGB',2048,4),('ombre','AO','Non-Color',1024,24)]:
    im=IM[nom_]=bpy.data.images.new(nom_,taille,taille); im.colorspace_settings.name=sp; tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=im; tn.name=nom_; nt.nodes.active=tn; sc.cycles.samples=ech; sc.world=sc.world or bpy.data.worlds.new('m'); bpy.ops.object.bake(type=typ); print('cuit',nom_,flush=True)
c=np.array(IM['couleur'].pixels[:]).reshape(2048,2048,4); o_=np.array(IM['ombre'].pixels[:]).reshape(1024,1024,4)[...,:1].repeat(2,0).repeat(2,1); c[...,:3]*=.45+.55*np.clip(o_*1.25,0,1); c[...,3]=1; IM['couleur'].pixels.foreach_set(c.astype(np.float32).ravel()); IM['couleur'].update()
np.savez(out+'.npz',P=P,F=F,uv=np.array([l.uv[:] for l in me.uv_layers.active.data]),fork=fork,tl=tl)
exec(open(__file__.rsplit('/',1)[0]+'/lior_positions.py').read())
nt.nodes.remove(nt.nodes['ombre']); nt.links.new(nt.nodes['couleur'].outputs[0],bs.inputs['Base Color']); nm=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(nt.nodes['normale'].outputs[0],nm.inputs['Color']); nt.links.new(nm.outputs[0],bs.inputs['Normal'])
for q in IM.values(): q.pack()
bpy.data.objects.remove(hob); bpy.context.view_layer.objects.active=ob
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
bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animation_mode='NLA_TRACKS',export_yup=True,export_vertex_color='NONE',export_image_format='JPEG',export_image_quality=90,export_optimize_animation_size=True)
print('OK',N,len(F),[t.name for t in ar.animation_data.nla_tracks])
