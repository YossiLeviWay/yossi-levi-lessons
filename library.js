const TABS=[{id:'assistants',label:'תומכות חינוך',intro:'שיעורים לקורס תומכות חינוך'},{id:'teachers',label:'עובדי הוראה',intro:'הרצאות לעובדי הוראה ולסטודנטים לניהול מערכות חינוך'}];
const list=document.getElementById('library'),tabbar=document.getElementById('tabs'),intro=document.querySelector('.intro');
let ACCESS={},ADMIN=false;
const ruleOf=l=>ACCESS[l.id]||{};
const visible=l=>ADMIN||!ruleOf(l).hidden;
function card(lesson){
 const rule=ruleOf(lesson);
 const article=document.createElement('article');article.className='lesson'+(rule.mode==='blocked'?' blocked':'');
 const cover=document.createElement('a');cover.href=lesson.url;cover.className='cover';cover.setAttribute('aria-label','פתיחת '+lesson.title);
 const image=document.createElement('img');image.src=lesson.cover;image.alt='';image.loading='lazy';cover.append(image);article.append(cover);
 const copy=document.createElement('div');copy.className='copy';const title=document.createElement('h2');title.textContent=lesson.title;copy.append(title);
 const badge=rule.mode==='password'?'🔒 נעולה בסיסמה':rule.mode==='blocked'?'⛔ חסומה כרגע':'';
 if(badge||(ADMIN&&rule.hidden)){const b=document.createElement('p');b.className='access-badge';b.textContent=[badge,ADMIN&&rule.hidden?'מוסתרת מעמוד הבית':''].filter(Boolean).join(' · ');copy.append(b);}
 for(const [key,cls] of [['description','description'],['details','meta']]){const p=document.createElement('p');p.className=cls;p.textContent=lesson[key];copy.append(p);}
 const actions=document.createElement('div');actions.className='actions';const start=document.createElement('a');start.href=lesson.url;start.className='start';start.textContent='פתיחת המצגת';actions.append(start);
 if(lesson.worksheet&&(ADMIN||!rule.mode||rule.mode==='open')){const a=document.createElement('a');a.href=lesson.worksheet;a.className='worksheet';a.textContent='דף מלווה להדפסה';actions.append(a);}
 copy.append(actions);article.append(copy);return article;
}
const buttons=TABS.map(t=>{const b=document.createElement('button');b.type='button';b.role='tab';b.id='tab-'+t.id;b.dataset.tab=t.id;b.setAttribute('aria-controls','library');
 b.innerHTML='<span></span> <small></small>';b.querySelector('span').textContent=t.label;tabbar.append(b);return b;});
function counts(){buttons.forEach(b=>{b.querySelector('small').textContent=window.LESSONS.filter(l=>(l.audience||'assistants')===b.dataset.tab&&visible(l)).length})}
function show(id,focus){counts();
 const t=TABS.find(x=>x.id===id)||TABS[0];
 document.body.dataset.audience=t.id;
 buttons.forEach(b=>{const on=b.dataset.tab===t.id;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&focus)b.focus();});
 list.setAttribute('aria-labelledby','tab-'+t.id);intro.textContent=t.intro;
 list.classList.remove('swap');void list.offsetWidth;list.classList.add('swap');
 list.replaceChildren(...window.LESSONS.filter(l=>(l.audience||'assistants')===t.id&&visible(l)).map(card));
}
buttons.forEach((b,i)=>{b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.tab);show(b.dataset.tab)};
 b.onkeydown=e=>{let j=null;if(e.key==='ArrowLeft')j=(i+1)%buttons.length;if(e.key==='ArrowRight')j=(i-1+buttons.length)%buttons.length;if(j!=null){e.preventDefault();buttons[j].click();buttons[j].focus();}};});
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
/* מחכים להגדרות הגישה (עד 2.5 שניות) כדי שמצגות מוסתרות לא יופיעו לרגע */
let shown=false;const first=()=>{if(!shown){shown=true;show(location.hash.slice(1))}};
if(window.YossiAccess){setTimeout(first,2500);YossiAccess.loadConfig().then(async c=>{ACCESS=c.lessons||{};ADMIN=await YossiAccess.isAdmin(c).catch(()=>false)}).catch(()=>{}).finally(()=>{if(shown)show(document.body.dataset.audience);else first()})}else first();
