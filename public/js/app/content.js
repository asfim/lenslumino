/* ---------- discipline: restrictions & strikes (design + content) ---------- */
function seedDisc(){const now=Date.now(),D=864e5,t=k=>Math.max(mStart()+36e5,now-k*D);
 return {v:1,per:3,max:3,pun:['সতর্কবার্তা','সতর্কবার্তা','লাল সতর্কতা: CEO রিভিউ করবেন'],nid:5,
  list:[{id:1,n:'নুসরাত',dep:'গ্রাফিক ডিজাইন',ts:t(9),why:'নূর ফ্যাশন হাউস-এর ডেলিভারি তারিখ মিস',auto:0},{id:2,n:'নুসরাত',dep:'গ্রাফিক ডিজাইন',ts:t(4),why:'দৈনিক মিনিমাম কাজ হয়নি, কারণ জানাননি',auto:0},{id:3,n:'রাফি',dep:'গ্রাফিক ডিজাইন',ts:t(6),why:'গ্রিন বাইট ফুডস-এর পোস্ট দেরিতে জমা',auto:0},{id:4,n:'নুসরাত',dep:'গ্রাফিক ডিজাইন',ts:t(1),why:'টেক গ্যাজেট হাব-এর কভার ডিজাইন দেরিতে জমা',auto:0}]}}
if(!S.disc||S.disc.v!==1){S.disc=seedDisc();save()}if(S.disc.pun&&S.disc.pun[1]==='সতর্কবার্তা ও KPI থেকে ১০% কাটা'){S.disc.pun[1]='সতর্কবার্তা';save()}
function addDisc(n,dep,why,auto,ts){const X=S.disc;X.list.push({id:X.nid++,n,dep,ts:ts||Date.now(),why,auto:auto?1:0})}
function discOf(n){const X=S.disc,ms=mStart(),f90=Date.now()-90*864e5,L=X.list.filter(x=>x.n===n&&x.ts>=ms),L90=X.list.filter(x=>x.n===n&&x.ts>=f90),r=L.length,s=Math.floor(L90.length/X.per);return {L,r,r90:L90.length,s,left:X.per-L90.length%X.per,red:s>=X.max,pun:s?X.pun[Math.min(s,X.pun.length)-1]:''}}
function discPill(n){const d=discOf(n);return d.red?`<span class="pill late">${bn(d.s)} স্ট্রাইক · লাল সতর্কতা</span>`:d.s?`<span class="pill need">${bn(d.s)} স্ট্রাইক · ${bn(d.r)} রেস্ট্রিকশন</span>`:d.r?`<span class="pill">${bn(d.r)} রেস্ট্রিকশন</span>`:`<span class="pill ok">পরিষ্কার</span>`}
const KL={d:'গ্রাফিক ডিজাইনারের দিনে কনফার্ম কাজ',c:'ভিডিও এডিটরের দিনে টার্গেট',cm:'ভিডিও এডিটরের দিনে মিনিমাম',cam:'সিনেমাটোগ্রাফারের দিনে শুট',camd:'সিনেমাটোগ্রাফারের মাসে শুটের দিন',sw:'স্ক্রিপ্ট রাইটারের দিনে স্ক্রিপ্ট'};

/* ---------- content dept: roles, video cards, deadlines ---------- */
const CCAT=['রিল / শর্ট ভিডিও','প্রমো ভিডিও','প্রোডাক্ট রিভিউ','টেস্টিমোনিয়াল','অন্যান্য'];
const CROLE={ed:'এডিটর',cam:'সিনেমাটোগ্রাফার',sw:'স্ক্রিপ্ট রাইটার'};
const STG=['প্রোমোটার সিলেকশন','স্ক্রিপ্ট','শুটিং','এডিটিং'],STR=['cam','sw','cam','ed'],RST={sw:1,cam:2,ed:3};
const CME='সাকিব';let CTGT=S.fin.kpi.c;
const CMEM=()=>S.fin.mem.filter(m=>m.dep==='কনটেন্ট').flatMap(m=>posOf(m).map(r=>({n:m.n,r})));
const cOf=r=>CMEM().filter(m=>m.r===r).map(m=>m.n);
const cDl=c=>c.obts+c.dld*864e5;
function seedContent(){
 const r=rng(9),now=Date.now(),D=864e5,t0=dayStart(now),jobs=[];let id=1;
 const cls=[{n:'গ্লো স্কিন বিডি',t:2,ob:12,dld:30,po:1},{n:'নূর ফ্যাশন হাউস',t:12,ob:20,dld:30},{n:'গ্রিন বাইট ফুডস',t:10,ob:26,dld:30},{n:'হোম ডেকর বিডি',t:10,ob:3,dld:45},{n:'টেক গ্যাজেট হাব',t:8,ob:9,dld:20}];
 const sla=[1,1,2,1],EDS=['সাকিব','মৌ'],NOTES=['শুরুর ৩ সেকেন্ড আরও আকর্ষণীয় করুন','অফারের লেখা বড় করুন','মিউজিক বদলান','সাবটাইটেলের বানান ঠিক করুন','শেষে লোগো যোগ করুন'];
 const lk=()=>'https://drive.google.com/file/d/1'+Math.floor(r()*1e12).toString(36)+'/view';
 cls.forEach((c,ci)=>{c.obts=t0-c.ob*D+10*36e5;
  for(let j=0;j<c.t;j++){const J={id:id++,c:ci,t:c.n+' · ভিডিও '+bn(j+1),cat:Math.floor(r()*4),st:0,stg:[],cor:[],urg:0,udl:null,hold:null,hm:0};
   let t=c.obts+j*(c.dld*0.8/c.t)*D;
   for(let s=0;s<4;s++){if(t>now)break;const by=s===0?'তানভীর':s===1?'রিয়া':s===2?'তানভীর':EDS[(j+ci)%2],late=r()<0.13,ac=t+(0.3+r()*2.5)*36e5,dn=t+sla[s]*D*(late?1.1+r()*0.8:0.3+r()*0.6);
    const g={by,as:t,due:t+sla[s]*D,ac:ac<now?ac:null,dn:dn<now?dn:null,link:dn<now&&s>0?lk():''};J.stg.push(g);if(!g.dn)break;t=g.dn;J.st=s+1}
   if(J.st===4){const n=r()<0.45?0:r()<0.6?1:r()<0.7?2:3;let ts=J.stg[3].dn;for(let k=0;k<n;k++){ts+=0.4*D;const fx=ts+(2+r()*10)*36e5;if(fx>now)break;J.cor.push({ts,note:NOTES[Math.floor(r()*NOTES.length)],by:J.stg[3].by,fx,link:lk()});ts=fx}}
   jobs.push(J)}});
 const u=jobs.find(J=>J.c===1&&J.st<4);if(u){u.urg=1;u.udl=t0+2*D-36e5}
 const D2={v:3,sla:[1,1,2,1],cor:1,cls,jobs,nid:id};D2.cls.forEach((c,i)=>c.d=jobs.filter(J=>J.c===i&&J.st===4).length);return D2}
