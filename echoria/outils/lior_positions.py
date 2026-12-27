# Exécuté par lior.py : position et normale sur le modèle de chaque point de la texture, pour lior_broder.py.
TX=2048; uvl=np.array([l.uv[:] for l in me.uv_layers.active.data]).reshape(-1,3,2)*TX; pm=np.full((TX,TX,3),np.nan,np.float32); nmap=np.zeros((TX,TX,3),np.float32); mk=np.zeros((TX,TX),np.float32); FN=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); FN/=np.linalg.norm(FN,axis=1,keepdims=True)+1e-12
for t in range(len(F)):                      # position et normale de chaque point de la texture
    a,b_t,c_t=uvl[t]; x0,y0=np.floor(np.minimum(np.minimum(a,b_t),c_t)-2).astype(int); x1,y1=np.ceil(np.maximum(np.maximum(a,b_t),c_t)+2).astype(int); x0=max(x0,0);y0=max(y0,0);x1=min(x1,TX);y1=min(y1,TX)
    det=(b_t[0]-a[0])*(c_t[1]-a[1])-(c_t[0]-a[0])*(b_t[1]-a[1])
    if abs(det)<1e-9 or x1<=x0 or y1<=y0: continue
    gx,gy=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5); v_=((gx-a[0])*(c_t[1]-a[1])-(c_t[0]-a[0])*(gy-a[1]))/det; w_=((b_t[0]-a[0])*(gy-a[1])-(gx-a[0])*(b_t[1]-a[1]))/det; m=1.6/np.sqrt(abs(det)); ok=(v_>-m)&(w_>-m)&(v_+w_<1+m)
    libre=ok&np.isnan(pm[y0:y1,x0:x1,0])|((v_>=0)&(w_>=0)&(v_+w_<=1)); q=P[F[t,0]]*(1-v_-w_)[...,None]+P[F[t,1]]*v_[...,None]+P[F[t,2]]*w_[...,None]; pm[y0:y1,x0:x1][libre]=q[libre]; nmap[y0:y1,x0:x1][libre]=FN[t]; mk[y0:y1,x0:x1][libre]=fork[F[t]].mean()>.5
coul=c[...,:3].copy(); np.savez_compressed(out+'.pos.npz',pm=pm,n=nmap,coul=coul,mk=mk)
