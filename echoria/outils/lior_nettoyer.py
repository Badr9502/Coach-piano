"""Dernière étape après lior_broder.py : le chapeau suit entièrement la tête, et les restes des cheveux d'origine autour du col sont retirés.
python lior_nettoyer.py ../modeles/lior.glb   (modifie le fichier sur place, puis lancer copie_lior.py)"""
import json, struct, io, sys
import numpy as np
from PIL import Image
ch = sys.argv[-1]; r = bytearray(open(ch, 'rb').read()); n = struct.unpack('<I', r[12:16])[0]; J = json.loads(r[20:20 + n]); d0 = 28 + n
T = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}; K = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def acc(i):
    a = J['accessors'][i]; b = J['bufferViews'][a['bufferView']]; assert 'byteStride' not in b
    return np.frombuffer(r, T[a['componentType']], a['count'] * K[a['type']], d0 + b.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, K[a['type']])
p = J['meshes'][0]['primitives'][0]; A = p['attributes']; P, U, W, Q, I = acc(A['POSITION']), acc(A['TEXCOORD_0']), acc(A['WEIGHTS_0']), acc(A['JOINTS_0']), acc(p['indices']).reshape(-1, 3)
# morceaux reliés
ids = {}; w = np.array([ids.setdefault(tuple(q), len(ids)) for q in np.round(P * 4000).astype(int)]); par = list(range(len(ids)))
def f(i):
    while par[i] != i: par[i] = par[par[i]]; i = par[i]
    return i
for a, b, c in w[I]: par[f(a)] = f(b); par[f(b)] = f(c)
R = np.array([f(i) for i in w]); haut = np.where(np.abs(P[:, 0]) < .3, P[:, 1], -9).argmax(); chapeau = R == R[haut]
tete = [J['nodes'][j]['name'] for j in J['skins'][0]['joints']].index('tete')
W[chapeau] = np.array([1, 0, 0, 0]) * (1 if W.dtype == np.float32 else np.iinfo(W.dtype).max); Q[chapeau] = [tete, 0, 0, 0]
# cheveux d'origine : ni jaune ni bleu, tout près du cou
im = next(i for i in J['images'] if i['name'] == 'couleur'); b = J['bufferViews'][im['bufferView']]; o = d0 + b.get('byteOffset', 0)
C = np.asarray(Image.open(io.BytesIO(bytes(r[o:o + b['byteLength']]))).convert('RGB')).astype(int); N = C.shape[0]; g = (U[I].mean(1) * (N - 1)).astype(int) % N; c = C[g[:, 1], g[:, 0]]; m = P[I].mean(1)
gris = ~chapeau[I].any(1) & (c[:, 0] < c[:, 2] * 2.3) & (c[:, 2] < c[:, 0] * 1.5) & (m[:, 1] > .43) & (m[:, 1] < .57) & (np.hypot(m[:, 0] - .06, m[:, 2] - .10) < .2)
# bord déchiré : retiré sous le nouveau col, sauf l'ouverture de devant
bleu = c[:, 2] > c[:, 0] * 1.3; ang = np.abs((np.arctan2(m[:, 0] - .05, m[:, 2] - .09) - .42 + np.pi) % (2 * np.pi) - np.pi); gris |= ~chapeau[I].any(1) & ~bleu & (m[:, 1] > .428) & (m[:, 1] < .57) & (np.hypot(m[:, 0] - .05, m[:, 2] - .09) < .172) & (ang > .72)
I[gris] = 0; open(ch, 'wb').write(r); print('chapeau', chapeau.sum(), 'points ; triangles retirés', gris.sum())
