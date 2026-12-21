import json,random,sys,os
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE+'/src');sys.path.insert(0,HERE)
from ovr import OVR
from readings import R
S=HERE+'/src/'; O=os.path.join(HERE,'..','data')+'/'
LES=['6A','6B','7A','7B','8A','8B','9A','9B']
def unit(l): return int(l[0])
def perms(n,rng):
    out=[]
    while len(out)<n:
        p=[0,1,2,3]; rng.shuffle(p); out+=p
    return out[:n]
def place(correct,ds,pos,rng):
    ds=ds[:]; rng.shuffle(ds)
    return ds[:pos]+[correct]+ds[pos:],pos
Q=[]
def add_group(rows,typ,lesson,rng,idprefix,start=1):
    ps=perms(len(rows),rng)
    for i,(row,pos) in enumerate(zip(rows,ps)):
        stem,c,d1,d2,d3,ex=row[:6]
        opts,a=place(c,[d1,d2,d3],pos,rng)
        yield stem,opts,a,ex
rng=random.Random(20270118)
for typ,fn,code in (('grammar','gram.txt','G'),('vocab','vocab.txt','V')):
    rows=[l.split('|') for l in open(S+fn,encoding='utf8').read().strip().split('\n')]
    for les in LES:
        g=[r[1:] for r in rows if r[0]==les]
        assert len(g)==15,(typ,les,len(g))
        for i,(stem,opts,a,ex) in enumerate(add_group(g,typ,les,rng,code),1):
            Q.append(dict(id=f'{code}{les}-{i:02d}',unit=unit(les),lesson=les,type=typ,question=stem,options=opts,answer=a,explanationTh=ex,tags=[typ,les]))
RD=[]
for r in R:
    RD.append(dict(id=r['id'],unit=r['unit'],lesson=r['lesson'],title=r['title'],paragraphs=r['paragraphs']))
    ps=perms(len(r['qs']),rng)
    for i,(q,pos) in enumerate(zip(r['qs'],ps),1):
        kind,stem,c,d1,d2,d3,ex=q
        qid=f"{r['id']}-{i:02d}"
        ds=list(OVR.get(qid,(d1,d2,d3)))
        opts,a=place(c,ds,pos,rng)
        Q.append(dict(id=f"{r['id']}-{i:02d}",unit=r['unit'],lesson=r['lesson'],type='reading',passage=r['id'],question=stem,options=opts,answer=a,explanationTh=ex+' · ตัวเลือกอื่นไม่ตรงกับข้อความในบทอ่าน',tags=['reading',kind]))
# cards
KIND={'v':'vocab','c':'vocab','p':'phrasal','g':'grammar','t':'grammar','i':'irregular'}
V=[];GC=[]
for n,l in enumerate(open(S+'cards.txt',encoding='utf8').read().strip().split('\n'),1):
    les,t,front,th,exm=l.split('|')
    c=dict(id=f'C{n:03d}',lesson=les,unit=(unit(les) if les!='IRR' else 0),kind=KIND[t],tag=t,front=front,back=th,example=exm)
    (GC if t in('g','t') else V).append(c)
json.dump(V,open(O+'vocab.json','w'),ensure_ascii=False,indent=1)
json.dump(GC,open(O+'grammar-cards.json','w'),ensure_ascii=False,indent=1)
json.dump(Q,open(O+'questions.json','w'),ensure_ascii=False,indent=1)
json.dump(RD,open(O+'readings.json','w'),ensure_ascii=False,indent=1)
# exams
def ids(typ,les,lo,hi): return [q['id'] for q in Q if q['type']==typ and q['lesson']==les][lo:hi]
EX=[]
for kind,title,units,lessons in (('midterm','Midterm (Unit 6-7)',(6,7),['6A','6B','7A','7B']),('final','Final (Unit 8-9)',(8,9),['8A','8B','9A','9B'])):
    for setn,idx,(lo,hi) in (('A',0,(0,5)),('B',1,(5,10))):
        reading=[]
        for u in units:
            pid=[r['id'] for r in R if r['unit']==u][idx]
            reading+= [q['id'] for q in Q if q.get('passage')==pid]
        gram=[i for les in lessons for i in ids('grammar',les,lo,hi)]
        voc=[i for les in lessons for i in ids('vocab',les,lo,hi)]
        EX.append(dict(id=f'{kind}-{setn}',kind=kind,set=setn,title=f'{title} · ชุด {setn}',minutes=60,sections=[dict(name='Part I: Reading',key='reading',items=reading),dict(name='Part II: Grammar',key='grammar',items=gram),dict(name='Part III: Vocabulary',key='vocab',items=voc)]))
json.dump(EX,open(O+'exams.json','w'),ensure_ascii=False,indent=1)
bundle={f:json.load(open(O+f+'.json',encoding='utf8')) for f in ['vocab','grammar-cards','questions','readings','exams']}
open(O+'bundle.js','w',encoding='utf8').write('window.DATA='+json.dumps(bundle,ensure_ascii=False)+';')
print('cards',len(V)+len(GC),'questions',len(Q))
