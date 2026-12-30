import re,sys,json,glob,zlib,collections
sys.path.insert(0,'/tmp/claude-0/-home-user-Coach-piano/b10cca1d-a346-5eed-8442-ab8a4962c14a/scratchpad')
from tcdb import parse
R='/home/user/Coach-piano/collection-cartes/'
CODE=re.compile(r'^(.*?)(?:(?:^|\s)((?:[A-Z]{2,5}\d*|SN\d+|PR\d+|\d[A-Z]{2}|1st RDM)(?:, (?:[A-Z]{2,5}\d*|SN\d+|PR\d+|\d[A-Z]{2}))*))?$')
FULL={'2021-22':495,'2023-24':408,'2024-25':275,'1998': 1, '2001-02': 1, '2002': 2, '2002-03': 2, '2003': 10, '2003-04': 247, '2004': 1, '2004-05': 94, '2005-06': 145, '2006': 1, '2006-07': 192, '2007': 6, '2007-08': 205, '2008-09': 237, '2009': 27, '2009-10': 291, '2010': 5, '2010-11': 362, '2011': 2, '2011-12': 393, '2012': 1, '2012-13': 292, '2013': 14, '2013-14': 442, '2014': 24, '2014-15': 199, '2015': 58, '2015-16': 292, '2016': 26, '2016-17': 81, '2017': 40, '2017-18': 252, '2018': 8, '2018-19': 323, '2019': 1, '2019-20': 474, '2020': 30, '2020-21': 210, '2021': 11, '2022': 36, '2022-23': 472, '2023': 11, '2024': 5, '2025': 1, '2025-26': 42, '2026': 15, '2026-27': 6}
# même carte listée sous deux noms -> nom gardé
DOUBLE={('2023-24','O-Pee-Chee Platinum - Retro Red Rainbow Autos','R-30'):'O-Pee-Chee Platinum - Retro Red Rainbow Auto',('2023-24','O-Pee-Chee Platinum - Showmanship Rainbow Autos','S-16'):'O-Pee-Chee Platinum - Showmanship Rainbow Auto'}
def load():
  seen={};out=[]
  for f in sorted(glob.glob(R+'sources/tcdb-fleury-*.txt')):
    for c in parse(f)[0]:
      k=(c['y'],c['set'],c['num'],c['rest'],c['note'] if c['note'].startswith('VAR') else '')
      if k in seen or (c['y'],c['set'],c['num']) in DOUBLE: continue
      seen[k]=1; who,codes=CODE.match(c['rest']).groups(); codes=(codes or '').split(', ') if codes else []
      st,_,ins=c['set'].partition(' - ')
      out.append(dict(c,st=st,ins=ins,who=who.strip(),codes=codes,key='|'.join(k)))
  return out
if __name__=='__main__':
  T=load(); n=collections.Counter(c['y'] for c in T)
  for y in sorted(n): print(y,n[y],'/',FULL.get(y,'?'))
  print(collections.Counter(re.sub(r'\d+','',x) for c in T for x in c['codes'])); print({c['who'] for c in T if 'Fleury' not in c['who']})
