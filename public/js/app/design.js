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
function capETA(items){const cnt=i=>items.filter(x=>x.n===SVCI[i][0]).reduce((a,x)=>a+(+x.q||0),0),dz=cnt(0)+cnt(1)+cnt(2),vd=cnt(3),D=S.design,C=S.content;
 const dB=D.cls.reduce((a,c)=>a+Math.max(0,c.t-c.d),0),vB=C.jobs.filter(J=>J.st<4).length,ecap=Math.max(1,cOf('ed').length*(S.fin.kpi.c||1)),pipe=C.sla.reduce((a,x)=>a+x,0);
 return {d:dz?addWD(Date.now(),Math.ceil((dB+dz)/Math.max(1,D.cap))):null,v:vd?addWD(Date.now(),Math.ceil((vB+vd)/ecap)+pipe):null,dB,vB}}
/* ---------- graphic design dept ---------- */
const DCAT=['রেগুলার পোস্ট ডিজাইন','অ্যাড কপি ডিজাইন','লোগো / ব্র্যান্ড','কভার / ব্যানার','অন্যান্য'];
const DGN=['রাফি','নুসরাত'];let DTGT=S.fin.kpi.d;
function seedDesign(){
 const r=rng(7),now=Date.now(),w=[];let id=1;
 const cls=[{n:'গ্লো স্কিন বিডি',t:10,d:6,dl:6,pr:0,ob:12,po:1},{n:'নূর ফ্যাশন হাউস',t:30,d:12,dl:3,pr:0,ob:5},{n:'গ্রিন বাইট ফুডস',t:20,d:14,dl:4,pr:0,ob:8},{n:'হোম ডেকর বিডি',t:30,d:0,dl:2,pr:0,ob:0},{n:'টেক গ্যাজেট হাব',t:16,d:5,dl:7,pr:0,ob:3}];
 for(let day=0;day<7;day++)DGN.forEach((_,by)=>{const n=day===0?(by===0?5:3):Math.max(4,7+Math.floor(r()*4)-by);for(let k=0;k<n;k++){const ts=dayStart(now)-day*864e5+(9+Math.floor(r()*9))*36e5+k*6e4;w.push({id:id++,c:Math.floor(r()*3),cat:r()<.3?1:0,t:'',by,ts,img:''})}});
 const D={v:2,cap:15,cls,w,nid:id};D.plan=autoPlan(D);return D}
function autoPlan(D){
 const pl=[[],[],[]],rem=D.cls.map(c=>c.t-c.d),ord=D.cls.map((c,i)=>i).filter(i=>rem[i]>0).sort((a,b)=>D.cls[b].ob-D.cls[a].ob);
 for(let dy=0;dy<3;dy++){let cap=D.cap;for(const i of ord){if(cap<=0)break;const n=Math.min(rem[i],cap);if(n>0){pl[dy].push({i,n});rem[i]-=n;cap-=n}}}
 return pl}
