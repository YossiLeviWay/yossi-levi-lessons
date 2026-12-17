/* סימניות ו"איפה עצרתי" – קובץ משותף לעמוד הבית ולכל המצגות.
   הנתונים נשמרים בדפדפן הזה בלבד (localStorage). גיבוי/שחזור מעמוד הבית. */
(()=>{'use strict';
const KEY='yossi-bookmarks-v1',LAST='yossi-bookmarks-last-group',VISIT='yossi-bookmarks-visit:';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function load(){try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');return Array.isArray(d.items)?d.items.filter(x=>x&&x.id&&x.lesson&&x.slide):[]}catch{return[]}}
function save(items){try{localStorage.setItem(KEY,JSON.stringify({v:1,items}));return true}catch{return false}}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const DAY=864e5;
function ago(iso){const t=new Date(iso),now=new Date(),d=Math.round((new Date(now.toDateString())-new Date(t.toDateString()))/DAY);
 if(d<=0)return'היום';if(d===1)return'אתמול';if(d===2)return'שלשום';if(d<7)return'לפני '+d+' ימים';if(d<14)return'לפני שבוע';if(d<31)return'לפני '+Math.round(d/7)+' שבועות';return'לפני '+Math.round(d/30)+' חודשים'}
function dateLabel(iso){const t=new Date(iso);return t.toLocaleDateString('he-IL',{weekday:'long',day:'numeric',month:'numeric'})}
function ranges(nums){const a=[...new Set(nums)].sort((x,y)=>x-y),out=[];for(const n of a){const r=out[out.length-1];if(r&&n===r[1]+1)r[1]=n;else out.push([n,n])}return out.map(([a,b])=>a===b?String(a):a+'–'+b).join(', ')}
const groupName=g=>g&&g.trim()?g.trim():'ללא קבוצה';

/* ---------- בתוך מצגת ---------- */
function lessonMode(){
 const m=location.pathname.match(/\/lessons\/([^/]+)\//);if(!m)return;const lesson=m[1];
 const full=document.getElementById('full');if(!full)return;
 const slides=[...document.querySelectorAll('.slide')].length?[...document.querySelectorAll('.slide')]:[...document.querySelectorAll('.page')];if(!slides.length)return;
 const lessonTitle=(document.title||lesson).split('|')[0].trim();
 const cur=()=>{const i=slides.findIndex(s=>s.classList.contains('active'));return i<0?0:i};
 const titleOf=i=>{const d=window.YOSSI_DECK&&window.YOSSI_DECK.slides&&window.YOSSI_DECK.slides[i];if(d&&d.title)return d.title;const h=slides[i]&&slides[i].querySelector('h1,h2,.title');return h?h.textContent.replace(/\s+/g,' ').trim().slice(0,90):'שקופית '+(i+1)};
 // מעקב אחרי השקופיות שהוצגו בשיעור הזה (נמחק אחרי 10 שעות)
 const vk=VISIT+lesson;let visit;try{visit=JSON.parse(sessionStorage.getItem(vk)||'null')}catch{}
 if(!visit||Date.now()-visit.start>10*36e5)visit={start:Date.now(),seen:[]};
 let lastSeen=-1;const mark=()=>{const n=cur()+1;if(n===lastSeen)return;lastSeen=n;if(!visit.seen.includes(n)){visit.seen.push(n);try{sessionStorage.setItem(vk,JSON.stringify(visit))}catch{}}paintBtn()};
 new MutationObserver(()=>mark()).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});

 // מעבר לשקופית: קודם דרך הכתובת, ואם המצגת לא מגיבה – בלחיצות קדימה/אחורה
 function go(n){const t=Math.max(0,Math.min(slides.length-1,n-1));if(location.hash!=='#slide-'+(t+1))location.hash='#slide-'+(t+1);
  setTimeout(()=>{let guard=300;while(cur()!==t&&guard--){const b=document.getElementById(cur()<t?'next':'prev');if(!b||b.disabled)break;const before=cur();b.click();if(cur()===before&&guard<250)break}},60)}

 const btn=document.createElement('button');btn.type='button';btn.id='bm-open';btn.setAttribute('aria-haspopup','dialog');btn.title='סימניה: איפה עצרתי, ושקופיות לחזרה';
 btn.innerHTML='<span aria-hidden="true">🔖</span> סימניה';full.parentNode.insertBefore(btn,full);
 function paintBtn(){const n=cur()+1,has=load().some(x=>x.lesson===lesson&&x.slide===n);btn.classList.toggle('bm-on',has);btn.setAttribute('aria-label',has?'סימניה (יש סימניה בשקופית הזו)':'סימניה')}

 const dlg=document.createElement('dialog');dlg.className='bm-dialog';dlg.setAttribute('aria-labelledby','bm-h');dlg.dir='rtl';document.body.append(dlg);
 function groups(){return[...new Set(load().map(x=>x.group).filter(Boolean))]}
 function render(){
  const n=cur()+1,items=load().filter(x=>x.lesson===lesson).sort((a,b)=>b.created.localeCompare(a.created));
  const last=(()=>{try{return localStorage.getItem(LAST)||''}catch{return''}})();
  const seen=visit.seen.filter(x=>x<=slides.length);
  dlg.innerHTML='<form method="dialog" class="bm-form"><h2 id="bm-h">🔖 סימניה · שקופית '+n+' מתוך '+slides.length+'</h2><p class="bm-sub">'+esc(titleOf(n-1))+'</p>'+
  '<label for="bm-group">קורס / קבוצה</label><input id="bm-group" list="bm-groups" maxlength="60" autocomplete="off" placeholder="למשל: תומכות חינוך חיפה, קבוצה ב" value="'+esc(last)+'"><datalist id="bm-groups">'+groups().map(g=>'<option value="'+esc(g)+'">').join('')+'</datalist>'+
  '<label for="bm-note">הערה לעצמי <small>(רשות)</small></label><textarea id="bm-note" rows="2" maxlength="400" placeholder="למשל: לא הספקנו את המשימה בקבוצות. לפתוח בחזרה על המושגים."></textarea>'+
  '<p class="bm-seen">'+(seen.length?'בשיעור הזה הוצגו שקופיות '+ranges(seen)+'. הן יישמרו כ״חומר לחזרה״.':'')+'</p>'+
  '<div class="bm-actions"><button type="button" class="bm-primary" data-act="stop">📍 עצרתי כאן</button><button type="button" data-act="mark">⭐ לסמן את השקופית לחזרה</button><button value="close" class="bm-close">סגירה</button></div><p class="bm-status" role="status"></p>'+
  (items.length?'<h3>הסימניות במצגת הזו</h3><ul class="bm-list">'+items.map(x=>'<li><button type="button" class="bm-go" data-go="'+x.slide+'"><b>'+(x.kind==='stop'?'📍 עצרתי':'⭐ לחזרה')+' · שקופית '+x.slide+'</b> '+esc(x.slideTitle)+'<small>'+esc(groupName(x.group))+' · '+ago(x.created)+'</small>'+(x.note?'<small class="bm-note">'+esc(x.note)+'</small>':'')+'</button><button type="button" class="bm-del" data-del="'+x.id+'" aria-label="מחיקת הסימניה">✕</button></li>').join('')+'</ul>':'')+
  '<p class="bm-foot">כל הסימניות מופיעות גם בעמוד הבית, תחת ״איפה עצרתי?״. הן נשמרות בדפדפן הזה בלבד.</p></form>';
 }
 dlg.addEventListener('click',ev=>{
  const a=ev.target.closest('[data-act]'),g=ev.target.closest('[data-go]'),d=ev.target.closest('[data-del]');
  if(a){const n=cur()+1,group=dlg.querySelector('#bm-group').value.trim(),note=dlg.querySelector('#bm-note').value.trim();
   const item={id:uid(),kind:a.dataset.act,lesson,lessonTitle,slide:n,total:slides.length,slideTitle:titleOf(n-1),group,note,created:new Date().toISOString()};
   if(item.kind==='stop'){const seen=visit.seen.filter(x=>x<=slides.length);item.covered=seen.map(s=>({slide:s,title:titleOf(s-1)})).sort((x,y)=>x.slide-y.slide)}
   let items=load();if(item.kind==='mark')items=items.filter(x=>!(x.kind==='mark'&&x.lesson===lesson&&x.slide===n&&x.group===group));
   items.push(item);const ok=save(items);try{if(group)localStorage.setItem(LAST,group)}catch{}
   render();dlg.querySelector('.bm-status').textContent=ok?(item.kind==='stop'?'נשמר: עצרתי בשקופית '+n+'.':'השקופית סומנה לחזרה.'):'לא הצלחתי לשמור בדפדפן הזה.';paintBtn();}
  if(g){dlg.close();go(Number(g.dataset.go))}
  if(d){save(load().filter(x=>x.id!==d.dataset.del));render();paintBtn()}
 });
 dlg.addEventListener('keydown',ev=>ev.stopPropagation());
 btn.onclick=()=>{document.querySelectorAll('dialog[open]').forEach(x=>x!==dlg&&x.close());render();dlg.showModal();dlg.querySelector('#bm-group').focus()};

 // הודעה בפתיחה: "בפעם הקודמת עצרתי כאן"
 setTimeout(()=>{
  const nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0]||{}).name||location.href;
  const hash=nav.match(/#slide-(\d+)$/);
  if(hash&&cur()!==Number(hash[1])-1)go(Number(hash[1]));
  mark();
  if(hash)return;
  const stop=load().filter(x=>x.lesson===lesson&&x.kind==='stop').sort((a,b)=>b.created.localeCompare(a.created))[0];if(!stop)return;
  const t=document.createElement('div');t.className='bm-toast';t.setAttribute('role','status');
  t.innerHTML='<span>📍 בפעם הקודמת עצרתי בשקופית <b>'+stop.slide+'</b>: '+esc(stop.slideTitle)+' <small>('+esc(groupName(stop.group))+', '+ago(stop.created)+')</small></span><button type="button" data-t="go">להמשיך משם</button><button type="button" data-t="x" aria-label="סגירה">✕</button>';
  document.body.append(t);const kill=()=>{t.classList.add('bm-out');setTimeout(()=>t.remove(),400)};
  t.onclick=ev=>{const b=ev.target.closest('[data-t]');if(!b)return;if(b.dataset.t==='go')go(stop.slide);kill()};setTimeout(kill,15000);
 },350);
}

/* ---------- עמוד הבית ---------- */
function homeMode(){
 const lib=document.getElementById('library');if(!lib||!window.LESSONS)return;
 const box=document.createElement('section');box.id='bookmarks';box.className='bm-home';box.setAttribute('aria-labelledby','bm-home-h');
 const tabs=document.getElementById('toolbar')||document.getElementById('tabs');tabs.parentNode.insertBefore(box,tabs);
 const meta=id=>window.LESSONS.find(l=>l.id===id);
 const open=new Set();
 function paint(){
  const items=load().sort((a,b)=>b.created.localeCompare(a.created));
  if(!items.length){box.innerHTML='<h2 id="bm-home-h">📍 איפה עצרתי?</h2><p class="bm-empty">עוד אין סימניות. בתוך מצגת לוחצים על <b>🔖 סימניה</b> בסרגל, ובוחרים ״עצרתי כאן״ או ״לסמן לחזרה״. הסימניה תופיע כאן.</p>'+tools();return}
  const byGroup=new Map();for(const x of items){const g=groupName(x.group);if(!byGroup.has(g))byGroup.set(g,[]);byGroup.get(g).push(x)}
  box.innerHTML='<h2 id="bm-home-h">📍 איפה עצרתי?</h2><div class="bm-cards">'+[...byGroup].map(([g,list])=>{
   const stops=list.filter(x=>x.kind==='stop'),stop=stops[0],marks=list.filter(x=>x.kind==='mark');
   const L=stop&&meta(stop.lesson),url=s=>(meta(s.lesson)?.url||('lessons/'+s.lesson+'/'))+'#slide-'+s.slide;
   const k=encodeURIComponent(g);
   let h='<article class="bm-card"><h3>'+esc(g)+'</h3>';
   if(stop){const pct=Math.round(stop.slide/stop.total*100);
    h+='<p class="bm-lesson">'+esc(L?L.title:stop.lessonTitle)+'</p><p class="bm-where">עצרתי בשקופית <b>'+stop.slide+'</b> מתוך '+stop.total+': «'+esc(stop.slideTitle)+'»</p>'+
    '<div class="bm-bar" role="img" aria-label="התקדמות '+pct+' אחוז במצגת"><i style="width:'+pct+'%"></i></div>'+
    '<p class="bm-when">'+ago(stop.created)+' · '+dateLabel(stop.created)+'</p>'+(stop.note?'<p class="bm-note">📝 '+esc(stop.note)+'</p>':'')+
    '<div class="bm-act"><a class="start" href="'+esc(url(stop))+'">להמשיך מכאן</a>'+((stop.covered&&stop.covered.length)||marks.length?'<button type="button" class="bm-toggle" data-open="r:'+k+'" aria-expanded="'+open.has('r:'+k)+'">חזרה על השיעור הקודם</button>':'')+(stops.length>1?'<button type="button" class="bm-toggle" data-open="h:'+k+'" aria-expanded="'+open.has('h:'+k)+'">מהלך הקורס ('+stops.length+')</button>':'')+'</div>';
    if(open.has('r:'+k)){const cov=stop.covered||[];
     h+='<div class="bm-review"><h4>בפעם הקודמת עברנו על:</h4>'+(cov.length?'<ol>'+cov.map(c=>'<li><a href="'+esc((L?.url||'lessons/'+stop.lesson+'/')+'#slide-'+c.slide)+'">'+c.slide+'. '+esc(c.title)+'</a></li>').join('')+'</ol>':'<p>לא נשמרה רשימת שקופיות לשיעור הזה.</p>')+
     (marks.length?'<h4>⭐ סימנתי לחזרה:</h4><ul>'+marks.map(m=>'<li><a href="'+esc(url(m))+'">'+esc(meta(m.lesson)?.title||m.lessonTitle)+' · שקופית '+m.slide+': '+esc(m.slideTitle)+'</a>'+(m.note?' <small>'+esc(m.note)+'</small>':'')+' <button type="button" class="bm-del" data-del="'+m.id+'" aria-label="מחיקת הסימניה">✕</button></li>').join('')+'</ul>':'')+'</div>'}
    if(open.has('h:'+k))h+='<div class="bm-review"><h4>מהלך הקורס</h4><ol class="bm-hist">'+stops.map(s=>'<li><a href="'+esc(url(s))+'">'+dateLabel(s.created)+' · '+esc(meta(s.lesson)?.title||s.lessonTitle)+' · עד שקופית '+s.slide+(s.covered&&s.covered.length?' (הוצגו '+ranges(s.covered.map(c=>c.slide))+')':'')+'</a>'+(s.note?' <small>'+esc(s.note)+'</small>':'')+' <button type="button" class="bm-del" data-del="'+s.id+'" aria-label="מחיקת הרשומה">✕</button></li>').join('')+'</ol></div>';
   }else{h+='<p class="bm-where">עוד לא סימנתי איפה עצרתי בקבוצה הזו.</p>'+(marks.length?'<div class="bm-review"><h4>⭐ סימנתי לחזרה:</h4><ul>'+marks.map(m=>'<li><a href="'+esc(url(m))+'">'+esc(meta(m.lesson)?.title||m.lessonTitle)+' · שקופית '+m.slide+': '+esc(m.slideTitle)+'</a> <button type="button" class="bm-del" data-del="'+m.id+'" aria-label="מחיקת הסימניה">✕</button></li>').join('')+'</ul></div>':'')}
   return h+'</article>'}).join('')+'</div>'+tools();
 }
 function tools(){return'<details class="bm-tools"><summary>גיבוי והעברה למחשב אחר</summary><p>הסימניות נשמרות רק בדפדפן הזה. כדי להעביר אותן למחשב אחר: שומרים קובץ גיבוי כאן, ופותחים אותו בעמוד הבית במחשב השני.</p><button type="button" data-x="export">שמירת קובץ גיבוי</button> <label class="bm-import">פתיחת קובץ גיבוי<input type="file" accept=".json,application/json" data-x="import"></label><span class="bm-msg" role="status"></span></details>'}
 box.addEventListener('click',ev=>{
  const t=ev.target.closest('[data-open]'),d=ev.target.closest('[data-del]'),x=ev.target.closest('[data-x="export"]');
  if(t){const k=t.dataset.open;open.has(k)?open.delete(k):open.add(k);paint();box.querySelector('[data-open="'+CSS.escape(t.dataset.open)+'"]')?.focus();paintCards()}
  if(d){save(load().filter(i=>i.id!==d.dataset.del));paint();paintCards()}
  if(x){const blob=new Blob([JSON.stringify({v:1,items:load()},null,1)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='yossi-bookmarks-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
 });
 box.addEventListener('change',ev=>{const f=ev.target.closest('[data-x="import"]');if(!f||!f.files[0])return;f.files[0].text().then(txt=>{const inc=JSON.parse(txt).items;if(!Array.isArray(inc))throw 0;const have=load(),ids=new Set(have.map(i=>i.id));const add=inc.filter(i=>i&&i.id&&i.lesson&&i.slide&&!ids.has(i.id));save(have.concat(add));paint();paintCards();box.querySelector('.bm-tools').open=true;box.querySelector('.bm-msg').textContent='נוספו '+add.length+' סימניות.'}).catch(()=>{box.querySelector('.bm-msg').textContent='הקובץ לא נקרא. צריך לבחור קובץ גיבוי של הסימניות.'})});
 // תגית על כרטיס המצגת
 function paintCards(){const items=load();lib.querySelectorAll('.lesson').forEach(card=>{card.querySelector('.bm-badges')?.remove();const href=card.querySelector('a.start')?.getAttribute('href');const L=window.LESSONS.find(l=>l.url===href);if(!L)return;
  const mine=items.filter(i=>i.lesson===L.id);if(!mine.length)return;
  const lastStop=new Map();for(const s of mine.filter(i=>i.kind==='stop').sort((a,b)=>a.created.localeCompare(b.created)))lastStop.set(groupName(s.group),s);
  const marks=mine.filter(i=>i.kind==='mark').length;
  const div=document.createElement('div');div.className='bm-badges';
  div.innerHTML=[...lastStop.values()].map(s=>'<a class="bm-badge" href="'+esc(L.url+'#slide-'+s.slide)+'">📍 '+esc(groupName(s.group))+': עצרתי בשקופית '+s.slide+'</a>').join('')+(marks?'<span class="bm-badge bm-star">⭐ '+marks+' לחזרה</span>':'');
  card.querySelector('.copy h2').after(div)})}
 new MutationObserver(paintCards).observe(lib,{childList:true});
 window.addEventListener('storage',e=>{if(e.key===KEY){paint();paintCards()}});
 paint();paintCards();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{homeMode();lessonMode()});else{homeMode();lessonMode()}
})();
