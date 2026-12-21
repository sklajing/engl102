import json,collections,sys
import os
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','data')+'/'
Q=json.load(open(D+'questions.json',encoding='utf8'));E=json.load(open(D+'exams.json',encoding='utf8'))
R=json.load(open(D+'readings.json',encoding='utf8'))
err=[];ids=set();stems=set()
for q in Q:
    if len(q['options'])!=4: err.append(('opts',q['id']))
    if len(set(q['options']))!=4: err.append(('dupopt',q['id']))
    if not 0<=q['answer']<=3: err.append(('ans',q['id']))
    if q['id'] in ids: err.append(('dupid',q['id']))
    ids.add(q['id'])
    k=(q['question'],q.get('passage'),tuple(sorted(q['options'])))
    if k in stems: err.append(('dupq',q['id']))
    stems.add(k)
    if not q['explanationTh'].strip(): err.append(('noexp',q['id']))
print('questions',len(Q),collections.Counter(q['type'] for q in Q))
print('answer positions overall',sorted(collections.Counter(q['answer'] for q in Q).items()))
for t in ('grammar','vocab','reading'):
    print(t,sorted(collections.Counter(q['answer'] for q in Q if q['type']==t).items()))
qi={q['id']:q for q in Q}
for e in E:
    its=[i for s in e['sections'] for i in s['items']]
    c=collections.Counter(qi[i]['answer'] for i in its)
    print(e['id'],len(its),[len(s['items']) for s in e['sections']],sorted(c.items()))
    if len(its)!=60 or len(set(its))!=60: err.append(('exam',e['id']))
    if any(i not in qi for i in its): err.append(('missing',e['id']))
a=set(i for s in E[0]['sections'] for i in s['items'])&set(i for s in E[1]['sections'] for i in s['items'])
b=set(i for s in E[2]['sections'] for i in s['items'])&set(i for s in E[3]['sections'] for i in s['items'])
if a or b: err.append(('overlap',a,b))
# hint heuristic: correct option longest among 4 (non-reading)
for t in ('grammar','vocab','reading'):
    L=[q for q in Q if q['type']==t]
    n=sum(1 for q in L if len(q['options'][q['answer']])==max(map(len,q['options'])) and sorted(map(len,q['options']))[-1]>sorted(map(len,q['options']))[-2])
    print(t,'correct strictly longest:',n,'/',len(L))
Wr=json.load(open(D+'writing.json',encoding='utf8'))
for w in Wr:
    n=len(w['model'].split())
    if not 100<=n<=120: err.append(('writing-words',w['id'],n))
    if '\n' in w['model'].strip(): err.append(('writing-paras',w['id']))
    if len(w['k']['famous'])!=len(w['notes']['famous']): err.append(('writing-famous',w['id']))
print('writing',len(Wr),[(w['id'],len(w['model'].split())) for w in Wr])
print('ERRORS',err)
