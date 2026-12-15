const TABS=[{id:'assistants',label:'תומכות חינוך',intro:'שיעורים לקורס תומכות חינוך'},{id:'teachers',label:'עובדי הוראה',intro:'הרצאות לעובדי הוראה ולסטודנטים לניהול מערכות חינוך'}];
const list=document.getElementById('library'),tabbar=document.getElementById('tabs'),intro=document.querySelector('.intro');
function card(lesson){
 const article=document.createElement('article');article.className='lesson';
 const cover=document.createElement('a');cover.href=lesson.url;cover.className='cover';cover.setAttribute('aria-label','פתיחת '+lesson.title);
 const image=document.createElement('img');image.src=lesson.cover;image.alt='';image.loading='lazy';cover.append(image);article.append(cover);
 const copy=document.createElement('div');copy.className='copy';const title=document.createElement('h2');title.textContent=lesson.title;copy.append(title);
 for(const [key,cls] of [['description','description'],['details','meta']]){const p=document.createElement('p');p.className=cls;p.textContent=lesson[key];copy.append(p);}
 const actions=document.createElement('div');actions.className='actions';const start=document.createElement('a');start.href=lesson.url;start.className='start';start.textContent='פתיחת המצגת';actions.append(start);
 if(lesson.worksheet){const a=document.createElement('a');a.href=lesson.worksheet;a.className='worksheet';a.textContent='דף מלווה להדפסה';actions.append(a);}
 copy.append(actions);article.append(copy);return article;
}
const buttons=TABS.map(t=>{const b=document.createElement('button');b.type='button';b.role='tab';b.id='tab-'+t.id;b.dataset.tab=t.id;b.setAttribute('aria-controls','library');
 const n=window.LESSONS.filter(l=>(l.audience||'assistants')===t.id).length;b.innerHTML='<span></span> <small></small>';b.querySelector('span').textContent=t.label;b.querySelector('small').textContent=n;tabbar.append(b);return b;});
function show(id,focus){
 const t=TABS.find(x=>x.id===id)||TABS[0];
 document.body.dataset.audience=t.id;
 buttons.forEach(b=>{const on=b.dataset.tab===t.id;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&focus)b.focus();});
 list.setAttribute('aria-labelledby','tab-'+t.id);intro.textContent=t.intro;
 list.classList.remove('swap');void list.offsetWidth;list.classList.add('swap');
 list.replaceChildren(...window.LESSONS.filter(l=>(l.audience||'assistants')===t.id).map(card));
}
buttons.forEach((b,i)=>{b.onclick=()=>{history.replaceState(null,'','#'+b.dataset.tab);show(b.dataset.tab)};
 b.onkeydown=e=>{let j=null;if(e.key==='ArrowLeft')j=(i+1)%buttons.length;if(e.key==='ArrowRight')j=(i-1+buttons.length)%buttons.length;if(j!=null){e.preventDefault();buttons[j].click();buttons[j].focus();}};});
window.addEventListener('hashchange',()=>show(location.hash.slice(1)));
show(location.hash.slice(1));
