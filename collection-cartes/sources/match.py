import re,json,collections
from fimp import load,FULL,R
SUB=[('in the game','itg'),('be a player','bap'),("o-pee-chee",'opc'),('fleer flair','flair'),('hobby ltd','hobbyltd'),('autographed','auto'),('autographs','auto'),('autograph','auto'),('autos','auto'),('signatures','signature'),('memorabilia version','memorabilia'),('mini-sweaters','mini sweaters'),('in crease','increase'),('ultimate memorabilia','ultimatememorabilia'),('sainte-foy','stefoy'),('game-used','gameused'),('game used','gameused'),('jerseys','jersey')]
def tok(x):
  x=x.lower()
  for a,b in SUB: x=x.replace(a,b)
  return {re.sub(r's$','',w) for w in re.findall(r"[a-z0-9]+",x) if w not in('the','of','and','a','in')}
nn=lambda x:re.sub(r'[^a-z0-9]','',x.lower())
def site():
  s=open('/tmp/claude-0/-home-user-Coach-piano/b10cca1d-a346-5eed-8442-ab8a4962c14a/scratchpad/base_site.html').read(); d=json.loads(re.search(r'id="data">(.*?)</script>',s,re.S).group(1))
  return d,[(c,k) for c in d['collections'] if c['title']=='Marc-André Fleury' for k in c['cards']]
# paires fixées à la main après vérification : id du site -> (set, numéro)
HAND=json.load(open('/tmp/claude-0/-home-user-Coach-piano/b10cca1d-a346-5eed-8442-ab8a4962c14a/scratchpad/hand.json'))
def pairs():
  T=load(); d,K=site(); by=collections.defaultdict(list)
  for t in T: by[t['y']].append(t)
  cand=[];res={};info={}
  for c,k in K:
    y=c['subtitle'].split()[0]; name,_,num=re.sub(r' \(.*?\)','',k['n']).rpartition(' #'); a=tok(name)
    if k['id'] in HAND:
      h=HAND[k['id']]
      for t in by[y]:
        if h and t['set']==h[0] and t['num']==h[1] and (len(h)<3 or h[2] in t['rest']+t['note']): res[k['id']]=t['key']
      info[k['id']]=(y,k); continue
    info[k['id']]=(y,k)
    for t in by[y]:
      b=tok(t['set']); j=len(a&b)/len(a|b); p,q=nn(num),nn(t['num'])
      ns=1 if p==q else .7 if (len(p)>1 and (q.endswith(p) or q.startswith(p) or p.startswith(q))) else 0
      if re.sub(r'\D','',p).lstrip('0')==re.sub(r'\D','',q).lstrip('0')!='' : ns=max(ns,.8)
      sc=j+ns
      if (ns and j>=.34) or (j>=.8 and not ns): cand.append((sc,k['id'],t['key'],j,ns))
  used=set(res.values())
  low=[]
  for sc,i,tk,j,ns in sorted(cand,key=lambda x:-x[0]):
    if i in res or tk in used: continue
    res[i]=tk; used.add(tk)
    if sc<1.95: low.append((round(sc,2),info[i][0],info[i][1]['n'],'=>',tk.split('|',1)[1][:95],i))
  return T,d,info,res,low,by
if __name__=='__main__':
  T,d,info,res,low,by=pairs()
  print('jumelées',len(res)); 
  for x in low: print(x)
  print('--- non jumelées, années complètes'); 
  for i,(y,k) in info.items():
    if i not in res and y in FULL: print(i,y,k['n'],k.get('ser',''))
  print('--- non jumelées, 2004-05 à 2008-09, dont la série est dans les pages reçues')
  for y in ('2004-05','2005-06','2006-07','2007-08','2008-09'):
    last=max(t['st'].lower() for t in by[y])
    print(y,'jusqu à',last,[k['n'] for i,(yy,k) in info.items() if yy==y and i not in res])
