const FBST=['নতুন','দেখা হয়েছে','কাজ চলছে','সমাধান হয়েছে'];
let staff=false,pauth=false,ptab='home',pty='all',psub='all',pfrom='',pto='',ppre='all';
const DSUB={ad:'অ্যাড কপি ডিজাইন',reg:'রেগুলার পোস্ট ডিজাইন'};
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pymd=v=>{const [y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d).getTime()};
try{pauth=sessionStorage.getItem('ll-pauth')==='1'}catch(e){}
if($('#pl-fg'))$('#pl-fg').onclick=()=>{const c=$('#pl-code').value.trim().toUpperCase(),ph=$('#pl-phone').value.replace(/[\s-]/g,''),a=c===S.portal.code?{phone:'01711000000'}:cliAcc(c);if(!c||!ph){$('#pl-err').textContent='ক্লায়েন্ট কোড আর ফোন নম্বর লিখে আবার চাপুন';return}if(!a||a.phone!==ph){$('#pl-err').textContent='কোড আর ফোন নম্বর মেলেনি। আপনার সেলস প্রতিনিধিকে জানান';return}$('#pl-err').textContent='';flog(c+': ক্লায়েন্ট নিজে পাসওয়ার্ড রিসেট চেয়েছেন');save();toast('নতুন পাসওয়ার্ড আপনার WhatsApp নম্বরে পাঠানো হয়েছে (ডেমো)')};
if($('#ploginform'))$('#ploginform').onsubmit=e=>{e.preventDefault();const c=$('#pl-code').value.trim().toUpperCase(),ph=$('#pl-phone').value.replace(/[\s-]/g,'');
 if(c!==S.portal.code){const a=cliAcc(c);if(!a||a.phone!==ph||a.c.pw!==$('#pl-pass').value){$('#pl-err').textContent='কোড, নম্বর বা পাসওয়ার্ড মেলেনি';return}$('#pl-err').textContent='';if(a.c.first){firstLogin(a);return}pAs={name:a.name,code:a.c.code};pauth=true;ss.set('ll-pauth','1');ss.set('ll-pas',JSON.stringify(pAs));renderPortal();return}
 if(ph!=='01711000000'||!$('#pl-pass').value){$('#pl-err').textContent='কোড, নম্বর বা পাসওয়ার্ড মেলেনি (ডেমো: LL-1024, 01711000000)';return}
 pAs=null;
 $('#pl-err').textContent='';pauth=true;try{sessionStorage.setItem('ll-pauth','1')}catch(e){}renderPortal()};