if(!S.design||S.design.v!==2){S.design=seedDesign();save()}
let DV={cl:'all',up:{cl:0,cat:0,by:0,img:'',t:''}};
const dcl=i=>S.design.cls[i];
function dDay(ts){return Math.round((dayStart(Date.now())-dayStart(ts))/864e5)}
function renderDesign(){
 const D=S.design,el=$('#t-gd');const my=role==='designer'?0:null;
 const head=(t,sub)=>`<div class="dh"><div><div class="small">গ্রাফিক ডিজাইন</div><h1>${t}</h1>${sub?`<div class="small">${sub}</div>`:''}</div></div>`;
 const remAll=D.cls.reduce((a,c)=>a+c.t-c.d,0),totAll=D.cls.reduce((a,c)=>a+c.t,0),doneAll=totAll-remAll;
 const today=D.w.filter(x=>!x.rd&&dDay(x.ts)===0),cnt=b=>today.filter(x=>x.by===b).length;
 if(tab==='g-ov'){
  el.innerHTML=head('ওভারভিউ ও লিডার বোর্ড','শুধু ক্লায়েন্ট কনফার্ম করা কাজ গোনা হয়')+kpiRow([[D.cls.length,'অনবোর্ড ক্লায়েন্ট','#7b5cff','doc'],[totAll,'মোট কাজ','#2955d7','doc'],[doneAll,'কনফার্ম হয়েছে','#0f9f8f','check'],[remAll,'এখনো বাকি','#d6336c','clock'],[`${bn(today.length)} / ${bn(DTGT*DGN.length)}`,'আজ কনফার্ম / টার্গেট','#e8590c','check']])
  +`<div class="dgrid">${DGN.map((n,b)=>{const c=cnt(b),p=Math.min(100,Math.round(c/DTGT*100));return `<div class="panel dgc"><div class="clh"><div class="cav">${n.slice(0,1)}</div><div><b>${n}</b><div class="small">ডিজাইনার · আজকের টার্গেট ${bn(DTGT)}টি</div></div><span class="pill ${c>=DTGT?'ok':'need'}">${c>=DTGT?'টার্গেট পূর্ণ':bn(DTGT-c)+'টি বাকি'}</span></div><div class="dnum"><b>${bn(c)}</b><span>/ ${bn(DTGT)} কনফার্ম</span></div><div class="mbar"><i style="width:${p}%"></i></div></div>`}).join('')}</div>
  <div class="panel" style="margin-top:14px"><h3>ক্লায়েন্ট অনুযায়ী কাজের হিসাব</h3><p class="small">টিম প্রতিদিন গড়ে ${bn(D.cap)}টা কাজ কনফার্ম করতে পারে। সেই হিসাবে কবে শেষ হবে সিস্টেম নিজেই বের করে।</p>
  <div class="gl">${D.cls.map((c,i)=>{const rm=c.t-c.d,p=Math.round(c.d/c.t*100),days=Math.ceil(rm/D.cap);return `<div class="glr"><div><b>${esc(c.n)}</b><div class="small">অনবোর্ড: ${c.ob===0?'আজ':fdate(Date.now()-c.ob*864e5,false)} · ডেডলাইন ${fdate(dDue(c),false)}${c.t>c.d&&addWD(Date.now(),Math.ceil((c.t-c.d)/D.cap))>dDue(c)?' <span class="pill late">দেরি হতে পারে</span>':''}</div></div><div class="gm"><span>${bn(c.d)} / ${bn(c.t)}</span><div class="mbar"><i style="width:${p}%"></i></div></div><div class="gr"><b>${bn(rm)}টি বাকি</b><span class="small">${rm?`টিমের ${bn(days)} দিনের কাজ`:'সব শেষ'}</span>${c.po?`<button class="lnk" data-dpo="1">ক্লায়েন্টের পোর্টাল দেখুন</button>`:''}</div></div>`}).join('')}</div></div>`}
 if(tab==='g-up'){
  const u=DV.up;if(role==='designer')u.by=0;
  const list=D.w.filter(x=>x.img||x.t).slice().sort((a,b)=>b.ts-a.ts).filter(x=>DV.cl==='all'||String(x.c)===DV.cl).slice(0,12);
  el.innerHTML=head('কাজ আপলোড','ক্লায়েন্ট কনফার্ম করার পর ছবি আপলোড দিন। এটা পোর্টালে নিজে থেকে যোগ হবে')+`<div class="upg"><div class="panel"><h3>নতুন কনফার্ম হওয়া কাজ</h3>
  <div class="q"><label for="du-c">ক্লায়েন্ট</label><select class="inp" id="du-c">${D.cls.map((c,i)=>`<option value="${i}"${u.cl===i?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div>
  <div class="q"><label for="du-k">ক্যাটাগরি</label><select class="inp" id="du-k">${DCAT.map((c,i)=>`<option value="${i}"${u.cat===i?' selected':''}>${c}</option>`).join('')}</select></div>
  ${role==='admin'?`<div class="q"><label for="du-b">কে করেছেন</label><select class="inp" id="du-b">${DGN.map((n,i)=>`<option value="${i}"${u.by===i?' selected':''}>${n}</option>`).join('')}</select></div>`:''}
  <div class="q"><label for="du-t">কাজের নাম <span class="hint">(ঐচ্ছিক)</span></label><input class="inp" id="du-t" value="${esc(u.t)}" placeholder="যেমন: নতুন সিরাম লঞ্চ পোস্ট"></div>
  <div class="q"><label for="du-f">ছবি (JPG / PNG)</label><input type="file" id="du-f" accept="image/*" class="inp">${u.img?`<img class="dprev" src="${u.img}" alt="">`:''}</div>
  <div class="q"><label for="du-r">এটা কোন বারের কাজ</label><select class="inp" id="du-r">${RDN.map((x,i)=>`<option value="${i}"${(u.rd||0)===i?' selected':''}>${x}</option>`).join('')}</select><div class="small" style="margin-top:4px">মূল কাজ KPI-তে গোনা হয়। কারেকশন আলাদা গোনা হয়, KPI-তে না।</div></div>
  <div class="err" id="du-err"></div><button class="btn" style="width:100%" id="du-go">ক্লায়েন্ট কনফার্ম করেছেন, আপলোড করুন</button>
  <p class="small" style="margin:10px 0 0">আসল সিস্টেমে ফাইল ক্লায়েন্টের নামের গুগল ড্রাইভ ফোল্ডারে জমবে, আর এখানে ও পোর্টালে সরাসরি দেখা যাবে।</p></div>
  <div class="panel"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap"><h3 style="margin:0">সাম্প্রতিক আপলোড</h3><select class="inp" id="du-fl" style="width:auto"><option value="all">সব ক্লায়েন্ট</option>${D.cls.map((c,i)=>`<option value="${i}"${DV.cl===String(i)?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div>
  <div class="dgal">${list.map(x=>`<div class="dgi"><div class="dth" style="background:url(${x.img}) center/cover"></div><b>${esc(x.t||'নামহীন কাজ')}</b><span class="small">${esc(dcl(x.c).n)} · ${DCAT[x.cat]||''}</span><span class="small">${DGN[x.by]} · ${fdate(x.ts)}</span></div>`).join('')||'<p class="small">এই ক্লায়েন্টের কোনো আপলোড নেই।</p>'}</div></div></div>`}
 if(tab==='g-plan'){
  const P=D.plan,pn=P.flat().reduce((a,x)=>a+x.n,0),out=remAll-pn,DN=['আজ','কাল','পরশু'];
  el.innerHTML=head('৩ দিনের রোডম্যাপ','আগামী ৩ দিন কোন ক্লায়েন্টের কত কাজ হবে')+`<div class="panel" style="margin-bottom:14px;display:flex;gap:12px;align-items:center;flex-wrap:wrap;justify-content:space-between"><div><b>দিনে টিমের ক্ষমতা ${bn(D.cap)}টি</b><div class="small">আগে অনবোর্ড হওয়া ক্লায়েন্টের কাজ আগে ধরে সিস্টেম সাজায়। ম্যানেজার ক্লায়েন্টের কাজ অন্য দিনে সরাতে পারেন।</div></div><div style="display:flex;gap:8px"><button class="btn ghost sm" data-dcap="-1">− ক্ষমতা</button><button class="btn ghost sm" data-dcap="1">+ ক্ষমতা</button><button class="btn sm" data-dauto="1">অটো সাজান</button></div></div>
  ${out>0?`<div class="lockbar" style="margin-bottom:14px"><div><b>৩ দিনে ${bn(out)}টি কাজ কুলাবে না</b><div>বাকি কাজের জন্য আরও ডিজাইনারের কথা ভাবুন।</div></div></div>`:''}
  <div class="rm3">${P.map((day,di)=>{const t=day.reduce((a,x)=>a+x.n,0);return `<div class="panel rmc"><div class="rmh"><b>${DN[di]}</b><span class="small">${fdate(Date.now()+di*864e5,false)}</span><span class="pill ${t>D.cap?'late':t>=D.cap?'ok':'need'}">${bn(t)} / ${bn(D.cap)}</span></div>
   ${day.map((x,k)=>`<div class="rmi"><div><b>${esc(dcl(x.i).n)}</b><div class="small">${bn(x.n)}টি কাজ</div></div><div class="rmb">${di>0?`<button class="ib" data-dmv="${di}.${k}.-1" title="আগের দিনে">←</button>`:''}${di<2?`<button class="ib" data-dmv="${di}.${k}.1" title="পরের দিনে">→</button>`:''}</div></div>`).join('')||'<p class="small">কোনো কাজ নেই</p>'}</div>`}).join('')}</div>`}
 if(tab==='g-kpi'){
  const days=[6,5,4,3,2,1,0],cell=(b,d)=>D.w.filter(x=>x.by===b&&!x.rd&&dDay(x.ts)===d).length,B=role==='designer'?[0]:DGN.map((_,i)=>i);
  el.innerHTML=head('সাপ্তাহিক KPI','কনফার্ম হওয়া কাজ থেকে নিজে থেকে হিসাব, শিটে গোনা লাগে না')+`<div class="panel" style="overflow:auto"><table class="stack kt"><thead><tr><th>ডিজাইনার</th>${days.map(d=>`<th>${d===0?'আজ':fdate(Date.now()-d*864e5,false)}</th>`).join('')}<th>সপ্তাহে মোট</th><th>টার্গেট</th><th>অর্জন</th><th>রেস্ট্রিকশন</th></tr></thead><tbody>${B.map(b=>{const v=days.map(d=>cell(b,d)),t=v.reduce((a,x)=>a+x,0),tg=DTGT*7,p=Math.round(t/tg*100);return `<tr><td><b>${DGN[b]}</b></td>${v.map(x=>`<td><span class="kc ${x>=DTGT?'g':x>=DTGT*.6?'y':'r'}">${bn(x)}</span></td>`).join('')}<td><b>${bn(t)}</b></td><td>${bn(tg)}</td><td><span class="pill ${p>=100?'ok':p>=70?'need':'late'}">${bn(p)}%</span></td><td>${discPill(DGN[b])}</td></tr>`}).join('')}</tbody></table></div>
  <p class="small" style="margin-top:10px">টার্গেট: প্রতিদিন ${bn(DTGT)}টি কনফার্ম। কাজের পয়েন্ট ও বেতনের তুলনা HR-এর KPI স্ট্রাকচার ঠিক হলে এখানে যোগ হবে।</p>`}
 if(tab==='g-ov'){const CR=D.cls.map((c,i)=>[c.n,[1,2,3].map(k=>D.w.filter(x=>x.c===i&&x.rd===k).length)]).filter(x=>x[1].some(Boolean));
  el.insertAdjacentHTML('beforeend',DBOARD()+`<div class="panel" style="margin-top:14px"><h3>কারেকশন (আপলোডের সময় বাছাই থেকে)</h3>${CR.length?`<div style="overflow:auto"><table class="stack"><thead><tr><th>ক্লায়েন্ট</th><th>১ম</th><th>২য়</th><th>৩য়</th></tr></thead><tbody>${CR.map(x=>`<tr><td><b>${esc(x[0])}</b></td>${x[1].map(n=>`<td>${bn(n)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'<p class="small">এখনো কোনো কারেকশন আপলোড হয়নি। আপলোডের সময় "১ম / ২য় / ৩য় কারেকশন" বাছলে এখানে গোনা হবে।</p>'}</div>`)}
}
function dResize(file,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const m=520,k=Math.min(1,m/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',.7))};im.src=r.result};r.readAsDataURL(file)}
$('#t-gd')?.addEventListener('change',e=>{
 if(e.target.id==='du-f'&&e.target.files[0]){dResize(e.target.files[0],u=>{DV.up.img=u;DV.up.t=$('#du-t').value;DV.up.cl=+$('#du-c').value;DV.up.cat=+$('#du-k').value;DV.up.rd=+($('#du-r')?$('#du-r').value:0);if($('#du-b'))DV.up.by=+$('#du-b').value;renderDesign()})}
 if(e.target.id==='du-fl'){DV.cl=e.target.value;renderDesign()}});
$('#t-gd')?.addEventListener('click',e=>{const b=e.target.closest('button'),D=S.design;if(!b)return;
 if(b.id==='du-go'){const u=DV.up;u.t=$('#du-t').value.trim();u.cl=+$('#du-c').value;u.cat=+$('#du-k').value;u.by=role==='designer'?0:+($('#du-b')?$('#du-b').value:0);
  if(!u.img){$('#du-err').textContent='ছবি বেছে নিন';return}
  const c=D.cls[u.cl],nm=u.t||(c.n+' · '+DCAT[u.cat]);
  const rd=+($('#du-r')?$('#du-r').value:0);D.w.push({id:D.nid++,c:u.cl,cat:u.cat,t:nm+(rd?' · '+RDN[rd]:''),by:u.by,ts:Date.now(),img:u.img,rd});if(!rd)c.d=Math.min(c.t,c.d+1);
  if(u.cl===0&&!rd){const P=S.portal;P.done.unshift({id:Date.now()%1e6,t:nm,ty:0,d:0,via:'টিম ড্যাশবোর্ড',sub:u.cat===1?'ad':'reg',img:u.img});if(P.del[0][2]<P.del[0][1])P.del[0][2]++}
  D.plan=autoPlan(D);DV.up={cl:u.cl,cat:u.cat,by:u.by,img:'',t:''};save();renderDesign();toast(u.cl===0?'আপলোড হয়েছে। গ্লো স্কিন বিডি-র পোর্টালেও যোগ হয়েছে':'আপলোড হয়েছে, ক্লায়েন্টের কাজের হিসাবে যোগ হয়েছে')}
 if(b.dataset.dpo){ss.set('ll-staff','1');go('portal');return}
 if(b.dataset.dauto){D.plan=autoPlan(D);save();renderDesign();toast('রোডম্যাপ নতুন করে সাজানো হয়েছে')}
 if(b.dataset.dcap){D.cap=Math.max(1,D.cap+ +b.dataset.dcap);D.plan=autoPlan(D);save();renderDesign()}
 if(b.dataset.dmv){const [di,k,dr]=b.dataset.dmv.split('.').map(Number),it=D.plan[di].splice(k,1)[0],t=D.plan[di+dr],ex=t.find(x=>x.i===it.i);if(ex)ex.n+=it.n;else t.push(it);save();renderDesign()}
});

