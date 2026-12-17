/* נעילת מצגות: סיסמה לכל מצגת או חסימה מלאה.
   ההגדרות נשמרות ב-access.json (נערך מפאנל הניהול: admin/).
   הסיסמאות לא נשמרות בקובץ: נשמר רק "טביעת אצבע" שלהן (PBKDF2 + SHA-256).
   שימי לב: זו נעילה של האתר. קבצי המקור במאגר הציבורי בגיטהאב עדיין גלויים למי שמחפש שם. */
(function(){
 'use strict';
 const ITER=100000, enc=new TextEncoder();
 const b64=buf=>btoa(String.fromCharCode(...new Uint8Array(buf)));
 const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const rand=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
 async function derive(pw,salt,iter){
  const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits']);
  return b64(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:unb64(salt),iterations:iter||ITER},key,256));
 }
 const sha=async s=>b64(await crypto.subtle.digest('SHA-256',enc.encode(s)));
 /* רשומה: {salt, iter, check}. token = derive(pw). check = sha(token). token נשמר בדפדפן אחרי כניסה. */
 async function makeRecord(pw){const salt=rand(16),token=await derive(pw,salt,ITER);return{record:{salt,iter:ITER,check:await sha(token)},token}}
 async function tokenFor(pw,rec){const token=await derive(pw,rec.salt,rec.iter);return(await sha(token))===rec.check?token:null}
 async function tokenOk(token,rec){return !!(token&&rec&&rec.check)&&(await sha(token))===rec.check}
 const scriptSrc=(document.currentScript&&document.currentScript.src)||location.href;
 const root=new URL('./',scriptSrc).href;
 async function loadConfig(){
  const r=await fetch(new URL('access.json?t='+Date.now(),root),{cache:'no-store'});
  if(!r.ok)throw Error('access.json '+r.status);return r.json();
 }
 const ADMIN_KEY='yossi-access-admin', UNLOCK='yossi-access-unlock:';
 const get=(s,k)=>{try{return s.getItem(k)}catch{return null}};
 const put=(s,k,v)=>{try{s.setItem(k,v)}catch{}};
 async function isAdmin(cfg){return !!cfg.admin&&tokenOk(get(localStorage,ADMIN_KEY),cfg.admin)}
 window.YossiAccess={derive,sha,rand,b64,unb64,makeRecord,tokenFor,tokenOk,loadConfig,isAdmin,root,ADMIN_KEY,ITER};

 /* החלק הבא רץ רק בתוך מצגת (lessons/<id>/...) */
 const m=location.pathname.match(/\/lessons\/([^/]+)\//);
 if(!m)return;
 const id=decodeURIComponent(m[1]);
 const hide=document.createElement('style');hide.id='ag-hide';
 hide.textContent='html.ag-locked body>*:not(#ag-gate){visibility:hidden!important}html.ag-locked body{overflow:hidden}';
 document.documentElement.classList.add('ag-locked');document.head.appendChild(hide);
 const release=()=>{document.documentElement.classList.remove('ag-locked');const g=document.getElementById('ag-gate');if(g)g.remove();document.removeEventListener('keydown',block,true)};
 function block(e){if(!e.target.closest||!e.target.closest('#ag-gate'))e.stopImmediatePropagation()}
 document.addEventListener('keydown',block,true);
 const ready=new Promise(r=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',r,{once:true}):r());
 const css='#ag-gate{position:fixed!important;inset:0!important;z-index:2147483647!important;display:grid!important;visibility:visible!important;opacity:1!important;transform:none!important;place-items:center;margin:0;width:auto;height:auto;background:linear-gradient(135deg,#f3f7f4,#fcf3ee);font-family:Hebrew,"Noto Sans Hebrew",Arial,sans-serif;color:#29332e;direction:rtl;padding:20px}'+
  '#ag-gate .ag-card{background:#fff;border:1px solid #bbd3c5;border-radius:24px;padding:34px 38px;max-width:440px;width:100%;box-shadow:0 18px 50px rgba(41,51,46,.12);text-align:center}'+
  '#ag-gate .ag-icon{font-size:46px;line-height:1;margin-bottom:8px}#ag-gate h1{font-size:26px;margin:0 0 8px;line-height:1.35}#ag-gate p{margin:0 0 18px;font-size:17px;line-height:1.55}'+
  '#ag-gate label{display:block;text-align:right;font-weight:700;margin-bottom:6px}#ag-gate input[type=password]{width:100%;font:inherit;font-size:19px;padding:11px 14px;border:2px solid #bbd3c5;border-radius:14px;box-sizing:border-box}#ag-gate input:focus{outline:3px solid #eac1ad;outline-offset:2px}'+
  '#ag-gate .ag-remember{display:flex;gap:8px;align-items:center;justify-content:flex-start;font-weight:400;margin:12px 0 0;font-size:15px}'+
  '#ag-gate .ag-err{color:#a32d2d;min-height:1.5em;margin:10px 0 4px;font-size:16px}#ag-gate button{font:inherit;font-weight:700;background:#bbd3c5;border:0;border-radius:40px;padding:12px 30px;cursor:pointer;font-size:18px}#ag-gate button:hover{background:#eac1ad}#ag-gate button:disabled{opacity:.6;cursor:wait}'+
  '#ag-gate a{display:inline-block;margin-top:16px;color:inherit;font-size:16px}';
 function shell(icon,title,text){
  const g=document.createElement('div');g.id='ag-gate';g.setAttribute('role','dialog');g.setAttribute('aria-modal','true');g.setAttribute('aria-labelledby','ag-title');
  const st=document.createElement('style');st.textContent=css;g.append(st);
  const c=document.createElement('div');c.className='ag-card';
  const i=document.createElement('div');i.className='ag-icon';i.setAttribute('aria-hidden','true');i.textContent=icon;
  const h=document.createElement('h1');h.id='ag-title';h.textContent=title;
  const p=document.createElement('p');p.textContent=text;c.append(i,h,p);g.append(c);document.body.append(g);return c;
 }
 const home=()=>{const a=document.createElement('a');a.href=root;a.textContent='חזרה לכל המצגות';return a};
 (async()=>{
  let cfg;
  try{cfg=await loadConfig()}catch{release();return} /* בלי חיבור לקובץ ההגדרות: לא חוסמים שיעור בכיתה */
  const rule=(cfg.lessons||{})[id];
  if(!rule||rule.mode==='open'||!rule.mode){release();return}
  if(await isAdmin(cfg).catch(()=>false)){release();return}
  await ready;
  if(rule.mode==='blocked'){
   const c=shell('⛔','המצגת אינה זמינה כרגע','המצגת הזאת סגורה לצפייה. אפשר לחזור לרשימת המצגות.');c.append(home());return;
  }
  if(rule.mode==='password'&&rule.lock){
   const k=UNLOCK+id, saved=get(sessionStorage,k)||get(localStorage,k);
   if(await tokenOk(saved,rule.lock).catch(()=>false)){release();return}
   const c=shell('🔒','המצגת נעולה','כדי לצפות במצגת יש להקליד את הסיסמה שקיבלת.');
   const f=document.createElement('form');f.noValidate=true;
   f.innerHTML='<label for="ag-pw">סיסמה</label><input id="ag-pw" type="password" autocomplete="off" required><label class="ag-remember"><input id="ag-rem" type="checkbox"> לזכור אותי במכשיר הזה</label><p class="ag-err" id="ag-err" role="alert"></p><button type="submit">כניסה למצגת</button>';
   c.append(f,home());const pw=f.querySelector('#ag-pw'),err=f.querySelector('#ag-err'),btn=f.querySelector('button');pw.focus();
   f.onsubmit=async e=>{e.preventDefault();if(!pw.value){err.textContent='יש להקליד סיסמה.';return}
    btn.disabled=true;err.textContent='';
    try{const t=await tokenFor(pw.value,rule.lock);
     if(!t){err.textContent='הסיסמה אינה נכונה. אפשר לנסות שוב.';pw.select();return}
     put(sessionStorage,k,t);if(f.querySelector('#ag-rem').checked)put(localStorage,k,t);release();
    }catch{err.textContent='הדפדפן הזה לא מצליח לבדוק סיסמה. נסי לפתוח את האתר בכרום או באדג׳.'}
    finally{btn.disabled=false}};
   return;
  }
  release();
 })();
})();
