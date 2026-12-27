"""Broderies, boutons, ruban du chapeau, lacets et métal de Lior, dessinés de face et de dos puis projetés sur la texture.
python lior_broder.py ETAPE2.glb ../modeles/lior.glb   (lit aussi ETAPE2.glb.pos.npz, écrit par lior.py)"""
import sys, io, json, struct
import numpy as np
from PIL import Image, ImageDraw
src, out = sys.argv[-2:]; z = np.load(src + '.pos.npz'); pm, nm, mk = z['pm'], z['n'], z['mk']; ok = ~np.isnan(pm[..., 0]); X, Y, Z = [np.nan_to_num(pm[..., i], nan=9) for i in range(3)]
raw = open(src, 'rb').read(); nj = struct.unpack('<I', raw[12:16])[0]; J = json.loads(raw[20:20 + nj]); BIN = raw[28 + nj:]
def vue(i): b = J['bufferViews'][i]; o = b.get('byteOffset', 0); return BIN[o:o + b['byteLength']]
ic = next(i for i in J['images'] if i['name'] == 'couleur'); col = np.asarray(Image.open(io.BytesIO(vue(ic['bufferView']))).convert('RGB')).astype(np.float32)[::-1].copy(); TX = col.shape[0]
VU = 3400; HT = int(VU * 1.96 / 1.7); def_px = lambda x, y: ((x + .8) / 1.7 * VU, (1 - y) / 1.7 * VU)
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)); OR, BRUN, BLEU = rgb('ffe08a'), rgb('8a5410'), rgb('2b46a8')
lum = col.max(2) / 255
jaune = (col[..., 0] > col[..., 2] * 1.6) & (col[..., 1] > col[..., 0] * .55) & ok & (mk < .5)
# doublure : frontière nette entre jaune et bleu nuit
manteau = ok & (Y < .03) & (mk < .5) & (np.abs(X) < .75) & (col[..., 0] > 0); t = (col[..., 2] - col[..., 0]) / (col.sum(2) + 1)
brune = (col[..., 1] < col[..., 0] * .68) & (col[..., 0] > col[..., 2] * 1.25)
mel = manteau & ~brune & (t > -.33) & (t < .14) & ~((X > -.12) & (X < .26) & (Y > -.62) & (Z > .0)); vire = mel & (t < -.12); col[vire] = np.array(rgb('f2b91c')) * np.clip(lum[vire] * 1.05, .5, 1)[:, None]; vire = mel & (t >= -.12); col[vire] = np.array(rgb('2c3480')) * np.clip(lum[vire] * 1.6, .55, 1)[:, None]
# ruban du chapeau
h = Y - (.505 + (X + .2) * .36); ch = jaune & (Y > .55) & (X < .24); axe = np.hypot(X + .03, Z - .11)
rub = ch & (h > .058) & (h < .118) & (axe < .16); col[rub] = np.array(BLEU) * np.clip(lum[rub] * 1.1, .5, 1.1)[:, None]; bord = rub & ((h < .066) | (h > .110)); col[bord] = OR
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
def calque(sg, dessin, masque, prof=.03, face=.12):
    zb = np.full((HT // 6 + 1, VU // 6 + 1), -9., np.float32); px, py = def_px(X[ok], Y[ok]); np.maximum.at(zb, (np.clip(py / 6, 0, HT // 6).astype(int), np.clip(px / 6, 0, VU // 6).astype(int)), sg * Z[ok])
    I = Image.new('RGBA', (VU, HT), (0, 0, 0, 0)); dessin(ImageDraw.Draw(I)); A = np.asarray(I).astype(np.float32)
    m = ok & masque & (nm[..., 2] * sg > face); px, py = def_px(X[m], Y[m]); ix, iy = np.clip(px, 1, VU - 2), np.clip(py, 1, HT - 2); vis = sg * Z[m] > zb[(iy / 6).astype(int), (ix / 6).astype(int)] - prof
    x0, y0 = np.floor(ix).astype(int), np.floor(iy).astype(int); s = (A[y0, x0] + A[y0 + 1, x0] + A[y0, x0 + 1] + A[y0 + 1, x0 + 1]) / 4; a = (s[:, 3:] / 255) * vis[:, None]; c = np.where(s[:, 3:] > 0, s[:, :3] / np.maximum(s[:, 3:] / 255, .01), 0).clip(0, 255); col[m] = col[m] * (1 - a) + c * a
def bouton(d, x, y, r):
    a, b = def_px(x, y); r *= VU / 1.7; d.ellipse([a - r * 1.25, b - r * 1.25, a + r * 1.25, b + r * 1.25], fill=BRUN); d.ellipse([a - r, b - r, a + r, b + r], fill=rgb('e2ac3c')); d.ellipse([a - r * .6, b - r * .7, a + r * .15, b], fill=OR)
def trait(d, pts, w, c):
    from scipy.interpolate import CubicSpline
    P = np.array(pts, float); cs = CubicSpline(np.arange(len(P)), P); d.line([def_px(*q) for q in cs(np.linspace(0, len(P) - 1, 200))], fill=c, width=w, joint='curve')
def brode(d, pts, ec, n, clef=True): portee(d, pts, ec, BRUN, 6, n, clef)
def face(d):
    brode(d, [(-.385, -.385), (-.31, -.325), (-.22, -.295), (-.12, -.265)], .0165, 6); brode(d, [(.285, -.44), (.36, -.405), (.46, -.40), (.565, -.43)], .0165, 6)
    brode(d, [(.325, .03), (.37, .065), (.43, .115), (.475, .165)], .0115, 4, False); brode(d, [(-.26, .235), (-.215, .255), (-.16, .315)], .0115, 3, False)
    trait(d, [(.095, .3), (.09, .2), (.075, .1), (.02, -.02), (-.055, -.16), (-.12, -.29)], 8, BRUN); [bouton(d, *q, .0125) for q in [(.066, .21), (.056, .14), (.036, .07), (.0, .0), (-.045, -.085), (-.09, -.17)]]
    trait(d, [(-.02, .40), (.02, .345), (.075, .33)], 6, BRUN); trait(d, [(.205, .4), (.215, .35), (.2, .3)], 6, BRUN)
def sombre(d):
    [bouton(d, x, y, .0085) for x, y in [(.150, .22), (.158, .16), (.163, .10), (.165, .05)]]
    for s in (-1, 1): trait(d, [(.158 + s * .012, .035), (.158 + s * .035, .05), (.158 + s * .045, .08), (.158 + s * .025, .09), (.158 + s * .022, .07)], 6, rgb('c99a48'))
    trait(d, [(.03, -.17), (.0, -.24), (.018, -.3), (-.03, -.36), (-.05, -.42)], 7, rgb('c99a48')); trait(d, [(.0, -.24), (-.03, -.25), (-.035, -.28), (-.015, -.285)], 6, rgb('c99a48')); trait(d, [(.005, -.33), (.04, -.34), (.04, -.375), (.015, -.37)], 6, rgb('c99a48'))
def cuir(d):
    a, b = def_px(.125, .008); d.rounded_rectangle([a - 42, b - 34, a + 42, b + 34], 10, outline=rgb('ffd36a'), width=13)
    for (x0, y0, x1, y1) in [(-.165, -.59, -.215, -.8), (.135, -.68, .125, -.84)]:
        for i in range(7):
            q0, q1 = i / 7, (i + 1) / 7; f = lambda q, s: def_px(x0 + (x1 - x0) * q + s * .02, y0 + (y1 - y0) * q); d.line([*f(q0, -1), *f(q1, 1)], fill=rgb('c98f5a'), width=6); d.line([*f(q0, 1), *f(q1, -1)], fill=rgb('c98f5a'), width=6)
def dos(d):
    x, y = def_px(.02, .275); clef_sol(d, x, y, 300, BRUN, 26); clef_sol(d, x, y, 300, OR, 14); r = 205; d.ellipse([x - r, y - r, x + r, y + r], outline=BRUN, width=9)
    brode(d, [(-.27, .045), (-.17, .085), (-.05, .085), (.04, .03)], .016, 6); brode(d, [(-.36, -.30), (-.22, -.335), (-.06, -.33), (.1, -.33), (.24, -.35)], .0165, 8); brode(d, [(.18, -.5), (.33, -.5), (.5, -.535), (.63, -.575)], .0165, 7); brode(d, [(-.66, -.16), (-.55, -.19), (-.45, -.23)], .016, 3)
bleu = ok & ~jaune & (col[..., 2] > col[..., 0]) & (Y < .3) & (X > -.12) & (X < .26); brun = ok & ~jaune & ~bleu & (Y < .05) & (col[..., 0] > col[..., 2] * 1.3)
calque(1, face, jaune | ((Y > -.4) & manteau & ~bleu)); calque(1, sombre, bleu, .06, .0); calque(1, cuir, brun | bleu, .06, .0); calque(-1, dos, jaune)
# diapason : argent poli à facettes froides
peau = (col[..., 0] > col[..., 2] * 1.35) & (np.hypot(X - .555, Y - .175) < .09)
f = (mk > .5) & ~peau; g = .72 + .28 * np.sin(Y * 23 + X * 9) * np.sin(Y * 7.3 + 1); col[f] = (np.array([196, 212, 236]) * (g[..., None][f]) + np.array([24, 26, 34])).clip(0, 255)
mr = np.zeros((TX, TX, 3), np.uint8); mr[..., 1] = 205; mr[f] = (0, 70, 70)
def jpg(a, q): b = io.BytesIO(); Image.fromarray(a[::-1].clip(0, 255).astype(np.uint8)).save(b, 'JPEG', quality=q); return b.getvalue()
parts = [vue(i) for i in range(len(J['bufferViews']))]; parts[ic['bufferView']] = jpg(col, 91); parts.append(jpg(mr[::2, ::2], 85)); J['bufferViews'].append({'buffer': 0}); J['images'].append({'bufferView': len(parts) - 1, 'mimeType': 'image/jpeg', 'name': 'metal'}); J['textures'].append({**J['textures'][0], 'source': len(J['images']) - 1})
p = J['materials'][0]['pbrMetallicRoughness']; p.update(metallicFactor=1, roughnessFactor=1, metallicRoughnessTexture={'index': len(J['textures']) - 1})
B = b''
for i, q in enumerate(parts): J['bufferViews'][i]['byteOffset'] = len(B); J['bufferViews'][i]['byteLength'] = len(q); B += q + b'\0' * (-len(q) % 4)
J['buffers'][0]['byteLength'] = len(B); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(out, 'wb').write(struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(B)) + struct.pack('<I4s', len(j), b'JSON') + j + struct.pack('<I4s', len(B), b'BIN\0') + B); print('OK', len(B))
