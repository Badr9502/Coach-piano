import re,collections
from tcdb import parse
R='/home/user/Coach-piano/collection-cartes/sources/'
import glob; U=glob.glob('/root/.claude/uploads/*/4f124a21*')[0]
have=collections.Counter((c['y'],c['set'],c['num']) for c in parse(R+'tcdb-fleury-7.txt')[0])
raw=[l.strip() for l in open(U,encoding='utf-8-sig')]; C=parse(U)[0]; seen=collections.Counter(); new=[]
print(len(C),collections.Counter(c['y'] for c in C))
for c in C:
  k=(c['y'],c['set'],c['num']); seen[k]+=1
  if seen[k]>have[k]: new.append(c)
n=collections.Counter(c['y'] for c in new); print(n,'manquaient 20 / 19 / 11')
out=[]
for c in new:
  rest=re.sub(r'^(?:of \d+ )?[A-Z]{2} (?=Marc-Andre)','',c['rest'],flags=re.I)
  if c['note'] in('SP','SSP') and c['note'] not in rest: rest+=', '+c['note']
  0 and print(c['y'],c['set'],'#'+c['num'],rest,'|',c['note']); out.append(f"{c['y']} {c['set']} #{c['num']} {rest}")
  if c['note'].startswith('VAR'): out.append(c['note'])
open(R+'tcdb-fleury-8.txt','w').write('\n'.join(out)+'\n')
