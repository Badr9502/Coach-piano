import re,sys,collections
L=re.compile(r'^(\d{4}(?:-\d{2})?) (.+?) #(\S+)(?: (.*))?$')
def parse(path):
  cards=[];tot={};pend=None;blank=0
  for l in open(path,encoding='utf-8-sig',errors='replace'):
    l=l.rstrip('\n').strip('\r').rstrip()
    m=re.match(r'Total Cards: (\d+)',l)
    if m: pend=int(m.group(1)); continue
    m=L.match(l)
    if m and (re.search('fleury|dumont|bergeron|RDM',l,re.I)):
      y,st,num,rest=m.groups()
      if pend is not None: tot[y]=pend; pend=None
      cards.append(dict(y=y,set=st,num=num,rest=rest or '',note='')); last=1; continue
    if l and cards and last and not re.match(r'^(Images added|Your Collection|\d+$|›|»|Page:|2\d{3} \w)',l): cards[-1]['note']=(cards[-1]['note']+' '+l).strip()
    elif l: last=0
    if not l: last=0
  return cards,tot
if __name__=='__main__':
  c,t=parse(sys.argv[1]); n=collections.Counter(x['y'] for x in c); u=collections.Counter(y for y,*_ in {(x['y'],x['set'],x['num'],x['rest'],x['note']) for x in c})
  for y in sorted(set(n)|set(t)): print(y,'copiées',n[y],'uniques',u[y],'annoncées',t.get(y))
  print('TOTAL',len(c),sum(u.values()),sum(t.values())); print([x['note'] for x in c if x['note']][:12])
