const V='engl102-v4';
const ASSETS=['./','index.html','manifest.webmanifest','icon.svg','css/style.css','css/print.css','js/app.js','js/flashcards.js','js/exercises.js','js/exam.js','js/print.js','js/writing.js','data/bundle.js','data/vocab.json','data/grammar-cards.json','data/questions.json','data/readings.json','data/exams.json','data/writing.json','fonts/sarabun-latin-400-normal.woff2','fonts/sarabun-latin-700-normal.woff2','fonts/sarabun-thai-400-normal.woff2','fonts/sarabun-thai-700-normal.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// network-first สำหรับข้อมูล (แก้ไฟล์ JSON แล้วเห็นผล) · cache-first สำหรับไฟล์อื่น
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const isData=r.url.includes('/data/');
  e.respondWith(isData?fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r))
    :caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res})));
});
