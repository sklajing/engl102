/* Flashcards + Leitner */
(function(){
const KINDS={vocab:'คำศัพท์/สำนวน',grammar:'ไวยากรณ์/กับดัก',phrasal:'Phrasal verbs',irregular:'Irregular verbs'};
const INTERVAL=[0,0,1,3,7,14]; // วันตามกล่อง 1..5
function deck(scope,kinds,mode){
  const st=App.store(),t=App.today();
  return App.D.cards.filter(c=>kinds.includes(c.kind)&&(c.kind==='irregular'||App.inScope(c,scope))).filter(c=>{
    if(mode==='all')return true;const r=st.cards[c.id];return !r||r.due<=t;
  });
}
App.route('cards',(path,p)=>{
  if(path[1]==='study')return study(p);
  const scope=p.scope||'all',kinds=(p.kinds||'vocab,grammar,phrasal,irregular').split(',');
  App.view(`<h1>Flashcards</h1><div class="card">
   <div class="row"><label>ชุดการ์ด ${App.scopeSelect('sc',scope)}</label></div>
   <div class="row">${Object.entries(KINDS).map(([k,v])=>`<label><input type="checkbox" class="kd" value="${k}" ${kinds.includes(k)?'checked':''}> ${v}</label>`).join('')}</div>
   <div class="row"><label><input type="radio" name="md" value="due" checked> ทบทวนตามกำหนด (Leitner: ใหม่ + ถึงกำหนด)</label><label><input type="radio" name="md" value="all"> ทั้งชุด</label><label><input type="checkbox" id="sh" checked> สลับลำดับ</label></div>
   <p id="cnt" class="muted"></p>
   <div class="row"><button id="go">เริ่ม</button><a class="btn sec" id="pr" href="#/print">พิมพ์ชุดนี้</a></div>
   <p class="muted">คีย์ลัด: Space = พลิกการ์ด · ← = ยังไม่แน่น · → = จำได้ · S = อ่านออกเสียง · Irregular verbs ใช้ได้ทุกชุด</p></div>`);
  const upd=()=>{const sc=document.getElementById('sc').value,ks=[...document.querySelectorAll('.kd:checked')].map(x=>x.value),md=document.querySelector('[name=md]:checked').value;
    const n=deck(sc,ks,md).length;document.getElementById('cnt').textContent=`จำนวนการ์ดในชุดนี้: ${n} ใบ`;document.getElementById('go').disabled=!n;
    document.getElementById('pr').href='#/print?'+App.qs({scope:sc,kinds:ks.join(',')});return {sc,ks,md}};
  document.querySelectorAll('#view select,#view input').forEach(e=>e.onchange=upd);upd();
  document.getElementById('go').onclick=()=>{const {sc,ks,md}=upd();location.hash='#/cards/study?'+App.qs({scope:sc,kinds:ks.join(','),mode:md,shuffle:document.getElementById('sh').checked?1:0})};
});
function study(p){
  const kinds=(p.kinds||'vocab').split(',');let d=deck(p.scope||'all',kinds,p.mode||'due');if(p.shuffle==='1')d=App.shuffle(d);
  if(!d.length){App.view('<div class="card"><h2>ไม่มีการ์ดให้ทบทวนแล้ว 🎉</h2><p>ลองเลือก "ทั้งชุด" หรือกลับมาพรุ่งนี้</p><a class="btn" href="#/cards">กลับ</a></div>');return}
  let i=0,flipped=false,known=0,unsure=0;const total=d.length;const seenUnsure=new Set();
  function card(){
    const c=d[i];
    App.view(`<div class="row"><a class="btn sec" href="#/cards">← ชุดการ์ด</a><span class="muted">การ์ด ${i+1}/${d.length} · จำได้ ${known} · ยังไม่แน่น ${unsure}</span></div>
    <div class="bar"><i style="width:${100*i/d.length}%"></i></div>
    <div class="fc ${flipped?'flip':''}" id="fc"><div class="fc-in" id="fi">
      <div class="face"><span class="tag">${c.lesson==='IRR'?'Irregular':'Lesson '+c.lesson} · ${App.esc(KINDS[c.kind])}</span><div class="w">${App.esc(c.front)}</div><div class="muted" style="margin-top:12px">แตะเพื่อพลิก</div></div>
      <div class="face back"><div class="m">${App.esc(c.back)}</div><div class="e">${App.esc(c.example)}</div></div></div></div>
    <div class="row" style="justify-content:center"><button class="sec" id="sp">🔊 อ่านออกเสียง</button><button class="sec" id="fl">พลิก (Space)</button></div>
    <div class="row" style="justify-content:center"><button class="bad" id="un">ยังไม่แน่น (←)</button><button class="ok" id="kn">จำได้ (→)</button></div>`);
    const fc=document.getElementById('fc');
    const flip=()=>{flipped=!flipped;fc.classList.toggle('flip',flipped)};
    document.getElementById('fi').onclick=flip;document.getElementById('fl').onclick=flip;
    document.getElementById('sp').onclick=()=>App.tts(c.example&&flipped&&c.kind!=='irregular'?c.example:c.front);
    document.getElementById('kn').onclick=()=>mark(true);document.getElementById('un').onclick=()=>mark(false);
  }
  function mark(ok){
    const c=d[i],t=App.today();
    App.update(s=>{const r=s.cards[c.id]||{box:1,due:t};
      r.box=ok?Math.min(5,r.box+1):1;const dd=new Date();dd.setDate(dd.getDate()+(ok?INTERVAL[r.box]:0));r.due=dd.toISOString().slice(0,10);s.cards[c.id]=r});
    if(ok)known++;else{unsure++;if(!seenUnsure.has(c.id)){seenUnsure.add(c.id);d.push(c)}}
    i++;flipped=false;if(i>=d.length)done();else card();
  }
  function done(){
    document.removeEventListener('keydown',key);
    App.update(s=>s.hist.push({t:Date.now(),label:'Flashcards '+App.scopeLabel(p.scope),c:known,n:known+unsure}));
    App.view(`<div class="card center"><h2>จบชุดนี้แล้ว</h2><p>จำได้ ${known} ครั้ง · ยังไม่แน่น ${unsure} ครั้ง จากการ์ด ${total} ใบ</p><div class="row" style="justify-content:center"><a class="btn" href="#/cards">เลือกชุดอื่น</a><a class="btn sec" href="#/">หน้าแรก</a></div></div>`);
  }
  function key(e){
    if(!document.getElementById('fc'))return document.removeEventListener('keydown',key);
    if(e.code==='Space'){e.preventDefault();document.getElementById('fl').click()}
    else if(e.key==='ArrowRight')document.getElementById('kn').click();
    else if(e.key==='ArrowLeft')document.getElementById('un').click();
    else if(e.key==='s'||e.key==='S')document.getElementById('sp').click();
  }
  document.addEventListener('keydown',key);App.cleanup=()=>document.removeEventListener('keydown',key);
  card();
}
})();
