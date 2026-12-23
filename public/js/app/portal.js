/* ================= CLIENT PORTAL =================
   P holds one client's data from the server. STAFF is set when a team member opens the same pages to look. */
const FBST=['নতুন','দেখা হয়েছে','কাজ চলছে','সমাধান হয়েছে'];
let P=S.portal,ptab='home',pty='all',psub='all',pfrom='',pto='',ppre='all',PIX=null;
const STAFF=S.staff;if(P)S.company=P.company;
const DSUB={ad:'অ্যাড কপি ডিজাইন',reg:'রেগুলার পোস্ট ডিজাইন'},TYC=['ডিজাইন','মোশন','ভিডিও'];
/* Send something for this client and redraw with the answer. */
async function pact(path,data){const j=await post(STAFF?location.pathname.replace(/\/$/,'')+path:URLS.portal+path,data);if(j.state){P=j.state;renderPortal()}return j}

/* ---------- login ---------- */
if($('#ploginform')){
 const who=()=>({code:$('#pl-code').value.trim(),phone:$('#pl-phone').value.trim()}),er=$('#pl-err');
 $('#ploginform').onsubmit=e=>{e.preventDefault();const w=who();if(!w.code||!w.phone||!$('#pl-pass').value){er.textContent='কোড, ফোন নম্বর আর পাসওয়ার্ড দিন';return}
  busy(e.target.querySelector('.btn'),async()=>{await post(URLS.portal+'/login',{...w,password:$('#pl-pass').value});location.reload()},er)};
 $('#pl-fg').onclick=e=>{const w=who();if(!w.code||!w.phone){er.textContent='ক্লায়েন্ট কোড আর ফোন নম্বর লিখে আবার চাপুন';return}busy(e.target,async()=>toast((await post(URLS.portal+'/forgot',w)).message),er)};
 if(S.first)firstLogin();
}
/* Signed in with the temporary password: the client picks their own before anything else. */
function firstLogin(){
 $('#mbox').innerHTML=`<h2 style="font-size:24px;margin:0 0 6px">নিজের পাসওয়ার্ড দিন</h2><p class="small">স্বাগতম, ${esc(S.first)}! নিরাপত্তার জন্য প্রথমবার লগইনে অস্থায়ী পাসওয়ার্ড বদলে নিজের পাসওয়ার্ড দিন।</p>
 <form id="fl"><div class="q"><label for="fl-a">নতুন পাসওয়ার্ড</label><input class="inp" id="fl-a" type="password" autocomplete="new-password" placeholder="কমপক্ষে ৬ অক্ষর"></div>
 <div class="q"><label for="fl-b">আবার লিখুন</label><input class="inp" id="fl-b" type="password" autocomplete="new-password"></div>
 <div class="err" id="fl-err" role="alert"></div><button class="btn" style="width:100%" id="fl-ok">সেভ করে পোর্টালে যান</button></form>`;
 $('#modal').classList.add('open');onModalClose=()=>$('#modal').classList.add('open');
 $('#fl').onsubmit=e=>{e.preventDefault();const x=$('#fl-a').value,er=$('#fl-err');if(x.length<6){er.textContent='কমপক্ষে ৬ অক্ষর দিন';return}if(x!==$('#fl-b').value){er.textContent='দুটো পাসওয়ার্ড মেলেনি';return}
  busy($('#fl-ok'),async()=>{await post(URLS.portal+'/password',{password:x});ss.set('ll-toast','পাসওয়ার্ড সেভ হয়েছে, পোর্টালে স্বাগতম');location.reload()},er)}}
