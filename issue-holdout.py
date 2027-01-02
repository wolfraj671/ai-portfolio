"""Reproducible, dependency-free lexical comparison on frozen issue titles."""
import json,re,math
from pathlib import Path
from collections import Counter
data=json.loads(Path(__file__).with_name('issue-holdout.json').read_text())
def vector(s):return Counter(re.findall(r'[a-z0-9]+',s.lower()))
def score(a,b):
    return sum(a[k]*b[k] for k in a)/math.sqrt(sum(v*v for v in a.values())*sum(v*v for v in b.values()))
rows=[]
for group in data['groups']:
    for query,target,query_title,_ in group['pairs']:
        a=vector(query_title)
        ranks=sorted([(score(a,vector(title)),number) for _,number,_,title in group['pairs']],reverse=True)
        s,number=ranks[0]
        unique=(s>ranks[1][0])
        rows.append(dict(repo=group['repository'],query=query,expected=target,nearest=number if unique else None,similarity=round(s,4),correct=number==target and unique))
print(json.dumps(dict(method='token count cosine, ties abstain',total=len(rows),nearest_correct=sum(x['correct'] for x in rows),rows=rows),indent=2))
