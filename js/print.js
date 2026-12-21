/* Print center + A4 print views */
(function(){
const KINDS={vocab:'คำศัพท์/สำนวน',grammar:'ไวยากรณ์/กับดัก',phrasal:'Phrasal verbs',irregular:'Irregular verbs'};
const E=s=>App.esc(s);
function pageStyle(title){
  let st=document.getElementById('pgstyle');if(!st){st=document.createElement('style');st.id='pgstyle';document.head.appendChild(st)}
  st.textContent=`@page{size:A4;margin:12mm 12mm 16mm 12mm;@bottom-left{content:"${title.replace(/"/g,'')}";font-size:9pt;color:#444;font-family:Sarabun,sans-serif}@bottom-right{content:"หน้า " counter(page) " / " counter(pages);font-size:9pt;color:#444;font-family:Sarabun,sans-serif}}`;
}
function show(title,html){
  pageStyle(title);document.title=title;
  document.body.classList.add('pv');
  document.getElementById('view').innerHTML='';
  let r=document.getElementById('printroot');if(!r){r=document.createElement('main');r.id='printroot';document.body.insertBefore(r,document.querySelector('.foot'))}
  r.innerHTML=`<div class="ptool noprint"><button onclick="window.print()">🖨 พิมพ์ / บันทึกเป็น PDF</button><a class="btn sec" href="#/print">← ศูนย์พิมพ์</a><span style="opacity:.85">แนะนำ: ขนาด A4, Scale 100%, ปิด Headers and footers, เปิด Background graphics</span></div><div class="pdoc">${html}</div>`;
  window.scrollTo(0,0);
  App.cleanup=()=>{document.body.classList.remove('pv');document.title='ENGL 102 · ติวสอบ Unit 6–9';};
}
App.printDoc=show;
const scopeCards=(scope,kinds)=>App.D.cards.filter(c=>kinds.includes(c.kind)&&(c.kind==='irregular'||App.inScope(c,scope)));
const nameLine='<div class="nm">ชื่อ-สกุล ____________________________ รหัสนักศึกษา ______________ วันที่ ____________</div>';
App.route('print',async(path,p)=>{
  const k=path[1];
  if(!k&&App.writingLoad)App.writingCache=await App.writingLoad().catch(()=>[]);
  if(k==='cards')return sheet(p);if(k==='cut')return cut(p);if(k==='ex')return exs(p);if(k==='exam')return exam(p);if(k==='writing')return App.writingPrint(p);
  const scope=p.scope||'all',kinds=(p.kinds||'vocab,grammar,phrasal,irregular').split(',');
  const exOpts=App.D.E.map(e=>`<option value="${e.id}">${e.title}</option>`).join('')+'<option value="random-midterm">Midterm · สุ่มใหม่</option><option value="random-final">Final · สุ่มใหม่</option>';
  App.view(`<h1>ศูนย์พิมพ์ (A4)</h1><p class="muted">ทุกหน้าพิมพ์ใช้ขนาด A4 ขอบ 12 มม. ขาวดำอ่านได้ และบันทึกเป็น PDF ได้จากหน้าต่างพิมพ์ของเบราว์เซอร์</p>
  <div class="card"><h3>1) ใบสรุปคำศัพท์ / กฎไวยากรณ์ (สองคอลัมน์)</h3><div class="row"><label>ชุด ${App.scopeSelect('s1',scope)}</label>${Object.entries(KINDS).map(([k,v])=>`<label><input type="checkbox" class="k1" value="${k}" ${kinds.includes(k)?'checked':''}> ${v}</label>`).join('')}</div><a class="btn" id="a1">เปิดหน้าพิมพ์</a></div>
  <div class="card"><h3>2) การ์ดสำหรับตัด (8 ใบ/หน้า A4)</h3><p class="muted">พิมพ์สองหน้า (duplex) เลือก "พลิกด้านยาว" (flip on long edge) หน้าหลังสลับซ้ายขวาให้ตรงกับหน้าหน้า</p><div class="row"><label>ชุด ${App.scopeSelect('s2',scope)}</label>${Object.entries(KINDS).map(([k,v])=>`<label><input type="checkbox" class="k2" value="${k}" ${kinds.includes(k)?'checked':''}> ${v}</label>`).join('')}</div><a class="btn" id="a2">เปิดหน้าพิมพ์</a></div>
  <div class="card"><h3>3) แบบฝึกหัด (ใบโจทย์ + ใบเฉลยแยกหน้า)</h3><div class="row"><label>ชุด ${App.scopeSelect('s3',scope)}</label>${['grammar','vocab','reading'].map(t=>`<label><input type="checkbox" class="k3" value="${t}" checked> ${t}</label>`).join('')}<label>เฉลย <select id="an3"><option value="0">ไม่มีเฉลย (ใบโจทย์อย่างเดียว)</option><option value="1">มีเฉลยแยกหน้าท้าย</option><option value="only">เฉพาะเฉลย</option></select></label></div><a class="btn" id="a3">เปิดหน้าพิมพ์</a></div>
  <div class="card"><h3>4) ข้อสอบจำลอง (ปก + 60 ข้อ + กระดาษคำตอบ A–D)</h3><div class="row"><label>ชุด <select id="s4">${exOpts}</select></label><label>เฉลย <select id="an4"><option value="0">ไม่มีเฉลย</option><option value="1">มีเฉลยแยกหน้าท้ายเล่ม</option></select></label></div><a class="btn" id="a4">เปิดหน้าพิมพ์</a></div>
  <div class="card"><h3>5) ใบฝึก Writing (notes + บรรทัดเขียน + ช่องคะแนน)</h3><div class="row"><label>โจทย์ <select id="s5"><option value="all">ทุกโจทย์</option>${(App.writingCache||[]).map(b=>`<option value="${b.id}">${App.esc(b.name)}</option>`).join('')}</select></label><label>ตัวอย่างคำตอบ <select id="an5"><option value="0">ไม่ใส่</option><option value="1">ใส่ท้ายหน้า</option></select></label></div><a class="btn" id="a5">เปิดหน้าพิมพ์</a></div>`);
  const chk=c=>[...document.querySelectorAll(c+':checked')].map(x=>x.value).join(',');
  const upd=()=>{
    a1.href='#/print/cards?'+App.qs({scope:s1.value,kinds:chk('.k1')});a2.href='#/print/cut?'+App.qs({scope:s2.value,kinds:chk('.k2')});
    a3.href='#/print/ex?'+App.qs({scope:s3.value,types:chk('.k3'),ans:an3.value});a4.href='#/print/exam?'+App.qs({id:s4.value,ans:an4.value});a5.href='#/print/writing?'+App.qs({id:s5.value,model:an5.value});
  };
  document.querySelectorAll('#view select,#view input').forEach(e=>e.onchange=upd);upd();
});
function sheet(p){
  const kinds=(p.kinds||'vocab,grammar,phrasal,irregular').split(',');const cs=scopeCards(p.scope||'all',kinds);
  const groups={};cs.forEach(c=>(groups[c.lesson]=groups[c.lesson]||[]).push(c));
  const order=[...App.LESSONS,'IRR'].filter(l=>groups[l]);
  const html=`<h1 class="ph">ENGL 102 · สรุปคำศัพท์และไวยากรณ์ (${App.scopeLabel(p.scope)})</h1><div class="cols2">${order.map(l=>`<h2 class="ph2">${l==='IRR'?'Irregular verbs':'Lesson '+l}</h2><table class="wt">${groups[l].map(c=>`<tr><td class="w">${E(c.front)}</td><td>${E(c.back)}${c.example?`<div class="ex">${E(c.example)}</div>`:''}</td></tr>`).join('')}</table>`).join('')}</div>`;
  show('ENGL 102 · สรุปคำศัพท์ '+App.scopeLabel(p.scope),html);
}
function cut(p){
  const kinds=(p.kinds||'vocab').split(',');const cs=scopeCards(p.scope||'all',kinds);let h='';
  for(let i=0;i<cs.length;i+=8){
    const pg=cs.slice(i,i+8);while(pg.length<8)pg.push(null);
    h+=`<div class="cutpage">${pg.map(c=>`<div class="cc">${c?`<small>${c.lesson==='IRR'?'Irregular':c.lesson}</small><div class="cw">${E(c.front)}</div>`:''}</div>`).join('')}</div>`;
    // หลัง: สลับซ้าย-ขวาในแต่ละแถว เพื่อให้ตรงเมื่อพิมพ์สองหน้าแบบพลิกด้านยาว
    const bk=[];for(let r=0;r<4;r++){bk.push(pg[r*2+1],pg[r*2])}
    h+=`<div class="cutpage back">${bk.map(c=>`<div class="cc bk">${c?`<div class="cm">${E(c.back)}</div><div class="ce">${E(c.example)}</div>`:''}</div>`).join('')}</div>`;
  }
  show('ENGL 102 · การ์ดตัด '+App.scopeLabel(p.scope),h||'<p>ไม่มีการ์ด</p>');
}
function qBlock(q,n){return `<div class="pq"><div class="ps"><b>${n}.</b> ${App.stem(q.question)}</div><div class="po">${q.options.map((o,k)=>`<span><b>${App.L[k]}.</b> ${E(o)}</span>`).join('')}</div></div>`}
function exs(p){
  const types=(p.types||'grammar,vocab,reading').split(',');const qs=App.D.Q.filter(q=>App.inScope(q,p.scope)&&types.includes(q.type));
  const ans=p.ans||'0';let h='';
  const body=()=>{let n=0,out='';
    types.forEach(t=>{const L=qs.filter(q=>q.type===t);if(!L.length)return;out+=`<h2 class="ph2">${{grammar:'Grammar',vocab:'Vocabulary',reading:'Reading'}[t]}</h2>`;
      if(t==='reading'){const ps=[...new Set(L.map(q=>q.passage))];ps.forEach(pid=>{const r=App.D.rById[pid];out+=`<div class="pass"><b>${E(r.title)}</b>${r.paragraphs.map((x,i)=>`<p><b>${i+1}.</b> ${E(x)}</p>`).join('')}</div>`;L.filter(q=>q.passage===pid).forEach(q=>out+=qBlock(q,++n))})}
      else L.forEach(q=>out+=qBlock(q,++n))});return out};
  const key=()=>{let n=0,out='<h2 class="ph2">เฉลยและคำอธิบาย</h2>';
    types.forEach(t=>qs.filter(q=>q.type===t).forEach(q=>{n++;out+=`<div class="pa"><b>${n}. ${App.L[q.answer]}. ${E(q.options[q.answer])}</b> — ${E(q.explanationTh)}</div>`}));return out};
  const head=`<h1 class="ph">แบบฝึกหัด ENGL 102 · ${App.scopeLabel(p.scope)}</h1>${nameLine}`;
  if(ans==='only')h=`<h1 class="ph">เฉลย ENGL 102 · ${App.scopeLabel(p.scope)}</h1>${key()}`;
  else h=head+body()+(ans==='1'?`<div class="brk">${key()}</div>`:'');
  show('ENGL 102 · แบบฝึกหัด '+App.scopeLabel(p.scope),h);
}
function exam(p){
  const ex=App.buildExam(p.id);const items=App.examList(ex);let n=0;
  let h=`<div class="cover"><div class="c1">ENGL 102 (001102) Fundamental English II</div><h1>${E(ex.title)}</h1>
   <p>ข้อสอบปรนัย ${items.length} ข้อ · เวลา ${ex.minutes} นาที</p>${nameLine}<div class="inst"><b>คำชี้แจง</b><ol><li>ข้อสอบมี 3 ส่วน: Reading 20 ข้อ, Grammar 20 ข้อ, Vocabulary 20 ข้อ</li><li>แต่ละข้อมีคำตอบที่ถูกที่สุดเพียงข้อเดียว ระบายวงกลมในกระดาษคำตอบหน้าสุดท้าย</li><li>ข้อสอบนี้เป็นข้อสอบจำลองสำหรับฝึก ไม่ใช่ข้อสอบจริง</li></ol></div></div>`;
  ex.sections.forEach(s=>{
    h+=`<div class="brk"><h2 class="ph2">${s.name}</h2>`;let last='';
    s.items.forEach(id=>{const q=App.D.qById[id];if(q.passage&&q.passage!==last){last=q.passage;const r=App.D.rById[q.passage];h+=`<div class="pass"><b>${E(r.title)}</b>${r.paragraphs.map((x,i)=>`<p><b>${i+1}.</b> ${E(x)}</p>`).join('')}</div>`}h+=qBlock(q,++n)});
    h+='</div>';
  });
  const col=(a,b)=>Array.from({length:b-a},(_,i)=>`<div class="br"><b>${a+i+1}</b>${'ABCD'.split('').map(c=>`<span class="bub">${c}</span>`).join('')}</div>`).join('');
  h+=`<div class="brk"><h2 class="ph2">กระดาษคำตอบ · ${E(ex.title)}</h2>${nameLine}<div class="asheet"><div>${col(0,20)}</div><div>${col(20,40)}</div><div>${col(40,60)}</div></div></div>`;
  if(p.ans==='1'){let m=0;h+=`<div class="brk"><h2 class="ph2">เฉลยและคำอธิบาย</h2>`;items.forEach(q=>{m++;h+=`<div class="pa"><b>${m}. ${App.L[q.answer]}. ${E(q.options[q.answer])}</b> — ${E(q.explanationTh)}</div>`});h+='</div>'}
  show('ENGL 102 · '+ex.title,h);
}
})();
