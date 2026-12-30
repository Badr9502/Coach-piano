import re,json,zlib,collections
from match import pairs,R
from fimp import FULL
TOT={'2008-09':237}
T,d,info,res,low,by=pairs()
key2id={v:k for k,v in res.items()}
b36=lambda n:(b36(n//36) if n>=36 else '')+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36]
LAB={'YG':'Young Guns','HCM':'Hot Commodities','NOT':'Notables','3SS':'Three Star Selections','SOTG':'Stars of the Game','PROT':'Rookies','ARS':'Stars','STAR':'Stars','FIT':'Frozen in Time','IA':'In Action','ESS':'Essentials','2RD':'2e tour','GR':'Goal Robbers'}
OLDSUB={c['subtitle'].split()[0]:c for c in d['collections'] if c['title']=='Marc-André Fleury'}
SUB={'2009':'2009 20e anniversaire UD','2010':'2010 Cartes spéciales','1998':'1998 Pee-wee de Québec','2002':'2002 Cartes non officielles','2003':'2003 Cartes spéciales','2004':'2004 Congrès Pacific','2006':'2006 Repêchage LNH','2007':'2007 Going For Gold'}
def name(t):
  who=[w for w in t['who'].split(' / ') if w and w!='Marc-Andre Fleury']
  if 'Checklist' in t['who']: n='Young Guns Checklist'+(f" – {t['ins']}" if t['ins'] else ''); who=['Eric Staal','Nathan Horton']
  else: n=t['ins'] or next((LAB[c] for c in t['codes'] if c in LAB),'Base')
  if t['ins'] and 'YG' in t['codes'] and 'Checklist' not in t['who']: n='Young Guns – '+t['ins']
  if t['num']!='NNO': n+=' #'+t['num']
  if who: n+=' (avec '+', '.join(who)+')'
  if t['note'].startswith('VAR: '): n+=' – '+{'Autographed card':'version signée','Name on left':'nom à gauche','Name on top':'nom en haut'}.get(t['note'][5:],t['note'][5:])
  if 'RDM' in t['rest']: n+=' (carte d’échange, 1er choix)'
  return n
def ser(t):
  for c in t['codes']:
    if c.startswith('SN'): return '1/1' if c=='SN1' else '/'+c[2:]
  for c in t['codes']:
    if c.startswith('PR'): return c[2:]+(' copies' if c!='PR1' else ' copie')
  return ''
out={};alias={};extra=collections.Counter()
for y,ts in by.items():
  base={(t['st'],t['num']) for t in ts if not t['ins']}
  rows=[]
  for t in ts:
    i=key2id.get(t['key']) or 'mt'+b36(zlib.crc32(t['key'].encode()))
    c=t['codes']; k='rc' if 'RC' in c else 'auto' if 'AU' in c or 'autograph' in t['ins'].lower() else 'relic' if 'MEM' in c else ('par' if (t['st'],t['num']) in base else 'ins') if t['ins'] else 'base'
    rows.append((t['st'],1 if t['ins'] else 0,t['ins'].lower(),dict(id=i,n=name(t),t=k,**({'ser':ser(t)} if ser(t) else {}))))
  sets={re.sub(r'[^a-z]','',s.lower()):s for s in {t['st'] for t in ts}}
  for i,(yy,k) in info.items():
    if yy!=y or i in res or i=='mf36': continue
    b,_,rest=k['n'].partition(' – ')
    if not rest: b,_,num=b.rpartition(' #'); rest='Base #'+num
    b=re.sub(r'^ITG ','In The Game ',b); b={'Between the Pipes':'In The Game Between The Pipes','Fleer Flair Showcase':'Flair Showcase','Bee Hive':'Upper Deck Bee Hive','Artifacts':'Upper Deck Artifacts','Fleer Ultra':'Ultra','Upper Deck Series 1':'Upper Deck','Upper Deck Series 2':'Upper Deck'}.get(b,b) if y in by and ts else b
    b=sets.get(re.sub(r'[^a-z]','',b.lower()),b)
    x={q:v for q,v in k.items() if q in('id','t','ser','chk')}; x['n']=rest
    if y in FULL: x['chk']=1; extra[y]+=1
    rows.append((b,0 if rest.startswith('Base') else 1,rest.lower(),x))
  names=sorted({r[0] for r in rows},key=str.lower); rows.sort(key=lambda r:(r[0].lower(),r[1],r[2]))
  cs=[dict(id=x['id'],g=names.index(st),n=x['n'],t=x['t'],h=0,w=0,**{q:x[q] for q in('ser','chk') if q in x}) for st,_,_,x in rows]
  full=y in FULL
  if y in TOT: inf=f"Liste en cours : TCDB compte {TOT[y]} cartes pour cette saison, il en manque encore."
  elif full: inf='Liste complète de TCDB, parallèles compris.'+(' Les cartes « à vérifier » viennent de HockeyDB.' if extra[y] else '')
  else: inf=OLDSUB[y]['info']
  o=OLDSUB.get(y)
  out[y]={"id":o['id'] if o else 'mf-'+y,"title":"Marc-André Fleury","subtitle":o['subtitle'] if o else SUB[y],"v":4,"info":inf,"groups":[{"name":n,"num":"","q":re.sub(r' \((AHL|QMJHL|unlicensed)\)','',n)} for n in names],"cards":cs}
pk=next(k['id'] for c in out.values() for k in c['cards'] if c['id']=='mf-2003-04' and k['t']=='rc' and c['groups'][k['g']]['name']=='Parkhurst Rookie')
alias['mf36']=pk; alias['mt1uo6rh2']='mf391'; print('alias',alias)
new=[c for c in d['collections'] if c['title']!='Marc-André Fleury' or c['subtitle'].split()[0] not in out]+list(out.values())
A={k['id'] for c in d['collections'] for k in c['cards']}; ids=[k['id'] for c in new for k in c['cards']]
assert len(ids)==len(set(ids)),[i for i,n in collections.Counter(ids).items() if n>1]; assert A-set(ids)=={'mf36'},A-set(ids)
d['collections']=new; d['alias']=alias
json.dump(d,open('data3.json','w'),ensure_ascii=False,separators=(',',':'))
for y in sorted(out): c=out[y]; print(c['subtitle'],len(c['cards']),'cartes',len(c['groups']),'séries',dict(collections.Counter(k['t'] for k in c['cards'])))
print('Fleury',sum(len(c['cards']) for c in new if c['title']=='Marc-André Fleury'))
c=out['2003-04']
for g in ('Upper Deck','Topps Pristine','Pacific Supreme','SPx'):
  gi=[x['name'] for x in c['groups']].index(g); print(g,[(k['id'],k['n'],k.get('ser',''),k['t']) for k in c['cards'] if k['g']==gi][:9])
print([k['n'] for k in out['2003']['cards']][:4],[g['name'] for g in out['2008-09']['groups']])