if($('#plogout'))$('#plogout').onclick=()=>{if(staff){staff=false;ss.del('ll-staff');go('dash');return}pauth=false;pAs=null;ss.del('ll-pas');try{sessionStorage.removeItem('ll-pauth')}catch(e){}renderPortal()};
$('#pnav')?.addEventListener('click',e=>{const b=e.target.closest('[data-pt]');if(b){ptab=b.dataset.pt;renderPortal();window.scrollTo(0,0)}});
const dd=o=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+o);return d};
const pPct=P=>{const a=P.del.reduce((s,d)=>s+d[2],0),b=P.del.reduce((s,d)=>s+d[1],0);return Math.round(a/b*100)};
const pLocked=P=>pPct(P)>=50&&!P.inv[1].st;
const GRT=['#ffd7c2,#ff8a65','#d4f1e8,#62c3a4','#fff1b8,#ffc93c','#dfe6ff,#7b96ff','#f6d6ff,#c07be8','#ffe0e6,#ff8fa8'];
const CAL='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const TDEMO=['প্যাকেজে যা আছে: ১০টি ডিজাইন, ২টি মোশন গ্রাফিক্স, ২টি প্রমোশনাল কনটেন্ট/রিলস, মোট ৳১০,০০০।','পেমেন্ট দুই কিস্তিতে: শুরুতে ৫০% অ্যাডভান্স, কাজ ৫০% হলে বাকি ৫০%।','দ্বিতীয় কিস্তি বাকি থাকলে পরবর্তী ডেলিভারি সাময়িকভাবে বন্ধ থাকবে।','প্রতিটি কাজে সর্বোচ্চ ২ বার রিভিশন করা যাবে।','প্রোডাক্টের ছবি, অফার ও তথ্য ক্লায়েন্ট সময়মতো দেবেন, দেরি হলে ডেলিভারির তারিখও পিছাবে।','ডেলিভারির তারিখ ঠিক করবেন ডিজাইন ম্যানেজার, বদলালে পোর্টালে আপডেট হবে।'];
function cmBox(P){
 const due=c=>{if(c.st)return'<span class="cmd ok">সম্পন্ন</span>';if(c.d<0)return`<span class="cmd late">${bn(-c.d)} দিন দেরি</span>`;if(c.d===0)return'<span class="cmd today">আজ</span>';return`<span class="cmd">${fdate(dd(c.d),false)}</span>`};
 const row=c=>`<li class="${c.st?'done':''}"><span class="ck">${c.st?'✓':''}</span><div><div class="cx">${esc(c.x)}</div><div class="cs">${c.src} থেকে · ${fdate(dd(c.at),false)}</div></div>${due(c)}</li>`;
 const col=(w,t)=>{const open=P.cm.filter(c=>c.who===w&&!c.st).sort((a,b)=>a.d-b.d),dn=P.cm.filter(c=>c.who===w&&c.st);
  return `<div class="cmcol"><div class="cmh"><b>${t}</b><span>${bn(open.length)}টি চলমান</span></div><ul class="cml">${open.map(row).join('')||'<li class="empty">কিছু বাকি নেই</li>'}</ul>${dn.length?`<details class="cmdone"><summary>সম্পন্ন (${bn(dn.length)})</summary><ul class="cml">${dn.map(row).join('')}</ul></details>`:''}</div>`};
 return `<div class="panel cmbox"><div class="cmtop"><h3 style="margin:0">কমিটমেন্ট ও টাস্ক</h3><span class="small">গ্রুপে যা ঠিক হয়েছে, এখানে লিখে রাখা হয়</span></div><div class="cmgrid">${col('us','আমাদের কাজ')}${col('client','আপনার কাছ থেকে দরকার')}</div></div>`;
}
let pAs=null;
const portalURL='https://portal.lenslumino.com';
function cliAcc(code){const c=S.sales.cl.find(x=>x.code===code);if(!c)return null;const l=leadOf(c.lid);if(!c.pw){c.pw='LL'+String(1000+Math.floor(Math.random()*9000));c.first=true;save()}return {c,l,phone:l.phone,name:l.biz||l.name}}
function welMsg(a){return `স্বাগতম, ${a.name}!\n\nLensLumino-তে আপনার অ্যাডভান্স পেমেন্ট পেয়েছি। আপনার ক্লায়েন্ট পোর্টাল চালু হয়েছে। এখানে কাজের অগ্রগতি, সম্পন্ন কাজ, অ্যাড রিপোর্ট ও পেমেন্ট দেখতে পাবেন।\n\nপোর্টাল লিংক: ${portalURL}\nক্লায়েন্ট কোড: ${a.c.code}\nফোন নম্বর: ${a.phone}\nপাসওয়ার্ড: ${a.c.pw}\n\nপ্রথমবার লগইনের সময় নিজের পাসওয়ার্ড দিয়ে নেবেন। কোনো প্রশ্ন থাকলে এই নম্বরে জানাবেন।`}
function openWelcome(code,fresh){const a=cliAcc(code);if(!a){toast('ক্লায়েন্ট পাওয়া যায়নি');return}const m=welMsg(a);
 $('#mbox').classList.add('wide');
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px"><div>${fresh?'<span class="pill ok">পেমেন্ট কনফার্ম হয়েছে</span>':''}<h2 style="font-size:24px;margin:8px 0 0">${fresh?'ক্লায়েন্টের পোর্টাল চালু, লগইন তথ্য তৈরি':'ক্লায়েন্টের লগইন তথ্য'}</h2></div><button id="mx" aria-label="বন্ধ করুন" style="background:none;border:0;font-size:26px;cursor:pointer;color:inherit">×</button></div>
 <div class="welg"><div>
  <p class="small">সিস্টেম নিজে থেকে এগুলো বানিয়েছে:</p>
  <div class="gl"><div class="glr" style="grid-template-columns:1fr auto"><span class="small">ক্লায়েন্ট কোড (ইউজার আইডি)</span><b>${a.c.code}</b></div><div class="glr" style="grid-template-columns:1fr auto"><span class="small">লগইন ফোন নম্বর (লিড ফর্ম থেকে)</span><b>${esc(a.phone)}</b></div><div class="glr" style="grid-template-columns:1fr auto"><span class="small">অস্থায়ী পাসওয়ার্ড</span><b>${a.c.first?a.c.pw:'•••••• (ক্লায়েন্ট বদলে নিয়েছেন)'}</b></div></div>
  <p class="small" style="margin-top:12px">WhatsApp API চালু থাকলে মেসেজটা নিজে থেকে চলে যাবে। এখন সেলস মেম্বার কপি করে পাঠাবেন।</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="wl-copy">মেসেজ কপি করুন</button><button class="btn ghost" id="wl-reset">পাসওয়ার্ড রিসেট</button></div>
  <button class="btn ghost" id="wl-try" style="width:100%;margin-top:10px">ক্লায়েন্ট হিসেবে লগইন করে দেখুন</button>
 </div><div><div class="small" style="margin-bottom:6px">ক্লায়েন্টের WhatsApp-এ যা যাবে</div><div class="waph"><div class="wah"><b>LensLumino</b><span>অনলাইন</span></div><div class="wab"><div class="wamsg">${esc(m).replace(/\n/g,'<br>')}<em>${fdate(Date.now()).split(', ')[1]||''} ✓✓</em></div></div></div></div></div>`;
 $('#modal').classList.add('open');$('#mx').onclick=closePay;
 $('#wl-copy').onclick=()=>{try{navigator.clipboard.writeText(m)}catch(e){}toast('মেসেজ কপি হয়েছে, WhatsApp-এ পেস্ট করে পাঠান')};
 $('#wl-reset').onclick=()=>{a.c.pw='LL'+String(1000+Math.floor(Math.random()*9000));a.c.first=true;save();openWelcome(code,false);toast('নতুন অস্থায়ী পাসওয়ার্ড তৈরি হয়েছে')};
 $('#wl-try').onclick=()=>{closePay();['ll-pauth','ll-pas','ll-staff'].forEach(k=>ss.del(k));ss.set('ll-try',a.c.code);go('portal')}}
function firstLogin(a){
 $('#mbox').classList.remove('wide');
 $('#mbox').innerHTML=`<h2 style="font-size:24px;margin:0 0 6px">নিজের পাসওয়ার্ড দিন</h2><p class="small">স্বাগতম, ${esc(a.name)}! নিরাপত্তার জন্য প্রথমবার লগইনে অস্থায়ী পাসওয়ার্ড বদলে নিজের পাসওয়ার্ড দিন।</p>
 <div class="q"><label for="fl-a">নতুন পাসওয়ার্ড</label><input class="inp" id="fl-a" type="password" placeholder="কমপক্ষে ৬ অক্ষর"></div>
 <div class="q"><label for="fl-b">আবার লিখুন</label><input class="inp" id="fl-b" type="password"></div>
 <div class="err" id="fl-err"></div><button class="btn" style="width:100%" id="fl-ok">সেভ করে পোর্টালে যান</button>`;
 $('#modal').classList.add('open');
 $('#fl-ok').onclick=()=>{const x=$('#fl-a').value,y=$('#fl-b').value;if(x.length<6){$('#fl-err').textContent='কমপক্ষে ৬ অক্ষর দিন';return}if(x!==y){$('#fl-err').textContent='দুটো পাসওয়ার্ড মেলেনি';return}
  a.c.pw=x;a.c.first=false;save();closePay();pAs={name:a.name,code:a.c.code};pauth=true;ss.set('ll-pauth','1');ss.set('ll-pas',JSON.stringify(pAs));renderPortal();toast('পাসওয়ার্ড সেভ হয়েছে, পোর্টালে স্বাগতম')}}
function renderPortal(){
 const ok=pauth||staff;$('#plogin').classList.toggle('hidden',ok);$('#papp').classList.toggle('hidden',!ok);if(!ok)return;
 $('#plogout').textContent=staff?'ড্যাশবোর্ডে ফিরুন':'লগআউট';
 const P=pAs?Object.assign({},S.portal,{client:pAs.name,code:pAs.code}):S.portal,pct=pPct(P),lk=pLocked(P),due=P.inv.find(i=>!i.st);
 $('#pname').textContent=P.client;
 $$('#pnav button').forEach(b=>b.classList.toggle('on',b.dataset.pt===ptab));
 let h='';
 if(ptab==='home'){
  const dn=P.del.reduce((a,d)=>a+d[2],0),tt=P.del.reduce((a,d)=>a+d[1],0),C=301.6;
  h=`<div class="wel wel2"><div class="wl"><div class="wtag"><i></i>অ্যাকাউন্ট সক্রিয় · ক্লায়েন্ট কোড ${P.code}</div><h1>স্বাগতম, ${esc(P.client)}</h1><p class="wsub">${P.pkg} · আপনার সব কাজের হিসাব এক জায়গায়</p>
   <div class="wst"><div><b data-cu="${dn}">${bn(dn)}</b><span>কাজ সম্পন্ন</span></div><div><b data-cu="${tt-dn}">${bn(tt-dn)}</b><span>কাজ বাকি</span></div><div><b data-cu="${tt}">${bn(tt)}</b><span>মোট কাজ</span></div></div></div>
   <div class="rgw"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="rgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#8fe3ff"/></linearGradient></defs><circle cx="60" cy="60" r="48" class="rbg"/><circle cx="60" cy="60" r="48" class="rfg" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-pct/100)};--c:${C}"/></svg>
    <div class="rc"><b><span data-cu="${pct}">${bn(pct)}</span>%</b><span>কাজ সম্পন্ন</span></div></div></div>
  ${(()=>{const H=pAs?[]:S.content.jobs.filter(J=>J.c===0&&J.hold);return H.length?`<div class="lockbar" style="margin-bottom:12px"><div><b>আপনার দিক থেকে কিছু দরকার</b><div>${H.map(J=>esc(J.t)+': '+esc(J.hw||'তথ্য দরকার')).join(' · ')}। এই সময়টুকু ডেলিভারির সময়ে গোনা হচ্ছে না।</div></div></div>`:''})()}${lk?`<div class="lockbar"><div class="li">${LOCK}</div><div><b>আপনার ${bn(pct)}% কাজ সম্পন্ন হয়েছে</b><div>পরবর্তী কাজ চালু রাখতে দ্বিতীয় কিস্তি পরিশোধ করুন। পেমেন্ট না হওয়া পর্যন্ত পরবর্তী ডেলিভারি সাময়িকভাবে স্থগিত থাকবে।</div></div><button class="btn sm" data-paynow="1">৳${due.amt.toLocaleString('bn-BD')} পরিশোধ করুন</button></div>`:''}
  ${!pAs?cPortalHTML():''}
  <div class="panels pglass">
   <div class="pcol"><div class="panel"><h3>প্যাকেজের কাজের অগ্রগতি</h3>${P.del.map(d=>`<div class="hb" style="grid-template-columns:minmax(80px,9em) minmax(0,1fr) 4.5em"><span>${d[0]}</span><div class="tr"><i style="width:${d[2]/d[1]*100}%;animation-delay:${.25+P.del.indexOf(d)*.15}s"></i></div><span class="n">${bn(d[2])}/${bn(d[1])}</span></div>`).join('')}
