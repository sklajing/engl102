/* ENGL 102 ติวสอบ — core: data, storage, router, helpers */
const App=window.App={
  D:null, routes:{}, KEY:'engl102.v1',
  LESSONS:['6A','6B','7A','7B','8A','8B','9A','9B'],
  EXAMS:{midterm:'2027-01-18',final:'2027-03-15'},
  esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))},
  shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a},
  L:'ABCD',
  stem(s){return this.esc(s).replace(/___/g,'<span class="bl"></span>')},
  async loadData(){
    const names=['vocab','grammar-cards','questions','readings','exams'];const out={};
    for(const n of names){
      try{const r=await fetch('data/'+n+'.json',{cache:'no-cache'});if(!r.ok)throw 0;out[n]=await r.json()}
      catch(e){if(window.DATA&&window.DATA[n])out[n]=window.DATA[n];else throw new Error('โหลดข้อมูล '+n+' ไม่ได้')}
    }
    const D={cards:[...out['vocab'],...out['grammar-cards']],Q:out.questions,R:out.readings,E:out.exams};
    D.qById=Object.fromEntries(D.Q.map(q=>[q.id,q]));D.rById=Object.fromEntries(D.R.map(r=>[r.id,r]));
    D.cardById=Object.fromEntries(D.cards.map(c=>[c.id,c]));
    this.D=D;
  },
  store(){try{return Object.assign({cards:{},hist:[],wrong:{},exams:[]},JSON.parse(localStorage.getItem(this.KEY)||'{}'))}catch(e){return {cards:{},hist:[],wrong:{},exams:[]}}},
  save(s){localStorage.setItem(this.KEY,JSON.stringify(s))},
  update(fn){const s=this.store();fn(s);this.save(s)},
  parse(){
    const h=location.hash.replace(/^#\/?/,'');const [p,q]=h.split('?');
    const params={};(q||'').split('&').filter(Boolean).forEach(kv=>{const [k,v]=kv.split('=');params[decodeURIComponent(k)]=decodeURIComponent(v||'')});
    return {path:p.split('/').filter(Boolean),params};
  },
  qs(o){return Object.entries(o).filter(([k,v])=>v!==''&&v!=null).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&')},
  route(name,fn){this.routes[name]=fn},
  view(html){document.body.classList.remove('pv');document.getElementById('view').innerHTML=html;window.scrollTo(0,0)},
  async render(){
    this.cleanup&&this.cleanup();this.cleanup=null;
    const {path,params}=this.parse();const name=path[0]||'home';
    const fn=this.routes[name]||this.routes.home;
    try{await fn(path,params)}catch(e){console.error(e);this.view('<div class="card"><h2>เกิดข้อผิดพลาด</h2><p>'+this.esc(e.message)+'</p></div>')}
  },
  async start(){
    try{await this.loadData()}catch(e){document.getElementById('view').innerHTML='<div class="card"><h2>โหลดข้อมูลไม่ได้</h2><p>'+e.message+'</p><p>ถ้าเปิดไฟล์ตรง ๆ ให้เปิดผ่านเว็บ (GitHub Pages) หรือ <code>python3 -m http.server</code></p></div>';return}
    window.addEventListener('hashchange',()=>this.render());
    if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('service-worker.js').catch(()=>{});
    this.render();
  },
  tts(text){
    if(!('speechSynthesis' in window))return alert('เบราว์เซอร์นี้ไม่รองรับการอ่านออกเสียง');
    const clean=text.replace(/\(.*?\)/g,'').replace(/[→+/…]/g,' ').replace(/ – /g,', ');
    const u=new SpeechSynthesisUtterance(clean);u.lang='en-GB';
    const v=speechSynthesis.getVoices().find(v=>/en[-_]GB/i.test(v.lang));if(v)u.voice=v;u.rate=.9;
    speechSynthesis.cancel();speechSynthesis.speak(u);
  },
  scopeSelect(id,val){
    const o=['<option value="all">ทุก Unit (6–9)</option>'];
    [6,7,8,9].forEach(u=>o.push(`<option value="u${u}">Unit ${u} ทั้งหมด</option>`));
    this.LESSONS.forEach(l=>o.push(`<option value="${l}">Lesson ${l}</option>`));
    return `<select id="${id}">${o.join('').replace(`value="${val}"`,`value="${val}" selected`)}</select>`;
  },
  inScope(item,scope){
    if(!scope||scope==='all')return true;
    if(scope[0]==='u')return String(item.unit)===scope.slice(1);
    return item.lesson===scope;
  },
  daysTo(d){const t=new Date(d+'T00:00:00+07:00');return Math.ceil((t-Date.now())/864e5)},
  today(){return new Date().toISOString().slice(0,10)},
  scopeLabel(s){return !s||s==='all'?'ทุก Unit':s[0]==='u'?'Unit '+s.slice(1):'Lesson '+s},
};
App.route('home',()=>{
  const dm=App.daysTo(App.EXAMS.midterm),df=App.daysTo(App.EXAMS.final);
  const st=App.store(),nc=Object.keys(st.cards).length,wr=Object.keys(st.wrong).length;
  const cd=(d,t,date)=>`<div><div class="n">${d>0?d:(d===0?'วันนี้!':'จบแล้ว')}</div><div>${d>0?'วัน ถึงการสอบ':''} ${t}</div><small>${date}</small></div>`;
  App.view(`<h1>ติวสอบ ENGL 102 · Fundamental English II</h1>
  <div class="cd">${cd(dm,'Midterm (Unit 6–7)','18 ม.ค. 2027')}${cd(df,'Final (Unit 8–9)','15 มี.ค. 2027')}</div>
  <div class="grid" style="margin-top:14px">
   <a class="tile" href="#/cards"><b>Flashcards</b><span>${App.D.cards.length} ใบ · ทบทวนแบบ Leitner · อ่านออกเสียงได้ (ทำแล้ว ${nc} ใบ)</span></a>
   <a class="tile" href="#/ex"><b>แบบฝึกหัด</b><span>Grammar · Vocabulary · Reading ${App.D.Q.length} ข้อ พร้อมเฉลยไทย (ข้อที่เคยผิด ${wr})</span></a>
   <a class="tile" href="#/exam"><b>ข้อสอบจำลอง</b><span>Midterm / Final ชุด A, B และสุ่ม · 60 ข้อ จับเวลา</span></a>
   <a class="tile" href="#/writing"><b>Writing</b><span>บรรยายสิ่งก่อสร้าง 100–120 คำ · notes Mock 3 ชุด + ฝึกเพิ่ม · นับคำ/จับเวลา 75 นาที · ให้คะแนนตามเกณฑ์</span></a>
   <a class="tile" href="#/print"><b>พิมพ์ A4 / PDF</b><span>สรุปคำศัพท์ การ์ดตัด แบบฝึกหัด ข้อสอบ + กระดาษคำตอบ</span></a>
   <a class="tile" href="#/stats"><b>สถิติและความคืบหน้า</b><span>ดูคะแนนย้อนหลัง · Export/Import ไฟล์ JSON</span></a>
  </div>
  <div class="card"><b>ขอบเขต</b> Midterm = Unit 6–7 (6A, 6B, 7A, 7B) · Final = Unit 8–9 (8A, 8B, 9A, 9B) ตามสเปกข้อสอบของรายวิชา<br><span class="muted">ข้อสอบและบทอ่านทั้งหมดแต่งขึ้นใหม่ ไม่ใช่ข้อสอบจริง เฉลยเป็นของผู้จัดทำ ถ้าอาจารย์เฉลยต่างให้ยึดอาจารย์</span></div>`);
});
App.route('stats',()=>{
  const s=App.store();
  const rows=s.hist.slice().reverse().slice(0,60).map(h=>`<tr><td>${new Date(h.t).toLocaleString('th-TH')}</td><td>${App.esc(h.label)}</td><td>${h.c}/${h.n}</td><td>${Math.round(100*h.c/h.n)}%</td></tr>`).join('');
  const box=[1,2,3,4,5].map(b=>Object.values(s.cards).filter(c=>c.box===b).length);
  App.view(`<h1>สถิติ</h1>
  <div class="card"><b>Flashcards (กล่อง Leitner)</b><br>${box.map((n,i)=>`กล่อง ${i+1}: ${n}`).join(' · ')}<br><span class="muted">ใบที่ยังไม่เคยเปิด: ${App.D.cards.length-Object.keys(s.cards).length}</span></div>
  <div class="card"><b>ประวัติแบบฝึกหัดและข้อสอบ</b>${rows?`<table class="t"><tr><th>เวลา</th><th>รายการ</th><th>ถูก</th><th>%</th></tr>${rows}</table>`:'<p class="muted">ยังไม่มีประวัติ</p>'}</div>
  <div class="card"><b>สำรองความคืบหน้า</b><p class="muted">ข้อมูลเก็บในเบราว์เซอร์เครื่องนี้ ถ้าเปลี่ยนเครื่องให้ Export แล้ว Import</p>
   <div class="row"><button id="ex">Export (.json)</button><label class="btn sec">Import<input id="im" type="file" accept=".json" hidden></label><button class="bad" id="rs">ล้างข้อมูลทั้งหมด</button></div></div>`);
  document.getElementById('ex').onclick=()=>{const b=new Blob([JSON.stringify(App.store())],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='engl102-progress-'+App.today()+'.json';a.click()};
  document.getElementById('im').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const o=JSON.parse(t);if(!o.cards||!o.hist)throw 0;App.save(o);alert('นำเข้าแล้ว');App.render()}catch(x){alert('ไฟล์ไม่ถูกต้อง')}})};
  document.getElementById('rs').onclick=()=>{if(confirm('ลบความคืบหน้าทั้งหมด?')){localStorage.removeItem(App.KEY);App.render()}};
});
