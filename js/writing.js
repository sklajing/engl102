/* Writing Test: เขียนบรรยายสิ่งก่อสร้าง 100–120 คำ (ตามสเปกรายวิชา) */
(function(){
const E=s=>App.esc(s);
const FIELDS=[['location','Location'],['creator','Creator(s) or Designer(s)'],['time','Time of Construction'],['purpose','Original Use/Purpose'],['famous','Famous for/as'],['hours','Opening Hours'],['fee','Entrance Fee']];
// Useful language 6 แบบของรายวิชา + รูปที่ใกล้เคียง
const PHRASES=[
 {k:'situated',ex:'It is situated in ……….',th:'ตั้งอยู่ที่ …',re:/\b(is|are|was|were)\s+(situated|located)\s+(in|on|at|near|next to)\b/i},
 {k:'by',ex:'It was designed/ built by ……….',th:'ออกแบบ/สร้างโดย … (passive: was + V3 + by)',re:/\b(was|were)\s+(designed|built|created|constructed|commissioned)(\s+and\s+(designed|built))?\s+by\b/i},
 {k:'construction',ex:'Construction began/ was completed in ……….',th:'เริ่มสร้าง / สร้างเสร็จเมื่อ …',re:/\bconstruction\s+(began|started|was\s+completed|was\s+finished)\b|\b(was|were)\s+(completed|finished)\s+in\b/i},
 {k:'famous',ex:'It is famous for ……….',th:'มีชื่อเสียงด้าน … (for + คำนาม/V-ing, as + สิ่งที่เป็น)',re:/\b(is|are|was|were)\s+(famous|well-known|known)\s+(for|as)\b/i},
 {k:'inside',ex:'When you go in/ inside, you can see ……….',th:'เมื่อเข้าไปข้างใน คุณจะเห็น …',re:/\bwhen\s+you\s+(go|get|walk|step)\s+(in|inside|up)\b|\binside,?\s+(you|visitors)\s+can\s+see\b/i},
 {k:'there',ex:'There is/ are ……….',th:'มี … (is + เอกพจน์ / are + พหูพจน์)',re:/\bthere\s+(is|are|was|were)\b/i},
];
const RUB=[
 {k:'co',name:'Content & Organization',max:3,lv:['ขาดรายละเอียดเกิน 6 จุด เรียงไม่เหมาะสม','ขาด 4–6 จุด เรียงลำดับไม่ดี','ขาด 1–3 จุด เรียงพอใช้','ครบทุกรายละเอียด เรียงดี อ่านตามง่าย']},
 {k:'gr',name:'Grammar',max:3,lv:['ผิดไวยากรณ์/เครื่องหมาย/สะกดมากเกินไป','ผิดมาก','ผิดบ้าง','ไม่ผิดหรือผิดน้อยมาก']},
 {k:'ul',name:'Useful language',max:2,lv:['ไม่ใช้ หรือใช้ผิด','ใช้ถูก 1–2 แบบ','ใช้ถูกอย่างน้อย 3–4 แบบ']},
 {k:'rs',name:'Reason(s) / Opinion(s)',max:2,lv:['ไม่บอกเหตุผลเลย','เหตุผลพอเข้าใจ/สมเหตุสมผลบางส่วน','เหตุผลชัดเจนและสมเหตุสมผล']},
];
const TEST={'จันทร์/พฤหัส':'2027-02-11','อังคาร/ศุกร์':'2027-02-12','จันทร์อย่างเดียว':'2027-02-08'};
let W=null;
async function load(){
  if(W)return W;
  try{const r=await fetch('data/writing.json',{cache:'no-cache'});if(!r.ok)throw 0;W=await r.json()}
  catch(e){if(window.DATA&&window.DATA.writing)W=window.DATA.writing;else throw new Error('โหลดข้อมูล writing ไม่ได้')}
  return W;
}
App.writingLoad=load;
const words=t=>t.trim().split(/\s+/).filter(w=>/[A-Za-z0-9À-ÿ]/.test(w)).length;
const paras=t=>t.split(/\n/).filter(l=>l.trim()).length;
function phrasesIn(t){return PHRASES.filter(p=>p.re.test(t))}
function covered(b,t){
  const ok=rs=>rs.every(r=>new RegExp(r,'i').test(t));const out=[];
  FIELDS.forEach(([f,l])=>{
    if(f==='famous')b.k.famous.forEach((g,i)=>out.push({l:'Famous for '+(i+1)+': '+b.notes.famous[i],ok:ok(g)}));
    else out.push({l:l+': '+b.notes[f],ok:ok(b.k[f])});
  });
  out.unshift({l:'Name: '+b.name,ok:new RegExp(b.name.replace(/^the\s+/i,'').split(/\s+/)[0],'i').test(t)});
  return out;
}
const reasonIn=t=>/\b(would|'d)\s+(really\s+)?(like|love)\s+to\b|\bwant\s+to\s+(visit|go|see)\b/i.test(t)&&/\bbecause\b|\bso that\b|\bas I\b/i.test(t);
function notesTable(b){
  return `<table class="t wn"><tr><th>Name of Building</th><td><b>${E(b.name)}</b></td></tr>${FIELDS.map(([f,l])=>`<tr><th>${l}</th><td>${f==='famous'?'<ul>'+b.notes.famous.map(x=>`<li>${E(x)}</li>`).join('')+'</ul>':E(b.notes[f])}</td></tr>`).join('')}<tr><th>Why would you like to visit it?</th><td><i>*student's opinion*</i></td></tr></table>`;
}
function marked(t){let h=E(t);PHRASES.forEach(p=>{h=h.replace(new RegExp(p.re.source,'gi'),m=>`<mark>${m}</mark>`)});return h}
const srcTag=b=>b.src==='mock'?'<span class="pill">Mock จากรายวิชา</span>':'<span class="pill pex">ชุดฝึกเพิ่ม (ผู้จัดทำแต่ง)</span>';

App.route('writing',async(path,p)=>{
  const B=await load();
  if(path[1]==='b')return practice(B,p);
  const st=App.store(),dr=st.writing||{};
  const dates=Object.entries(TEST).map(([k,d])=>{const n=App.daysTo(d);return `<div><div class="n">${n>0?n:(n===0?'วันนี้!':'ผ่านแล้ว')}</div><div>${n>0?'วัน · ':''}section ${k}</div><small>${new Date(d+'T00:00:00+07:00').toLocaleDateString('th-TH-u-ca-gregory',{day:'numeric',month:'short',year:'numeric'})}</small></div>`}).join('');
  const list=k=>B.filter(b=>b.src===k).map(b=>`<a class="tile" href="#/writing/b?id=${b.id}"><b>${E(b.name)}</b><span>${E(b.notes.location)} · ${E(b.notes.time)}${dr[b.id]&&dr[b.id].text?` · ร่างไว้ ${words(dr[b.id].text)} คำ`:''}</span></a>`).join('');
  App.view(`<h1>Writing Test · เขียนบรรยายสิ่งก่อสร้าง</h1>
  <div class="cd cd3">${dates}</div>
  <p class="muted">วันสอบ Writing (10%) ดูตารางของ section ตัวเอง: จันทร์/พฤหัส = 11 ก.พ. · อังคาร/ศุกร์ = 12 ก.พ. · เรียนวันจันทร์อย่างเดียว = 8 ก.พ. 2027</p>
  <div class="card"><h2 style="margin-top:0">รูปแบบข้อสอบ</h2><ul>
   <li>เขียน <b>1 ย่อหน้า 100–120 คำ</b> บรรยายสิ่งก่อสร้างที่มีชื่อเสียง สำหรับเว็บไซต์ท่องเที่ยว โดยใช้ notes ที่ให้มา</li>
   <li>เวลา <b>75 นาที</b> ห้ามใช้พจนานุกรม หนังสือเรียน และอุปกรณ์อิเล็กทรอนิกส์ · มาสายเกิน 20 นาทีไม่ให้เข้าสอบ · เลื่อนสอบไม่ได้</li>
   <li>ใช้โครงสร้างที่เรียนใน Unit 8B (passive: <i>was built / was designed by</i>)</li>
   <li>notes มีหัวข้อ: Location · Creator(s) or Designer(s) · Time of Construction · Original Use/Purpose · Famous for/as · Opening Hours · Entrance Fee · Why would you like to visit it?</li></ul></div>
  <div class="card"><h2 style="margin-top:0">เกณฑ์ให้คะแนน (10 คะแนน)</h2>
   <table class="t"><tr><th>หัวข้อ</th><th>เต็ม</th><th>ได้คะแนนเต็มเมื่อ</th></tr>${RUB.map(r=>`<tr><td>${r.name}</td><td>${r.max}</td><td>${r.lv[r.max]}</td></tr>`).join('')}</table>
   <p><b>หักคะแนน:</b> ไม่มีครึ่งคะแนน · จำนวนคำไม่ถึง 100 หรือเกิน 120 หัก 1 · เขียนเกิน 1 ย่อหน้าหัก 1 · ถ้าออกนอกเรื่องหรือไม่ใช้ notes เลย ได้ 0 ทุกหัวข้อ</p></div>
  <div class="card"><h2 style="margin-top:0">Useful language (ต้องใช้ให้ได้ 3–4 แบบขึ้นไป)</h2>
   <table class="t">${PHRASES.map(p=>`<tr><td><b>${E(p.ex)}</b></td><td>${E(p.th)}</td></tr>`).join('')}</table>
   <h3>ลำดับที่แนะนำ (เรียงตาม notes)</h3><ol>
   <li>ชื่อ + ที่ตั้ง: <i>The Colosseum is situated in Rome, Italy.</i></li>
   <li>ผู้สร้าง/ผู้ออกแบบ: <i>It was built by …</i> (ใช้ was + V3 + by)</li>
   <li>ช่วงเวลาที่สร้าง: <i>Construction began in 72 AD and was completed in 80 AD.</i> · <i>in the late 18th century</i></li>
   <li>จุดประสงค์เดิม: <i>It was originally a theater where … / It was originally built to …</i></li>
   <li>มีชื่อเสียงด้าน (ใส่ให้ครบทุกข้อใน notes): <i>It is famous for … It is also … There are …</i></li>
   <li>สิ่งที่เห็นข้างใน: <i>When you go inside, you can see …</i></li>
   <li>เวลาเปิด + ค่าเข้า: <i>It is open from 8:30 a.m. to 7:00 p.m., and the entrance fee is 20 US dollars.</i></li>
   <li>เหตุผลที่อยากไป: <i>I would like to visit it because …</i></li></ol>
   <h3>จุดที่มักผิด</h3><ul>
   <li><s>It was build</s> → It was <b>built</b> · <s>It built in 1889</s> → It <b>was</b> built in 1889</li>
   <li><s>It is famous of</s> → famous <b>for</b> + คำนาม/V-ing · famous <b>as</b> + สิ่งที่เป็น</li>
   <li><s>There is many towers</s> → There <b>are</b> many towers</li>
   <li>ปี/ศตวรรษใช้ <b>in</b> (in 1653, in the late 18th century) · ช่วงเวลา <b>from … to …</b></li>
   <li>เขียนติดกันเป็นย่อหน้าเดียว อย่าขึ้นบรรทัดใหม่ และอย่าลอก notes เป็นข้อ ๆ</li></ul></div>
  <h2>โจทย์ Mock จากรายวิชา</h2><div class="grid">${list('mock')}</div>
  <h2>ชุดฝึกเพิ่ม (ผู้จัดทำแต่ง)</h2><p class="muted">notes ชุดนี้ผู้จัดทำเรียบเรียงเอง เวลาเปิดและค่าเข้าเป็นตัวเลขสมมติไว้ฝึกเขียน ไม่ใช่ข้อมูลจริง</p><div class="grid">${list('extra')}</div>
  <div class="row" style="margin-top:12px"><a class="btn sec" href="#/print">พิมพ์ใบฝึกเขียน (ศูนย์พิมพ์)</a></div>`);
});

function practice(B,p){
  const b=B.find(x=>x.id===p.id)||B[0];
  const st=App.store();const d=(st.writing||{})[b.id]||{};
  App.view(`<div class="row"><a class="btn sec" href="#/writing">← Writing</a>${srcTag(b)}<span class="timer" id="tm">75:00</span><button class="sec" id="ts">เริ่มจับเวลา 75 นาที</button></div>
  <h1>${E(b.name)}</h1>
  <p class="muted">Write a paragraph of 100-120 words about a famous building for a tourism website, using the notes given.</p>
  ${notesTable(b)}
  <div class="card"><label for="wt" style="display:block;margin:0 0 6px"><b>เขียนคำตอบ (1 ย่อหน้า)</b></label>
   <textarea id="wt" rows="10" spellcheck="false" placeholder="${E(b.name)} is situated in …">${E(d.text||'')}</textarea>
   <div class="row" id="ws"></div>
   <div id="wchk"></div>
   <div class="row"><button class="sec" id="clr">ล้างคำตอบ</button><a class="btn sec" href="#/print/writing?${App.qs({id:b.id,model:0})}">พิมพ์ใบฝึก</a><a class="btn sec" href="#/print/writing?${App.qs({id:b.id,model:1})}">พิมพ์พร้อมตัวอย่าง</a></div>
   <p class="muted">ร่างคำตอบบันทึกอัตโนมัติในเบราว์เซอร์นี้ · การตรวจด้านบนเป็นการตรวจคร่าว ๆ ด้วยคำสำคัญ ไม่ได้ตรวจไวยากรณ์</p></div>
  <div class="card"><h2 style="margin-top:0">ให้คะแนนตัวเอง (ตามเกณฑ์รายวิชา)</h2>
   ${RUB.map(r=>`<div class="row"><label for="r-${r.k}" style="min-width:220px">${r.name} (${r.max})</label><select id="r-${r.k}"><option value="">เลือกคะแนน</option>${r.lv.map((t,i)=>`<option value="${i}">${i} · ${t}</option>`).join('')}</select></div>`).join('')}
   <div class="row"><label><input type="checkbox" id="r-off"> ออกนอกเรื่อง / ไม่ใช้ notes เลย (0 ทุกหัวข้อ)</label></div>
   <p id="rsum" class="exp"></p><button id="rsv">บันทึกคะแนนลงสถิติ</button></div>
  <div class="card"><button class="sec" id="shm">ดูตัวอย่างคำตอบ</button><div id="mdl" hidden>
   <p class="muted">ตัวอย่างโดยผู้จัดทำ ไม่ใช่เฉลยของอาจารย์ · ${b.words} คำ · ไฮไลต์ = useful language</p><p class="passage">${marked(b.model)}</p></div></div>`);
  const ta=document.getElementById('wt');let left=75*60,tm=null;
  const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
  function check(){
    const t=ta.value,n=words(t),pg=paras(t),ph=phrasesIn(t),cv=covered(b,t),miss=cv.filter(c=>!c.ok),rs=reasonIn(t);
    const wOk=n>=100&&n<=120;
    document.getElementById('ws').innerHTML=`<span class="chip ${wOk?'ok':'bad'}">${n} คำ ${n<100?'(ขาดอีก '+(100-n)+')':n>120?'(เกิน '+(n-120)+')':'✓'}</span><span class="chip ${pg<=1?'ok':'bad'}">${pg||0} ย่อหน้า${pg>1?' (ต้องเหลือ 1)':''}</span><span class="chip ${ph.length>=3?'ok':'bad'}">useful language ${ph.length}/6</span><span class="chip ${rs?'ok':'bad'}">เหตุผลที่อยากไป ${rs?'✓':'ยังไม่เจอ'}</span><span class="chip ${miss.length?'bad':'ok'}">รายละเอียดครบ ${cv.length-miss.length}/${cv.length}</span>`;
    document.getElementById('wchk').innerHTML=t.trim()?`<details class="wd"><summary>ดูรายการที่ตรวจ</summary><div class="cols2w"><div><b>Useful language</b><ul>${PHRASES.map(p=>`<li class="${ph.includes(p)?'y':'n'}">${E(p.ex)}</li>`).join('')}</ul></div><div><b>รายละเอียดจาก notes</b><ul>${cv.map(c=>`<li class="${c.ok?'y':'n'}">${E(c.l)}</li>`).join('')}</ul></div></div></details>`:'';
    App.update(s=>{s.writing=s.writing||{};s.writing[b.id]={text:t,t:Date.now()}});
    score();
  }
  function score(){
    const t=ta.value,n=words(t),pg=paras(t),off=document.getElementById('r-off').checked;
    const selections=RUB.map(r=>document.getElementById('r-'+r.k).value);
    const ready=n>0 && (off || selections.every(value=>value!==''));
    document.getElementById('rsv').disabled=!ready;
    if(!ready){
      document.getElementById('rsum').textContent=n?'เลือกคะแนนให้ครบทุกหัวข้อ':'เขียนคำตอบก่อนประเมินคะแนน';
      return null;
    }
    let tot=off?0:selections.reduce((sum,value)=>sum+Number(value),0);
    const ded=[];
    if(!off){if(n<100||n>120){tot--;ded.push('จำนวนคำ '+n+' (−1)')}if(pg>1){tot--;ded.push(pg+' ย่อหน้า (−1)')}}
    tot=Math.max(0,tot);
    document.getElementById('rsum').innerHTML=`<b>รวม ${tot}/10</b>${ded.length?' · หัก: '+ded.join(', '):''}${off?' · ออกนอกเรื่อง = 0':''}`;return tot;
  }
  ta.oninput=check;document.querySelectorAll('[id^=r-]').forEach(e=>e.onchange=score);
  document.getElementById('clr').onclick=()=>{ta.value='';check()};
  document.getElementById('shm').onclick=e=>{const m=document.getElementById('mdl');m.hidden=!m.hidden;e.target.textContent=m.hidden?'ดูตัวอย่างคำตอบ':'ซ่อนตัวอย่างคำตอบ'};
  document.getElementById('rsv').onclick=e=>{const tot=score();if(tot===null)return;App.update(s=>s.hist.push({t:Date.now(),label:'Writing '+b.name+' ('+words(ta.value)+' คำ)',c:tot,n:10}));e.target.textContent='บันทึกแล้ว ✓'};
  document.getElementById('ts').onclick=e=>{
    if(tm){clearInterval(tm);tm=null;e.target.textContent='จับเวลาต่อ';return}
    e.target.textContent='หยุดเวลา';
    tm=setInterval(()=>{left--;const el=document.getElementById('tm');if(!el)return clearInterval(tm);el.textContent=fmt(Math.max(0,left));el.classList.toggle('low',left<600);if(left<=0){clearInterval(tm);tm=null;el.textContent='หมดเวลา'}},1000);
  };
  App.cleanup=()=>clearInterval(tm);
  check();
}

/* ใบฝึกเขียน A4 รูปแบบเดียวกับข้อสอบ */
App.writingPrint=async function(p){
  const B=await load();const ids=p.id==='all'?B.map(b=>b.id):[p.id];
  const h=ids.map((id,i)=>{const b=B.find(x=>x.id===id);if(!b)return '';
    return `<div class="${i?'brk':''}"><h1 class="ph">001102 Mock Writing Test · ${E(b.name)}</h1>
    <div class="nm">Name: ____________________________ Student ID: ______________ Section: _____ No: ____</div>
    <p class="pa"><b>Instructions:</b> Write a paragraph of 100-120 words about a famous building for a tourism website, using the notes given. (75 minutes)</p>
    ${notesTable(b)}${b.src!=='mock'?'<p class="pa">* notes ชุดฝึกเพิ่ม ผู้จัดทำแต่ง เวลาเปิด/ค่าเข้าเป็นตัวเลขสมมติ</p>':''}
    <div class="wlines">${'<div></div>'.repeat(12)}</div>
    <table class="t wscore"><tr>${RUB.map(r=>`<td>${r.name.split(' /')[0]} (${r.max}): ____</td>`).join('')}<td><b>Total (10): ____</b></td></tr></table>
    ${p.model==='1'?`<div class="pass"><b>ตัวอย่างคำตอบ (${b.words} คำ)</b> — ตัวอย่างโดยผู้จัดทำ ไม่ใช่เฉลยของอาจารย์<p>${marked(b.model)}</p></div>`:''}</div>`}).join('');
  App.printDoc('ENGL 102 · Writing '+(p.id==='all'?'ทุกโจทย์':(B.find(x=>x.id===p.id)||{}).name||''),h);
};
})();
