import re,sys,json,glob,zlib,collections
sys.path.insert(0,'/tmp/claude-0/-home-user-Coach-piano/b10cca1d-a346-5eed-8442-ab8a4962c14a/scratchpad')
from tcdb import parse
R='/home/user/Coach-piano/collection-cartes/'
CODE=re.compile(r'^(.*?)(?:(?:^|\s)((?:[A-Z]{2,5}\d*|SN\d+|PR\d+|1st RDM)(?:, (?:[A-Z]{2,5}\d*|SN\d+|PR\d+))*))?$')
FULL={'2003-04':247,'2001-02':1,'2002':2,'2002-03':2,'2003':10,'2004':1,'2006':1,'2007':6,'1998':1}
def load():
  seen={};out=[]
  for f in sorted(glob.glob(R+'sources/tcdb-fleury-*.txt')):
    for c in parse(f)[0]:
      k=(c['y'],c['set'],c['num'],c['rest'],c['note'] if c['note'].startswith('VAR') else '')
      if k in seen: continue
      seen[k]=1; who,codes=CODE.match(c['rest']).groups(); codes=(codes or '').split(', ') if codes else []
      st,_,ins=c['set'].partition(' - ')
      out.append(dict(c,st=st,ins=ins,who=who.strip(),codes=codes,key='|'.join(k)))
  return out
if __name__=='__main__':
  T=load(); n=collections.Counter(c['y'] for c in T)
  for y in sorted(n): print(y,n[y],'/',FULL.get(y,'?'))
  print(collections.Counter(re.sub(r'\d+','',x) for c in T for x in c['codes'])); print({c['who'] for c in T if 'Fleury' not in c['who']})
