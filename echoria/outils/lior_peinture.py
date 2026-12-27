# Peinture par projection, exécutée par lior.py : broderies et boutons dessinés de face et de dos, puis reportés sur la texture. Crée aussi la carte de métal.
from PIL import Image, ImageDraw
TX=2048; uvl=np.array([l.uv[:] for l in me.uv_layers.active.data]).reshape(-1,3,2)*TX; pm=np.full((TX,TX,3),np.nan,np.float32); nmap=np.zeros((TX,TX,3),np.float32); mk=np.zeros((TX,TX),np.float32); FN=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); FN/=np.linalg.norm(FN,axis=1,keepdims=True)+1e-12
for t in range(len(F)):                      # position et normale de chaque point de la texture
    a,b_t,c_t=uvl[t]; x0,y0=np.floor(np.minimum(np.minimum(a,b_t),c_t)-2).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b_t),c_t)+2).astype(int); x0=max(x0,0);y0=max(y0,0);x1=min(x1,TX);y1=min(y1,TX)
    det=(b_t[0]-a[0])*(c_t[1]-a[1])-(c_t[0]-a[0])*(b_t[1]-a[1])
    if abs(det)<1e-9 or x1<=x0 or y1<=y0: continue
    gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); v_=((gx-a[0])*(c_t[1]-a[1])-(c_t[0]-a[0])*(gy-a[1]))/det; w_=((b_t[0]-a[0])*(gy-a[1])-(gx-a[0])*(b_t[1]-a[1]))/det; m=1.6/np.sqrt(abs(det)); ok=(v_>-m)&(w_>-m)&(v_+w_<1+m)
    libre=ok&np.isnan(pm[y0:y1,x0:x1,0])|((v_>=0)&(w_>=0)&(v_+w_<=1)); q=P[F[t,0]]*(1-v_-w_)[...,None]+P[F[t,1]]*v_[...,None]+P[F[t,2]]*w_[...,None]; pm[y0:y1,x0:x1][libre]=q[libre]; nmap[y0:y1,x0:x1][libre]=FN[t]; mk[y0:y1,x0:x1][libre]=fork[F[t]].mean()>.5
VU=1600; def_px=lambda X_,Y_:((X_+.8)/1.7*VU,(1.0-Y_)/1.96*VU*1.96/1.7)
HT=int(VU*1.96/1.7); prof={}
for sg in(1,-1):                             # profondeur vue de face et de dos
    zb=np.full((HT//2,VU//2),-9.,np.float32); ok=~np.isnan(pm[...,0]); X_,Y_=def_px(pm[...,0][ok],pm[...,1][ok]); np.maximum.at(zb,(np.clip(Y_/2,0,HT//2-1).astype(int),np.clip(X_/2,0,VU//2-1).astype(int)),sg*pm[...,2][ok]); prof[sg]=zb
coul=c[...,:3].copy(); np.savez_compressed(out+'.pos.npz',pm=pm,n=nmap,coul=coul,mk=mk)
def clef_sol(dr,x,y,h,col,w):
    pts=[(14,32),(9,30),(14,24),(22,25),(21,35),(12,41),(4,31),(8,19),(15,10),(17,0),(14,-9),(10,-4),(10,8),(16,45),(13,51),(8,47)]; k=h/60; P2=[(x+(a-13)*k,y+(b-21)*k) for a,b in pts]
    from numpy import interp; T_=np.arange(len(P2)); tt=np.linspace(0,len(P2)-1,120); from scipy.interpolate import CubicSpline; cs=CubicSpline(T_,np.array(P2)); dr.line([tuple(q) for q in cs(tt)],fill=col,width=w,joint='curve')
def portee(dr,pts,ec,col,w,notes=9,clef=True):  # pts en coordonnées du modèle (x,y) ; ec = écart entre lignes
    from scipy.interpolate import CubicSpline
    A=np.array(pts,float); T_=np.arange(len(A)); cs=CubicSpline(T_,A); tt=np.linspace(0,len(A)-1,160); C_=cs(tt); D_=cs(tt,1); N_=np.stack([-D_[:,1],D_[:,0]],1); N_/=np.linalg.norm(N_,axis=1,keepdims=True)
    for q in range(5): dr.line([def_px(*p) for p in C_+N_*(q-2)*ec],fill=col,width=w,joint='curve')
    rng=np.random.RandomState(3); s1=1 if N_[80,1]>0 else -1
    for i in range(notes):
        j=int(24+i*(130/notes)); hq=rng.randint(-3,4)*.5; p=C_[j]+N_[j]*hq*ec; X_,Y_=def_px(*p); R=ec/1.7*VU*.62; dr.ellipse([X_-R*1.25,Y_-R,X_+R*1.25,Y_+R],fill=col); q=p+N_[j]*s1*ec*3.1; Xq,Yq=def_px(*q); dr.line([X_+R,Y_,Xq+R,Yq],fill=col,width=w+1)
        if i%3==0 and i+1<notes: j2=int(24+(i+1)*(130/notes)); q2=C_[j2]+N_[j2]*s1*ec*2.6; X2,Y2=def_px(*q2); dr.line([Xq+R,Yq,X2+R,Y2],fill=col,width=w*3)
    if clef: p=C_[9]; X_,Y_=def_px(*p); clef_sol(dr,X_,Y_,ec/1.7*VU*6.6,col,w+2)
exec(open(__file__.rsplit('/',1)[0]+'/lior_motifs.py').read())
