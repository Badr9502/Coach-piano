# fichier « Marc-Andre-Fleury-TCDB.txt » -> format des autres sources (années pas encore copiées)
import sys,re,collections
from big import parse
R='/home/user/Coach-piano/collection-cartes/sources/'
have=set()
for i in range(1,7): have|={m[1] for l in open(R+f'tcdb-fleury-{i}.txt') if (m:=re.match(r'(\d{4}(?:-\d\d)?) .+ #\S+',l))}
C,ann,_=parse(sys.argv[1]); cd=re.compile(r'^(?:[A-Z]{2,5}\d*|\d[A-Z]{2}|SN\d+|PR\d+)$')
rows=[];weird=[]
for c in C:
  if c['y'] in have: continue
  f=[', '.join(c['codes'])]+c['x'] if c['codes'] else c['x']
  who='Marc-Andre Fleury';codes=[]
  f=[re.sub(r'^(?:of \d+ )?[A-Z]{2} (?=Marc-Andre)','',x.replace('Marc-André','Marc-Andre'),flags=re.I) for x in f]
  if c['num']=="'d":
    m=next(re.match(r'Autographs? #(\S+) (.*)',x) for x in f if x.startswith('Autograph')); c['num']=m[1]; c['set']+=' Numbered Autographs'; f=[m[2] if x.startswith('Autograph') else x for x in f]
  for x in f:
    p=[q for q in re.split(r',\s*',x) if q]
    if p and all(cd.match(q) for q in p): codes+=p
    elif not re.search('Fleury|/',x): weird.append((c['y'],c['set'],c['num'],x)); who='Marc-Andre Fleury – '+x
    else: 
      if not x.startswith('Marc-Andre Fleury') and '/' not in x or 'é' in x: weird.append((c['y'],c['set'],c['num'],x))
      who=x
  rows.append([f"{c['y']} {c['set']} #{c['num']} {who}"+(' '+', '.join(codes) if codes else ''),codes])
n=collections.Counter(r[0] for r in rows);k=collections.Counter();out=[]
for l,codes in rows:
  out.append(l)
  if n[l]>1: k[l]+=1; out.append(f'VAR: variante {k[l]}')
open(R+'tcdb-fleury-7.txt','w').write('\n'.join(out)+'\n')
print(len(rows)); [print(w) for w in weird]
