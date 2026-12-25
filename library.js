const TABS=[
 {id:'assistants',label:'תומכות חינוך',intro:'שיעורים לקורס תומכות חינוך',sub:'מצגות לשיעור, פאנל מרצה ודפים מלווים להדפסה.',art:['inclusion','inner-motivation','independence-steps']},
 {id:'teachers',label:'עובדי הוראה',intro:'הרצאות לעובדי הוראה ולסטודנטים לניהול מערכות חינוך',sub:'הרצאות עם סיפורים אמיתיים, מחקרים ושאלות לדיון.',art:['bruegel','socrates','lange']}];
/* תמונות מוקטנות (webp) לכרטיסים ולתמונת הפתיחה; במקום קובצי PNG של 2MB */
const THUMB={inclusion:1,return:1,'behavior-learning':1,'independence-steps':1,'social-independence':1,'inner-motivation':1,'future-trails':1,'last-lesson':1};
const thumbOf=l=>THUMB[l.id]?'assets/thumbs/'+l.id+'.webp':l.cover;
const list=document.getElementById('library'),tabbar=document.getElementById('tabs'),intro=document.querySelector('.intro'),sub=document.querySelector('.hero-sub'),art=document.getElementById('hero-art'),q=document.getElementById('q'),found=document.getElementById('found');
let ACCESS={},ADMIN=false,CURRENT=TABS[0].id;
const ruleOf=l=>ACCESS[l.id]||{};
const visible=l=>ADMIN||!ruleOf(l).hidden;
const ofTab=id=>window.LESSONS.filter(l=>(l.audience||'assistants')===id&&visible(l));
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e};
const ICON={print:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 9V3h10v6M7 17H4v-7a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v7h-3M7 14h10v7H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
 lock:'<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
 block:'<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 6l12 12" stroke="currentColor" stroke-width="2"/></svg>'};
function card(lesson,i){
 const rule=ruleOf(lesson);
 const article=el('article','lesson'+(rule.mode==='blocked'?' blocked':''));article.style.setProperty('--i',Math.min(i,12));
 const cover=el('a','cover'+(/\.svg$/.test(lesson.cover)?' is-svg':''));cover.href=lesson.url;cover.tabIndex=-1;cover.setAttribute('aria-hidden','true');
 const image=el('img');image.src=thumbOf(lesson);image.alt='';image.loading=i<3?'eager':'lazy';image.decoding='async';cover.append(image);article.append(cover);
 const copy=el('div','copy');const title=el('h2');const link=el('a','title-link',lesson.title);link.href=lesson.url;title.append(link);copy.append(title);
 const badges=[];
 if(rule.mode==='password')badges.push([ICON.lock,'נעולה בסיסמה']);
 if(rule.mode==='blocked')badges.push([ICON.block,'חסומה כרגע']);
 if(ADMIN&&rule.hidden)badges.push(['','מוסתרת מעמוד הבית']);
 if(badges.length){const b=el('p','access-badge');b.innerHTML=badges.map(([ic,t])=>ic+'<span></span>').join('<span class="dot">·</span>');b.querySelectorAll('span:not(.dot)').forEach((s,k)=>s.textContent=badges[k][1]);copy.append(b);}
 copy.append(el('p','description',lesson.description));
 /* "20 שקופיות · 3 שעות · ..." : שני הפריטים הראשונים כתגיות, השאר כשורה */
 const parts=String(lesson.details||'').split('·').map(s=>s.trim()).filter(Boolean);
 if(parts.length){const chips=el('ul','chips');parts.slice(0,2).forEach(p=>chips.append(el('li',null,p)));copy.append(chips);
  if(parts.length>2)copy.append(el('p','meta',parts.slice(2).join(' · ')));}
 const actions=el('div','actions');const start=el('a','start btn','פתיחת המצגת');start.href=lesson.url;start.setAttribute('aria-label','פתיחת המצגת: '+lesson.title);actions.append(start);
 if(lesson.worksheet&&(ADMIN||!rule.mode||rule.mode==='open')){const a=el('a','worksheet');a.href=lesson.worksheet;a.innerHTML=ICON.print+'<span>דף מלווה להדפסה</span>';actions.append(a);}
 copy.append(actions);article.append(copy);return article;
}
const buttons=TABS.map(t=>{const b=el('button');b.type='button';b.role='tab';b.id='tab-'+t.id;b.dataset.tab=t.id;b.setAttribute('aria-controls','library');
 b.innerHTML='<span></span><small></small>';b.querySelector('span').textContent=t.label;tabbar.append(b);return b;});
function counts(){buttons.forEach(b=>{b.querySelector('small').textContent=ofTab(b.dataset.tab).length})}
function paintArt(t){
 art.replaceChildren(...t.art.map((id,k)=>{const f=el('figure','art art-'+(k+1));const im=el('img');im.src='assets/thumbs/'+id+'.webp';im.alt='';im.decoding='async';f.append(im);return f}));
}
const norm=s=>String(s||'').toLowerCase().replace(/[\u0591-\u05C7]/g,'');
function render(){
 const term=norm(q.value.trim());
 const items=ofTab(CURRENT).filter(l=>!term||norm(l.title+' '+l.description+' '+l.details).includes(term));
 list.classList.remove('swap');void list.offsetWidth;list.classList.add('swap');
 list.replaceChildren(...items.map(card));
 if(!items.length){const e=el('div','empty');e.append(el('p','empty-h','לא נמצא שיעור כזה'),el('p',null,'אפשר לנסות מילה אחרת מהשם או מהתיאור.'));list.append(e)}
 found.textContent=term?(items.length?items.length+' שיעורים מתאימים':''):'';
}
function show(id,focus){counts();
 const t=TABS.find(x=>x.id===id)||TABS[0];CURRENT=t.id;
 document.body.dataset.audience=t.id;
 buttons.forEach(b=>{const on=b.dataset.tab===t.id;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&focus)b.focus();});
 list.setAttribute('aria-labelledby','tab-'+t.id);intro.textContent=t.intro;sub.textContent=t.sub;paintArt(t);
 render();
}
q.addEventListener('input',render);
buttons.forEach((b,i)=>{b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.tab);show(b.dataset.tab)};
 b.onkeydown=e=>{let j=null;if(e.key==='ArrowLeft')j=(i+1)%buttons.length;if(e.key==='ArrowRight')j=(i-1+buttons.length)%buttons.length;if(j!=null){e.preventDefault();buttons[j].click();buttons[j].focus();}};});
window.addEventListener('hashchange',()=>{const h=location.hash.slice(1);if(TABS.some(t=>t.id===h))show(h)});
document.querySelector('.hero-go').addEventListener('click',e=>{e.preventDefault();document.getElementById('toolbar').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});list.focus({preventScroll:true})});
/* מחכים להגדרות הגישה (עד 2.5 שניות) כדי שמצגות מוסתרות לא יופיעו לרגע */
let shown=false;const first=()=>{if(!shown){shown=true;show(location.hash.slice(1))}};
if(window.YossiAccess){setTimeout(first,2500);YossiAccess.loadConfig().then(async c=>{ACCESS=c.lessons||{};ADMIN=await YossiAccess.isAdmin(c).catch(()=>false)}).catch(()=>{}).finally(()=>{if(shown)show(document.body.dataset.audience);else first()})}else first();
