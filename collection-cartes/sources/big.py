import re,sys,collections
def parse(path):
  y=None;C=[];ann={};odd=[]
  for l in open(path,encoding='utf-8-sig'):
    l=l.rstrip('\r\n')
    m=re.match(r'^(\d{4}(?:-\d\d)?)\s+\|\s+(\d+) / (\d+) fiches',l)
    if m: y=m[1]; ann[y]=(int(m[2]),int(m[3])); continue
    if l.startswith('['):
      p=[x.strip() for x in re.split(r'\s+\|\s+',l)]
      n=re.match(r'^\[.\] #(\S+)$',p[0])
      if not n or len(p) not in(2,3): odd.append((y,l)); 
      if n: C.append(dict(y=y,num=n[1],set=p[1],codes=p[2].split(', ') if len(p)>2 else [],x=p[3:]))
    elif y and l.strip() and not l.startswith(('=','http')): odd.append((y,l))
  return C,ann,odd
