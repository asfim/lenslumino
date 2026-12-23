/* ---------- shared: roles, working days, boards ---------- */
const posOf=m=>Array.isArray(m.pos)?m.pos:[m.pos||'ed'];
const RDN=['মূল কাজ (প্রথমবার)','১ম কারেকশন','২য় কারেকশন','৩য় কারেকশন'];
const wdays=(f0,f1)=>{let n=0;for(let t=dayStart(f0)+3*36e5;t<f1&&n<800;t+=864e5)if(new Date(t).getDay()!==5)n++;return Math.max(1,n)};
const addWD=(t,n)=>{let d=dayStart(t);while(n>0){d+=864e5;if(new Date(d+3*36e5).getDay()!==5)n--}return d};
const dDue=c=>dayStart(Date.now()-c.ob*864e5)+(c.dlD||30)*864e5;
function roleBoard(title,list){const t0=dayStart(Date.now()),days=[];for(let i=6;i>=0;i--)days.push(t0-i*864e5);const f20=t0-19*864e5,rk=list.map(m=>({n:m.n,c:m.ts.filter(t=>t>=f20).length})).sort((a,b)=>b.c-a.c);
 return `<div class="panel" style="margin-top:14px"><h3>${title}</h3><div style="overflow:auto"><table class="stack kt"><thead><tr><th>দিন অনুযায়ী কাজ</th>${days.map(x=>`<th>${new Date(x+3*36e5).getDay()===5?'শুক্র (ছুটি)':new Date(x).toLocaleDateString('bn-BD',{day:'numeric',month:'short'})}</th>`).join('')}</tr></thead><tbody>${list.map(m=>`<tr><td><b>${esc(m.n)}</b></td>${days.map(x=>`<td>${bn(m.ts.filter(t=>t>=x&&t<x+864e5).length)}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="8" class="small">এই পদে কেউ নেই</td></tr>`}</tbody></table></div>
 <div class="small" style="margin:12px 0 6px;font-weight:700">২০ দিনের লিডার বোর্ড</div><div class="gl">${rk.map((x,i)=>`<div class="glr" style="grid-template-columns:2.2em 1fr auto"><b>${['🥇','🥈','🥉'][i]||bn(i+1)}</b><span>${esc(x.n)}</span><b>${bn(x.c)}টি</b></div>`).join('')}</div></div>`}
const DBOARD=()=>roleBoard('গ্রাফিক ডিজাইনার',DGN.map((n,i)=>({n,ts:S.design.w.filter(x=>x.by===i&&!x.rd).map(x=>x.ts)})));
const CBOARD=r=>roleBoard(CROLE[r],cOf(r).map(n=>({n,ts:cWorks().filter(x=>x.ty===r&&x.by===n).map(x=>x.ts)})));
function capETA(items){const kind=x=>x.k||(SVCI.find(s=>s[0]===x.n)||[])[2],cnt=(...k)=>items.filter(x=>k.includes(kind(x))).reduce((a,x)=>a+(+x.q||0),0),dz=cnt('post','ad','motion'),vd=cnt('video'),D=S.design,C=S.content;
 const dB=D.cls.reduce((a,c)=>a+Math.max(0,c.t-c.d),0),vB=C.jobs.filter(J=>J.st<4).length,ecap=Math.max(1,cOf('ed').length*(S.fin.kpi.c||1)),pipe=C.sla.reduce((a,x)=>a+x,0);
 return {d:dz?addWD(Date.now(),Math.ceil((dB+dz)/Math.max(1,D.cap))):null,v:vd?addWD(Date.now(),Math.ceil((vB+vd)/ecap)+pipe):null,dB,vB}}
/* ---------- graphic design dept ---------- */
const DCAT=['রেগুলার পোস্ট ডিজাইন','অ্যাড কপি ডিজাইন','লোগো / ব্র্যান্ড','কভার / ব্যানার','অন্যান্য','মোশন গ্রাফিক্স'];
let DV={cl:'all',up:{cl:0,cat:0,by:0,rd:0,file:null,img:'',t:''}};
const dcl=i=>S.design.cls[i];
function dDay(ts){return Math.round((dayStart(Date.now())-dayStart(ts))/864e5)}
/* Approved first versions in the chosen period, and the target for the working days in it (Fridays off). */
FD.gkpi={p:'w',f:'',t:''};
/* The KPI page's period: its days, working days without Fridays, and whether each day gets its own column (14 days or fewer). */
function gkRange(){let [f0,f1]=fdRange(FD.gkpi);const e=dayStart(Date.now())+864e5;if(f1>e)f1=e;const W=S.design.w.filter(x=>!x.rd);if(!f0)f0=dayStart(Math.min(Date.now(),...W.map(x=>x.ts)));
 const days=[];for(let t=f0;t<f1;t+=864e5)days.push(dayStart(t+36e5));return {f0,f1,days,wd:days.filter(t=>new Date(t).getDay()!==5).length,cols:days.length<=14}}
function gPeriod(){let [f0,f1]=fdRange(FD.gov);const e=dayStart(Date.now())+864e5;if(f1>e)f1=e;const W=S.design.w.filter(x=>!x.rd);if(!f0)f0=dayStart(Math.min(Date.now(),...W.map(x=>x.ts)));
 let wd=0;for(let t=f0;t<f1;t+=864e5)if(new Date(t+36e5).getDay()!==5)wd++;return {f0,f1,wd,W:W.filter(x=>x.ts>=f0&&x.ts<f1)}}
function renderDesign(){
 const D=S.design,el=$('#t-gd');const own=ME.self;
 const head=(t,sub)=>`<div class="dh"><div><div class="small">Graphic Design</div><h1>${t}</h1>${sub?`<div class="small">${sub}</div>`:''}</div></div>`;
 const remAll=D.cls.reduce((a,c)=>a+c.t-c.d,0),totAll=D.cls.reduce((a,c)=>a+c.t,0),doneAll=totAll-remAll;
 const today=D.w.filter(x=>!x.rd&&dDay(x.ts)===0),cnt=b=>today.filter(x=>x.by===b).length;
 if(tab==='g-ov'){
  const G=gPeriod(),PL=fdLabel(FD.gov),gt=DTGT*G.wd,pc=b=>G.W.filter(x=>x.by===b).length;
  el.innerHTML=head('Overview & Leaderboard','Only client-approved work is counted · '+PL)+fdBar('gov')+kpiRow([[D.cls.length,'Onboarded Clients','#7b5cff','doc'],[totAll,'Total Work','#2955d7','doc'],[doneAll,'Approved (Current Packages)','#0f9f8f','check'],[remAll,'Remaining','#d6336c','clock'],[`${bn(G.W.length)} / ${bn(gt*DGN.length)}`,PL+' Approved / Target','#e8590c','check']])
  +`<div class="dgrid">${DGN.map((n,b)=>{const c=pc(b),p=Math.min(100,Math.round(c/(gt||1)*100));return `<div class="panel dgc"><div class="clh"><div class="cav">${n.slice(0,1)}</div><div><b>${n}</b><div class="small">ডিজাইনার · টার্গেট ${bn(gt)}টি (${bn(G.wd)} কর্মদিবস)</div></div><span class="pill ${c>=gt?'ok':'need'}">${c>=gt?'টার্গেট পূর্ণ':bn(gt-c)+'টি বাকি'}</span></div><div class="dnum"><b>${bn(c)}</b><span>/ ${bn(gt)} কনফার্ম</span></div><div class="mbar"><i style="width:${p}%"></i></div></div>`}).join('')}</div>
  <div class="panel" style="margin-top:14px"><h3>ক্লায়েন্ট অনুযায়ী কাজের হিসাব</h3><p class="small">টিম প্রতিদিন গড়ে ${bn(D.cap)}টা কাজ কনফার্ম করতে পারে। সেই হিসাবে কবে শেষ হবে সিস্টেম নিজেই বের করে।</p>
  <div class="gl">${D.cls.map((c,i)=>{const rm=c.t-c.d,p=Math.round(Math.min(c.d,c.t0)/(c.t0||1)*100),days=Math.ceil(rm/D.cap);return `<div class="glr"><div><b>${esc(c.n)}</b><div class="small">অনবোর্ড: ${c.ob===0?'আজ':fdate(Date.now()-c.ob*864e5,false)} · ডেডলাইন ${fdate(dDue(c),false)}${c.t>c.d&&addWD(Date.now(),Math.ceil((c.t-c.d)/D.cap))>dDue(c)?' <span class="pill late">দেরি হতে পারে</span>':''}</div></div><div class="gm"><span>${bn(c.d)} / ${bn(c.t)}</span><div class="mbar"><i style="width:${p}%"></i></div></div><div class="gr"><b>${bn(rm)}টি বাকি</b><span class="small">${rm?`টিমের ${bn(days)} দিনের কাজ`:'সব শেষ'}</span>${c.po?`<a class="lnk" href="${URLS.portal}/view/${c.code}">ক্লায়েন্টের পোর্টাল দেখুন</a>`:''}</div></div>`}).join('')}</div></div>`}
 if(tab==='g-up'){
  const u=DV.up;
  const list=D.w.filter(x=>x.file||x.t).slice().sort((a,b)=>b.ts-a.ts).filter(x=>DV.cl==='all'||String(x.c)===DV.cl).slice(0,12);
  el.innerHTML=head('Upload Work','Upload approved designs here. They appear in the client portal automatically.')+`<div class="upg"><div class="panel"><h3>New Approved Design</h3>
  <div class="q"><label for="du-c">ক্লায়েন্ট</label><select class="inp" id="du-c">${D.cls.map((c,i)=>`<option value="${i}"${u.cl===i?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div>
  <div class="q"><label for="du-k">ক্যাটাগরি</label><select class="inp" id="du-k">${DCAT.map((c,i)=>`<option value="${i}"${u.cat===i?' selected':''}>${c}</option>`).join('')}</select></div>
  ${!own?`<div class="q"><label for="du-b">কে করেছেন</label><select class="inp" id="du-b">${DGN.map((n,i)=>`<option value="${i}"${u.by===i?' selected':''}>${n}</option>`).join('')}</select></div>`:''}
  <div class="q"><label for="du-t">কাজের নাম <span class="hint">(ঐচ্ছিক)</span></label><input class="inp" id="du-t" value="${esc(u.t)}" placeholder="যেমন: নতুন সিরাম লঞ্চ পোস্ট"></div>
  <div class="q"><label for="du-f">ফাইল (JPG, PNG, WEBP; মোশন হলে MP4 বা GIF, সর্বোচ্চ ১৫ MB)</label><input type="file" id="du-f" accept=".jpg,.jpeg,.png,.webp,.gif,.mp4" class="inp">${u.file?`<div class="small" style="margin-top:4px">বাছা হয়েছে: ${esc(u.file.name)}</div>`:''}${u.img?`<img class="dprev" src="${u.img}" alt="">`:''}</div>
  <div class="q"><label for="du-r">এটা কোন বারের কাজ</label><select class="inp" id="du-r">${RDN.map((x,i)=>`<option value="${i}"${(u.rd||0)===i?' selected':''}>${x}</option>`).join('')}</select><div class="small" style="margin-top:4px">মূল কাজ KPI-তে গোনা হয়। কারেকশন আলাদা গোনা হয়, KPI-তে না।</div></div>
  <div class="err" id="du-err"></div><button class="btn" style="width:100%" id="du-go">ক্লায়েন্ট কনফার্ম করেছেন, আপলোড করুন</button>
  <p class="small" style="margin:10px 0 0">ফাইল এখানে ও ক্লায়েন্টের পোর্টালে সঙ্গে সঙ্গে দেখা যাবে, ক্লায়েন্ট মূল ফাইলটা ডাউনলোড করতে পারবেন।</p></div>
  <div class="panel"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">সাম্প্রতিক আপলোড</h3><select class="inp" id="du-fl" style="width:auto"><option value="all">সব ক্লায়েন্ট</option>${D.cls.map((c,i)=>`<option value="${i}"${DV.cl===String(i)?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div>
  <div class="dgal">${list.map(x=>`<div class="dgi"><a class="dth" style="display:block;background:${x.img?`url(${x.img}) center/cover`:`linear-gradient(160deg,${GRT[x.id%6]},${GRT[(x.id+1)%6]})`}"${x.file?` href="${x.file}" target="_blank" rel="noopener"`:''} aria-label="ফাইল খুলুন"></a><b>${esc(x.t||'নামহীন কাজ')}</b><span class="small">${esc(dcl(x.c).n)} · ${DCAT[x.cat]||''}</span><span class="small">${x.by==null?'—':dm(x.by)} · ${fdate(x.ts)}</span></div>`).join('')||'<p class="small">এই ক্লায়েন্টের কোনো আপলোড নেই।</p>'}</div></div></div>`}
 if(tab==='g-plan'){
  const P=D.plan,pn=P.flat().reduce((a,x)=>a+x.n,0),out=remAll-pn,DN=['আজ','কাল','পরশু'];
  el.innerHTML=head('3-Day Roadmap','Planned workload for each client over the next 3 days')+`<div class="panel" style="margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:space-between"><div><b>Daily Team Capacity: ${D.cap}</b><div class="small">Prioritizes oldest onboarded clients first. Managers can rearrange days manually.</div></div>${own?'':'<div style="display:flex;gap:8px"><button class="btn ghost sm" data-dcap="-1">− Capacity</button><button class="btn ghost sm" data-dcap="1">+ Capacity</button><button class="btn sm" data-dauto="1">Auto Plan</button></div>'}</div>
  ${out>0?`<div class="lockbar" style="margin-bottom:14px"><div><b>৩ দিনে ${bn(out)}টি কাজ কুলাবে না</b><div>বাকি কাজের জন্য আরও ডিজাইনারের কথা ভাবুন।</div></div></div>`:''}
  <div class="rm3">${P.map((day,di)=>{const t=day.reduce((a,x)=>a+x.n,0);return `<div class="panel rmc"><div class="rmh"><b>${DN[di]}</b><span class="small">${fdate(Date.now()+di*864e5,false)}</span><span class="pill ${t>D.cap?'late':t>=D.cap?'ok':'need'}">${bn(t)} / ${bn(D.cap)}</span></div>
   ${day.map((x,k)=>`<div class="rmi"><div><b>${esc(dcl(x.i).n)}</b><div class="small">${bn(x.n)}টি কাজ</div></div><div class="rmb">${!own&&di>0?`<button class="ib" data-dmv="${x.o}.${di}.${di-1}" title="আগের দিনে">←</button>`:''}${!own&&di<2?`<button class="ib" data-dmv="${x.o}.${di}.${di+1}" title="পরের দিনে">→</button>`:''}</div></div>`).join('')||'<p class="small">কোনো কাজ নেই</p>'}</div>`}).join('')}</div>`}
 if(tab==='g-kpi'){
  const R=gkRange(),PL=fdLabel(FD.gkpi),t0=dayStart(Date.now()),days=R.cols?R.days:[],inR=x=>x.ts>=R.f0&&x.ts<R.f1,cell=(b,d)=>D.w.filter(x=>x.by===b&&!x.rd&&dayStart(x.ts)===d).length,B=own&&ME.design!=null?[ME.design]:DGN.map((_,i)=>i);
  el.innerHTML=head('Weekly KPI','Calculated automatically from approved work · '+PL+' · '+bn(R.wd)+' কর্মদিবস')+fdBar('gkpi')+(R.cols?'':`<p class="small" style="margin:0 0 8px">${bn(R.days.length)} দিনের সময়, তাই দিন অনুযায়ী ঘর না দেখিয়ে শুধু মোট দেখানো হচ্ছে। দিনের হিসাব দেখতে ১৪ দিন বা কম সময় বেছে নিন।</p>`)+`<div class="panel" style="overflow:auto"><table class="stack kt"><thead><tr><th>Designer</th>${days.map(d=>`<th>${d===t0?'Today ('+fdate(d,false)+')':fdate(d,false)}</th>`).join('')}<th>Total</th><th>Target</th><th>Achievement</th><th>Restrictions</th></tr></thead><tbody>${B.map(b=>{const v=days.map(d=>cell(b,d)),t=D.w.filter(x=>x.by===b&&!x.rd&&inR(x)).length,tg=DTGT*R.wd,p=Math.round(t/(tg||1)*100);return `<tr><td><b>${dm(b)}</b></td>${v.map(x=>`<td><span class="kc ${x>=DTGT?'g':x>=DTGT*.6?'y':'r'}">${x}</span></td>`).join('')}<td><b>${t}</b></td><td>${tg}</td><td><span class="pill ${p>=100?'ok':p>=70?'need':'late'}">${p}%</span></td><td>${discPill(dm(b))}</td></tr>`}).join('')}</tbody></table></div>
  <p class="small" style="margin-top:10px">টার্গেট: প্রতিদিন ${bn(DTGT)}টি কনফার্ম × ${bn(R.wd)} কর্মদিবস (শুক্রবার ছুটি)।</p>`}
 if(tab==='g-ov'){const CR=D.cls.map((c,i)=>[c.n,[1,2,3].map(k=>D.w.filter(x=>x.c===i&&x.rd===k).length)]).filter(x=>x[1].some(Boolean));
  el.insertAdjacentHTML('beforeend',DBOARD()+`<div class="panel" style="margin-top:14px"><h3>কারেকশন (আপলোডের সময় বাছাই থেকে)</h3>${CR.length?`<div style="overflow:auto"><table class="stack"><thead><tr><th>ক্লায়েন্ট</th><th>১ম</th><th>২য়</th><th>৩য়</th></tr></thead><tbody>${CR.map(x=>`<tr><td><b>${esc(x[0])}</b></td>${x[1].map(n=>`<td>${bn(n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="small">এখনো কোনো কারেকশন আপলোড হয়নি। আপলোডের সময় "১ম / ২য় / ৩য় কারেকশন" বাছলে এখানে গোনা হবে।</p>'}</div>`)}
}
const dKeep=()=>{const u=DV.up;u.t=$('#du-t').value;u.cl=+$('#du-c').value;u.cat=+$('#du-k').value;u.rd=+$('#du-r').value;if($('#du-b'))u.by=+$('#du-b').value};
$('#t-gd')?.addEventListener('change',async e=>{
 if(e.target.dataset.fdi){const [k,w]=e.target.dataset.fdi.split('.');FD[k][w]=e.target.value;FD[k].p='c';renderDesign();return}
 if(e.target.id==='du-f'&&e.target.files[0]){const f=e.target.files[0],u=DV.up;if(f.size>15*1048576){$('#du-err').textContent='ফাইলটা ১৫ MB-এর বেশি, ছোট করে দিন';e.target.value='';return}
  u.file=f;u.thumb=await shrink(f,520,.7);if(u.img)URL.revokeObjectURL(u.img);u.img=u.thumb?URL.createObjectURL(u.thumb):'';if(tab==='g-up'){dKeep();renderDesign()}}
 if(e.target.id==='du-fl'){dKeep();DV.cl=e.target.value;renderDesign()}});
$('#t-gd')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const D=S.design,d=b.dataset;
 if(d.fdp){const [k,pp]=d.fdp.split('.');FD[k].p=pp;FD[k].f='';FD[k].t='';renderDesign();return}
 if(b.id==='du-go')busy(b,async()=>{dKeep();const u=DV.up,c=D.cls[u.cl],er=$('#du-err');if(!c){er.textContent='এখনো কোনো ক্লায়েন্টের ডিজাইনের কাজ নেই';return}if(!u.file){er.textContent='ফাইল বেছে নিন';return}
  const t=b.textContent;b.textContent='আপলোড হচ্ছে...';const j=await act('/design/upload',formOf({order:c.id,category:u.cat,round:u.rd,member:S.team.design.id[u.by],title:u.t.trim(),file:u.file,thumb:u.thumb}),er);b.textContent=t;
  if(j){DV.up={...u,rd:0,file:null,thumb:null,img:'',t:''};renderDesign();toast('আপলোড হয়েছে'+(c.code?', ক্লায়েন্টের পোর্টালেও গেছে':''))}});
 if(d.dauto)act('/design/plan').then(j=>j&&toast('রোডম্যাপ নতুন করে সাজানো হয়েছে'));
 if(d.dcap)act('/design/capacity',{cap:Math.max(1,D.cap+ +d.dcap)});
 if(d.dmv){const [order,from,to]=d.dmv.split('.').map(Number);act('/design/plan/move',{order,from,to})}
});