if(!S.content||S.content.v!==3){S.content=seedContent();save()}
function onboardQ(v){const q=qOf(v.q);if(!q)return '';const l=leadOf(q.lid),code=v.code,n=(l&&l.biz)||code,cnt=i=>q.items.filter(x=>x.n===SVCI[i][0]).reduce((a,x)=>a+x.q,0),dz=cnt(0)+cnt(1)+cnt(2),vd=cnt(3),now=Date.now(),out=[];
 if(dz&&!S.design.cls.some(c=>c.code===code)){S.design.cls.push({n,t:dz,d:0,dl:7,pr:0,ob:0,code});S.design.plan=autoPlan(S.design);out.push(bn(dz)+'টি ডিজাইন')}
 const C=S.content;if(vd&&!C.cls.some(c=>c.code===code)){const ci=C.cls.length;C.cls.push({n,t:vd,d:0,ob:0,obts:now,dld:q.dl||30,code});for(let j=0;j<vd;j++)C.jobs.push({id:C.nid++,c:ci,t:n+' · ভিডিও '+bn(j+1),cat:0,st:0,stg:[],cor:[],urg:0,udl:null,hold:null,hm:0});out.push(bn(vd)+'টি ভিডিও কার্ড')}
 if(out.length)flog(n+' অনবোর্ড: '+out.join(', ')+' নিজে থেকে তৈরি');return out.join(', ')}
function linkSeed(){const now=Date.now();S.sales.cl.forEach(c=>{const q=qOf(c.q),v=q&&S.sales.inv.find(x=>x.q===q.id&&x.k===1);if(!v||v.st!==3||q.cx)return;
  onboardQ(v);const age=Math.max(.5,(now-v.paid)/864e5),fr=Math.min(.92,age/(q.dl||30)+.2),dc=S.design.cls.find(x=>x.code===c.code);
  if(dc){dc.d=Math.round(dc.t*fr);dc.ob=Math.floor(age)}
  const ci=S.content.cls.findIndex(x=>x.code===c.code);if(ci>=0){const C=S.content.cls[ci];C.obts=v.paid;C.ob=Math.floor(age);const JJ=S.content.jobs.filter(J=>J.c===ci),n=Math.floor(JJ.length*fr),step=Math.max(1,(now-v.paid)/(Math.max(1,n)*4+1));
   JJ.slice(0,n).forEach((J,k)=>{for(let s=0;s<4;s++)cAdvance(J,'https://drive.google.com/file/d/demo'+J.id+s+'/view',v.paid+(k*4+s+1)*step)})}});
 S.design.plan=autoPlan(S.design);cSync()}
function cSync(){const C=S.content;C.cls.forEach((c,i)=>{c.d=C.jobs.filter(J=>J.c===i&&J.st===4).length})}
function cEff(J,g){return g.due+(J.hm||0)+(J.hold?Math.max(0,Date.now()-J.hold):0)}
function cLate(J,g){return (g.dn||Date.now())>cEff(J,g)}
function cCorOpen(J){const c=J.cor[J.cor.length-1];return c&&!c.fx?c:null}
function cMiss(){let n=0;S.content.jobs.forEach(J=>J.stg.forEach((g,s)=>{if(!g.rx&&g.by!=='অ্যাডমিন'&&cLate(J,g)){g.rx=1;addDisc(g.by,'কনটেন্ট','ডেডলাইন মিস: '+J.t+' · '+STG[s],1,Math.min(Date.now(),cEff(J,g)));n++}}));if(n)save();return n}
function cWorks(){const o=[];S.content.jobs.forEach(J=>J.stg.forEach((g,s)=>{if(s>0&&g.dn)o.push({ty:STR[s],by:g.by,ts:g.dn,c:J.c,cat:J.cat,J,s,g})}));return o}
function cPick(r){const ns=cOf(r);if(!ns.length)return 'অ্যাডমিন';const load=n=>S.content.jobs.filter(J=>J.st<4&&J.stg[J.st]&&J.stg[J.st].by===n).length;return ns.slice().sort((a,b)=>load(a)-load(b))[0]}
function cAdvance(J,link,ts,by){const C=S.content,s=J.st,now=Date.now(),T=Math.min(ts||now,now);let g=J.stg[s];
 if(!g){g={by:by||cPick(STR[s]),as:T,due:T+C.sla[s]*864e5,ac:null,dn:null,link:''};J.stg[s]=g}
 if(by)g.by=by;if(!g.ac)g.ac=T;g.dn=Math.max(T,g.as);g.link=link||'';J.st=s+1;
 if(J.st<4){J.stg[J.st]={by:cPick(STR[J.st]),as:g.dn,due:g.dn+C.sla[J.st]*864e5,ac:null,dn:null,link:''}}
 else if(J.c===0){const P=S.portal;P.done.unshift({id:Date.now()%1e6,t:J.t,ty:2,d:0,via:'টিম ড্যাশবোর্ড',sub:'',img:'',link});if(P.del[2][2]<P.del[2][1])P.del[2][2]++}
 cSync()}
const cDur=ms=>{const h=ms/36e5;return h<24?Math.max(1,Math.round(h)).toLocaleString('bn-BD')+' ঘণ্টা':(h/24).toLocaleString('bn-BD',{maximumFractionDigits:1})+' দিন'};
const cStage=J=>J.st>=4?(cCorOpen(J)?'কারেকশন চলছে':'ডেলিভারি হয়েছে'):STG[J.st];
FD.cov={p:'w',f:'',t:'',ps:[['d','আজ'],['tw','এই সপ্তাহ'],['w','শেষ ৭ দিন'],['m','এই মাস'],['lm','গত মাস'],['all','সব সময়']]};
let CV={cl:'all',sf:'all',up:{r:null,cl:0,j:'',cat:0,by:'',t:'',link:'',d:''}};
const ccl=i=>S.content.cls[i];
function cRange(){let [f0,f1]=fdRange(FD.cov);const e=dayStart(Date.now())+864e5;if(f1>e)f1=e;if(!f0)f0=dayStart(Math.min(...S.content.cls.map(c=>c.obts)));return [f0,f1]}
function cJobRow(J){const g=J.stg[J.st],co=cCorOpen(J),late=g&&!g.dn&&cLate(J,g);
 return `<div class="panel jc${J.urg?' urg':''}"><div class="jch"><div><b>${esc(J.t)}</b><div class="small">${esc(ccl(J.c).n)} · ${CCAT[J.cat]}</div></div><div class="jtg">${J.urg?`<span class="pill late">জরুরি${J.udl?' · '+fdate(J.udl,false):''}</span>`:''}${late?'<span class="pill late">ডেডলাইন পার</span>':''}${J.hold?'<span class="pill need">ক্লায়েন্টের অপেক্ষায়</span>':''}${J.cor.length?`<span class="pill">${bn(J.cor.length)} বার কারেকশন</span>`:''}</div></div>
 <div class="jst">${[0,1,2,3,4].map(s=>`<div class="js ${s<J.st||(s===4&&J.st===4)?'d':s===J.st?'c':''}"><i></i><span>${s<4?STG[s]:'ডেলিভারি'}</span></div>`).join('')}</div>
 <div class="jnow"><span class="small">${co?`কারেকশন চলছে · ${esc(co.by)} · "${esc(co.note)}"`:J.st>=4?'ডেলিভারি হয়েছে '+fdate(J.stg[3].dn):g?`${STG[J.st]} · ${esc(g.by)} · পেয়েছেন ${fdate(g.as)} · ডেডলাইন ${fdate(cEff(J,g))}${g.ac?'':' · এখনো বুঝে নেননি'}`:'এখনো শুরু হয়নি, প্রোমোটার বাছাইয়ের অপেক্ষায়'}</span><button class="btn ghost sm" data-cjob="${J.id}">বিস্তারিত</button></div></div>`}