</div>
    <div class="panel dlv"><div class="dlvh"><span class="dlvi">${CAL}</span><div><h3 style="margin:0">পরবর্তী ডেলিভারি</h3><div class="small">${lk?'দ্বিতীয় কিস্তি পরিশোধের পর তারিখ চালু হবে':'আগামী '+bn(P.up.length)+'টি কাজ'}</div></div></div>
    <div class="uplist${lk?' locked':''}">${P.up.map(u=>{const t=dd(u.d);return `<div class="dl"><div class="dld">${lk?LOCK:`<b>${bn(t.getDate())}</b><span>${MON[t.getMonth()]}</span>`}</div><div class="dlt"><b>${esc(u.t)}</b><div class="small">${PTYPES[u.ty]}</div></div><span class="pill ${lk?'need':'done'}">${lk?'পেমেন্টের পর':(u.d<=1?'আসছে শিগগির':bn(u.d)+' দিন পর')}</span></div>`}).join('')}</div>
    <p class="small" style="margin:10px 0 0">ডেলিভারির তারিখ ঠিক করেন আপনার ডিজাইন ম্যানেজার, তারিখ বদলালে এখানে নিজে থেকে আপডেট হবে।</p></div></div>
   <div>
    <div class="panel pkgbox" style="margin-bottom:16px"><h3>আপনার প্যাকেজ</h3>${P.del.map(d=>`<div class="pkrow"><span>${d[0]}</span><b>${bn(d[1])}টি</b></div>`).join('')}<div class="pkrow tot"><span>মোট মূল্য</span><b>৳${P.price.toLocaleString('bn-BD')}</b></div><p class="small" style="margin:8px 0 0">কোটেশন অনুযায়ী প্যাকেজ কনফার্ম করেছেন ${P.soldBy}</p><button class="btn sm ghost" data-repur="1" style="margin-top:10px">আবার নিতে চান? নতুন প্যাকেজের অনুরোধ</button></div>
    
    <div class="panel" style="margin-bottom:16px"><h3>পরবর্তী পেমেন্ট</h3>${due?`<p style="margin:0"><b>${due.m}</b></p><p class="small" style="margin:0">${due.note}</p><p style="font:800 30px 'Anek Bangla';margin:4px 0;color:var(--acc)">৳${due.amt.toLocaleString('bn-BD')}</p>${lk?`<button class="btn sm" data-paynow="1">পরিশোধ করুন</button>`:`<p class="small">কাজ ৫০% হলে পরিশোধের অনুরোধ আসবে।</p>`}`:'<p>সব পেমেন্ট পরিশোধিত। ধন্যবাদ!</p>'}</div>
    <div class="panel"><h3>মতামত বা অনুরোধ</h3><p class="small">কোনো কাজ নিয়ে পরে কিছু জানাতে চাইলে এখানে লিখুন। আমাদের টিম দেখে ব্যবস্থা নেবে।</p><button class="btn sm" data-fb="">মতামত বা অনুরোধ জানান</button>
     ${P.fb.length?`<div style="margin-top:12px">${P.fb.slice().reverse().map(f=>`<div class="wi" style="padding:8px 0"><div><b style="font-size:15px">${esc(f.w)}</b><div class="small">${esc(f.x)}</div></div><span class="pill ${f.st===3?'ok':f.st===0?'need':''}">${FBST[f.st]}</span></div>`).join('')}</div>`:''}</div>
    <div class="panel tcbox" style="margin-top:16px"><h3>শর্তাবলি ও চুক্তি</h3>${P.terms&&P.terms.length?`<p class="small" style="margin:0 0 6px">অনবোর্ডিংয়ের সময় যে বিষয়গুলোতে দুই পক্ষ সম্মত হয়েছে</p><ol class="tcl">${P.terms.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="small" style="margin:8px 0 0">সর্বশেষ আপডেট: ${fdate(dd(-30),false)} · অ্যাডমিন প্যানেল থেকে</p>${staff?'<button class="btn sm" data-tedit="1" style="margin-top:10px">শর্তাবলি এডিট করুন</button>':''}<button class="btn ghost sm" data-tdemo="0" style="margin-top:10px">ডেমো: খালি অবস্থা দেখুন</button>`:`<p class="small" style="margin:0">এখনো কোনো শর্তাবলি যোগ করা হয়নি।</p>${staff?'<button class="btn sm" data-tedit="1" style="margin-top:10px">শর্তাবলি যোগ করুন</button>':''}<button class="btn ghost sm" data-tdemo="1" style="margin-top:10px">ডেমো: শর্ত লেখা থাকলে কেমন দেখাবে</button>`}</div>
   </div>
  </div>`;
 }
 if(ptab==='work'){
  const f0=pfrom?pymd(pfrom):-Infinity,f1=pto?pymd(pto)+864e5:Infinity;
  const inRange=P.done.filter(w=>{const t=dd(w.d).getTime();return t>=f0&&t<f1});
  const list=inRange.filter(w=>(pty==='all'||w.ty===+pty)&&(pty!=='0'||psub==='all'||w.sub===psub));
  const cnt=k=>inRange.filter(k).length;
  const PRE=[['all','সব সময়'],['month','এই মাস'],['d10','১ থেকে ১০ তারিখ'],['d7','শেষ ৭ দিন'],['last','গত মাস']];
  h=`<div class="dh"><div><h1>সম্পন্ন কাজ</h1><div class="small">অনুমোদিত ও ডেলিভারি হওয়া সব কাজ। টিম ড্যাশবোর্ড বা টেলিগ্রাম বট থেকে অনুমোদন হলেই এখানে নিজে থেকে যোগ হয়।</div></div></div>
  <div class="panel" style="margin-bottom:14px">
   <div class="datebar"><div class="tabs" style="margin:0">${PRE.map(x=>`<button class="${ppre===x[0]?'on':''}" data-pre="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="drange"><label>থেকে<input type="date" id="pf" value="${pfrom}"></label><label>পর্যন্ত<input type="date" id="pt" value="${pto}"></label></div></div>
   <div class="sumrow"><div><b>${bn(inRange.length)}</b><span>মোট কাজ</span></div><div><b>${bn(cnt(w=>w.ty===0))}</b><span>ডিজাইন</span><em>অ্যাড কপি ${bn(cnt(w=>w.sub==='ad'))} · রেগুলার ${bn(cnt(w=>w.sub==='reg'))}</em></div><div><b>${bn(cnt(w=>w.ty===1))}</b><span>মোশন গ্রাফিক্স</span></div><div><b>${bn(cnt(w=>w.ty===2))}</b><span>প্রমোশনাল কনটেন্ট / রিলস</span></div></div>
  </div>
  <div class="tabs"><button class="${pty==='all'?'on':''}" data-pty="all">সব</button>${PTYPES.map((t,i)=>`<button class="${pty===String(i)?'on':''}" data-pty="${i}">${t}</button>`).join('')}</div>
  ${pty==='0'?`<div class="tabs subtabs"><button class="${psub==='all'?'on':''}" data-psub="all">সব ডিজাইন</button><button class="${psub==='ad'?'on':''}" data-psub="ad">অ্যাড কপি ডিজাইন</button><button class="${psub==='reg'?'on':''}" data-psub="reg">রেগুলার পোস্ট ডিজাইন</button></div>`:''}
  <div class="wgrid">${list.map(w=>`<div class="wt"><div class="th ${w.ty!==0?'v':''}" style="--ar:${w.ty!==0?'4/5':'1/1'};background:${w.img?`url(${w.img}) center/cover`:`linear-gradient(160deg,${GRT[w.id%6]},${GRT[(w.id+1)%6]})`}"></div><div class="bd"><b>${esc(w.t)}</b><span class="small">${w.ty===0?DSUB[w.sub]:PTYPES[w.ty]} · ${fdate(dd(w.d),false)} · ${w.via}</span><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><button class="btn sm ghost" data-dl="1">ডাউনলোড</button><button class="btn sm ghost" data-fb="${esc(w.t)}">মতামত দিন</button></div></div></div>`).join('')||'<p class="small">এই সময়ে বা এই ধরনের কোনো সম্পন্ন কাজ নেই।</p>'}</div>`;
 }
 if(ptab==='ads'){
  h=`<div class="dh"><div><h1>অ্যাড রিপোর্ট</h1><div class="small">এই মাস · Facebook ও Instagram</div></div></div>
  <span class="demo-note">ডেমো সংখ্যা: আসল সিস্টেমে Meta Ads থেকে সংখ্যা আসবে</span>
  <div class="kpis">${[['৳১৮,৫০০','মোট খরচ'],['৭৪২','মেসেজ এসেছে'],['৳২৫','প্রতি মেসেজের খরচ'],['২','চলমান ক্যাম্পেইন']].map(k=>`<div class="kpi"><div class="v">${k[0]}</div><div class="l">${k[1]}</div></div>`).join('')}</div>
  <div class="panel"><h3>ক্যাম্পেইন</h3><table class="stack"><thead><tr><th>ক্যাম্পেইন</th><th>প্ল্যাটফর্ম</th><th>খরচ</th><th>মেসেজ</th><th>অবস্থা</th></tr></thead><tbody>
   <tr><td>শীতের স্কিনকেয়ার অফার</td><td>Facebook</td><td>৳১১,২০০</td><td>৪৮০</td><td><span class="pill ok">চলছে</span></td></tr>
   <tr><td>রিভিউ ভিডিও রিটার্গেটিং</td><td>Instagram</td><td>৳৭,৩০০</td><td>২৬২</td><td><span class="pill ok">চলছে</span></td></tr></tbody></table></div>`;
 }
 if(ptab==='pay'){
  h=`<div class="dh"><div><h1>পেমেন্ট</h1><div class="small">${P.pkg} · মোট ৳${(P.inv[0].amt+P.inv[1].amt).toLocaleString('bn-BD')}</div></div></div>
  <div class="panel"><table class="stack"><thead><tr><th>কিস্তি</th><th>কখন</th><th>টাকা</th><th>অবস্থা</th><th></th></tr></thead><tbody>${P.inv.map((v,i)=>`<tr><td>${v.m}</td><td>${v.note}</td><td>৳${v.amt.toLocaleString('bn-BD')}</td><td>${v.st?'<span class="pill ok">পরিশোধিত</span>':v.ver?'<span class="pill need">যাচাই চলছে</span>':lk||i===0?'<span class="pill need">পরিশোধের সময় হয়েছে</span>':'<span class="pill">অপেক্ষমাণ</span>'}</td><td>${v.st?`<button class="btn sm ghost" data-pinv="${i}">রিসিট দেখুন</button>`:lk?`<button class="btn sm" data-paynow="${i}">পরিশোধ করুন</button>`:''}</td></tr>`).join('')}</tbody></table>
  <p class="small" style="margin-top:10px">নিয়ম: কাজ শুরুর আগে ৫০% অ্যাডভান্স, আর ৫০% কাজ সম্পন্ন হলে বাকি ৫০%। দ্বিতীয় কিস্তি বাকি থাকলে পরবর্তী ডেলিভারি সাময়িকভাবে স্থগিত থাকে।</p></div>`;
 }
 if(staff){h=h.replace(/<button[^>]*data-paynow[^>]*>[^<]*<\/button>/g,'').replace(/<button[^>]*data-tdemo[^>]*>[^<]*<\/button>/g,'');h=`<div class="staffbar"><b>টিম ভিউ</b> · ${esc(P.client)} · শুধু দেখার জন্য। পেমেন্ট অপশন ক্লায়েন্টের দিকে থাকে, আর শর্তাবলি এখান থেকে এডিট করা যায়।</div>`+h}
 if(pAs&&!staff)h=`<div class="staffbar">ডেমো: ${esc(pAs.name)}-এর নিজের লগইন কাজ করছে। কাজের তথ্যগুলো এখানে নমুনা হিসেবে দেখানো, আসল সিস্টেমে কোটেশনের প্যাকেজ থেকে আসবে।</div>`+h;
 $('#pmain').innerHTML=h;
 if(ptab==='home')countUp($('#pmain'));
}
function countUp(root){const els=root.querySelectorAll('[data-cu]');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const t0=performance.now(),D=1400;els.forEach(e=>e.textContent=bn(0));
 const st=t=>{const k=Math.min(1,(t-t0)/D),e2=1-Math.pow(1-k,3);els.forEach(e=>e.textContent=bn(Math.round(+e.dataset.cu*e2)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
function openTE(){
 const P=S.portal;
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px"><h2 style="font-size:24px;margin:0">শর্তাবলি ও চুক্তি এডিট</h2><button id="mx" aria-label="বন্ধ করুন" style="background:none;border:0;font-size:26px;cursor:pointer;color:inherit">×</button></div>
  <p class="small">প্রতি লাইনে একটি শর্ত লিখুন। সেভ করলে ক্লায়েন্টের পোর্টালে সঙ্গে সঙ্গে আপডেট হবে।</p>
  <div class="q"><textarea class="inp" id="te-x" rows="9" placeholder="যেমন: প্রতিটি কাজে সর্বোচ্চ ২ বার রিভিশন করা যাবে।">${esc((P.terms||[]).join('\n'))}</textarea></div>
  <button class="btn" style="width:100%" id="te-save">সেভ করুন</button>`;
 $('#modal').classList.add('open');$('#mx').onclick=closePay;
 $('#te-save').onclick=()=>{P.terms=$('#te-x').value.split('\n').map(x=>x.trim()).filter(Boolean);save();closePay();renderPortal();toast('শর্তাবলি আপডেট হয়েছে')};
}
function openFb(work){
 const P=S.portal;
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px"><h2 style="font-size:24px;margin:0">মতামত বা অনুরোধ জানান</h2><button id="mx" aria-label="বন্ধ করুন" style="background:var(--soft);border:0;border-radius:50%;width:44px;height:44px;font-size:22px;flex:none">×</button></div>
  <p class="small">তাৎক্ষণিক ফিডব্যাকের জন্য আপনার গ্রুপ ব্যবহার করুন। পরে কিছু জানাতে চাইলে এখানে লিখুন।</p>
  <div class="q"><label for="fb-w">কোন কাজ নিয়ে</label><select class="inp" id="fb-w"><option value="সাধারণ">সাধারণ মতামত</option>${P.done.map(w=>`<option${w.t===work?' selected':''}>${esc(w.t)}</option>`).join('')}</select></div>
  <div class="q"><label for="fb-x">আপনার মতামত</label><textarea class="inp" id="fb-x" placeholder="কী পরিবর্তন বা কী জানতে চান লিখুন"></textarea></div>
  <div class="q"><label for="fb-f">স্ক্রিনশট <span class="hint">(ঐচ্ছিক)</span></label><input type="file" id="fb-f" accept="image/*" class="inp"></div>
  <div class="err" id="fb-err"></div><button class="btn" style="width:100%" id="fb-send">পাঠান</button>`;
 $('#modal').classList.add('open');
 $('#mx').onclick=closePay;
 $('#fb-send').onclick=()=>{const x=$('#fb-x').value.trim();if(!x){$('#fb-err').textContent='মতামত লিখুন';return}
  P.fb.push({t:Date.now(),w:$('#fb-w').value,x,st:0});save();closePay();ptab='home';renderPortal();toast('আপনার মতামত টিমের কাছে গেছে')};
}
$('#pmain')?.addEventListener('change',e=>{if(e.target.id==='pf'){pfrom=e.target.value;ppre='';renderPortal()}if(e.target.id==='pt'){pto=e.target.value;ppre='';renderPortal()}});
$('#pmain')?.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const P=S.portal,d=t.dataset;
 if(d.pty){pty=d.pty;psub='all';renderPortal()}
 if(d.psub){psub=d.psub;renderPortal()}
 if(d.pre){ppre=d.pre;const n=new Date(),y=n.getFullYear(),m=n.getMonth();
  if(ppre==='all'){pfrom='';pto=''}
  if(ppre==='month'){pfrom=ymd(new Date(y,m,1));pto=ymd(new Date(y,m+1,0))}
  if(ppre==='d10'){pfrom=ymd(new Date(y,m,1));pto=ymd(new Date(y,m,10))}
  if(ppre==='d7'){pfrom=ymd(dd(-6));pto=ymd(dd(0))}
  if(ppre==='last'){pfrom=ymd(new Date(y,m-1,1));pto=ymd(new Date(y,m,0))}
  renderPortal()}
 if('fb' in d)openFb(d.fb);
 if(d.tdemo){P.terms=d.tdemo==='1'?TDEMO.slice():[];save();renderPortal()}
 if(d.tedit)openTE();
 if(d.dl)toast('ডেমো: আসল সাইটে এখানে ফাইল ডাউনলোড হবে');
 if(d.paynow)openPortalInv(+d.paynow);
 if(d.pinv)openPortalInv(+d.pinv);
 if(d.repur)toast('অনুরোধ সেলস টিমের কাছে গেছে। নতুন কোটেশন একই লিংকে WhatsApp-এ আসবে, পেমেন্টও একই ইনভয়েসে');
 if(t.id==='pchat')toast('ডেমো: আসল সাইটে ক্লায়েন্টের টেলিগ্রাম বা WhatsApp গ্রুপ খুলবে');
});