if($('#plogout'))$('#plogout').onclick=e=>busy(e.target,async()=>{await fetch(URLS.portal+'/logout',{method:'POST',credentials:'same-origin',headers:{'X-CSRF-TOKEN':CSRF}});location.href=URLS.portal});
$('#pnav')?.addEventListener('click',e=>{const b=e.target.closest('[data-pt]');if(b){ptab=b.dataset.pt;renderPortal();window.scrollTo(0,0)}});
const dd=o=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+o);return d};
const CAL='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
const LOCK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
function renderPortal(){
 const pct=P.pct,lk=P.locked,sus=lk&&P.inv.find(i=>i.k===2),due=P.inv.find(i=>i.st>=-1&&i.st<3),payBtn=v=>!STAFF&&v&&v.st>=0&&v.st<2?`<button class="btn sm" data-pinv="${v.id}">${tk(v.amt)} পরিশোধ করুন</button>`:'',H=P.video?P.video.jobs.filter(J=>J.hold&&J.st<4):[];
 $('#pname').textContent=P.client;
 $$('#pnav button').forEach(b=>b.classList.toggle('on',b.dataset.pt===ptab));
 let h='';
 if(ptab==='home'){
  const dn=P.del.reduce((a,d)=>a+d[2],0),tt=P.del.reduce((a,d)=>a+d[1],0),C=301.6;
  h=`<div class="wel wel2"><div class="wl"><div class="wtag"><i></i>অ্যাকাউন্ট সক্রিয় · ক্লায়েন্ট কোড ${P.code}</div><h1>${STAFF?'':'স্বাগতম, '}${esc(P.client)}</h1><p class="wsub">${P.pkg} · আপনার সব কাজের হিসাব এক জায়গায়</p>
   <div class="wst"><div><b data-cu="${dn}">${bn(dn)}</b><span>কাজ সম্পন্ন</span></div><div><b data-cu="${tt-dn}">${bn(tt-dn)}</b><span>কাজ বাকি</span></div><div><b data-cu="${tt}">${bn(tt)}</b><span>মোট কাজ</span></div></div></div>
   <div class="rgw"><svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="rgg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#8fe3ff"/></linearGradient></defs><circle cx="60" cy="60" r="48" class="rbg"/><circle cx="60" cy="60" r="48" class="rfg" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-pct/100)};--c:${C}"/></svg>
    <div class="rc"><b><span data-cu="${pct}">${bn(pct)}</span>%</b><span>কাজ সম্পন্ন</span></div></div></div>
  ${H.length?`<div class="lockbar" style="margin-bottom:12px"><div><b>আপনার দিক থেকে কিছু দরকার</b><div>${H.map(J=>esc(J.t)+': '+esc(J.hw||'তথ্য দরকার')).join(' · ')}। এই সময়টুকু ডেলিভারির সময়ে গোনা হচ্ছে না।</div></div></div>`:''}${lk?`<div class="lockbar"><div class="li">${LOCK}</div><div><b>আপনার ${bn(pct)}% কাজ সম্পন্ন হয়েছে</b><div>${sus.st===2?'দ্বিতীয় কিস্তির পেমেন্ট যাচাই চলছে। কনফার্ম হলেই পরবর্তী ডেলিভারি আবার চালু হবে।':'পরবর্তী কাজ চালু রাখতে দ্বিতীয় কিস্তি পরিশোধ করুন। পেমেন্ট না হওয়া পর্যন্ত পরবর্তী ডেলিভারি সাময়িকভাবে স্থগিত থাকবে।'}</div></div>${payBtn(sus)}</div>`:''}
  ${videoHTML()}
  <div class="panels pglass">
   <div class="pcol"><div class="panel"><h3>প্যাকেজের কাজের অগ্রগতি</h3>${P.del.length?'':'<p class="small">এই প্যাকেজে গোনার মতো ডিজাইন বা ভিডিও নেই।</p>'}${P.del.map(d=>`<div class="hb" style="grid-template-columns:minmax(80px,9em) minmax(0,1fr) 4.5em"><span>${d[0]}</span><div class="tr"><i style="width:${d[2]/d[1]*100}%;animation-delay:${.25+P.del.indexOf(d)*.15}s"></i></div><span class="n">${bn(d[2])}/${bn(d[1])}</span></div>`).join('')}
</div>
    <div class="panel dlv"><div class="dlvh"><span class="dlvi">${CAL}</span><div><h3 style="margin:0">পরবর্তী ডেলিভারি</h3><div class="small">${lk?'দ্বিতীয় কিস্তি পরিশোধের পর তারিখ চালু হবে':P.up.length?'আগামী '+bn(P.up.length)+'টি কাজ':'তারিখ ঠিক হলে এখানে দেখাবে'}</div></div></div>
    <div class="uplist${lk?' locked':''}">${P.up.map(u=>{const t=new Date(u.at),n=Math.round((dayStart(u.at)-dayStart(Date.now()))/864e5);return `<div class="dl"><div class="dld">${lk?LOCK:`<b>${bn(t.getDate())}</b><span>${MON[t.getMonth()]}</span>`}</div><div class="dlt"><b>${esc(u.t)}</b><div class="small">${PTYPES[u.ty]}${STAFF&&STAFF.manage&&u.id?` · <button class="lnk" data-updel="${u.id}">মুছুন</button>`:''}</div></div><span class="pill ${lk?'need':'done'}">${lk?'পেমেন্টের পর':n<=1?'আসছে শিগগির':bn(n)+' দিন পর'}</span></div>`}).join('')}</div>
    <p class="small" style="margin:10px 0 0">ডেলিভারির তারিখ ঠিক করেন আপনার ডিজাইন ম্যানেজার, তারিখ বদলালে এখানে নিজে থেকে আপডেট হবে।</p>${STAFF&&STAFF.manage?'<button class="btn sm" data-upadd="1" style="margin-top:10px">ডেলিভারির তারিখ যোগ করুন</button>':''}</div></div>
   <div>
    <div class="panel pkgbox" style="margin-bottom:16px"><h3>আপনার প্যাকেজ</h3>${P.del.map(d=>`<div class="pkrow"><span>${d[0]}</span><b>${bn(d[1])}টি</b></div>`).join('')}${P.services.map(x=>`<div class="pkrow"><span>${esc(x.n)}</span><b>${bn(x.q)}টি</b></div>`).join('')}<div class="pkrow tot"><span>মোট মূল্য</span><b>${tk(P.price)}</b></div><p class="small" style="margin:8px 0 0">কোটেশন অনুযায়ী প্যাকেজ কনফার্ম করেছেন ${P.soldBy}</p>${STAFF?'':'<button class="btn sm ghost" data-repur="1" style="margin-top:10px">আবার নিতে চান? নতুন প্যাকেজের অনুরোধ</button>'}</div>
    
    <div class="panel" style="margin-bottom:16px"><h3>পরবর্তী পেমেন্ট</h3>${due?`<p style="margin:0"><b>${due.m}</b></p><p class="small" style="margin:0">${due.due?'শেষ তারিখ '+fdate(due.due,false):due.when}</p><p style="font:800 30px var(--f);margin:4px 0;color:var(--acc)">${tk(due.amt)}</p>${due.st===2?'<span class="pill need">যাচাই চলছে</span>':due.st<0?'<p class="small">কাজ ৫০% হলে পরিশোধের অনুরোধ আসবে।</p>':payBtn(due)}`:'<p>সব পেমেন্ট পরিশোধিত। ধন্যবাদ!</p>'}</div>
    <div class="panel"><h3>মতামত বা অনুরোধ</h3><p class="small">কোনো কাজ নিয়ে পরে কিছু জানাতে চাইলে এখানে লিখুন। আমাদের টিম দেখে ব্যবস্থা নেবে।</p>${STAFF?'':'<button class="btn sm" data-fb="">মতামত বা অনুরোধ জানান</button>'}
     ${P.fb.length?`<div style="margin-top:12px">${P.fb.slice().reverse().map(f=>`<div class="wi" style="padding:8px 0"><div><b style="font-size:15px">${esc(f.w)}</b><div class="small">${esc(f.x)}${f.shot?` · <a href="${f.shot}" target="_blank" rel="noopener">স্ক্রিনশট</a>`:''}</div></div>${STAFF?`<select class="sl" data-fbst="${f.id}" aria-label="অবস্থা">${FBST.map((x,i)=>`<option value="${i}"${i===f.st?' selected':''}>${x}</option>`).join('')}</select>`:`<span class="pill ${f.st===3?'ok':f.st===0?'need':''}">${FBST[f.st]}</span>`}</div>`).join('')}</div>`:''}</div>
    <div class="panel tcbox" style="margin-top:16px"><h3>শর্তাবলি ও চুক্তি</h3>${P.terms&&P.terms.length?`<p class="small" style="margin:0 0 6px">অনবোর্ডিংয়ের সময় যে বিষয়গুলোতে দুই পক্ষ সম্মত হয়েছে</p><ol class="tcl">${P.terms.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="small" style="margin:8px 0 0">সর্বশেষ আপডেট: ${fdate(P.termsAt,false)}</p>${STAFF?'<button class="btn sm" data-tedit="1" style="margin-top:10px">শর্তাবলি এডিট করুন</button>':''}`:`<p class="small" style="margin:0">এখনো কোনো শর্তাবলি যোগ করা হয়নি।</p>${STAFF?'<button class="btn sm" data-tedit="1" style="margin-top:10px">শর্তাবলি যোগ করুন</button>':''}`}</div>
   </div>
  </div>`;
 }
 if(ptab==='work'){
  const f0=pfrom?pymd(pfrom):-Infinity,f1=pto?pymd(pto)+864e5:Infinity;
  const inRange=P.done.filter(w=>{return w.at>=f0&&w.at<f1});
  const list=inRange.filter(w=>(pty==='all'||w.ty===+pty)&&(pty!=='0'||psub==='all'||w.sub===psub));
  const cnt=k=>inRange.filter(k).length;
  const PRE=[['all','সব সময়'],['month','এই মাস'],['d10','১ থেকে ১০ তারিখ'],['d7','শেষ ৭ দিন'],['last','গত মাস']];
  h=`<div class="dh"><div><h1>সম্পন্ন কাজ</h1><div class="small">অনুমোদিত ও ডেলিভারি হওয়া সব কাজ। টিম আপলোড করলেই এখানে নিজে থেকে যোগ হয়।</div></div></div>
  <div class="panel" style="margin-bottom:14px">
   <div class="datebar"><div class="tabs" style="margin:0">${PRE.map(x=>`<button class="${ppre===x[0]?'on':''}" data-pre="${x[0]}">${x[1]}</button>`).join('')}</div>
    <div class="drange"><label>থেকে<input type="date" id="pf" value="${pfrom}"></label><label>পর্যন্ত<input type="date" id="pt" value="${pto}"></label></div></div>
   <div class="sumrow"><div><b>${bn(inRange.length)}</b><span>মোট কাজ</span></div><div><b>${bn(cnt(w=>w.ty===0))}</b><span>ডিজাইন</span><em>অ্যাড কপি ${bn(cnt(w=>w.sub==='ad'))} · রেগুলার ${bn(cnt(w=>w.sub==='reg'))}</em></div><div><b>${bn(cnt(w=>w.ty===1))}</b><span>মোশন গ্রাফিক্স</span></div><div><b>${bn(cnt(w=>w.ty===2))}</b><span>প্রমোশনাল কনটেন্ট / রিলস</span></div></div>
  </div>
  <div class="tabs"><button class="${pty==='all'?'on':''}" data-pty="all">সব</button>${PTYPES.map((t,i)=>`<button class="${pty===String(i)?'on':''}" data-pty="${i}">${t}</button>`).join('')}</div>
  ${pty==='0'?`<div class="tabs subtabs"><button class="${psub==='all'?'on':''}" data-psub="all">সব ডিজাইন</button><button class="${psub==='ad'?'on':''}" data-psub="ad">অ্যাড কপি ডিজাইন</button><button class="${psub==='reg'?'on':''}" data-psub="reg">রেগুলার পোস্ট ডিজাইন</button></div>`:''}
  <div class="wgrid">${list.map(w=>`<div class="wt"><div class="th ${w.ty!==0?'v':''}" style="--ar:${w.ty!==0?'4/5':'1/1'};background:${w.img?`url(${w.img}) center/cover`:`linear-gradient(160deg,${GRT[w.id%6]},${GRT[(w.id+1)%6]})`}"></div><div class="bd"><b>${esc(w.t)}</b><span class="small">${w.ty===0?DSUB[w.sub]:PTYPES[w.ty]} · ${fdate(w.at,false)}</span><div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${w.file?`<a class="btn sm ghost" href="${esc(w.file)}"${w.ty===2?' target="_blank" rel="noopener">দেখুন / ডাউনলোড':'>ডাউনলোড'}</a>`:''}${STAFF?'':`<button class="btn sm ghost" data-fb="${esc(w.t)}">মতামত দিন</button>`}</div></div></div>`).join('')||'<p class="small">এই সময়ে বা এই ধরনের কোনো সম্পন্ন কাজ নেই।</p>'}</div>`;
 }
 if(ptab==='ads'){
  const A=P.ads,sp=A.reduce((a,x)=>a+x.a,0),ms=A.reduce((a,x)=>a+x.m,0),man=STAFF&&STAFF.manage;
  h=`<div class="dh"><div><h1>অ্যাড রিপোর্ট</h1><div class="small">Facebook ও Instagram</div></div>${man?'<button class="btn sm" data-adedit="0">ক্যাম্পেইন যোগ করুন</button>':''}</div>
  ${A.length?`<div class="kpis">${[[tk(sp),'মোট খরচ'],[bn(ms),'মেসেজ এসেছে'],[ms?tk(sp/ms):'—','প্রতি মেসেজের খরচ'],[bn(A.filter(x=>x.on).length),'চলমান ক্যাম্পেইন']].map(k=>`<div class="kpi"><div class="v">${k[0]}</div><div class="l">${k[1]}</div></div>`).join('')}</div>
  <div class="panel"><h3>ক্যাম্পেইন</h3><table class="stack"><thead><tr><th>ক্যাম্পেইন</th><th>প্ল্যাটফর্ম</th><th>খরচ</th><th>মেসেজ</th><th>অবস্থা</th>${man?'<th></th>':''}</tr></thead><tbody>${A.map(x=>`<tr><td>${esc(x.n)}</td><td>${x.p}</td><td>${tk(x.a)}</td><td>${bn(x.m)}</td><td><span class="pill ${x.on?'ok':''}">${x.on?'চলছে':'শেষ'}</span></td>${man?`<td><button class="btn sm ghost" data-adedit="${x.id}">এডিট</button></td>`:''}</tr>`).join('')}</tbody></table></div>`
  :'<div class="panel"><p style="margin:0">এখনো কোনো অ্যাড রিপোর্ট নেই। ক্যাম্পেইন চালু হলে খরচ আর মেসেজের হিসাব এখানে দেখতে পাবেন।</p></div>'}`;
 }
 if(ptab==='pay'){
  h=`<div class="dh"><div><h1>পেমেন্ট</h1><div class="small">${P.pkg} · মোট ${tk(P.price)}</div></div></div>
  <div class="panel"><table class="stack"><thead><tr><th>কিস্তি</th><th>কখন</th><th>টাকা</th><th>অবস্থা</th><th></th></tr></thead><tbody>${P.inv.map(v=>{const s={paid:['ok','পরিশোধিত'],ver:['need','যাচাই চলছে'],off:['','বাতিল'],od:['late','শেষ তারিখ পার'],un:v.st<0?['','অপেক্ষমাণ']:['need','পরিশোধের সময় হয়েছে']}[vSt(v)];return `<tr><td>${v.m}</td><td>${v.due&&v.st<3?'শেষ তারিখ '+fdate(v.due,false):v.when}</td><td>${tk(v.amt)}</td><td><span class="pill ${s[0]}">${s[1]}</span></td><td>${v.st<0?'':payBtn(v)||`<button class="btn sm ghost" data-pinv="${v.id}">${v.st===3?'রিসিট দেখুন':'ইনভয়েস দেখুন'}</button>`}</td></tr>`}).join('')}</tbody></table>
  <p class="small" style="margin-top:10px">নিয়ম: কাজ শুরুর আগে ৫০% অ্যাডভান্স, আর ৫০% কাজ সম্পন্ন হলে বাকি ৫০%। দ্বিতীয় কিস্তি বাকি থাকলে পরবর্তী ডেলিভারি সাময়িকভাবে স্থগিত থাকে।</p></div>`;
 }
 if(STAFF)h=`<div class="staffbar"><b>টিম ভিউ</b> · ${esc(P.client)} · ক্লায়েন্ট যা দেখেন তা-ই। পেমেন্ট ক্লায়েন্ট করেন; এখান থেকে শর্তাবলি আর মতামতের অবস্থা${STAFF.manage?', ডেলিভারির তারিখ আর অ্যাড রিপোর্ট':''} বদলানো যায়।</div>`+h;
 $('#pmain').innerHTML=h;
 if(ptab==='home')countUp($('#pmain'));
}
function countUp(root){const els=root.querySelectorAll('[data-cu]');if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const t0=performance.now(),D=1400;els.forEach(e=>e.textContent=bn(0));
 const st=t=>{const k=Math.min(1,(t-t0)/D),e2=1-Math.pow(1-k,3);els.forEach(e=>e.textContent=bn(Math.round(+e.dataset.cu*e2)));if(k<1)requestAnimationFrame(st)};requestAnimationFrame(st)}
const head=t=>`<div style="display:flex;justify-content:space-between;gap:10px"><h2 style="font-size:24px;margin:0">${t}</h2>${MX}</div>`;
/* A popup whose button runs fn(); it closes with a message when that works. */
function sheet(html,btn,fn,msg){$('#mbox').innerHTML=html+`<div class="err" id="sh-err" role="alert"></div><button class="btn" style="width:100%" id="sh-ok">${btn}</button>`;$('#modal').classList.add('open');
 $('#sh-ok').onclick=e=>busy(e.target,async()=>{await fn();closeModal();toast(msg)},$('#sh-err'))}
function openTE(){sheet(head('শর্তাবলি ও চুক্তি এডিট')+`<p class="small">প্রতি লাইনে একটি শর্ত লিখুন। সেভ করলে ক্লায়েন্টের পোর্টালে সঙ্গে সঙ্গে আপডেট হবে।</p>
  <div class="q"><textarea class="inp" id="te-x" rows="9" aria-label="শর্তাবলি" placeholder="যেমন: প্রতিটি কাজে সর্বোচ্চ ২ বার রিভিশন করা যাবে।">${esc(P.terms.join('\n'))}</textarea></div>`,'সেভ করুন',
 ()=>pact('/terms',{lines:$('#te-x').value.split('\n').map(x=>x.trim()).filter(Boolean)}),'শর্তাবলি আপডেট হয়েছে')}
function openFb(work){sheet(head('মতামত বা অনুরোধ জানান')+`<p class="small">তাৎক্ষণিক ফিডব্যাকের জন্য আপনার গ্রুপ ব্যবহার করুন। পরে কিছু জানাতে চাইলে এখানে লিখুন।</p>
  <div class="q"><label for="fb-w">কোন কাজ নিয়ে</label><select class="inp" id="fb-w"><option>সাধারণ মতামত</option>${P.done.map(w=>`<option${w.t===work?' selected':''}>${esc(w.t)}</option>`).join('')}</select></div>
  <div class="q"><label for="fb-x">আপনার মতামত</label><textarea class="inp" id="fb-x" placeholder="কী পরিবর্তন বা কী জানতে চান লিখুন"></textarea></div>
  <div class="q"><label for="fb-f">স্ক্রিনশট <span class="hint">(ঐচ্ছিক)</span></label><input type="file" id="fb-f" accept="image/*" class="inp"></div>`,'পাঠান',
 async()=>{const x=$('#fb-x').value.trim();if(!x)throw Error('মতামত লিখুন');await pact('/feedback',formOf({subject:$('#fb-w').value,body:x,shot:await photo($('#fb-f').files[0])}))},'আপনার মতামত টিমের কাছে গেছে')}
function openUp(){sheet(head('ডেলিভারির তারিখ')+`<p class="small">ক্লায়েন্টের পোর্টালে "পরবর্তী ডেলিভারি"-তে দেখাবে। এডিটিং চলছে এমন ভিডিওর তারিখ নিজে থেকেই আসে।</p>
  <div class="q"><label for="up-t">কাজের নাম</label><input class="inp" id="up-t" placeholder="যেমন: নতুন সিরাম লঞ্চ পোস্ট"></div>
  <div class="q"><label for="up-y">ধরন</label><select class="inp" id="up-y">${PTYPES.map((x,i)=>`<option value="${i}">${x}</option>`).join('')}</select></div>
  <div class="q"><label for="up-d">তারিখ</label><input class="inp" type="date" id="up-d" min="${ymd(new Date())}"></div>`,'সেভ করুন',
 ()=>pact('/deliveries',{title:$('#up-t').value.trim(),type:+$('#up-y').value,due_on:$('#up-d').value}),'ডেলিভারির তারিখ যোগ হয়েছে')}
function openCamp(id){const a=P.ads.find(x=>x.id===id)||{n:'',p:'Facebook',a:'',m:'',on:true},n=v=>v.replace(/[^0-9]/g,'')||0;
 sheet(head(id?'ক্যাম্পেইন এডিট':'ক্যাম্পেইন যোগ করুন')+`<p class="small">Meta Ads API যুক্ত হওয়ার আগে সংখ্যাগুলো Ads Manager দেখে এখানে বসান।</p>
  <div class="q"><label for="ca-n">ক্যাম্পেইনের নাম</label><input class="inp" id="ca-n" value="${esc(a.n)}"></div>
  <div class="q"><label for="ca-p">প্ল্যাটফর্ম</label><select class="inp" id="ca-p">${['Facebook','Instagram'].map(x=>`<option${x===a.p?' selected':''}>${x}</option>`).join('')}</select></div>
  <div class="q"><label for="ca-a">খরচ (৳)</label><input class="inp" id="ca-a" inputmode="numeric" value="${a.a}"></div>
  <div class="q"><label for="ca-m">মেসেজ এসেছে</label><input class="inp" id="ca-m" inputmode="numeric" value="${a.m}"></div>
  <div class="q"><label for="ca-o">অবস্থা</label><select class="inp" id="ca-o"><option value="1">চলছে</option><option value="0"${a.on?'':' selected'}>শেষ</option></select></div>
  ${id?'<button type="button" class="lnk" id="ca-x">এই ক্যাম্পেইন মুছুন</button>':''}`,'সেভ করুন',
 ()=>pact('/ads',{id:id||null,campaign:$('#ca-n').value.trim(),platform:$('#ca-p').value,spend:+n($('#ca-a').value),messages:+n($('#ca-m').value),running:$('#ca-o').value==='1'}),'অ্যাড রিপোর্ট আপডেট হয়েছে');
 if(id)$('#ca-x').onclick=e=>{const t=e.currentTarget;ask('এই ক্যাম্পেইন মুছবেন?',{danger:1}).then(y=>y&&busy(t,async()=>{await pact('/ads/'+id+'/remove');closeModal();toast('ক্যাম্পেইন মোছা হয়েছে')}))}}
/* ---------- invoices ---------- */
function drawPortalInv(){const v=P.inv.find(x=>x.id===PIX);
 qModal(`<div class="noprint" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:12px"><div><div class="small">ক্লায়েন্ট পোর্টাল · পেমেন্ট</div><h2 style="font-size:20px;margin:2px 0">${v.m}</h2></div>${MX}</div>
 ${invHTML(invObj(P.doc,P.inv,v,!STAFF,!!STAFF))}
 <div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn ghost" data-iprint>PDF ডাউনলোড / প্রিন্ট</button></div>`);
 $('#mbox').classList.add('invm');
 if(!STAFF&&v.st===0){v.st=1;post(URLS.portal+'/invoices/'+v.id+'/seen').catch(()=>{})}
}
IVPAY.send=async(id,form)=>{await pact('/invoices/'+id+'/pay',form);drawPortalInv()};
function videoHTML(){const v=P.video;if(!v)return '';const end=v.obts+v.dld*864e5,left=Math.ceil((end-Date.now())/864e5);
 return `<div class="panel cpt"><div class="cpth"><div><h3 style="margin:0">ভিডিও কনটেন্টের কমিটমেন্ট</h3><div class="small">অনবোর্ড ${fdate(v.obts,false)} · ${bn(v.dld)} দিনের মধ্যে ${bn(v.t)}টি ভিডিও</div></div><div class="cptd"><b>${fdate(end,false)}</b><span>${v.d>=v.t?'সব ভিডিও ডেলিভারি হয়েছে':left>=0?bn(left)+' দিন বাকি':'সময় পার হয়েছে, টিম যোগাযোগ করবে'}</span></div></div>
 <div class="mbar" style="margin:10px 0"><i style="width:${Math.round(v.d/(v.t||1)*100)}%"></i></div>
 ${v.jobs.map(J=>`<div class="cptj"><b>${esc(J.t)}</b><div class="jst sm">${[0,1,2,3,4].map(s=>`<div class="js ${s<J.st||(s===4&&J.st===4)?'d':s===J.st?'c':''}"><i></i><span>${s<4?STG[s]:'ডেলিভারি'}</span></div>`).join('')}</div></div>`).join('')}</div>`}

$('#pmain')?.addEventListener('change',e=>{const t=e.target;if(t.id==='pf'){pfrom=t.value;ppre='';renderPortal()}if(t.id==='pt'){pto=t.value;ppre='';renderPortal()}
 if(t.dataset.fbst)pact('/feedback/'+t.dataset.fbst,{status:+t.value}).then(()=>toast('অবস্থা আপডেট হয়েছে'),er=>toast(er.message))});
$('#pmain')?.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;const d=t.dataset;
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
 if(d.tedit)openTE();
 if(d.pinv){PIX=+d.pinv;drawPortalInv()}
 if(d.upadd)openUp();
 if(d.updel)ask('এই তারিখটা মুছবেন?',{danger:1}).then(y=>y&&busy(t,()=>pact('/deliveries/'+d.updel+'/remove')));
 if(d.adedit)openCamp(+d.adedit);
 if(d.repur)busy(t,async()=>{await pact('/package');toast('অনুরোধ সেলস টিমের কাছে গেছে। নতুন কোটেশন আপনার WhatsApp-এ আসবে')});
});
if(P)renderPortal();
