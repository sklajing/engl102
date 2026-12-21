/* Mock exams */
(function(){
const SEC={reading:'Part I: Reading',grammar:'Part II: Grammar',vocab:'Part III: Vocabulary'};
App.buildExam=function(id){
  if(id.startsWith('random-')){
    const kind=id.slice(7);const units=kind==='midterm'?[6,7]:[8,9];
    const sections=[{name:SEC.reading,key:'reading',items:[]},{name:SEC.grammar,key:'grammar',items:[]},{name:SEC.vocab,key:'vocab',items:[]}];
    units.forEach(u=>{
      const pid=App.shuffle(App.D.R.filter(r=>r.unit===u))[0].id;
      sections[0].items.push(...App.D.Q.filter(q=>q.passage===pid).map(q=>q.id));
      sections[1].items.push(...App.shuffle(App.D.Q.filter(q=>q.unit===u&&q.type==='grammar')).slice(0,10).map(q=>q.id));
      sections[2].items.push(...App.shuffle(App.D.Q.filter(q=>q.unit===u&&q.type==='vocab')).slice(0,10).map(q=>q.id));
    });
    return {id,kind,title:(kind==='midterm'?'Midterm':'Final')+' · สุ่มจากคลังข้อสอบ',minutes:60,sections};
  }
  return App.D.E.find(e=>e.id===id);
};
App.examList=function(e){return e.sections.flatMap(s=>s.items.map(i=>App.D.qById[i]))};
App.route('exam',(path,p)=>{
  if(path[1]==='run')return run(p);
  const card=e=>`<div class="card"><b>${e.title}</b> <span class="muted">· ${App.examList(e).length} ข้อ</span><div class="row"><a class="btn" href="#/exam/run?id=${e.id}&min=${document.getElementById?'':''}60">ทำข้อสอบ</a><a class="btn sec" href="#/print/exam?id=${e.id}&ans=0">พิมพ์ข้อสอบ</a><a class="btn sec" href="#/print/exam?id=${e.id}&ans=1">พิมพ์พร้อมเฉลย</a></div></div>`;
  App.view(`<h1>ข้อสอบจำลอง</h1>
   <div class="card"><div class="row"><label>เวลา (นาที) <input id="min" type="number" value="60" min="5" max="180" style="width:80px"></label><span class="muted">ใช้กับปุ่ม "ทำข้อสอบ" ทุกชุด</span></div>
   <p class="muted">โครงสร้างตามสเปก: Reading 20 · Grammar 20 · Vocabulary 20 (ปรนัย 4 ตัวเลือก) · ชุด A/B ไม่ซ้ำข้อกัน</p></div>
   <h2>Midterm (Unit 6–7)</h2>${['midterm-A','midterm-B'].map(id=>card(App.D.E.find(e=>e.id===id))).join('')}${card({id:'random-midterm',title:'Midterm · สุ่มจากคลังข้อสอบ',sections:[{items:Array(60).fill(0).map(()=>App.D.Q[0].id)}]}).replace('พิมพ์ข้อสอบ','พิมพ์ (สุ่มใหม่)')}
   <h2>Final (Unit 8–9)</h2>${['final-A','final-B'].map(id=>card(App.D.E.find(e=>e.id===id))).join('')}${card({id:'random-final',title:'Final · สุ่มจากคลังข้อสอบ',sections:[{items:Array(60).fill(0).map(()=>App.D.Q[0].id)}]})}`);
  document.querySelectorAll('a.btn[href*="exam/run"]').forEach(a=>a.onclick=e=>{e.preventDefault();location.hash=a.getAttribute('href').split('&min=')[0]+'&min='+document.getElementById('min').value});
});
function run(p){
  const ex=App.buildExam(p.id);const items=App.examList(ex);const N=items.length;
  const ans=Array(N).fill(-1),flag=Array(N).fill(false);let cur=0;let left=(+p.min||60)*60;let tm;
  function q(){return items[cur]}
  function secOf(i){let c=0;for(const s of ex.sections){if(i<c+s.items.length)return s;c+=s.items.length}}
  function draw(){
    const x=q(),s=secOf(cur);
    const grid=items.map((_,i)=>`<button class="${ans[i]>=0?'done':''} ${i===cur?'cur':''} ${flag[i]?'flag':''}" data-i="${i}">${i+1}</button>`).join('');
    App.view(`<div class="row"><b>${App.esc(ex.title)}</b><span class="timer ${left<300?'low':''}" id="tm">${fmt(left)}</span><button class="sec" id="sub">ส่งข้อสอบ</button></div>
     <div class="muted">${s.name} · ข้อ ${cur+1}/${N} · ตอบแล้ว ${ans.filter(a=>a>=0).length}</div>
     ${x.passage?App.passageHtml(x.passage,true):''}
     <div class="q"><div class="stem"><b>${cur+1}.</b> ${App.stem(x.question)}</div>${x.options.map((o,k)=>`<button class="opt ${ans[cur]===k?'sel':''}" data-k="${k}"><b>${App.L[k]}.</b> ${App.esc(o)}</button>`).join('')}</div>
     <div class="row"><button class="sec" id="pv" ${cur?'':'disabled'}>← ก่อนหน้า</button><button class="sec" id="fg">${flag[cur]?'ยกเลิกธง':'ปักธงไว้กลับมาดู'}</button><button class="sec" id="sk">ข้าม</button><button id="nx" ${cur<N-1?'':'disabled'}>ถัดไป →</button></div>
     <div class="grid-q">${grid}</div>`);
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{ans[cur]=+b.dataset.k;draw()});
    document.querySelectorAll('.grid-q button').forEach(b=>b.onclick=()=>{cur=+b.dataset.i;draw()});
    document.getElementById('pv').onclick=()=>{cur--;draw()};document.getElementById('nx').onclick=()=>{cur++;draw()};
    document.getElementById('sk').onclick=()=>{if(cur<N-1){cur++;draw()}};
    document.getElementById('fg').onclick=()=>{flag[cur]=!flag[cur];draw()};
    document.getElementById('sub').onclick=()=>{const un=ans.filter(a=>a<0).length;if(!un||confirm(`ยังไม่ได้ตอบ ${un} ข้อ ส่งเลยหรือไม่?`))submit()};
  }
  function fmt(s){const m=Math.floor(s/60);return String(m).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
  function submit(){
    clearInterval(tm);
    const by={};let tot=0;
    items.forEach((x,i)=>{const t=x.type;by[t]=by[t]||{c:0,n:0};by[t].n++;if(ans[i]===x.answer){by[t].c++;tot++}});
    App.update(s=>{s.hist.push({t:Date.now(),label:'ข้อสอบ '+ex.title,c:tot,n:N});items.forEach((x,i)=>{if(ans[i]===x.answer)delete s.wrong[x.id];else s.wrong[x.id]=1})});
    const sum=Object.entries(by).map(([t,v])=>`<tr><td>${SEC[t]}</td><td>${v.c}/${v.n}</td><td>${Math.round(100*v.c/v.n)}%</td></tr>`).join('');
    const rev=items.map((x,i)=>{const ok=ans[i]===x.answer;return `<div class="q" style="border-color:${ok?'#9bd3ab':'#f0a8a8'}">${x.passage&&(i===0||items[i-1].passage!==x.passage)?App.passageHtml(x.passage,false):''}<div class="stem"><b>${i+1}.</b> ${App.stem(x.question)}</div>${x.options.map((o,k)=>`<div class="opt ${k===x.answer?'right':k===ans[i]?'wrong':''}"><b>${App.L[k]}.</b> ${App.esc(o)}</div>`).join('')}<div class="exp">${ans[i]<0?'<b>ไม่ได้ตอบ</b><br>':''}${App.esc(x.explanationTh)}</div></div>`}).join('');
    App.view(`<div class="card center"><h2>คะแนน ${tot}/${N} (${Math.round(100*tot/N)}%)</h2><table class="t"><tr><th>ส่วน</th><th>ถูก</th><th>%</th></tr>${sum}</table>
     <div class="row" style="justify-content:center"><a class="btn" href="#/exam">กลับ</a><a class="btn sec" href="#/print/exam?id=${p.id}&ans=1">พิมพ์เฉลย</a></div></div><h2>ทบทวนทุกข้อ</h2>
     <label><input type="checkbox" id="ow"> แสดงเฉพาะข้อที่ผิด/ไม่ตอบ</label>${rev}`);
    document.getElementById('ow').onchange=e=>document.querySelectorAll('.q').forEach((el,i)=>{el.style.display=e.target.checked&&el.style.borderColor==='rgb(155, 211, 171)'?'none':''});
  }
  tm=setInterval(()=>{left--;const t=document.getElementById('tm');if(t){t.textContent=fmt(left);t.classList.toggle('low',left<300)}if(left<=0){alert('หมดเวลา ระบบส่งข้อสอบให้อัตโนมัติ');submit()}},1000);
  App.cleanup=()=>clearInterval(tm);
  draw();
}
})();
