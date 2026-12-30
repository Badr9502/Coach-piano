# Bergeron et Dumont : tcdb-bergeron-dumont.txt -> collections du site (après gen.py : lit et réécrit data3.json)
import re,json,zlib,collections
R='/home/user/Coach-piano/collection-cartes/'
b36=lambda n:(b36(n//36) if n>=36 else '')+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36]
J={'01':('Marc-André Bergeron','mb'),'02':('Gabriel Dumont','gd')}
SUB={'mb':{'1998-99':'LHJMQ','1999-00':'LHJMQ','2000-01':'LHJMQ','2001-02':'AHL','2003-04':'Oilers','2006':'Jeu de société','2009-10':'Canadiens','2010-11':'AHL','2013':'Oilers (Upper Deck)','2013-14':'Suisse','2015-16':'Suisse','2020-21':'Légendes'},
 'gd':{'2013':'Fête des pères','2013-14':'Canadiens et AHL','2023-24':'AHL','2024-25':'AHL'}}
LAB={'YG':'Young Guns','HR':'Hot Rookies','FW':'Future Watch','MR':'Marquee Rookies'}
OLD={'gd1':'Extreme Drummondville Voltigeurs (QMJHL)','gd2':'Extreme Drummondville Voltigeurs (QMJHL) - Limited Edition','gd3':'Extreme Drummondville Voltigeurs (QMJHL)','gd4':'Extreme Drummondville Voltigeurs (QMJHL) Signature Series Edition Limitée','gd5':'Extreme Drummondville Voltigeurs (QMJHL)','gd6':'Extreme Hamilton Bulldogs (AHL)','gd7':'Extreme Hamilton Bulldogs (AHL)',
'gd8':'Score','gd9':'Score - Gold Rush','gd10':'Panini Certified','gd11':'Panini Certified - Mirror Blue','gd12':'Panini Certified - Mirror Gold','gd13':'Panini Certified - Mirror Emerald','gd14':'Panini Certified - Mirror Black','gd15':'Panini Rookie Anthology - Elite Rookies','gd16':'Panini Rookie Anthology - Titanium Rookies','gd17':'Upper Deck Artifacts','gd18':'Upper Deck Black Diamond','gd19':'Upper Deck Black Diamond - 2012-13 Upper Deck Ice','gd20':'SP Authentic - 2012-13 Upper Deck MVP Rookie Updates','gd21':'SP Authentic','gd22':'Upper Deck - UD Canvas','gd23':'SP Authentic - 2012-13 SPx Autographed Rookie Jerseys','gd24':'Upper Deck The Cup','gd25':'Upper Deck The Cup - Black Laundry Tags','gd26':'Panini Rookie Anthology','gd27':'Panini Prime','gd28':'Panini Rookie Anthology - Prizm Autograph','gd29':'Extreme Hamilton Bulldogs (AHL)','gd30':'Upper Deck AHL','gd31':'Upper Deck AHL','gd32':'Choice Syracuse Crunch (AHL)','gd33':'Choice Syracuse Crunch (AHL)','gd34':'Upper Deck AHL','gd35':'Upper Deck AHL - Captains','gd36':'Upper Deck AHL - Captains Gold',
'mb1':'Upper Deck Rookie Update','mb2':'Be a Player Memorabilia','mb3':'Be a Player Ultimate Memorabilia','mb4':'Upper Deck','mb5':'Parkhurst','mb6':'Upper Deck','mb7':'Upper Deck - UD Exclusives','mb8':'Upper Deck MVP','mb9':'Upper Deck MVP - Gold Scripts','mb10':'Upper Deck Gatorade','mb11':'Upper Deck','mb12':'O-Pee-Chee','mb13':'O-Pee-Chee - Micromotion','mb14':'O-Pee-Chee','mb15':'O-Pee-Chee - Metal','mb16':'O-Pee-Chee','mb17':'Upper Deck','mb18':'O-Pee-Chee','mb19':'Score','mb20':'Upper Deck Edmonton Oilers'}
C=[];ann={};p=y=None
for l in open(R+'sources/tcdb-bergeron-dumont.txt',encoding='utf-8-sig'):
  l=l.strip()
  if m:=re.match(r'^(0[12])\s+(MARC|GABRIEL).*\|\s+(\d+) cartes$',l): p=J[m[1]]; ann[p]=int(m[3])
  elif m:=re.match(r'^(\d{4}(?:-\d\d)?)\s+\|\s+(\d+) cartes?$',l): y=m[1]; ann[p,y]=int(m[2])
  elif l.startswith('[ ] #') and p:
    f=[x.strip() for x in l[5:].split('  |  ')]; codes=[];x=[]
    for q in f[2:]:
      if all(re.match(r'^[A-Z]{2,5}\d*$',c) for c in q.split(', ')): codes+=q.split(', ')
      else: x.append(q)
    C.append(dict(p=p,y=y,num=f[0],set=f[1],codes=codes,x=x))
n=collections.Counter(c['p'] for c in C)+collections.Counter((c['p'],c['y']) for c in C); assert n==ann,(n,ann)
d=json.load(open('data3.json')); was={}
for c in d['collections']:
  for k in c['cards']:
    if k['id'] in OLD:
      m=re.search(r'#(\S+)$',k['n']); was[k['id']]=(c['title'],c['subtitle'].split()[0],m and m[1],k['n'])
assert set(was)==set(OLD)
ids={}
for i,(tl,yy,num,_) in was.items():
  if i=='mb20': yy='2013'
  hit=[j for j,c in enumerate(C) if c['p'][0]==tl and c['y']==yy and c['set']==OLD[i] and (num is None or c['num']==num)]
  assert len(hit)==1 and hit[0] not in ids,(i,was[i],hit); ids[hit[0]]=i
oldc={c['id']:c for c in d['collections'] if c['title'] in(J['01'][0],J['02'][0])}
out=[]
for (p,y) in [k for k in ann if len(k)==2 and isinstance(k[0],tuple)]:
  ts=[(j,c) for j,c in enumerate(C) if c['p']==p and c['y']==y]; rows=[]; base={(c['set'],c['num']) for _,c in ts if ' - ' not in c['set']}; mult=collections.Counter((c['set'],c['num']) for _,c in ts); seen=collections.Counter()
  for j,c in ts:
    st,_,ins=c['set'].partition(' - '); cd=c['codes']; s=''
    for q in cd:
      if m:=re.match(r'^SN(\d+)$',q): s='1/1' if m[1]=='1' else '/'+m[1]
    for q in cd:
      if not s and (m:=re.match(r'^PR(\d+)$',q)): s=m[1]+' copies'
    t='rc' if 'RC' in cd else 'auto' if 'AU' in cd else 'relic' if 'MEM' in cd or 'MANU' in cd else 'base' if not ins else 'par' if (st,c['num']) in base or 'Printing Plate' in ins or 'Compendium' in st else 'ins'
    n=ins or next((LAB[q] for q in cd if q in LAB),'Base')
    if ins and 'YG' in cd and 'Young Guns' not in ins: n='Young Guns – '+ins
    if c['num']!='NNO': n+=' #'+c['num']
    w=[v for q in c['x'] if ' / ' in q for v in q.split(' / ') if v!='Gabriel Dumont']
    if w: n+=' (avec '+', '.join(w)+')'
    if 'Glace blanche' in c['x']: n+=' – glace blanche'
    elif mult[c['set'],c['num']]>1: seen[c['set'],c['num']]+=1; n+=f" – variante {seen[c['set'],c['num']]}"
    i=ids.get(j) or 'mt'+b36(zlib.crc32('|'.join([p[1],y,c['set'],c['num'],', '.join(cd),*c['x']]).encode()))
    rows.append((st,1 if ins else 0,ins.lower(),dict(id=i,n=n,t=t,**({'ser':s} if s else {}))))
  names=sorted({r[0] for r in rows},key=str.lower); rows.sort(key=lambda r:(r[0].lower(),r[1],r[2])); o=oldc.get(f'{p[1]}-{y}')
  sub=y+' '+SUB[p[1]][y] if y in SUB[p[1]] else o['subtitle']
  out.append(dict(id=f'{p[1]}-{y}',title=p[0],subtitle=sub,v=2,info='Liste complète de TCDB, parallèles compris.',groups=[dict(name=g,num='',q=re.sub(r' \((AHL|QMJHL|NL)\)','',g)) for g in names],
   cards=[dict(id=k['id'],g=names.index(st),n=k['n'],t=k['t'],h=0,w=0,**({'ser':k['ser']} if 'ser' in k else {})) for st,_,_,k in rows]))
assert not set(oldc)-{c['id'] for c in out}
d['collections']=[c for c in d['collections'] if c['id'] not in oldc]+out
L=[k['id'] for c in d['collections'] for k in c['cards']]; assert len(L)==len(set(L)) and set(OLD)<=set(L)
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
for c in out: print(c['title'],c['subtitle'],len(c['cards']),[(k['n'],k.get('ser',''),k['t']) for k in c['cards'][:3]])
new={k['id']:(k['n'],k.get('ser')) for c in out for k in c['cards']}
print([(i,was[i][3],new[i]) for i in OLD])
c=next(c for c in out if c['id']=='mb-2009-10'); print([k['n'] for k in c['cards']]); c=next(c for c in out if c['id']=='gd-2012-13'); print([(c['groups'][k['g']]['name'],k['n'],k.get('ser'),k['t']) for k in c['cards'] if 'Prime' in c['groups'][k['g']]['name']])
