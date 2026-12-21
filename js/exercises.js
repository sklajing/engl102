/* Exercises: per lesson / type, instant check, retry wrong */
(function(){
const TYPES={grammar:'Grammar',vocab:'Vocabulary',reading:'Reading'};
App.passageHtml=function(pid,open){const r=App.D.rById[pid];if(!r)return '';
  return `<details class="passage" ${open?'open':''}><summary><b>บทอ่าน: ${App.esc(r.title)}</b> (กดเพื่อพับ/ขยาย)</summary>${r.paragraphs.map((t,i)=>`<p><b>${i+1}.</b> ${App.esc(t)}</p>`).join('')}</details>`};
function pick(p){
  let qs=App.D.Q.filter(q=>App.inScope(q,p.scope)&&(p.types||'grammar,vocab,reading').split(',').includes(q.type));
  if(p.mode==='wrong'){const w=App.store().wrong;qs=qs.filter(q=>w[q.id])}
  if(p.ids)qs=p.ids.split(',').map(i=>App.D.qById[i]).filter(Boolean);
  return qs;
}
function order(qs,shuffle){
  const reading=qs.filter(q=>q.type==='reading'),other=qs.filter(q=>q.type!=='reading');
  let o=shuffle?App.shuffle(other):other;
  const groups={};reading.forEach(q=>(groups[q.passage]=groups[q.passage]||[]).push(q));
  let ks=Object.keys(groups);if(shuffle)ks=App.shuffle(ks);
  return [...o,...ks.flatMap(k=>groups[k])];
}
App.route('ex',(path,p)=>{
  if(path[1]==='run')return run(p);
  const scope=p.scope||'all';const types=(p.types||'grammar,vocab,reading').split(',');
  const wcount=Object.keys(App.store().wrong).length;
  App.view(`<h1>แบบฝึกหัด</h1><div class="card">
   <div class="row"><label>Lesson ${App.scopeSelect('sc',scope)}</label></div>
   <div class="row">${Object.entries(TYPES).map(([k,v])=>`<label><input type="checkbox" class="ty" value="${k}" ${types.includes(k)?'checked':''}> ${v}</label>`).join('')}</div>
   <div class="row"><label>จำนวนข้อ <select id="n"><option value="10">10</option><option value="20">20</option><option value="30">30</option><option value="0">ทั้งหมด</option></select></label>
   <label><input type="checkbox" id="sh" checked> สลับลำดับ</label><label><input type="radio" name="md" value="all" checked> ทุกข้อ</label><label><input type="radio" name="md" value="wrong"> เฉพาะข้อที่เคยผิด (${wcount})</label></div>
   <p id="cnt" class="muted"></p>
   <div class="row"><button id="go">เริ่มทำ</button><a class="btn sec" id="pr" href="#/print">พิมพ์ใบโจทย์/เฉลย</a></div>
   <p class="muted">Reading แสดงบทอ่านพร้อมข้อ 10 ข้อต่อบท · เลือก Lesson 6A–9B หรือทั้ง Unit</p></div>`);
  const upd=()=>{const sc=document.getElementById('sc').value,ty=[...document.querySelectorAll('.ty:checked')].map(x=>x.value),md=document.querySelector('[name=md]:checked').value;
    const n=pick({scope:sc,types:ty.join(','),mode:md}).length;document.getElementById('cnt').textContent=`มีข้อสอบในชุดนี้ ${n} ข้อ`;document.getElementById('go').disabled=!n;
    document.getElementById('pr').href='#/print?'+App.qs({scope:sc,types:ty.join(',')});return {sc,ty,md}};
  document.querySelectorAll('#view select,#view input').forEach(e=>e.onchange=upd);upd();
  document.getElementById('go').onclick=()=>{const {sc,ty,md}=upd();location.hash='#/ex/run?'+App.qs({scope:sc,types:ty.join(','),mode:md,n:document.getElementById('n').value,shuffle:document.getElementById('sh').checked?1:0})};
});
function run(p){
  let qs=pick(p);const n=+p.n||0;
  if(n&&qs.length>n){qs=App.shuffle(qs).slice(0,n)}
  qs=order(qs,p.shuffle==='1');
  if(!qs.length){App.view('<div class="card">ไม่มีข้อในชุดนี้ <a href="#/ex">กลับ</a></div>');return}
  let i=0,right=0,answered=false;const wrongIds=[];
  function show(){
    const q=qs[i];answered=false;
    App.view(`<div class="row"><a class="btn sec" href="#/ex">← เลือกชุด</a><span class="muted">ข้อ ${i+1}/${qs.length} · ถูก ${right}</span></div><div class="bar"><i style="width:${100*i/qs.length}%"></i></div>
    <span class="pill">${App.esc(q.type)} · ${q.lesson}</span>
    ${q.passage?App.passageHtml(q.passage,true):''}
    <div class="q"><div class="stem">${App.stem(q.question)}</div>${q.options.map((o,k)=>`<button class="opt" data-k="${k}"><b>${App.L[k]}.</b> ${App.esc(o)}</button>`).join('')}<div id="fb"></div></div>
    <div class="row"><button id="nx" style="display:none">${i+1<qs.length?'ข้อต่อไป':'ดูผล'}</button></div>`);
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>ans(+b.dataset.k));
    document.getElementById('nx').onclick=()=>{i++;i<qs.length?show():finish()};
  }
  function ans(k){
    if(answered)return;answered=true;const q=qs[i];const ok=k===q.answer;
    document.querySelectorAll('.opt').forEach((b,j)=>{if(j===q.answer)b.classList.add('right');else if(j===k)b.classList.add('wrong');b.disabled=true});
    if(ok)right++;else wrongIds.push(q.id);
    App.update(s=>{if(ok)delete s.wrong[q.id];else s.wrong[q.id]=1});
    document.getElementById('fb').innerHTML=`<div class="exp"><b>${ok?'✓ ถูกต้อง':'✗ ยังไม่ถูก คำตอบคือ '+App.L[q.answer]+'. '+App.esc(q.options[q.answer])}</b><br>${App.esc(q.explanationTh)}</div>`;
    document.getElementById('nx').style.display='';document.getElementById('nx').focus();
  }
  function finish(){
    App.update(s=>s.hist.push({t:Date.now(),label:'แบบฝึกหัด '+App.scopeLabel(p.scope)+' · '+(p.types||'ทุกประเภท'),c:right,n:qs.length}));
    App.view(`<div class="card center"><h2>ได้ ${right}/${qs.length} (${Math.round(100*right/qs.length)}%)</h2>
     ${wrongIds.length?`<p>ผิด ${wrongIds.length} ข้อ</p><div class="row" style="justify-content:center"><a class="btn" href="#/ex/run?${App.qs({ids:wrongIds.join(','),shuffle:0})}">ทำซ้ำเฉพาะข้อที่ผิด</a>`:'<p>ถูกหมดเลย 🎉</p><div class="row" style="justify-content:center">'}
     <a class="btn sec" href="#/ex">เลือกชุดอื่น</a><a class="btn sec" href="#/ex/run?${location.hash.split('?')[1]}">ทำชุดนี้ใหม่</a></div></div>`);
  }
  show();
}
})();