function openJob(id){const C=S.content,J=C.jobs.find(x=>x.id===id);if(!J)return;const me=role==='content'?CME:null,adm=role==='admin',g=J.stg[J.st],co=cCorOpen(J);
 const can=adm||(me&&((g&&g.by===me)||(co&&co.by===me)));
 const rows=STG.map((n,s)=>{const x=J.stg[s];if(!x)return [n,'—','—','—','—','—','—','<span class="small">বাকি</span>',''];const lt=cLate(J,x);
  return [`<b>${n}</b>`,esc(x.by),fdate(x.as),x.ac?fdate(x.ac):'—',x.dn?fdate(x.dn):'—',x.dn?cDur(x.dn-x.as):'চলছে',fdate(cEff(J,x)),x.dn?(lt?'<span class="pill late">দেরিতে</span>':'<span class="pill ok">সময়মতো</span>'):(lt?'<span class="pill late">ডেডলাইন পার</span>':'<span class="pill need">চলছে</span>'),x.link?`<a href="${esc(x.link)}" target="_blank" rel="noopener">লিংক</a>`:''] });
 const tb=(h,r)=>`<div style="overflow:auto"><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="small">কিছু নেই</td></tr>`}</tbody></table></div>`;
 $('#mbox').classList.add('rbox');
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">${esc(ccl(J.c).n)} · ${CCAT[J.cat]}</div><h2 style="font-size:22px;margin:2px 0">${esc(J.t)}</h2><div class="small">এখন: <b>${cStage(J)}</b>${J.urg?' · <b style="color:#b42318">জরুরি</b>':''}</div></div><button id="mx" aria-label="বন্ধ করুন" style="background:none;border:0;font-size:26px;cursor:pointer;color:inherit">×</button></div>
 <h3 style="margin:14px 0 6px">ধাপ অনুযায়ী সময়</h3>${tb(['ধাপ','কে','কাজ পেয়েছেন','বুঝে নিয়েছেন','জমা দিয়েছেন','সময় লেগেছে','ডেডলাইন','অবস্থা','ফাইল'],rows)}
 <h3 style="margin:14px 0 6px">কারেকশন · ${J.cor.length?bn(J.cor.length)+' বার':'এখনো হয়নি'}</h3>${tb(['#','কবে','কী বদলাতে বলা হয়েছে','কে ঠিক করেছেন','সময় লেগেছে','ফাইল'],J.cor.map((c,k)=>[bn(k+1),fdate(c.ts),esc(c.note),esc(c.by),c.fx?cDur(c.fx-c.ts):'<span class="pill need">চলছে</span>',c.link?`<a href="${esc(c.link)}" target="_blank" rel="noopener">লিংক</a>`:'']))}
 <div class="jact">
 ${J.st<4&&can&&g&&!g.ac?`<button class="btn ghost" id="jb-ac">কাজ বুঝে নিয়েছি</button>`:''}
 ${(J.st<4&&can)||(co&&can)?`<div class="jsub"><label for="jb-l">${co?'কারেকশন করা ফাইলের লিংক':J.st===0?'প্রোমোটারের নাম বা প্রোফাইল লিংক':'কাজের লিংক (Google Drive)'}</label><div class="jrow"><input class="inp" id="jb-l" placeholder="${J.st===0&&!co?'যেমন: মডেল রিমা · ০১৭...':'https://drive.google.com/...'}"><button class="btn" id="jb-sub">${co?'কারেকশন জমা দিন':STG[J.st]+' শেষ, জমা দিন'}</button></div><div class="err" id="jb-err"></div></div>`:''}
 ${adm&&J.st>=4&&!co?`<div class="jsub"><label for="jb-c">ক্লায়েন্ট কারেকশন চেয়েছেন? কী বদলাতে হবে লিখুন</label><div class="jrow"><input class="inp" id="jb-c" placeholder="যেমন: শুরুর ৩ সেকেন্ড বদলান"><button class="btn ghost" id="jb-cor">কারেকশন যোগ করুন</button></div></div>`:''}
 ${adm&&J.st<4?`<div class="jsub"><label>শুধু CEO ও অ্যাডমিন</label><div class="jrow">${J.urg?`<button class="btn ghost" id="jb-urg">জরুরি তুলে নিন</button>`:`<input class="inp" type="date" id="jb-ud" aria-label="জরুরি কাজের শেষ তারিখ" style="max-width:180px"><button class="btn ghost" id="jb-urg">জরুরি মার্ক করুন</button>`}<button class="btn ghost" id="jb-hold">${J.hold?'ক্লায়েন্টের কাজ এসেছে, ঘড়ি চালু করুন':'ক্লায়েন্টের অপেক্ষায়, ঘড়ি থামান'}</button></div></div>`:''}
 ${!can&&!adm?'<p class="small">এই ধাপটা অন্য মেম্বারের, আপনি শুধু দেখতে পারবেন।</p>':''}</div>`;
 $('#modal').classList.add('open');const close=()=>{$('#mbox').classList.remove('rbox');closePay()};$('#mx').onclick=close;
 const re=msg=>{save();openJob(id);renderContent();toast(msg)};
 if($('#jb-ac'))$('#jb-ac').onclick=()=>{g.ac=Date.now();re('কাজ বুঝে নেওয়ার সময় রেকর্ড হয়েছে')};
 if($('#jb-sub'))$('#jb-sub').onclick=()=>{const l=$('#jb-l').value.trim();if(!(J.st===0&&!co)&&!/^https?:\/\/(drive|docs)\.google\.com\//.test(l)){$('#jb-err').textContent='Google Drive-এর লিংক দিন';return}
  if(co){co.fx=Date.now();co.link=l;re('কারেকশন জমা হয়েছে, ক্লায়েন্টকে আবার পাঠানো যাবে')}else{const s=J.st;cAdvance(J,l);re(STG[s]+' শেষ হয়েছে'+(J.st<4?', কাজ এখন '+J.stg[J.st].by+'-এর কাছে':', ভিডিও ডেলিভারি হয়েছে'))}};
 if($('#jb-cor'))$('#jb-cor').onclick=()=>{const n=$('#jb-c').value.trim()||'ক্লায়েন্টের কারেকশন';J.cor.push({ts:Date.now(),note:n,by:J.stg[3].by,fx:null,link:''});re('কারেকশন যোগ হয়েছে, '+J.stg[3].by+'-এর কাছে গেছে')};
 if($('#jb-urg'))$('#jb-urg').onclick=()=>{if(J.urg){J.urg=0;J.udl=null;re('জরুরি তুলে নেওয়া হয়েছে')}else{const v=$('#jb-ud').value;J.urg=1;J.udl=v?pymd(v)+20*36e5:null;flog(J.t+' জরুরি মার্ক করা হয়েছে');re('জরুরি মার্ক হয়েছে, রোডম্যাপে সবার আগে যাবে')}};
 if($('#jb-hold'))$('#jb-hold').onclick=()=>{if(J.hold){J.hm=(J.hm||0)+Date.now()-J.hold;J.hold=null;re('ঘড়ি আবার চালু হয়েছে, ডেডলাইন সেই সময়টুকু পিছিয়েছে')}else{const w=prompt('কেন ঘড়ি থামাচ্ছেন? ক্লায়েন্ট পোর্টালেও দেখাবে (যেমন: ক্লায়েন্টের প্রোডাক্ট এখনো আসেনি)');if(!w||!w.trim()){toast('কারণ না লিখলে ঘড়ি থামানো যাবে না');return}J.hold=Date.now();J.hw=w.trim();flog(J.t+': ঘড়ি থামানো · কারণ: '+J.hw);re('ঘড়ি থামানো হয়েছে, কারণ ক্লায়েন্টের পোর্টালে দেখাচ্ছে')}};
}
function renderContent(){
 cMiss();cSync();
 const C=S.content,el=$('#t-cd'),K=S.fin.kpi,me=role==='content'?CME:null,now=Date.now(),D=864e5,M=CMEM();
 const head=(t,sub,btn)=>`<div class="dh"><div><div class="small">কনটেন্ট</div><h1>${t}</h1>${sub?`<div class="small">${sub}</div>`:''}</div>${btn||''}</div>`;
 const tbl=(h,rows,empty)=>`<div class="panel" style="overflow:auto"><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="small">${empty||'কিছু নেই'}</td></tr>`}</tbody></table></div>`;
 const tg={ed:K.c,cam:K.cam,sw:K.sw},W=cWorks();
 if(tab==='c-ov'){
  const [f0,f1]=cRange(),inR=t=>t>=f0&&t<f1,WR=W.filter(x=>inR(x.ts)),nd=wdays(f0,f1),cnt=t=>WR.filter(x=>x.ty===t).length,cors=C.jobs.reduce((a,J)=>a+J.cor.filter(c=>inR(c.ts)).length,0);
  const lateN=C.jobs.reduce((a,J)=>a+J.stg.filter(g=>g.by!=='অ্যাডমিন'&&cLate(J,g)&&inR(Math.min(now,cEff(J,g)))).length,0);
  const ord=C.cls.reduce((a,c)=>a+c.t,0),dl=C.cls.reduce((a,c)=>a+c.d,0),pc=Math.round(dl/(ord||1)*100),[w0]=fdRange({p:'tw'}),wk=W.filter(x=>x.ty==='ed'&&x.ts>=w0).length,ms=mStart(),mo=W.filter(x=>x.ty==='ed'&&x.ts>=ms).length;
  const days=[];for(let t=dayStart(f1-1);t>=f0&&days.length<31;t-=D)days.push(dayStart(t+36e5));
  el.innerHTML=head('ওভারভিউ ও লিডার বোর্ড','ভিডিও কার্ড থেকে নিজে থেকে হিসাব · '+fdLabel(FD.cov))+fdBar('cov')
  +kpiRow([[cnt('ed'),'এডিট হয়ে ডেলিভারি','#e8590c','check'],[cnt('cam'),'শুট হয়েছে','#7b5cff','doc'],[cnt('sw'),'স্ক্রিপ্ট হয়েছে','#2955d7','doc'],[cors,'কারেকশন','#d6336c','alert'],[lateN,'ডেডলাইন মিস','#b42318','clock']])
  +`<div class="dgrid" style="margin-bottom:14px"><div class="panel"><h3>অর্ডার বনাম ডেলিভারি</h3><div class="dnum"><b>${bn(dl)} / ${bn(ord)}</b><span>ভিডিও ডেলিভারি হয়েছে</span></div><div class="mbar"><i style="width:${pc}%"></i></div><div class="kbr" style="margin-top:10px"><div><span>এখনো বাকি</span><b>${bn(ord-dl)}টি</b></div><div><span>সম্পন্ন</span><b>${bn(pc)}%</b></div><div><span>এই সপ্তাহে ডেলিভারি</span><b>${bn(wk)}টি</b></div><div><span>এই মাসে ডেলিভারি</span><b>${bn(mo)}টি</b></div></div></div>
   <div class="panel"><h3>এখন কোন ধাপে কয়টা</h3><div class="kbr">${STG.map((n,s)=>`<div><span>${n}</span><b>${bn(C.jobs.filter(J=>J.st===s).length)}টি</b></div>`).join('')}<div><span>কারেকশন চলছে</span><b>${bn(C.jobs.filter(cCorOpen).length)}টি</b></div><div><span>জরুরি</span><b style="color:#b42318">${bn(C.jobs.filter(J=>J.urg&&J.st<4).length)}টি</b></div></div></div></div>`
  +`<h3 style="margin:14px 0 8px">লিডার বোর্ড · ${bn(nd)} দিন</h3>`+tbl(['মেম্বার','পদ','কাজ','টার্গেট','অর্জন','আজ','এই মাসে'],M.filter(m=>!me||m.n===me).map(m=>{const c=WR.filter(x=>x.by===m.n).length,T=tg[m.r]*nd,p=Math.round(c/(T||1)*100),td=W.filter(x=>x.by===m.n&&dDay(x.ts)===0).length;
   const chip=m.r==='ed'?(td>=K.c?'<span class="pill ok">টার্গেট পূর্ণ</span>':td>=K.cm?'<span class="pill need">মিনিমাম হয়েছে</span>':'<span class="pill late">মিনিমামের নিচে</span>'):`<span class="small">${bn(td)}টি</span>`;
   return [`<b>${m.n}</b>`,CROLE[m.r],bn(c),bn(T)+(m.r==='sw'?' <span class="small">(অস্থায়ী)</span>':''),`<div class="hb" style="grid-template-columns:minmax(0,1fr) 3.5em;margin:0"><div class="tr"><i style="width:${Math.min(100,p)}%"></i></div><span class="n">${bn(p)}%</span></div>`,chip,discPill(m.n)]}))
  +`<h3 style="margin:14px 0 8px">দিন অনুযায়ী কাজ</h3>`+tbl(['তারিখ','স্ক্রিপ্ট','শুট','এডিট','কারেকশন','মোট'],days.map(d=>{const w=WR.filter(x=>x.ts>=d&&x.ts<d+D),k=t=>w.filter(x=>x.ty===t).length,cr=C.jobs.reduce((a,J)=>a+J.cor.filter(c=>c.ts>=d&&c.ts<d+D).length,0);return [`<b>${dDay(d)===0?'আজ':fdate(d,false)}</b>`,bn(k('sw')),bn(k('cam')),bn(k('ed')),bn(cr),`<b>${bn(w.length)}</b>`]}))
  +`<h3 style="margin:14px 0 8px">ক্লায়েন্ট অনুযায়ী ডেডলাইন ও অগ্রগতি</h3>`+tbl(['ক্লায়েন্ট','শেষ তারিখ','অর্ডার','ডেলিভারি','বাকি','ধাপ অনুযায়ী',''],C.cls.map((c,i)=>{const rm=c.t-c.d,left=Math.ceil((cDl(c)-now)/D),js=C.jobs.filter(J=>J.c===i),u=js.filter(J=>J.urg&&J.st<4).length;
   const pill=!rm?'<span class="pill ok">সব শেষ</span>':left<0?`<span class="pill late">${bn(-left)} দিন পার</span>`:left<=5?`<span class="pill need">${bn(left)} দিন বাকি</span>`:`<span class="pill">${bn(left)} দিন বাকি</span>`;
   return [`<b>${esc(c.n)}</b><div class="small">অনবোর্ড ${fdate(c.obts,false)} · ${bn(c.dld)} দিনের কমিটমেন্ট</div>`,`${fdate(cDl(c),false)}<div>${pill}</div>`,bn(c.t),bn(c.d),bn(rm),`<span class="small">${STG.map((n,s)=>n.split(' ')[0]+' '+bn(js.filter(J=>J.st===s).length)).join(' · ')}</span>${u?` <span class="pill late">${bn(u)} জরুরি</span>`:''}`,c.po?`<button class="lnk" data-cpo2="1">পোর্টাল দেখুন</button>`:'']}))}
 if(tab==='c-trk'){
  const SF=[['all','সব'],['0',STG[0]],['1',STG[1]],['2',STG[2]],['3',STG[3]],['cor','কারেকশন'],['4','ডেলিভারি হয়েছে'],['urg','জরুরি'],['late','ডেডলাইন পার']];
  let L=C.jobs.filter(J=>CV.cl==='all'||String(J.c)===CV.cl);
  if(me)L=L.filter(J=>J.stg.some(g=>g.by===me)||J.cor.some(c=>c.by===me));
  const f=CV.sf,lateOf=J=>{const g=J.stg[J.st];return g&&!g.dn&&cLate(J,g)};
  L=L.filter(J=>f==='all'||(f==='urg'?J.urg&&J.st<4:f==='late'?lateOf(J):f==='cor'?!!cCorOpen(J):f==='4'?J.st===4&&!cCorOpen(J):String(J.st)===f&&J.st<4));
  L.sort((a,b)=>(b.urg&&b.st<4)-(a.urg&&a.st<4)||lateOf(b)-lateOf(a)||(a.st===4)-(b.st===4)||ccl(a.c).obts-ccl(b.c).obts||a.id-b.id);
  el.innerHTML=head('ভিডিও ট্র্যাকিং','প্রতিটা ভিডিও একটা কার্ড: কে কখন কাজ পেয়েছেন, কখন জমা দিয়েছেন, কয়বার কারেকশন'+(me?' · আপনার কাজগুলো':''))
  +`<div class="panel fdbar"><div class="tabs" style="margin:0">${SF.map(x=>`<button class="${f===x[0]?'on':''}" data-csf="${x[0]}">${x[1]}</button>`).join('')}</div><select class="inp" id="cu-tc" style="width:auto" aria-label="ক্লায়েন্ট"><option value="all">সব ক্লায়েন্ট</option>${C.cls.map((c,i)=>`<option value="${i}"${CV.cl===String(i)?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div>`
  +`<div class="jlist">${L.slice(0,40).map(cJobRow).join('')||'<div class="panel small">এই ফিল্টারে কোনো ভিডিও নেই</div>'}</div>${L.length>40?`<p class="small">আরও ${bn(L.length-40)}টি ভিডিও আছে, ফিল্টার দিয়ে খুঁজুন।</p>`:''}`}
 if(tab==='c-up'){
  const u=CV.up,myR=me?(M.find(m=>m.n===me)||{}).r||'ed':null;if(myR)u.r=myR;if(!u.r)u.r='ed';const r=u.r,s=RST[r],ppl=cOf(r);if(me)u.by=me;else if(!ppl.includes(u.by))u.by=ppl[0]||'';
  const cand=C.jobs.filter(J=>J.c===u.cl&&((J.st===s)||(r==='ed'&&cCorOpen(J)))).sort((a,b)=>(b.urg-a.urg)||a.id-b.id);if(!cand.some(J=>String(J.id)===String(u.j)))u.j=cand[0]?String(cand[0].id):'';
  const LB={ed:['কে এডিট করেছেন','এডিট করা কাজের লিংক'],cam:['কে শুট করেছেন','র ফুটেজের লিংক'],sw:['কে লিখেছেন','স্ক্রিপ্টের লিংক']}[r];
  const recent=[...W.map(x=>({ts:x.ts,r:x.ty,c:x.c,t:x.J.t,by:x.by,link:x.g.link,k:''})),...C.jobs.flatMap(J=>J.cor.filter(c=>c.fx).map(c=>({ts:c.fx,r:'ed',c:J.c,t:J.t,by:c.by,link:c.link,k:' (কারেকশন)'})))].filter(x=>!me||x.by===me).sort((a,b)=>b.ts-a.ts).slice(0,15);
  el.innerHTML=head('কাজ আপলোড','ফাইল Google Drive-এ রেখে লিংক দিন। জমা দিলে ভিডিও কার্ড পরের ধাপে চলে যায়')+`<div class="upg"><div class="panel"><h3>নতুন কাজ জমা</h3>
  ${me?`<div class="small" style="margin-bottom:8px">আপনার পদ: <b>${CROLE[r]}</b></div>`:`<div class="q"><label>পদ</label><div class="tabs" style="margin:0">${Object.entries(CROLE).map(([k,v])=>`<button class="${r===k?'on':''}" data-cur="${k}">${v}</button>`).join('')}</div></div>`}
  <div class="mm2"><div class="q"><label for="cu-d">তারিখ</label><input class="inp" type="date" id="cu-d" value="${u.d||ymd(new Date())}"></div><div class="q"><label for="cu-c">ক্লায়েন্ট</label><select class="inp" id="cu-c">${C.cls.map((c,i)=>`<option value="${i}"${u.cl===i?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div></div>
  <div class="q"><label for="cu-j">কোন ভিডিও</label><select class="inp" id="cu-j">${cand.map(J=>`<option value="${J.id}"${String(J.id)===u.j?' selected':''}>${esc(J.t)}${cCorOpen(J)?' · কারেকশন':''}${J.urg?' · জরুরি':''}</option>`).join('')||'<option value="">এই ক্লায়েন্টের কোনো ভিডিও এই ধাপে নেই</option>'}</select></div>
  <div class="q"><label for="cu-k">${r==='sw'?'কনটেন্টের ধরন':'ক্যাটাগরি'}</label><select class="inp" id="cu-k">${CCAT.map((c,i)=>`<option value="${i}"${u.cat===i?' selected':''}>${c}</option>`).join('')}</select></div>
  ${me?'':`<div class="q"><label for="cu-b">${LB[0]}</label><select class="inp" id="cu-b">${ppl.map(n=>`<option${n===u.by?' selected':''}>${n}</option>`).join('')}</select></div>`}
  ${r==='ed'?`<div class="q"><label for="cu-t">কনটেন্টের নাম</label><input class="inp" id="cu-t" value="${esc(u.t)}" placeholder="যেমন: নতুন সিরাম লঞ্চ রিল"></div>`:''}
  <div class="q"><label for="cu-l">${LB[1]}</label><input class="inp" id="cu-l" value="${esc(u.link)}" placeholder="https://drive.google.com/..."></div>
  ${(()=>{const cJ=C.jobs.find(J=>String(J.id)===u.j),dv=u.rd??(cJ&&cCorOpen(cJ)?Math.min(3,Math.max(1,cJ.cor.length)):0);return `<div class="q"><label for="cu-rd">এটা কোন বারের কাজ</label><select class="inp" id="cu-rd">${RDN.map((x,i)=>`<option value="${i}"${dv===i?' selected':''}>${x}</option>`).join('')}</select><div class="small" style="margin-top:4px">কারেকশনের সংখ্যা আর সময় এখান থেকেই গোনা হয়। আলাদা করে লগ করতে হয় না।</div></div>`})()}
  <div class="err" id="cu-err"></div><button class="btn" style="width:100%" id="cu-go"${u.j?'':' disabled'}>জমা দিন</button>
  <p class="small" style="margin:10px 0 0">জমা দিলেই সময় রেকর্ড হয়। এডিট জমা হলে ভিডিও ডেলিভারি হয়, আর ক্লায়েন্টের পোর্টালে চলে যায়। স্ক্রিপ্ট পোর্টালে যায় না।</p></div>
  <div class="panel"><h3>সাম্প্রতিক জমা</h3><div style="overflow:auto"><table class="stack"><thead><tr><th>কবে</th><th>পদ</th><th>ভিডিও</th><th>কে</th><th></th></tr></thead><tbody>${recent.map(x=>`<tr><td>${fdate(x.ts)}</td><td>${CROLE[x.r]}${x.k}</td><td>${esc(x.t)}</td><td>${esc(x.by)}</td><td>${x.link?`<a href="${esc(x.link)}" target="_blank" rel="noopener">খুলুন</a>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="small">এখনো কিছু নেই</td></tr>'}</tbody></table></div></div></div>`}
 if(tab==='c-plan'){
  const cap={0:4,1:cOf('sw').length*K.sw,2:cOf('cam').length*K.cam,3:cOf('ed').length*K.c},DN=['আজ','কাল','পরশু'],RN=['প্রোমোটার সিলেকশন (অ্যাডমিন)','স্ক্রিপ্ট রাইটার','সিনেমাটোগ্রাফার','এডিটর'];
  const pri=J=>[J.urg?0:1,J.urg?(J.udl||0):0,cCorOpen(J)?0:1,ccl(J.c).obts,J.id];const cmp=(a,b)=>{const x=pri(a),y=pri(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0};
  const plan=[[],[],[]].map(()=>[[],[],[],[]]);let over=0;
  [0,1,2,3].forEach(s=>{const q=C.jobs.filter(J=>(J.st===s)||(s===3&&cCorOpen(J))).sort(cmp),cp=Math.max(1,cap[s]);q.forEach((J,k)=>{const d=Math.floor(k/cp);if(d<3)plan[d][s].push(J);else over++})});
  el.innerHTML=head('৩ দিনের রোডম্যাপ','আগামী ৩ দিন কোন ভিডিওর কোন ধাপ কে করবেন')+`<div class="panel" style="margin-bottom:14px"><b>কীভাবে সাজানো হয়</b><div class="small">প্রতিটা পদের দিনের ক্ষমতা ধরে সিস্টেম কাজ ভাগ করে: এডিটর ${bn(cOf('ed').length)} জন × ${bn(K.c)}টি = দিনে ${bn(cap[3])}টি, সিনেমাটোগ্রাফার দিনে ${bn(cap[2])}টি শুট, স্ক্রিপ্ট দিনে ${bn(cap[1])}টি। আগে জরুরি কাজ, তারপর কারেকশন, তারপর যে ক্লায়েন্ট আগে অনবোর্ড হয়েছে। জরুরি মার্ক করলে কাজটা সবার আগে চলে আসে।</div></div>
  ${over?`<div class="lockbar" style="margin-bottom:14px"><div><b>৩ দিনে ${bn(over)}টি কাজ কুলাবে না</b><div>ডেডলাইন ধরতে আরও মেম্বার বা ওভারটাইমের কথা ভাবুন।</div></div></div>`:''}
  <div class="rm3">${plan.map((day,di)=>`<div class="panel rmc"><div class="rmh"><b>${DN[di]}</b><span class="small">${fdate(now+di*D,false)}</span><span class="pill">${bn(day.flat().length)}টি কাজ</span></div>
   ${day.map((L,s)=>L.length?`<div class="rms"><div class="small"><b>${RN[s]}</b> · ${bn(L.length)}/${bn(cap[s])}</div>${L.map(J=>`<button class="rmi rmj" data-cjob="${J.id}"><div><b>${esc(J.t)}</b><div class="small">${cCorOpen(J)&&s===3?'কারেকশন · ':''}${J.stg[J.st]?esc(J.stg[J.st].by):'অ্যাডমিন'}</div></div>${J.urg?'<span class="pill late">জরুরি</span>':''}</button>`).join('')}</div>`:'').join('')||'<p class="small">কোনো কাজ নেই</p>'}</div>`).join('')}</div>`}
 if(tab==='c-cal'){
  const b=new Date();b.setDate(1);b.setMonth(b.getMonth()+(CV.mo||0));b.setHours(0,0,0,0);const y=b.getFullYear(),mo=b.getMonth(),nd=new Date(y,mo+1,0).getDate(),lead=(b.getDay()+1)%7,ev={},add=(t,o)=>{const k=rkey(t);(ev[k]=ev[k]||[]).push(o)};
  C.jobs.forEach(J=>{if(me&&!J.stg.some(g=>g.by===me))return;const g=J.stg[J.st];if(J.st<4&&g)add(cEff(J,g),{j:J.id,t:STG[J.st]+': '+J.t,w:g.by,c:J.urg?'u':cLate(J,g)?'l':'o'});if(J.urg&&J.udl&&J.st<4)add(J.udl,{j:J.id,t:'জরুরি শেষ তারিখ: '+J.t,w:'',c:'u'});if(J.st===4&&J.stg[3].dn)add(J.stg[3].dn,{j:J.id,t:'ডেলিভারি: '+J.t,w:J.stg[3].by,c:'d'})});
  C.cls.forEach(c=>add(cDl(c),{t:'ক্লায়েন্টের শেষ তারিখ: '+c.n,w:bn(c.t-c.d)+'টি বাকি',c:c.d>=c.t?'d':'u'}));
  const WD=['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র'],cells=[];for(let i=0;i<lead;i++)cells.push('<div class="cd emp"></div>');
  for(let d=1;d<=nd;d++){const t=new Date(y,mo,d).getTime(),k=rkey(t),E=(ev[k]||[]).sort((a,b)=>'ulod'.indexOf(a.c)-'ulod'.indexOf(b.c));cells.push(`<div class="cd${dDay(t)===0?' td':''}"><b>${bn(d)}</b>${E.slice(0,3).map(e=>e.j?`<button class="ce ${e.c}" data-cjob="${e.j}" title="${esc(e.t)}">${esc(e.t)}</button>`:`<div class="ce ${e.c}" title="${esc(e.t)}">${esc(e.t)}</div>`).join('')}${E.length>3?`<span class="small">আরও ${bn(E.length-3)}টি</span>`:''}</div>`)}
  el.innerHTML=head('ডেলিভারি ক্যালেন্ডার','কোন দিন কোন ভিডিওর কোন ধাপের ডেডলাইন, আর ক্লায়েন্টের শেষ তারিখ',`<div style="display:flex;gap:8px;align-items:center"><button class="btn ghost sm" data-cmo="-1">← আগের মাস</button><b>${b.toLocaleDateString('bn-BD',{month:'long',year:'numeric'})}</b><button class="btn ghost sm" data-cmo="1">পরের মাস →</button></div>`)
  +`<div class="calk small"><span><i class="u"></i>জরুরি / ক্লায়েন্টের শেষ তারিখ</span><span><i class="l"></i>ডেডলাইন পার</span><span><i class="o"></i>চলমান ধাপ</span><span><i class="d"></i>ডেলিভারি হয়েছে</span></div>
  <div class="panel cal"><div class="cw">${WD.map(w=>`<div>${w}</div>`).join('')}</div><div class="cg">${cells.join('')}</div></div><p class="small">শুটের তারিখ মানে শুটিং ধাপের ডেডলাইন। কোনো ঘরে চাপলে ঐ ভিডিওর কার্ড খুলবে।</p>`}
 if(tab==='c-kpi'){
  const days=[6,5,4,3,2,1,0],cell=(n,d)=>W.filter(x=>x.by===n&&dDay(x.ts)===d).length,vis=n=>!me||n===me,ms=mStart();
  const th=`${days.map(d=>`<th>${d===0?'আজ':fdate(now-d*D,false)}</th>`).join('')}`;
  const sec=(r,title,cls,note)=>{const ns=cOf(r).filter(vis);if(!ns.length)return '';return `<h3 style="margin:16px 0 8px">${title}</h3><div class="panel" style="overflow:auto"><table class="stack kt"><thead><tr><th>${CROLE[r]}</th>${th}<th>সপ্তাহে</th><th>টার্গেট</th><th>অর্জন</th><th>রেস্ট্রিকশন</th></tr></thead><tbody>${ns.map(n=>{const v=days.map(d=>cell(n,d)),t=v.reduce((a,x)=>a+x,0),T=tg[r]*7,p=Math.round(t/(T||1)*100);return `<tr><td><b>${n}</b></td>${v.map(x=>`<td><span class="kc ${cls(x)}">${bn(x)}</span></td>`).join('')}<td><b>${bn(t)}</b></td><td>${bn(T)}</td><td><span class="pill ${p>=100?'ok':p>=70?'need':'late'}">${bn(p)}%</span></td><td>${discPill(n)}</td></tr>`}).join('')}</tbody></table></div>${note?`<p class="small">${note}</p>`:''}`};
  const camRows=cOf('cam').filter(vis).map(n=>{const w=W.filter(x=>x.by===n&&x.ty==='cam'&&x.ts>=ms),dd=new Set(w.map(x=>dayStart(x.ts))).size,p=Math.round(dd/(K.camd||1)*100);return [`<b>${n}</b>`,bn(w.length)+'টি শুট',bn(dd)+' দিন',bn(K.camd)+' দিন',`<span class="pill ${p>=100?'ok':p>=60?'need':'late'}">${bn(p)}%</span>`]});
  const since=now-30*D,tm=M.filter(m=>vis(m.n)).map(m=>{const G=[];C.jobs.forEach(J=>J.stg.forEach((g,s)=>{if(s>0&&g.by===m.n&&g.dn&&g.dn>=since)G.push([J,g])}));const avg=G.length?G.reduce((a,[J,g])=>a+(g.dn-g.as),0)/G.length:0,ok=G.filter(([J,g])=>!cLate(J,g)).length,vids=m.r==='ed'?C.jobs.filter(J=>J.stg[3]&&J.stg[3].by===m.n&&J.stg[3].dn):[],cr=vids.reduce((a,J)=>a+J.cor.length,0);
   return [`<b>${m.n}</b><div class="small">${CROLE[m.r]}</div>`,bn(G.length),G.length?cDur(avg):'—',G.length?bn(Math.round(ok/G.length*100))+'%':'—',m.r==='ed'?bn(cr):'—',m.r==='ed'&&vids.length?(cr/vids.length).toLocaleString('bn-BD',{maximumFractionDigits:1}):'—']});
  el.innerHTML=head('KPI ও সময়','ভিডিও কার্ডে জমার সময় থেকে নিজে থেকে হিসাব')
  +sec('ed','ভিডিও এডিটর · দিনে টার্গেট '+bn(K.c)+'টি, মিনিমাম '+bn(K.cm)+'টি',x=>x>=K.c?'g':x>=K.cm?'y':'r','সবুজ = টার্গেট পূর্ণ, হলুদ = মিনিমাম হয়েছে, লাল = মিনিমামের নিচে।')
  +(camRows.length?`<h3 style="margin:16px 0 8px">সিনেমাটোগ্রাফার · এই মাসে শুটের দিন</h3><div class="panel" style="overflow:auto"><table class="stack"><thead><tr><th>সিনেমাটোগ্রাফার</th><th>এই মাসে শুট</th><th>শুটের দিন</th><th>টার্গেট</th><th>অর্জন</th></tr></thead><tbody>${camRows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'')
  +sec('cam','সিনেমাটোগ্রাফার · দিনে টার্গেট '+bn(K.cam)+'টি শুট',x=>x>=K.cam?'g':x>0?'y':'r')
  +sec('sw','স্ক্রিপ্ট রাইটার · দিনে '+bn(K.sw)+'টি (অস্থায়ী টার্গেট)',x=>x>=K.sw?'g':x>0?'y':'r','স্ক্রিপ্ট রাইটারের KPI এখনো ঠিক হয়নি। HR-এর KPI স্ট্রাকচার থেকে সংখ্যা বদলালে এখানে সঙ্গে সঙ্গে বদলাবে।')
  +`<h3 style="margin:16px 0 8px">সময় ও কারেকশন · শেষ ৩০ দিন</h3>`+tbl(['মেম্বার','কাজ জমা','গড়ে সময় লেগেছে','সময়মতো','মোট কারেকশন','প্রতি ভিডিওতে কারেকশন'],tm)}
 if(tab==='c-ov'){const CJ=S.content.jobs,cr=[1,2,3].map(k=>CJ.reduce((a,J)=>a+J.cor.filter(c=>(c.rd||Math.min(3,J.cor.indexOf(c)+1))===k).length,0)),fx=CJ.flatMap(J=>J.cor.filter(c=>c.fx&&c.ts)),avg=fx.length?fx.reduce((a,c)=>a+(c.fx-c.ts),0)/fx.length:0;
  $('#t-cd').insertAdjacentHTML('beforeend',`<div class="panel" style="margin-top:14px"><h3>কারেকশন রাউন্ড</h3><div class="kbr"><div><span>১ম কারেকশন</span><b>${bn(cr[0])}টি</b></div><div><span>২য় কারেকশন</span><b>${bn(cr[1])}টি</b></div><div><span>৩য় কারেকশন</span><b>${bn(cr[2])}টি</b></div><div><span>গড়ে ঠিক করতে সময়</span><b>${avg?cDur(avg):'—'}</b></div></div><p class="small">আপলোডের সময় যে রাউন্ড বাছা হয়, সেখান থেকে নিজে থেকে গোনা হয়।</p></div>`+['sw','cam','ed'].map(CBOARD).join(''))}
}
$('#t-cd')?.addEventListener('change',e=>{const t=e.target,u=CV.up;
 if(t.dataset.fdi){const [k,w]=t.dataset.fdi.split('.');FD[k][w]=t.value;FD[k].p='c';renderContent();return}
 if(t.id==='cu-tc'){CV.cl=t.value;renderContent();return}
 if(['cu-c','cu-d','cu-j','cu-k','cu-b'].includes(t.id)){cKeep();if(t.id==='cu-c')u.j='';renderContent()}});
function cKeep(){if($('#cu-rd'))CV.up.rd=+$('#cu-rd').value;const u=CV.up,v=id=>$(id)?$(id).value:null;u.d=v('#cu-d')||u.d;u.cl=+(v('#cu-c')??u.cl);u.j=v('#cu-j')??u.j;u.cat=+(v('#cu-k')??u.cat);if($('#cu-b'))u.by=v('#cu-b');if($('#cu-t'))u.t=v('#cu-t');if($('#cu-l'))u.link=v('#cu-l')}
$('#t-cd')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const C=S.content,d=b.dataset;
 if(d.fdp){const [k,pp]=d.fdp.split('.');FD[k].p=pp;FD[k].f='';FD[k].t='';renderContent();return}
 if(d.csf){CV.sf=d.csf;renderContent();return}
 if(d.cmo){CV.mo=(CV.mo||0)+ +d.cmo;renderContent();return}
 if(d.cjob){openJob(+d.cjob);return}
 if(d.cur){cKeep();CV.up.r=d.cur;CV.up.j='';renderContent();return}
 if(b.id==='cu-go'){cKeep();const u=CV.up,J=C.jobs.find(x=>String(x.id)===u.j);if(!J){$('#cu-err').textContent='ভিডিও বেছে নিন';return}
  if(!/^https?:\/\/(drive|docs)\.google\.com\//.test(u.link.trim())){$('#cu-err').textContent='Google Drive-এর লিংক দিন';return}
  const now=Date.now(),ts=u.d&&u.d!==ymd(new Date())?pymd(u.d)+17*36e5:now,co=cCorOpen(J);J.cat=u.cat;if(u.r==='ed'&&u.t.trim())J.t=u.t.trim();
  let msg;const rd=+($('#cu-rd')?$('#cu-rd').value:0);CV.up.rd=null;if(rd&&co){co.fx=Math.min(ts,now);co.link=u.link.trim();co.rd=rd;msg=RDN[rd]+' জমা হয়েছে'}else if(rd){const T=Math.min(ts,now);J.cor.push({ts:T,note:CROLE[u.r]+' · '+RDN[rd]+' (আপলোডে বাছাই)',by:u.by||'',fx:T,link:u.link.trim(),rd,r:u.r});msg=RDN[rd]+' জমা হয়েছে, KPI-তে গোনা হবে না'}else if(J.st>=4){$('#cu-err').textContent='এই ভিডিও আগেই ডেলিভারি হয়েছে। কারেকশন হলে উপরে রাউন্ড বেছে নিন';return}else{cAdvance(J,u.link.trim(),ts,u.by);msg=u.r==='ed'?(J.c===0?'ভিডিও ডেলিভারি হয়েছে, গ্লো স্কিন বিডি-র পোর্টালেও গেছে':'ভিডিও ডেলিভারি হয়েছে'):'জমা হয়েছে, কাজ এখন '+J.stg[J.st].by+'-এর কাছে'}
  flog(CROLE[u.r]+' জমা: '+J.t+' ('+u.by+')');CV.up={r:u.r,cl:u.cl,j:'',cat:u.cat,by:u.by,t:'',link:'',d:u.d};save();renderContent();toast(msg)}
 if(d.cpo2){ss.set('ll-staff','1');go('portal');return}
});
function cPortalHTML(){const C=S.content,c=C.cls[0],now=Date.now(),D=864e5,left=Math.ceil((cDl(c)-now)/D),js=C.jobs.filter(J=>J.c===0),pc=Math.round(c.d/(c.t||1)*100);
 return `<div class="panel cpt"><div class="cpth"><div><h3 style="margin:0">ভিডিও কনটেন্টের কমিটমেন্ট</h3><div class="small">অনবোর্ড ${fdate(c.obts,false)} · ${bn(c.dld)} দিনের মধ্যে ${bn(c.t)}টি ভিডিও</div></div><div class="cptd"><b>${fdate(cDl(c),false)}</b><span>${c.d>=c.t?'সব ভিডিও ডেলিভারি হয়েছে':left>=0?bn(left)+' দিন বাকি':'সময় পার হয়েছে, টিম যোগাযোগ করবে'}</span></div></div>
 <div class="mbar" style="margin:10px 0"><i style="width:${pc}%"></i></div>
 ${js.map(J=>`<div class="cptj"><b>${esc(J.t)}</b><div class="jst sm">${[0,1,2,3,4].map(s=>`<div class="js ${s<J.st||(s===4&&J.st===4)?'d':s===J.st?'c':''}"><i></i><span>${s<4?STG[s]:'ডেলিভারি'}</span></div>`).join('')}</div></div>`).join('')}</div>`}

