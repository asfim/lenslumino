/* ---------- sales: quotation, invoice, clients ---------- */
const SVCI=[['রেগুলার পোস্ট ডিজাইন',500],['অ্যাড কপি ডিজাইন',800],['মোশন গ্রাফিক্স',2500],['প্রমোশনাল কনটেন্ট / রিল',3000],['সোশ্যাল মিডিয়া ম্যানেজমেন্ট (মাসিক)',8000],['মেটা অ্যাড ম্যানেজমেন্ট (মাসিক)',5000],['বিজনেস অডিট ও কনসালটেশন',3000]];
const QST=['ড্রাফট','পাঠানো হয়েছে','কনফার্ম','বাতিল'];
function seedSales(){
 const r=rng(11),q=[],inv=[],cl=[],now=Date.now();let qn=1,vn=1,cc=1031;
 const cand=S.leads.filter(l=>l.st===3||l.st===4).sort((a,b)=>a.ts-b.ts);
 cand.forEach(l=>{
  const items=[[0,4+Math.floor(r()*7)],[1,Math.floor(r()*4)],[2,Math.floor(r()*3)],[3,1+Math.floor(r()*2)]].filter(x=>x[1]>0).map(([k,n])=>({n:SVCI[k][0],q:n,p:SVCI[k][1]}));
  const ts=Math.min(now-5*3600e3,l.ts+864e5);
  const Q={id:qn++,lid:l.id,items,disc:0,ts,st:l.st===4?2:1,acc:null,by:l.owner??0};
  if(l.st===4){Q.acc=Math.min(now-4*3600e3,ts+864e5);const t=qTot(Q),a=Math.round(t/2),code='LL-'+(cc++);
   cl.push({code,lid:l.id,q:Q.id,ts:Q.acc,by:Q.by});
   inv.push({id:vn++,q:Q.id,code,k:1,amt:a,ts:Q.acc,due:Q.acc+3*864e5,st:3,paid:Math.min(now-3600e3,Q.acc+5*3600e3),trx:'8N'+Math.floor(1e7+r()*9e7),pm:Math.floor(r()*2)});
   inv.push({id:vn++,q:Q.id,code,k:2,amt:t-a,ts:null,due:null,st:-1})}
  q.push(Q)});
 const t0=dayStart(now),C=cl[cl.length-1];
 if(C){const Q=q.find(x=>x.id===C.q),v=inv.find(x=>x.q===Q.id&&x.k===1);Q.acc=Math.max(t0+60e3,now-3*3600e3);v.ts=Q.acc;v.paid=Math.max(Q.acc+60e3,now-3600e3);v.due=Q.acc+3*864e5;C.ts=Q.acc}
 if(cl.length>1){const C2=cl[cl.length-2],v=inv.find(x=>x.q===C2.q&&x.k===1);v.st=2;v.paid=null;v.trx='9K'+Math.floor(1e7+r()*9e7)}
 if(cl.length>2){const v=inv.find(x=>x.q===cl[0].q&&x.k===2);v.st=0;v.ts=now-6*864e5;v.due=now-2*864e5}
 if(cl.length>3){const v=inv.find(x=>x.q===cl[1].q&&x.k===2);v.st=1;v.ts=now-864e5;v.due=now+2*864e5}
 if(cl.length>4){const v=inv.find(x=>x.q===cl[2].q&&x.k===2);v.st=3;v.ts=now-4*864e5;v.due=now-864e5;v.paid=Math.max(dayStart(now)+60e3,now-2*3600e3);v.trx='7QK'+Math.floor(1e6+r()*9e6);v.pm=1}
 return {v:2,q,inv,cl,qn,vn,cc};
}
const ICO={edit:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',eye:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',check:'<path d="M20 6L9 17l-5-5"/>',send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',doc:'<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',bell:'<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 21a2 2 0 01-3.4 0"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',alert:'<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const ib=(attr,k,txt,pri)=>`<button class="ib${pri?' pri':''}" ${attr}>${ic(k)}<span>${txt}</span></button>`;
function kpiRow(a){return `<div class="kpis kpis2">${a.map(k=>`<div class="kpi" style="--kc:${k[2]}">${k[3]?`<span class="kic">${ic(k[3])}</span>`:''}<div class="v">${typeof k[0]==='number'?bn(k[0]):k[0]}</div><div class="l">${k[1]}</div></div>`).join('')}</div>`}
let QF={st:'all',pre:'all',from:'',to:'',s:''},IF={pre:'all',from:'',to:''};
const DPRE=[['all','সব সময়'],['today','আজ'],['week','শেষ ৭ দিন'],['month','এই মাস'],['last','গত মাস']];
function setPre(F,pre){F.pre=pre;const n=new Date(),y=n.getFullYear(),m=n.getMonth();
 if(pre==='all'){F.from='';F.to=''}if(pre==='today'){F.from=F.to=ymd(n)}if(pre==='week'){F.from=ymd(new Date(Date.now()-6*864e5));F.to=ymd(n)}
 if(pre==='month'){F.from=ymd(new Date(y,m,1));F.to=ymd(new Date(y,m+1,0))}if(pre==='last'){F.from=ymd(new Date(y,m-1,1));F.to=ymd(new Date(y,m,0))}}
const inR=(t,F)=>{if(!F.from&&!F.to)return true;if(!t)return false;const a=F.from?pymd(F.from):-Infinity,b=F.to?pymd(F.to)+864e5:Infinity;return t>=a&&t<b};
function dateBar(key,F){return `<div class="dbar"><span class="dbl">${ic('cal')}<span>তারিখ</span></span><div class="dchips">${DPRE.map(x=>`<button class="${F.pre===x[0]?'on':''}" data-dp="${key}:${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="drng"><input type="date" class="inp" value="${F.from}" data-dfrom="${key}" aria-label="শুরুর তারিখ"><span>থেকে</span><input type="date" class="inp" value="${F.to}" data-dto="${key}" aria-label="শেষ তারিখ"></div></div>`}
function renderQuo(){
 const A=myQ().slice().sort((a,b)=>b.ts-a.ts),cnt=k=>A.filter(q=>q.st===k).length,sq=QF.s.trim().toLowerCase();
 const Q=A.filter(q=>(QF.st==='all'||q.st===+QF.st)&&inR(q.ts,QF)&&(!sq||(qNo(q)+' '+leadOf(q.lid).biz+' '+leadOf(q.lid).name).toLowerCase().includes(sq)));
 const paid1=q=>S.sales.inv.some(v=>v.q===q.id&&v.k===1&&v.st===3);
 $('#t-quo').innerHTML=`<div class="dh"><div><div class="small">সেলস ও কাস্টমার রিলেশনশিপ</div><h1>কোটেশন</h1><div class="small">ক্লায়েন্ট কনফার্ম করলে ক্লায়েন্ট কোড আর ইনভয়েস নিজে থেকে তৈরি হয়</div></div><button class="btn sm" id="qnew">+ নতুন কোটেশন</button></div>
 ${kpiRow([[cnt(0),'ড্রাফট','#8a8f98','edit'],[cnt(1),'পাঠানো, উত্তরের অপেক্ষায়','#e8590c','clock'],[cnt(2),'কনফার্ম হয়েছে','#0f9f8f','check'],[tk(A.filter(q=>q.st===1).reduce((a,q)=>a+qTot(q),0)),'অপেক্ষায় থাকা মোট টাকা','#7b5cff','money']])}
 <div class="tbar"><div class="trow"><div class="dseg">${[['all','সব'],['0','ড্রাফট'],['1','পাঠানো'],['2','কনফার্ম']].map(x=>`<button data-qst="${x[0]}" class="${QF.st===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
  <label class="srch">${ic('search')}<input id="qs-s" value="${esc(QF.s)}" placeholder="ক্লায়েন্ট বা কোটেশন নম্বর খুঁজুন" aria-label="খুঁজুন"></label></div>${dateBar('q',QF)}
  <div class="tcount">${bn(Q.length)}টা কোটেশন দেখাচ্ছে · মোট ${tk(Q.reduce((a,q)=>a+qTot(q),0))}</div></div>
 <div class="rl"><div class="rlh"><span>কোটেশন</span><span>ক্লায়েন্ট</span><span>প্যাকেজ</span><span>মোট</span><span>অবস্থা</span><span></span></div>
 ${Q.map(q=>{const l=leadOf(q.lid),lock=q.st===2&&paid1(q);return `<div class="rr"><div class="rc1"><span class="dico">${ic('doc')}</span><div><button class="lnk" data-qv="${q.id}">${qNo(q)}</button><small>${fdate(q.ts,false)} · ${MEM[q.by]}</small></div></div>
  <div class="rc2"><b>${esc(l.biz)}</b><small>${esc(l.name)}</small></div>
  <div class="rc3" title="${q.items.map(x=>esc(x.n)+' ×'+x.q).join(', ')}"><span class="ch2">${bn(q.items.length)}টি সার্ভিস</span><small>${q.items.slice(0,2).map(x=>esc(x.n.split(' ')[0])+' '+bn(x.q)).join(' · ')}${q.items.length>2?' …':''}</small></div>
  <div class="rc4"><b>${tk(qTot(q))}</b></div>
  <div class="rc5"><span class="sp s${q.st}">${QST[q.st]}</span></div>
  <div class="rc6">${q.st===0?ib(`data-qsend="${q.id}"`,'send','পাঠান',1)+ib(`data-qed="${q.id}"`,'edit','এডিট')
   :q.st===1?ib(`data-qacc="${q.id}"`,'check','ক্লায়েন্ট কনফার্ম করেছেন',1)+ib(`data-qed="${q.id}"`,'edit','এডিট')+ib(`data-cflow="${q.id}"`,'eye','ফোনে দেখুন')
   :q.st===2?ib(`data-tab="inv"`,'doc','ইনভয়েস',0)+(lock?`<span class="lockn" title="অ্যাডভান্স পরিশোধ হয়ে গেছে, তাই কোটেশন আর বদলানো যাবে না। দরকার হলে ইনভয়েস এডিট করুন।">এডিট বন্ধ</span>`:ib(`data-qed="${q.id}"`,'edit','এডিট')):''}</div></div>`}).join('')}
 ${Q.length?'':`<div class="empty">${ic('search')}<b>এই ফিল্টারে কোনো কোটেশন নেই</b><span>তারিখ বা অবস্থা বদলে দেখুন</span></div>`}</div>
 <p class="small" style="margin-top:10px">ডেমো: সার্ভিসের দামগুলো উদাহরণ, আসল দাম আপনি সেটিংসে বসাবেন।</p>`;
}
function renderInv(){
 const qids=new Set(myQ().map(q=>q.id)),now=Date.now();
 const V0=S.sales.inv.filter(v=>qids.has(v.q)).sort((a,b)=>(b.ts||0)-(a.ts||0));
 const V=V0.filter(v=>inR(v.ts,IF));
 const od=v=>v.st>=0&&v.st<2&&v.due&&v.due<now;
 const ms=new Date();ms.setDate(1);ms.setHours(0,0,0,0);
 const F={all:V,ver:V.filter(v=>v.st===2),due:V.filter(od),paid:V.filter(v=>v.st===3),wait:V.filter(v=>v.st===-1)}[ivf];
 const lab=v=>v.st===-1?['পাঠানো হয়নি','s0']:v.st===3?['পরিশোধিত','s2']:v.st===2?['যাচাই বাকি','s1']:od(v)?['বকেয়া','s3']:v.st===1?['দেখেছেন','s4']:['পাঠানো হয়েছে','s4'];
 $('#t-inv').innerHTML=`<div class="dh"><div><div class="small">সেলস ও কাস্টমার রিলেশনশিপ</div><h1>ইনভয়েস ও পেমেন্ট</h1><div class="small">কোটেশন কনফার্ম হলে প্রতিটা কিস্তির ইনভয়েস নিজে থেকে তৈরি হয়</div></div></div>
 ${kpiRow([[V0.filter(v=>v.st===2).length,'যাচাই বাকি (TrxID এসেছে)','#e8590c','check'],[tk(V0.filter(od).reduce((a,v)=>a+v.amt,0)),'বকেয়া','#d6336c','alert'],[tk(V0.filter(v=>v.st===3&&v.paid>=ms.getTime()).reduce((a,v)=>a+v.amt,0)),'এই মাসে পরিশোধিত','#0f9f8f','money'],[V0.filter(v=>v.st===-1).length,'২য় কিস্তি, কাজ ৫০% হলে যাবে','#8a8f98','clock']])}
 <div class="tbar"><div class="trow"><div class="dseg" id="ivseg">${[['all','সব'],['ver','যাচাই বাকি'],['due','বকেয়া'],['paid','পরিশোধিত'],['wait','পাঠানো হয়নি']].map(x=>`<button data-ivf="${x[0]}" class="${x[0]===ivf?'on':''}">${x[1]}</button>`).join('')}</div></div>${dateBar('i',IF)}<div class="tcount">${bn(F.length)}টা ইনভয়েস দেখাচ্ছে · মোট ${tk(F.reduce((a,v)=>a+v.amt,0))}</div></div>
 <div class="rl"><div class="rlh"><span>ইনভয়েস</span><span>ক্লায়েন্ট</span><span>কিস্তি</span><span>টাকা</span><span>অবস্থা</span><span></span></div>
 ${F.map(v=>{const q=qOf(v.q),l=leadOf(q.lid),[t,c]=lab(v);return `<div class="rr"><div class="rc1"><span class="dico">${ic('doc')}</span><div><button class="lnk" data-iv="${v.id}">${iNo(v)}</button><small>${v.code} · ${v.k===1?'১ম কিস্তি':'২য় কিস্তি'}</small></div></div>
  <div class="rc2"><b>${esc(l.biz)}</b><small>${v.due?'শেষ তারিখ '+fdate(v.due,false):'পাঠানোর পর তারিখ বসবে'}</small></div>
  <div class="rc3"><span class="ch2">${v.k===1?'১ম কিস্তি':'২য় কিস্তি'}</span><small>${v.k===1?'অ্যাডভান্স ৫০%':'কাজ ৫০% হলে'}</small></div>
  <div class="rc4"><b>${tk(v.amt)}</b></div>
  <div class="rc5"><span class="sp ${c}">${t}</span>${v.st===2?`<small>${['বিকাশ','নগদ'][v.pm||0]} · ${v.trx}</small>`:v.st===3?`<small>${fdate(v.paid)}</small>`:''}</div>
  <div class="rc6">${v.st===-1?ib(`data-isend="${v.id}"`,'send','এখনই পাঠান',1)+ib(`data-ie="${v.id}"`,'edit','এডিট')
   :v.st===2?ib(`data-iok="${v.id}"`,'check','পেমেন্ট কনফার্ম',1)+ib(`data-iv="${v.id}"`,'doc','দেখুন')
   :v.st===3?ib(`data-irc="${v.id}"`,'doc','রিসিট দেখুন')
   :(od(v)?ib(`data-irem="${v.id}"`,'bell','রিমাইন্ডার',1):ib(`data-isend="${v.id}"`,'send','আবার পাঠান'))+ib(`data-ie="${v.id}"`,'edit','এডিট')+ib(`data-itrx="${v.id}"`,'check','ডেমো: TrxID এলো')}</div></div>`}).join('')}
 ${F.length?'':`<div class="empty">${ic('search')}<b>এই ফিল্টারে কোনো ইনভয়েস নেই</b><span>তারিখ বা অবস্থা বদলে দেখুন</span></div>`}</div>
 <p class="small" style="margin-top:10px">পেমেন্ট কনফার্ম করলে টাকা নিজে থেকে অ্যাকাউন্টসের মাস্টার অ্যাকাউন্টে যোগ হবে, আর ক্লায়েন্ট ও সেলস দুই পক্ষ রিসিট পাবে।</p>`;
}
function renderCli(){
 const qids=new Set(S.sales.q.map(q=>q.id)),P=S.portal;
 const rows=S.sales.cl.filter(c=>qids.has(c.q)).slice().reverse().map(c=>{const q=qOf(c.q),l=leadOf(c.lid),vs=S.sales.inv.filter(v=>v.q===c.q),t=qTot(q),pd=vs.filter(v=>v.st===3).reduce((a,v)=>a+v.amt,0),on=vs.some(v=>v.k===1&&v.st===3)||!!q.pl;return {name:l.biz,code:c.code,by:MEM[c.by],t,pd,on,demo:false,pct:on?cliPct(c.code):0,q}});
 if(role==='admin'||true)rows.unshift({name:P.client,code:P.code,by:P.soldBy.split(' ')[0],t:P.price,pd:P.inv.filter(v=>v.st).reduce((a,v)=>a+v.amt,0),on:true,demo:true,pct:pPct(P)});
 $('#t-cli').innerHTML=`<div class="dh"><div><div class="small">সেলস ও কাস্টমার রিলেশনশিপ</div><h1>ক্লায়েন্ট ও পোর্টাল</h1><div class="small">অ্যাডভান্স পেমেন্ট কনফার্ম হলেই ক্লায়েন্ট কোড দিয়ে পোর্টাল চালু হয়${role==='sales'?' · সব সেলস মেম্বার সব ক্লায়েন্টের পোর্টাল দেখতে পারেন, শুধু দেখার জন্য':''}</div></div></div>
 <div class="kpis kpis2">${[[bn(rows.length),'মোট ক্লায়েন্ট','#2955d7'],[bn(rows.filter(r=>r.on).length),'পোর্টাল চালু','#0f9f8f'],[bn(rows.filter(r=>!r.on).length),'অ্যাডভান্সের অপেক্ষায়','#e8590c'],[tk(rows.reduce((a,r)=>a+r.t-r.pd,0)),'মোট বাকি','#d6336c']].map(k=>`<div class="kpi" style="--kc:${k[2]}"><div class="v">${k[0]}</div><div class="l">${k[1]}</div></div>`).join('')}</div>
 <div class="clg">${rows.map(r=>`<div class="panel clc"><div class="clh"><div class="cav">${esc(r.name).slice(0,1)}</div><div style="min-width:0"><b>${esc(r.name)}</b><div class="small">${r.code} · সেলস: ${r.by}</div></div>${(()=>{const q=r.q,s=q&&q.cx?['late','বাতিল']:q&&q.lock?['late','কাজ লক']:q&&q.pl&&r.pd<r.t?['ok','পে-লেটার · কাজ চলছে']:r.on?['ok','পোর্টাল চালু']:['need','বুকিং · অ্যাডভান্সের অপেক্ষায়'];return `<span class="pill ${s[0]}">${s[1]}</span>`})()}</div>
  <div class="clm"><div><span class="small">প্যাকেজ</span><b>${tk(r.t)}</b></div><div><span class="small">পরিশোধ</span><b>${tk(r.pd)}</b></div><div><span class="small">বাকি</span><b>${tk(r.t-r.pd)}</b></div></div>
  <div class="hb" style="grid-template-columns:5em minmax(0,1fr) 3em;margin:10px 0 12px"><span class="small">কাজ</span><div class="tr"><i style="width:${r.pct}%"></i></div><span class="n">${bn(r.pct)}%</span></div>
  <button class="btn sm ${r.on?'':'ghost'}" data-cpo="${r.demo?1:0}"${r.on?'':' disabled'}>পোর্টাল দেখুন</button>${r.on&&!r.demo?`<button class="btn sm ghost" data-cwel="${r.code}">লগইন তথ্য</button>`:''}${r.on&&!(r.q&&r.q.cx)?`<button class="btn sm ghost" data-cpw="${r.code}">পাসওয়ার্ড রিসেট করে পাঠান</button>`:''}${r.on&&(r.pct>=90)?'<span class="pill need" style="margin-left:6px">রিনিউয়ের সময়</span>':''}
  ${role==='admin'&&r.q&&!r.q.cx?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;border-top:1px dashed #d8dce6;padding-top:8px"><span class="small" style="width:100%">শুধু অ্যাডমিন / CEO / ফাউন্ডার</span>${!r.on?`<button class="btn sm ghost" data-cpl="${r.q.id}">পে-লেটার: কাজ আগে শুরু</button>`:''}${r.q.pl?`<button class="btn sm ghost" data-clk="${r.q.id}">${r.q.lock?'লক খুলুন':'কাজ লক করুন'}</button>`:''}<button class="btn sm ghost" data-ccx="${r.q.id}">ক্যানসেল / রিফান্ড</button></div>`:''}</div>`).join('')}</div>`;
}
function qModal(html){$('#mbox').classList.add('wide');$('#mbox').innerHTML=html;$('#modal').classList.add('open')}
let QD=null;
function openQB(editId){
 const eq=editId?qOf(editId):null;
 const ls=eq?[leadOf(eq.lid)]:myLeads().filter(l=>l.st<=3);
 QD=eq?{edit:eq.id,lid:eq.lid,items:eq.items.map(x=>({...x})),disc:eq.disc||0,dl:eq.dl||30}:{lid:ls[0]?.id,items:[{n:SVCI[0][0],q:8,p:SVCI[0][1]},{n:SVCI[3][0],q:2,p:SVCI[3][1]}],disc:0,dl:30};
 const draw=()=>{const t=QD.items.reduce((a,x)=>a+x.q*x.p,0)-QD.disc,a=Math.round(t/2);
  qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">সেলস</div><h2 style="font-size:24px;margin:2px 0">${eq?'কোটেশন এডিট · '+qNo(eq):'নতুন কোটেশন'}</h2></div><button class="mxb" data-qx aria-label="বন্ধ করুন">×</button></div>
  <div class="q"><label for="qb-l">কোন লিডের জন্য</label><select class="inp" id="qb-l"${eq?' disabled':''}>${ls.map(l=>`<option value="${l.id}"${l.id===QD.lid?' selected':''}>${esc(l.biz)} · ${esc(l.name)} (${ST[l.st]})</option>`).join('')}</select></div>
  <div class="ql" style="margin:12px 0 6px;font-weight:700">প্যাকেজের আইটেম</div>
  <div class="qbi">${QD.items.map((x,i)=>`<div class="qbr"><select class="inp" data-qi="${i}" data-f="n" aria-label="সার্ভিস">${SVCI.map(s=>`<option${s[0]===x.n?' selected':''}>${s[0]}</option>`).join('')}</select><input class="inp" type="number" min="1" value="${x.q}" data-qi="${i}" data-f="q" aria-label="সংখ্যা"><input class="inp" type="number" min="0" step="100" value="${x.p}" data-qi="${i}" data-f="p" aria-label="প্রতিটার দাম"><b class="qbt">${tk(x.q*x.p)}</b><button class="mxb sm" data-qdel="${i}" aria-label="মুছুন">×</button></div>`).join('')}</div>
  <div class="qbh small"><span>সার্ভিস</span><span>সংখ্যা</span><span>প্রতিটা ৳</span></div>
  <button class="btn sm ghost" data-qadd style="margin-top:8px">+ আইটেম যোগ করুন</button>
  <div class="q" style="margin-top:12px"><label for="qb-d">ডিসকাউন্ট (৳)</label><input class="inp" id="qb-d" type="number" min="0" step="100" value="${QD.disc}"></div>
  <div class="q"><label for="qb-dl">কাজ শেষ করার সময় <span class="hint">(অ্যাডভান্স পেমেন্টের পর কত দিনে)</span></label><input class="inp" id="qb-dl" type="number" min="1" value="${QD.dl}"></div>
  ${(()=>{const e=capETA(QD.items);return `<div class="gcard" style="margin:-4px 0 12px;padding:10px 12px"><b class="small">টিমের কাজের চাপ দেখে সম্ভাব্য প্রথম ডেলিভারি (শুধু তথ্য)</b><div class="small">গ্রাফিক ডিজাইন টিম: ${e.d?fdate(e.d,false)+' (জমে আছে '+bn(e.dB)+'টি)':'এই প্যাকেজে ডিজাইন নেই'}</div><div class="small">ভিডিও এডিটর টিম: ${e.v?fdate(e.v,false)+' (চলছে '+bn(e.vB)+'টি ভিডিও)':'এই প্যাকেজে ভিডিও নেই'}</div><div class="small">শুক্রবার বাদ দিয়ে হিসাব। ক্লায়েন্টকে কোন তারিখ বলবেন সেটা আপনি ঠিক করবেন।</div></div>`})()}
  <div class="qbsum"><div><span>মোট</span><b>${tk(t)}</b></div><div class="small"><span>১ম কিস্তি (অ্যাডভান্স ৫০%)</span><span>${tk(a)}</span></div><div class="small"><span>২য় কিস্তি (কাজ ৫০% হলে)</span><span>${tk(t-a)}</span></div></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${eq&&eq.st===2?`<button class="btn" data-qsave="0">আপডেট করুন</button>`:`<button class="btn" data-qsave="1">${eq?'আপডেট করে আবার পাঠান':'সেভ করে WhatsApp-এ পাঠান'}</button><button class="btn ghost" data-qsave="0">${eq?'শুধু সেভ করুন':'ড্রাফট হিসেবে রাখুন'}</button>`}</div>${eq&&eq.st===2?'<p class="small" style="margin-top:8px">কোটেশন কনফার্ম হয়ে গেছে। আপডেট করলে বাকি থাকা ইনভয়েসের টাকা নিজে থেকে নতুন মোট অনুযায়ী বদলাবে, আর ক্লায়েন্টকে আপডেট পাঠানো হবে।</p>':''}
  <p class="small" style="margin-top:10px">ডেমো: পাঠালে ক্লায়েন্টের WhatsApp-এ কোটেশনের লিংক যাবে।</p>`)};
 QD.draw=draw;draw();
}
function qDoc(q){const l=leadOf(q.lid),t=qTot(q),a=Math.round(t/2);
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px"><div><div class="small">ক্লায়েন্ট যা দেখবেন</div><h2 style="font-size:22px;margin:2px 0">কোটেশন ${qNo(q)}</h2></div><button class="mxb" data-qx aria-label="বন্ধ করুন">×</button></div>
 <div class="doc"><div class="doch"><b>LensLumino</b><span class="small">${fdate(q.ts,false)}</span></div><div class="small">প্রাপক: <b>${esc(l.biz)}</b> · ${esc(l.name)}</div>
 <table><tr><th>সার্ভিস</th><th>সংখ্যা</th><th>টাকা</th></tr>${q.items.map(x=>`<tr><td>${esc(x.n)}</td><td>${bn(x.q)}</td><td>${tk(x.q*x.p)}</td></tr>`).join('')}${q.disc?`<tr><td>ডিসকাউন্ট</td><td></td><td>-${tk(q.disc)}</td></tr>`:''}<tr class="tot"><td>মোট</td><td></td><td>${tk(t)}</td></tr></table>
 <div class="small">পেমেন্ট: ১ম কিস্তি অ্যাডভান্স ${tk(a)}, ২য় কিস্তি কাজ ৫০% হলে ${tk(t-a)}</div><div class="small">কাজ শেষ: অ্যাডভান্স পেমেন্টের ${bn(q.dl||30)} দিনের মধ্যে</div></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${q.st<2?`<button class="btn" data-qacc="${q.id}">ক্লায়েন্ট কনফার্ম করেছেন</button>`:''}${q.st===1?`<button class="btn ghost" data-cflow="${q.id}">ক্লায়েন্টের ফোনে দেখুন</button>`:''}<button class="btn ghost" data-qlink>লিংক কপি করুন</button></div>`)}
/* ---------- ONE invoice design, used everywhere (dashboard, WhatsApp link, portal, repurchase) ---------- */
function invHTML(o){
 const stamp={paid:['পরিশোধিত','PAID'],ver:['যাচাই চলছে','VERIFYING'],od:['বকেয়া','OVERDUE'],un:['অপরিশোধিত','UNPAID']}[o.st];
 const logo=($('#login .lg')||{}).src||'',yr=t=>fdate(t,false)+' '+new Date(t).getFullYear(),PM=['বিকাশ','নগদ'];
 const sub=o.items.reduce((a,x)=>a+x.q*x.p,0),tot=sub-(o.disc||0);
 return `<div class="invd">
  <div class="ivtop"><div class="ivbrand">${logo?`<img src="${logo}" alt="LensLumino">`:'<b>LensLumino</b>'}<div class="small">Creative Content Marketing ও Business Growth Agency<br>Sister Concern of Buzzblu Group<br>শনির আখড়া, ঢাকা · 01XXXXXXXXX · hello@lenslumino.com</div></div>
   <div class="ivttl"><div class="ivword">INVOICE</div><div class="ivno">${o.no}</div><span class="ivst ${o.st}">${stamp[0]} · ${stamp[1]}</span></div></div>
  <div class="ivmeta">
   <div><span>বিল প্রাপক</span><b>${esc(o.biz)}</b>${o.name?`<div>${esc(o.name)}</div>`:''}${o.phone?`<div>${o.phone}</div>`:''}<div>ক্লায়েন্ট কোড: <b>${o.code}</b></div></div>
   <div class="ivdates"><div><span>ইস্যুর তারিখ</span><b>${yr(o.issue)}</b></div><div><span>শেষ তারিখ</span><b>${o.due?yr(o.due):'কাজ ৫০% হলে'}</b></div><div><span>কোটেশন</span><b>${o.qno}</b></div><div><span>সেলস</span><b>${o.by}</b></div>${o.dl?`<div><span>কাজ শেষের তারিখ</span><b>${o.start?yr(o.start+o.dl*864e5):'অ্যাডভান্সের '+bn(o.dl)+' দিনের মধ্যে'}</b></div>`:''}</div>
  </div>
  <div class="ivsec">প্যাকেজের বিবরণ</div>
  <table class="ivt"><thead><tr><th>#</th><th>সার্ভিস</th><th>সংখ্যা</th><th>দর</th><th>মোট</th></tr></thead><tbody>
   ${o.items.map((x,i)=>`<tr><td>${bn(i+1)}</td><td>${esc(x.n)}</td><td>${bn(x.q)}</td><td>${tk(x.p)}</td><td>${tk(x.q*x.p)}</td></tr>`).join('')}
  </tbody></table>
  <div class="ivsum"><div><span>সাবটোটাল</span><b>${tk(sub)}</b></div>${o.disc?`<div><span>ডিসকাউন্ট</span><b>-${tk(o.disc)}</b></div>`:''}<div class="g"><span>প্যাকেজের মোট মূল্য</span><b>${tk(tot)}</b></div></div>
  <div class="ivsec">কিস্তির হিসাব</div>
  <div class="ivins">${o.inst.map(x=>`<div class="${x.cur?'cur':''}"><div><b>${x.k===1?'১ম কিস্তি · অ্যাডভান্স ৫০%':'২য় কিস্তি · কাজ ৫০% সম্পন্ন হলে'}</b><span>${x.cur?'এই ইনভয়েস':x.no}</span></div><b>${tk(x.amt)}</b><span class="pill ${x.st==='paid'?'ok':x.st==='ver'?'need':x.st==='later'?'':'done'}">${{paid:'পরিশোধিত',ver:'যাচাই চলছে',later:'পরে',due:'বাকি'}[x.st]}</span></div>`).join('')}</div>
  <div class="ivdue"><div><span>এই ইনভয়েসে পরিশোধযোগ্য</span><b>${tk(o.amt)}</b></div>${o.st==='paid'?`<div class="ivpaid">✓ পরিশোধিত · ${fdate(o.paid)}<br><small>${PM[o.pm||0]} · TrxID ${o.trx||''}</small></div>`:o.st==='ver'?`<div class="ivpaid ver">পেমেন্টের তথ্য জমা হয়েছে, যাচাই চলছে<br><small>${PM[o.pm||0]} · ${o.trx||'TrxID দেওয়া হয়নি'}</small></div>`:''}</div>${(o.st==='paid'||o.st==='ver')&&o.shot?`<div class="ivshotw"><div class="ivsec" style="margin:0 0 6px">ক্লায়েন্টের দেওয়া পেমেন্টের স্ক্রিনশট</div><a href="${o.shot}" target="_blank" rel="noopener"><img class="ivshot" src="${o.shot}" alt="পেমেন্টের স্ক্রিনশট"></a></div>`:''}
  ${o.st==='un'||o.st==='od'?`<div class="ivpay"><div class="ivsec" style="margin-top:0">কীভাবে পরিশোধ করবেন</div><ol><li>বিকাশ বা নগদ অ্যাপ থেকে <b>Payment</b> অপশনে যান</li><li>মার্চেন্ট নম্বর: <b>01XXXXXXXXX</b> (LensLumino)</li><li>টাকার পরিমাণ: <b>${tk(o.amt)}</b> · রেফারেন্স: <b>${o.code}</b></li><li>পেমেন্টের পর নিচে TrxID দিন, অথবা পেমেন্টের স্ক্রিনশট দিন</li></ol>
   ${o.ctx?`<div class="noprint"><div class="pm" style="margin-top:10px">${PM.map((m,i)=>`<button type="button" data-${o.ctx}="pm${i}" class="${i===(o.pmSel||0)?'on':''}">${m}</button>`).join('')}</div><label class="ivup"><input type="file" id="iv-shot" accept="image/*"><span class="ivupb">${IVSHOT?`<img src="${IVSHOT}" alt=""><span><b>স্ক্রিনশট যোগ হয়েছে</b><em>বদলাতে আবার চাপুন</em></span>`:`<i>＋</i><span><b>পেমেন্টের স্ক্রিনশট দিন</b><em>বিকাশ/নগদের সফল পেমেন্টের ছবি (ঐচ্ছিক)</em></span>`}</span></label><div class="ivtrx"><input class="inp" id="iv-trx" placeholder="TrxID লিখুন, যেমন 8N7A2KQ9" aria-label="TrxID" autocomplete="off"><button class="btn sm" data-${o.ctx}="paid">জমা দিন</button></div><div class="err" id="iv-err"></div></div>`
   :`<div class="ivtrx noprint"><input class="inp" placeholder="TrxID লিখুন" aria-label="TrxID" disabled><button class="btn sm" disabled>জমা দিন</button></div><div class="ivup dis noprint"><span class="ivupb"><i>＋</i><span><b>পেমেন্টের স্ক্রিনশট দিন</b><em>ক্লায়েন্টের দিকে চালু থাকে</em></span></span></div><p class="small noprint" style="margin:6px 0 0">টিমের ভিউ: ক্লায়েন্টের লিংক আর পোর্টালে এই বক্স চালু থাকে।</p>`}</div>`:''}
  <div class="ivnote"><b>শর্তাবলি</b><div>অ্যাডভান্স পরিশোধের পর কাজ শুরু হবে ও পোর্টাল চালু হবে। দ্বিতীয় কিস্তি বাকি থাকলে পরবর্তী ডেলিভারি সাময়িকভাবে স্থগিত থাকবে। বিস্তারিত পোর্টালের "শর্তাবলি ও চুক্তি" অংশে।</div></div>
  <div class="ivfoot"><div>LensLumino-এর সাথে কাজ করার জন্য ধন্যবাদ।<br><small>এটি কম্পিউটারে তৈরি ইনভয়েস, স্বাক্ষরের প্রয়োজন নেই।</small></div><div class="ivsig"><span></span>অনুমোদন: অ্যাকাউন্টস</div></div>
 </div>`;
}
const vSt=v=>v.st===3?'paid':v.st===2?'ver':(v.st>=0&&v.due&&v.due<Date.now())?'od':'un';
let IVSHOT='';
function demoShot(amt,trx){const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="300" height="420" viewBox="0 0 300 420"><rect width="300" height="420" rx="18" fill="#fff"/><rect width="300" height="90" rx="18" fill="#e2136e"/><rect y="60" width="300" height="30" fill="#e2136e"/><text x="150" y="52" font-family="sans-serif" font-size="22" fill="#fff" text-anchor="middle" font-weight="700">bKash</text><circle cx="150" cy="150" r="34" fill="#1aa260"/><path d="M134 150l11 11 22-22" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><text x="150" y="215" font-family="sans-serif" font-size="18" fill="#222" text-anchor="middle" font-weight="700">Payment Successful</text><text x="150" y="255" font-family="sans-serif" font-size="30" fill="#e2136e" text-anchor="middle" font-weight="700">Tk ${Math.round(amt).toLocaleString('en-US')}</text><text x="30" y="305" font-family="sans-serif" font-size="14" fill="#666">To: LensLumino (Merchant)</text><text x="30" y="335" font-family="sans-serif" font-size="14" fill="#666">TrxID: ${trx}</text><text x="30" y="365" font-family="sans-serif" font-size="14" fill="#666">Ref: Demo screenshot</text></svg>`;return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)}
document.addEventListener('change',e=>{if(e.target.id!=='iv-shot'||!e.target.files[0])return;dResize(e.target.files[0],u=>{IVSHOT=u;const b=e.target.closest('.ivup').querySelector('.ivupb');b.innerHTML=`<img src="${u}" alt=""><span><b>স্ক্রিনশট যোগ হয়েছে</b><em>বদলাতে আবার চাপুন</em></span>`;toast('স্ক্রিনশট যোগ হয়েছে, এবার "জমা দিন" চাপুন')})});
function salesInvObj(v,ctx,pmSel){const q=qOf(v.q),l=leadOf(q.lid),all=S.sales.inv.filter(x=>x.q===q.id).sort((a,b)=>a.k-b.k);
 return {no:iNo(v),code:v.code,biz:l.biz,name:l.name,phone:l.phone,issue:v.ts||Date.now(),due:v.due,qno:qNo(q),by:MEM[q.by],items:q.items,disc:q.disc,dl:q.dl||30,start:(all.find(x=>x.k===1&&x.st===3)||{}).paid||null,
  inst:all.map(x=>({k:x.k,amt:x.amt,no:iNo(x),cur:x.id===v.id,st:x.st===3?'paid':x.st===2?'ver':x.st===-1?'later':'due'})),amt:v.amt,st:vSt(v),paid:v.paid,pm:v.pm,trx:v.trx,shot:v.shot||'',ctx,pmSel}}
function iDoc(v){
 qModal(`<div class="noprint" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:12px"><div><div class="small">টিমের ভিউ · ক্লায়েন্ট হুবহু এই ইনভয়েস দেখবেন</div><h2 style="font-size:20px;margin:2px 0">${iNo(v)}</h2></div><button class="mxb" data-qx aria-label="বন্ধ করুন">×</button></div>
 ${invHTML(salesInvObj(v))}
 <div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-iprint>PDF ডাউনলোড / প্রিন্ট</button><button class="btn ghost" data-ishare="${v.id}">WhatsApp-এ পাঠান</button>${v.st===2?`<button class="btn ghost" data-iok="${v.id}">পেমেন্ট কনফার্ম</button>`:''}</div>`);
 $('#mbox').classList.add('invm');
}
/* portal invoices use the same design */
const PUNIT=[500,750,1750];
let PIX=null;
function portalInvObj(i,pmSel){const P=S.portal,v=P.inv[i],now=Date.now(),issue=now-(i?2:40)*864e5;
 const st=v.st?'paid':v.ver?'ver':'un';
 return {no:'INV-2026-'+String(900+i+1).padStart(4,'0'),code:P.code,biz:P.client,issue,due:i===0||pLocked(P)?issue+3*864e5:null,qno:'Q-2026-0901',by:P.am,dl:S.content.cls[0].dld,start:S.content.cls[0].obts,
  items:P.del.map((d,k)=>({n:d[0],q:d[1],p:PUNIT[k]})),disc:0,
  inst:P.inv.map((x,k)=>({k:k+1,amt:x.amt,no:'INV-2026-'+String(900+k+1).padStart(4,'0'),cur:k===i,st:x.st?'paid':x.ver?'ver':(k===1&&!pLocked(P))?'later':'due'})),
  amt:v.amt,st,paid:v.paid||issue+3600e3,pm:(v.ver||{}).pm||0,trx:v.ver?(v.ver.trx||''):'8N4K2PQ7XA',shot:(v.ver||{}).shot||'',ctx:st==='un'&&(i===0||pLocked(P))?'pi':null,pmSel}}
function openPortalInv(i){PIX={i,pm:0};drawPortalInv()}
function drawPortalInv(){const P=S.portal,v=P.inv[PIX.i];
 qModal(`<div class="noprint" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:12px"><div><div class="small">ক্লায়েন্ট পোর্টাল · পেমেন্ট</div><h2 style="font-size:20px;margin:2px 0">${v.m}</h2></div><button class="mxb" data-qx aria-label="বন্ধ করুন">×</button></div>
 ${invHTML(portalInvObj(PIX.i,PIX.pm))}
 <div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn ghost" data-iprint>PDF ডাউনলোড / প্রিন্ট</button>${v.ver&&!v.st?`<button class="btn ghost" data-pi="teamok">ডেমো: টিম কনফার্ম করল</button>`:''}</div>`);
 $('#mbox').classList.add('invm');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pi]');if(!b||!PIX)return;const a=b.dataset.pi,P=S.portal,v=P.inv[PIX.i];
 if(a.startsWith('pm')){PIX.pm=+a.slice(2);drawPortalInv();return}
 if(a==='paid'){const t=(($('#iv-trx')||{}).value||'').trim();if(t.length<6&&!IVSHOT){$('#iv-err').textContent='TrxID দিন (কমপক্ষে ৬ অক্ষর) অথবা পেমেন্টের স্ক্রিনশট দিন';return}if(t&&t.length<6){$('#iv-err').textContent='সঠিক TrxID দিন, অথবা ঘরটা খালি রেখে শুধু স্ক্রিনশট দিন';return}v.ver={trx:t.toUpperCase(),pm:PIX.pm,t:Date.now(),shot:IVSHOT};IVSHOT='';save();drawPortalInv();renderPortal();toast('TrxID জমা হয়েছে। টিম যাচাই করলে রিসিট আর আপডেট পাবেন');return}
 if(a==='teamok'){v.st=1;v.paid=Date.now();save();drawPortalInv();renderPortal();toast('পেমেন্ট কনফার্ম হয়েছে, পরবর্তী ডেলিভারি আবার চালু')}
});
function openIE(id){const v=S.sales.inv.find(x=>x.id===id),q=qOf(v.q),t=qTot(q),o=S.sales.inv.find(x=>x.q===v.q&&x.k!==v.k),d=v.due?new Date(v.due):null,ymd2=d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):'';
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">সেলস · ${leadOf(q.lid).biz}</div><h2 style="font-size:22px;margin:2px 0">ইনভয়েস এডিট · ${iNo(v)}</h2></div><button class="mxb" data-qx aria-label="বন্ধ করুন">×</button></div>
 <div class="gcard" style="margin-top:12px"><div class="ql" style="font-weight:700">${v.k===1?'১ম কিস্তি · অ্যাডভান্স':'২য় কিস্তি · কাজ ৫০% হলে'}</div><div class="small">প্যাকেজের মোট ${tk(t)} · অন্য কিস্তি ${o?tk(o.amt)+(o.st===3?' (পরিশোধিত)':''):''}</div>
 <div class="q" style="margin-top:12px"><label for="ie-a">এই কিস্তির টাকা (৳)</label><input class="inp" id="ie-a" type="number" min="0" step="100" value="${v.amt}"></div>
 <div class="q"><label for="ie-d">শেষ তারিখ</label><input class="inp" id="ie-d" type="date" value="${ymd2}"></div>
 <div class="q"><label for="ie-n">নোট (ক্লায়েন্ট দেখবেন, ঐচ্ছিক)</label><input class="inp" id="ie-n" value="${esc(v.note||'')}" placeholder="যেমন: আলোচনা অনুযায়ী তারিখ বাড়ানো হয়েছে"></div>
 <div class="err" id="ie-err"></div><p class="small">এক কিস্তির টাকা বদলালে অন্য বাকি কিস্তি নিজে থেকে বদলাবে, যাতে প্যাকেজের মোট ঠিক থাকে। প্যাকেজের আইটেম বদলাতে চাইলে কোটেশন এডিট করুন।</p></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-iesave="${v.id}">সেভ করুন</button><button class="btn ghost" data-qx>বাতিল</button></div>`)}
function acceptQ(id){const q=qOf(id);if(!q||q.st===2)return;const Sx=S.sales,now=Date.now();q.st=2;q.acc=now;const t=qTot(q),a=Math.round(t/2),code='LL-'+(Sx.cc++);
 Sx.cl.push({code,lid:q.lid,q:q.id,ts:now,by:q.by});
 Sx.inv.push({id:Sx.vn++,q:q.id,code,k:1,amt:a,ts:now,due:now+3*864e5,st:0});Sx.inv.push({id:Sx.vn++,q:q.id,code,k:2,amt:t-a,ts:null,due:null,st:-1});
 const l=leadOf(q.lid);if(l.id){if(l.st<3)l.st=3;l.tl.push({t:now,x:'বুকিং: কোটেশন কনফার্ম, ক্লায়েন্ট কোড '+code+'। অ্যাডভান্স এলে সেল গোনা হবে'})}flog('বুকিং: '+(l.biz||code)+' · '+tk(t));
 save();closePay();renderDash();toast(`বুকিং হলো: ক্লায়েন্ট কোড ${code}। অ্যাডভান্সের ইনভয়েস WhatsApp-এ গেছে, টাকা এলে সেল গোনা হবে`)}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!$('#dash')?.contains(b)&&!$('#modal').contains(b))return;const d=b.dataset,Sx=S.sales;if(!Sx)return;
 if(b.id==='qnew')openQB();
 if('qx' in d)closePay();
 if('qadd' in d){QD.items.push({n:SVCI[1][0],q:1,p:SVCI[1][1]});QD.draw()}
 if(d.qdel){QD.items.splice(+d.qdel,1);QD.draw()}
 if(d.qsave&&QD&&QD.edit){if(!QD.items.length){toast('অন্তত একটা আইটেম দিন');return}const q=qOf(QD.edit);q.items=QD.items.map(x=>({...x}));q.disc=QD.disc;q.dl=QD.dl;q.ed=Date.now();
  if(q.st===2){const t=qTot(q),v1=Sx.inv.find(v=>v.q===q.id&&v.k===1),v2=Sx.inv.find(v=>v.q===q.id&&v.k===2);if(v1.st!==3)v1.amt=Math.round(t/2);v2.amt=t-v1.amt}
  const go=+d.qsave&&q.st!==2;save();closePay();tab='quo';renderDash();if(go)openFlow(q.id,'draft');else toast(q.st===2?'কোটেশন আপডেট হয়েছে, বাকি ইনভয়েসের টাকা বদলেছে':'কোটেশন আপডেট হয়েছে')}
 else if(d.qsave){if(!QD.lid){toast('আগে একটা লিড বেছে নিন');return}if(!QD.items.length){toast('অন্তত একটা আইটেম দিন');return}
  const q={id:Sx.qn++,lid:QD.lid,items:QD.items.map(x=>({...x})),disc:QD.disc,dl:QD.dl,ts:Date.now(),st:0,acc:null,by:role==='sales'?0:(leadOf(QD.lid).owner??0)};Sx.q.push(q);
  const go=+d.qsave;save();closePay();tab='quo';renderDash();if(go)openFlow(q.id,'draft');else toast('ড্রাফট সেভ হয়েছে')}
 if(d.qsend)openFlow(+d.qsend,'draft');
 if(d.cflow)openFlow(+d.cflow,'wa');
 if(d.qed)openQB(+d.qed);
 if(d.ie)openIE(+d.ie);
 if(d.iesave){const v=Sx.inv.find(x=>x.id===+d.iesave),q=qOf(v.q),t=qTot(q),o=Sx.inv.find(x=>x.q===v.q&&x.k!==v.k),na=Math.max(0,Math.round(+$('#ie-a').value||0));
  if(o&&o.st===3&&na!==t-o.amt){$('#ie-err').textContent='অন্য কিস্তি পরিশোধিত, তাই মোট ঠিক রাখতে এই টাকা '+tk(t-o.amt)+' হতে হবে';return}
  if(na>t){$('#ie-err').textContent='প্যাকেজের মোটের চেয়ে বেশি দেওয়া যাবে না';return}
  v.amt=na;if(o&&o.st!==3)o.amt=t-na;const dv=$('#ie-d').value;if(dv)v.due=new Date(dv+'T23:59').getTime();v.note=$('#ie-n').value.trim();save();closePay();renderInv();toast(`${iNo(v)} আপডেট হয়েছে${v.st>=0?', ক্লায়েন্টকে আপডেট লিংক পাঠানো হবে':''}`)}
 if(d.cf)flowGo(d.cf);
 if(d.qacc)acceptQ(+d.qacc);
 if(d.qv)qDoc(qOf(+d.qv));
 if('qlink' in d)toast('ডেমো: আসল সাইটে কোটেশনের লিংক কপি হবে');
 if(d.iv)iDoc(Sx.inv.find(v=>v.id===+d.iv));
 if(d.ivf){ivf=d.ivf;renderInv()}
 if(d.qst){QF.st=d.qst;renderQuo()}
 if(d.dp){const [k,pr]=d.dp.split(':'),F={q:QF,i:IF,l:LF}[k];setPre(F,pr);({q:renderQuo,i:renderInv,l:renderLeads})[k]()}
 const V=id=>Sx.inv.find(v=>v.id===+id);
 if(d.isend){const v=V(d.isend);if(v.st<0){v.st=0;v.ts=Date.now();v.due=Date.now()+3*864e5}save();renderInv();toast(`ডেমো: ${iNo(v)} ক্লায়েন্টের WhatsApp-এ গেছে, পোর্টালের পেমেন্ট ট্যাবেও দেখাবে`)}
 if(d.irem)toast('ডেমো: বকেয়া রিমাইন্ডার WhatsApp-এ গেছে');
 if(d.itrx){const v=V(d.itrx);v.st=2;v.pm=0;v.trx='8N'+Math.floor(1e7+Math.random()*9e7);v.shot=demoShot(v.amt,v.trx);save();renderInv();toast('ক্লায়েন্ট TrxID দিয়েছেন, এখন যাচাই করে কনফার্ম করুন')}
 if(d.iok){const v=V(d.iok);v.st=3;v.paid=Date.now();{const q=qOf(v.q),l=q&&leadOf(q.lid);if(q&&q.lock){q.lock=0;flog(v.code+': পেমেন্ট আসায় কাজের লক নিজে থেকে খুলে গেছে')}if(v.k===1&&l&&l.id){l.st=4;l.tl.push({t:v.paid,x:'অ্যাডভান্স '+tk(v.amt)+' পাওয়া গেছে, সেলস কনফার্ম করেছেন: সেল গোনা হলো'})}flog(v.code+': '+(v.k===1?'অ্যাডভান্স':'২য় কিস্তি')+' '+tk(v.amt)+' পাওয়া গেছে ('+WHO()+' কনফার্ম করেছেন)')}const ob=v.k===1?onboardQ(v):'';save();renderInv();if(ob)setTimeout(()=>toast('ডিজাইন ও কনটেন্টে কাজ তৈরি হয়েছে: '+ob),2600);if(v.k===1){openWelcome(v.code,true)}else if($('#modal').classList.contains('open'))iDoc(v);toast(v.k===1?`${tk(v.amt)} মাস্টার অ্যাকাউন্টে যোগ হলো, রিসিট গেছে, ${v.code}-এর পোর্টাল চালু`:`${tk(v.amt)} মাস্টার অ্যাকাউন্টে যোগ হলো, দুই পক্ষ রিসিট পেয়েছে`)}
 if(d.irc)iDoc(Sx.inv.find(v=>v.id===+d.irc));
 if('iprint' in d){document.body.classList.add('pinv');window.print();setTimeout(()=>document.body.classList.remove('pinv'),500)}
 if(d.ishare)toast('ডেমো: ইনভয়েসের লিংক ক্লায়েন্টের WhatsApp-এ যাবে');
 if(d.cwel){openWelcome(d.cwel,false);return}
 if(d.cpo!=null){if(d.cpo==='1'){ss.set('ll-staff','1');go('portal')}else toast('ডেমো: শুধু গ্লো স্কিন বিডি-র পোর্টাল বানানো আছে')}
});

const CXR=['ক্লায়েন্ট কাজ বন্ধ করতে চান','পেমেন্ট দিচ্ছেন না','সার্ভিসে সন্তুষ্ট নন','বিজনেস বন্ধ','অন্যান্য'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-cpl],[data-clk],[data-ccx],[data-cpw]');if(!b)return;const d=b.dataset,Sx=S.sales;
 if(d.cpw){flog(d.cpw+': পোর্টালের নতুন পাসওয়ার্ড তৈরি করে পাঠানো হয়েছে ('+WHO()+')');save();toast('নতুন পাসওয়ার্ড তৈরি হয়ে ক্লায়েন্টের WhatsApp-এ গেছে। আগের পাসওয়ার্ড আর চলবে না');return}
 const q=qOf(+(d.cpl||d.clk||d.ccx));if(!q)return;const l=leadOf(q.lid),now=Date.now(),vs=Sx.inv.filter(v=>v.q===q.id);
 if(d.cpl){const v=vs.find(x=>x.k===1);if(!v)return;q.pl=now;q.lock=0;if(v.st<0)v.st=0;v.due=now+30*864e5;if(l.id){l.st=4;l.tl.push({t:now,x:'পে-লেটার (ট্রাস্টেড ক্লায়েন্ট): কাজ আগে শুরু, ইনভয়েস ক্লায়েন্টের কাছে গেছে, শেষ তারিখ '+fdate(v.due,false)})}const ob=onboardQ(v);flog('পে-লেটার চালু: '+(l.biz||v.code)+' (অ্যাডমিন)');save();renderCli();toast('কাজ শুরু হলো, ইনভয়েস ক্লায়েন্টের কাছে গেছে (৩০ দিন সময়)'+(ob?' · '+ob:''))}
 if(d.clk){q.lock=q.lock?0:1;flog((l.biz||'')+': কাজ '+(q.lock?'লক করা হয়েছে':'লক খোলা হয়েছে')+' (অ্যাডমিন)');save();renderCli();toast(q.lock?'কাজ লক হলো। পেমেন্ট এলে নিজে থেকে খুলে যাবে':'লক খোলা হলো')}
 if(d.ccx){const pd=vs.filter(v=>v.st===3).reduce((a,v)=>a+v.amt,0),t=qTot(q);
  fm('ক্যানসেল / রিফান্ড: '+esc(l.biz||''),[{id:'w',l:'কারণ',o:CXR.map(x=>[x,x]),v:CXR[0]},{id:'r',l:'কত টাকা ফেরত দেবেন (পরিশোধ হয়েছে '+tk(pd)+')',n:1,z:1,v:0}],v=>{const ref=Math.min(v.r||0,pd);q.cx={ts:now,why:v.w,ref,wo:t-pd};vs.forEach(x=>{if(x.st!==3)x.st=-2});if(ref){S.fin.rf=S.fin.rf||[];S.fin.rf.push({ts:now,amt:ref,note:(l.biz||'')+' · '+v.w})}if(l.id)l.tl.push({t:now,x:'ক্যানসেল: '+v.w+(ref?' · রিফান্ড '+tk(ref):'')+' · রাইট-অফ '+tk(t-pd)});flog('ক্যানসেল: '+(l.biz||'')+' · '+v.w+' · রিফান্ড '+tk(ref)+' · রাইট-অফ '+tk(t-pd)+' (অ্যাডমিন)');save();renderCli();toast('ক্লায়েন্ট বাতিল হলো'+(ref?', রিফান্ড মাস্টার থেকে বাদ গেছে':''))},'বাকি ইনভয়েস বাতিল হবে। না পাওয়া টাকা রাইট-অফ হিসেবে রিপোর্টে দেখাবে।')}
});
/* ---------- client-side quotation flow (phone preview) ---------- */
let FL=null;
const qTok=q=>('Q'+(q.id*7919).toString(36)).toUpperCase();
function waText(q){const l=leadOf(q.lid),t=qTot(q),a=Math.round(t/2);
 return `আসসালামু আলাইকুম, ${l.name}।\nLensLumino-এর সাথে কথা বলার জন্য ধন্যবাদ। আলোচনা অনুযায়ী ${l.biz}-এর জন্য কোটেশন তৈরি করেছি:\n\n${q.items.map(x=>`• ${x.n}: ${bn(x.q)}টি`).join('\n')}\n\nমোট: ${tk(t)}\nঅ্যাডভান্স (৫০%): ${tk(a)}\n\nবিস্তারিত দেখে কনফার্ম করতে নিচের লিংকে ক্লিক করুন:\nlenslumino.com/q/${qTok(q)}\n\n${MEM[q.by]}, LensLumino`}
function openFlow(id,step){const q=qOf(id);FL={id,step,txt:waText(q),pm:0,trx:''};drawFlow()}
function flowGo(st){const q=qOf(FL.id),Sx=S.sales,now=Date.now();
 if(st==='send'){FL.txt=($('#cf-txt')||{}).value||FL.txt;q.st=1;q.ts=now;q.msg=FL.txt;const l=leadOf(q.lid);if(l.id&&l.st<3){l.st=3;l.tl.push({t:now,x:'কোটেশন WhatsApp-এ পাঠানো: '+qNo(q)})}save();renderDash();FL.step='wa'}
 else if(st==='confirm'){if(q.st!==2){q.st=2;q.acc=now;q.cby='client';const t=qTot(q),a=Math.round(t/2),code='LL-'+(Sx.cc++);Sx.cl.push({code,lid:q.lid,q:q.id,ts:now,by:q.by});Sx.inv.push({id:Sx.vn++,q:q.id,code,k:1,amt:a,ts:now,due:now+3*864e5,st:1});Sx.inv.push({id:Sx.vn++,q:q.id,code,k:2,amt:t-a,ts:null,due:null,st:-1});const l=leadOf(q.lid);if(l.id){if(l.st<3)l.st=3;l.tl.push({t:now,x:'বুকিং: ক্লায়েন্ট লিংক থেকে কোটেশন কনফার্ম করেছেন'})}save();renderDash()}FL.step='pay'}
 else if(st==='paid'){const v=(($('#iv-trx')||{}).value||'').trim();if(v.length<6&&!IVSHOT){$('#iv-err').textContent='TrxID দিন (কমপক্ষে ৬ অক্ষর) অথবা পেমেন্টের স্ক্রিনশট দিন';return}if(v&&v.length<6){$('#iv-err').textContent='সঠিক TrxID দিন, অথবা ঘরটা খালি রেখে শুধু স্ক্রিনশট দিন';return}const iv=Sx.inv.find(x=>x.q===q.id&&x.k===1);iv.st=2;iv.trx=v.toUpperCase();iv.shot=IVSHOT;IVSHOT='';iv.pm=FL.pm;save();renderDash();FL.step='done'}
 else if(st==='dash'){closePay();tab='inv';ivf='ver';renderDash();toast('যাচাই বাকি তালিকায় নতুন পেমেন্ট এসেছে, TrxID মিলিয়ে কনফার্ম করুন');return}
 else if(st.startsWith('pm')){FL.pm=+st.slice(2)}
 else FL.step=st;
 drawFlow()}
function drawFlow(){const q=qOf(FL.id),l=leadOf(q.lid),t=qTot(q),a=Math.round(t/2),stp=FL.step;
 const S6=[['draft','মেসেজ ড্রাফট'],['wa','WhatsApp-এ পেলেন'],['quote','লিংকে কোটেশন'],['pay','অ্যাডভান্স পেমেন্ট'],['done','টিম যাচাই করবে']],ci=S6.findIndex(x=>x[0]===stp);
 const steps=`<ol class="cfs">${S6.map((x,i)=>`<li class="${i<ci?'ok':i===ci?'on':''}"><b>${bn(i+1)}</b><span>${x[1]}</span></li>`).join('')}</ol>`;
 const link=`<button class="walink" data-cf="quote">lenslumino.com/q/${qTok(q)}</button>`;
 const msgHtml=esc(q.msg||FL.txt).replace(/lenslumino\.com\/q\/\w+/,'§').replace(/\n/g,'<br>').replace('§',link);
 let screen='';
 if(stp==='wa')screen=`<div class="wa"><div class="wah"><span class="wav">L</span><div><b>LensLumino</b><small>বিজনেস অ্যাকাউন্ট</small></div></div><div class="wab"><div class="wam">${msgHtml}<div class="wat">${new Date().toLocaleTimeString('bn-BD',{hour:'numeric',minute:'2-digit'})}</div></div><button class="wapv" data-cf="quote"><b>LensLumino কোটেশন ${qNo(q)}</b><span>${esc(l.biz)} · মোট ${tk(t)}</span></button></div><div class="wahint">লিংকে ট্যাপ করুন ↑</div></div>`;
 if(stp==='quote')screen=`<div class="qp"><div class="qph"><b>LensLumino</b><span>কোটেশন ${qNo(q)}</span></div><div class="qpb"><div class="small">প্রাপক</div><b>${esc(l.biz)}</b><div class="small">${esc(l.name)} · ${fdate(q.ts,false)}</div>
  <div class="qpi">${q.items.map(x=>`<div><span>${esc(x.n)}<small>${bn(x.q)}টি × ${tk(x.p)}</small></span><b>${tk(x.q*x.p)}</b></div>`).join('')}${q.disc?`<div><span>ডিসকাউন্ট</span><b>-${tk(q.disc)}</b></div>`:''}</div>
  <div class="qpt"><span>মোট</span><b>${tk(t)}</b></div>
  <div class="qpk"><div><span>১ম কিস্তি · এখন অ্যাডভান্স</span><b>${tk(a)}</b></div><div><span>২য় কিস্তি · কাজ ৫০% হলে</span><b>${tk(t-a)}</b></div></div>
  <p class="small">কনফার্ম করার পর আপনার ক্লায়েন্ট কোড তৈরি হবে। অ্যাডভান্স পরিশোধ হলে ক্লায়েন্ট পোর্টাল চালু হবে, সেখানে কাজের অগ্রগতি দেখতে পারবেন।</p>
  ${q.st===2?'<div class="qpdone">✓ আপনি এই কোটেশন কনফার্ম করেছেন</div><button class="btn" style="width:100%" data-cf="pay">পেমেন্ট করুন</button>':'<button class="btn" style="width:100%" data-cf="confirm">কোটেশন কনফার্ম করুন</button>'}
  <button class="btn ghost" style="width:100%;margin-top:8px" data-wa="1">প্রশ্ন আছে? WhatsApp-এ জানান</button></div></div>`;
 if(stp==='pay'){const iv=S.sales.inv.find(x=>x.q===q.id&&x.k===1);screen=`<div class="qp"><div class="qph"><b>LensLumino</b><span>ইনভয়েস</span></div><div class="qpb"><div class="qpdone">✓ কোটেশন কনফার্ম হয়েছে · ক্লায়েন্ট কোড ${iv.code}</div>${invHTML(salesInvObj(iv,'cf',FL.pm))}<p class="small" style="margin-top:8px">ডেমো: যেকোনো ৬ অক্ষরের TrxID দিন।</p></div></div>`}
 if(stp==='done')screen=`<div class="qp"><div class="qph"><b>LensLumino</b><span>ধন্যবাদ</span></div><div class="qpb" style="text-align:center"><div class="cfok">✓</div><h3 style="margin:6px 0">পেমেন্ট জমা হয়েছে</h3><p class="small">আমাদের টিম TrxID মিলিয়ে কিছুক্ষণের মধ্যে কনফার্ম করবে। কনফার্ম হলে WhatsApp-এ রিসিট আর পোর্টালের লগইন পাঠানো হবে।</p></div></div>`;
 const side={draft:['সেলস যা পাঠাবেন','কোটেশন সেভ হলে এই মেসেজ নিজে থেকে তৈরি হয়। দরকার হলে বদলে নিন, তারপর পাঠান।'],wa:['ক্লায়েন্টের WhatsApp','ক্লায়েন্ট মেসেজের সাথে একটা লিংক পান। লিংকে ট্যাপ করলে কোটেশনের পেজ খোলে।'],quote:['লিংক খুললে কোটেশন পেজ','লগইন লাগে না। এই লিংক শুধু এই ক্লায়েন্টের জন্য। কনফার্ম চাপলে ড্যাশবোর্ডে কোটেশন "কনফার্ম" হয়ে যায়, ক্লায়েন্ট কোড আর ইনভয়েস তৈরি হয়।'],pay:['অ্যাডভান্স পেমেন্ট','কনফার্মের পর সরাসরি সেই একই ইনভয়েস খোলে, যেটা পোর্টাল আর ড্যাশবোর্ডেও দেখায়। ক্লায়েন্ট টাকা পাঠিয়ে নিচে TrxID দেন।'],done:['ড্যাশবোর্ডে যা হলো','ইনভয়েস এখন "যাচাই বাকি" তালিকায়, TrxID সহ। সেলস টিমের কাছে নোটিফিকেশন যাবে। কনফার্ম করলেই পোর্টাল চালু।']}[stp];
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">ক্লায়েন্টের দিক থেকে পুরো প্রসেস</div><h2 style="font-size:22px;margin:2px 0">${qNo(q)} · ${esc(l.biz)}</h2></div><button class="mxb" data-qx aria-label="বন্ধ করুন">×</button></div>${steps}
 <div class="cfg"><div class="cfside"><h3>${side[0]}</h3><p class="small">${side[1]}</p>
  ${stp==='draft'?`<textarea class="inp" id="cf-txt" rows="14" aria-label="মেসেজ">${esc(FL.txt)}</textarea><button class="btn" style="width:100%;margin-top:10px" data-cf="send">WhatsApp-এ পাঠান</button><p class="small" style="margin-top:8px">ধাপ ১: সেলস মেম্বারের নিজের WhatsApp খুলবে, মেসেজ বসানো থাকবে। পরে WhatsApp Business API চালু হলে এক ক্লিকে নিজে থেকে যাবে।</p>`:''}
  ${stp==='done'?`<button class="btn" style="width:100%" data-cf="dash">ড্যাশবোর্ডে যাচাই করুন</button>`:''}
  ${stp!=='draft'&&stp!=='done'?`<div class="cfnav">${ci>1?`<button class="btn sm ghost" data-cf="${S6[ci-1][0]}">← আগের ধাপ</button>`:''}</div>`:''}</div>
  ${stp==='draft'?`<div class="phone"><div class="phs"><div class="wa"><div class="wah"><span class="wav">${esc(l.biz).slice(0,1)}</span><div><b>${esc(l.name)}</b><small>${l.phone}</small></div></div><div class="wab"><div class="wahint" style="margin-top:40%">পাঠালে মেসেজ এখানে দেখাবে</div></div></div></div></div>`:`<div class="phone"><div class="phs">${screen}</div></div>`}</div>`);
}
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!d.dfrom&&!d.dto)return;const k=d.dfrom||d.dto,F={q:QF,i:IF,l:LF}[k];if(d.dfrom)F.from=t.value;else F.to=t.value;F.pre='';({q:renderQuo,i:renderInv,l:renderLeads})[k]()});
document.addEventListener('input',e=>{if(e.target.id!=='qs-s')return;QF.s=e.target.value;const p=e.target.selectionStart;renderQuo();const n=$('#qs-s');n.focus();n.setSelectionRange(p,p)});
document.addEventListener('input',e=>{const t=e.target;if(!QD||!$('#modal').contains(t))return;
 if(t.id==='qb-l'){QD.lid=+t.value;return}
 if(t.id==='qb-dl'){QD.dl=Math.max(1,+t.value||30);return}
 if(t.id==='qb-d'){QD.disc=Math.max(0,+t.value||0);QD.draw();$('#qb-d').focus();return}
 if(t.dataset.qi!=null){const x=QD.items[+t.dataset.qi],f=t.dataset.f;if(f==='n'){x.n=t.value;x.p=(SVCI.find(s=>s[0]===t.value)||[0,x.p])[1];QD.draw()}else{x[f]=Math.max(f==='q'?1:0,+t.value||0);const row=t.closest('.qbr');row.querySelector('.qbt').textContent=tk(x.q*x.p);const tt=QD.items.reduce((a,y)=>a+y.q*y.p,0)-QD.disc,a=Math.round(tt/2);const sm=$('.qbsum');sm.innerHTML=`<div><span>মোট</span><b>${tk(tt)}</b></div><div class="small"><span>১ম কিস্তি (অ্যাডভান্স ৫০%)</span><span>${tk(a)}</span></div><div class="small"><span>২য় কিস্তি (কাজ ৫০% হলে)</span><span>${tk(tt-a)}</span></div>`}}
});
const tip=$('#tip');
document.addEventListener('mouseover',e=>{const c=e.target.closest('[data-tip]');if(c){tip.textContent=c.dataset.tip;tip.style.display='block'}else tip.style.display='none'});
document.addEventListener('mousemove',e=>{if(tip.style.display==='block'){tip.style.left=Math.min(e.clientX+12,innerWidth-180)+'px';tip.style.top=(e.clientY-36)+'px'}});

let LF={pre:'all',from:'',to:'',st:'all',src:'',own:'',sc:'',q:''};
const ST_CL=['s4','s1','s5','s1','s2','s0'];
const AVC=['#2955d7','#7b5cff','#0f9f8f','#e8590c','#d6336c','#0891b2'];
function renderLeads(){
 const A=myLeads().slice().sort((a,b)=>b.ts-a.ts),today=dayStart(Date.now()),q=LF.q.trim().toLowerCase();
 const rows=A.filter(l=>{
  if(q&&!(l.name+' '+l.biz+' '+l.phone).toLowerCase().includes(q))return false;
  if(!inR(l.ts,LF))return false;
  if(LF.st!=='all'&&l.st!==+LF.st)return false;if(LF.src&&l.src!==LF.src)return false;
  if(LF.own==='none'&&l.owner!=null)return false;if(LF.own!==''&&LF.own!=='none'&&l.owner!==+LF.own)return false;
  if(LF.sc&&score(l).lv!==LF.sc)return false;const e0=dayStart(Date.now())+864e5;if(LF.fu==='today'&&!(l.nf&&l.nf<e0&&l.st<4))return false;return true});
 LROWS=rows;const PH={};S.leads.forEach(l=>PH[l.phone]=(PH[l.phone]||0)+1);
 const cnt=k=>A.filter(l=>l.st===k).length;
 const sel=(id,opts,val)=>`<select class="sl" id="${id}" aria-label="${opts[0][1]}">${opts.map(o=>`<option value="${o[0]}"${String(o[0])===String(val)?' selected':''}>${o[1]}</option>`).join('')}</select>`;
 $('#t-leads').innerHTML=`<div class="dh"><div><div class="small">সেলস ও কাস্টমার রিলেশনশিপ${role==='sales'?' · সব লিড দেখা যায়, অ্যাসাইন করা লিডও':''}</div><h1>লিড লিস্ট</h1><div class="small">ফর্ম, অ্যাড আর হাতে যোগ করা সব লিড এক জায়গায়</div></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" id="lexp">এক্সপোর্ট (CSV)</button><button class="btn sm ghost" id="limp">ফাইল থেকে আমদানি</button><button class="btn sm" id="lnew">+ নতুন লিড যোগ করুন</button></div></div>
 ${kpiRow([[A.length,'মোট লিড','#2955d7','search'],[A.filter(l=>l.ts>=today).length,'আজকের লিড','#7b5cff','cal'],[cnt(0),'কল বাকি','#e8590c','clock'],[A.filter(l=>score(l).lv==='Hot').length,'Hot লিড','#d6336c','alert'],[cnt(4),'সেল হয়েছে','#0f9f8f','check']])}
 <div class="tbar"><div class="trow"><div class="dseg lseg">${[['all','সব',A.length],...ST.map((x,i)=>[String(i),x,cnt(i)])].map(x=>`<button data-lst="${x[0]}" class="${LF.st===x[0]?'on':''}">${x[1]}<i>${bn(x[2])}</i></button>`).join('')}</div></div>
  <div class="trow"><label class="srch">${ic('search')}<input id="ls-q" value="${esc(LF.q)}" placeholder="নাম, পেজ বা নম্বর দিয়ে খুঁজুন" aria-label="খুঁজুন"></label>
   <div class="sls">${sel('ls-src',[['','সব সোর্স'],...Object.keys(SRC).map(k=>[k,SRC[k].split(' (')[0]])],LF.src)}${sel('ls-own',[['','সব মেম্বার'],...MEM.map((m,i)=>[i,m]),['none','অ্যাসাইন হয়নি']],LF.own)}${sel('ls-fu',[['','সব ফলো-আপ'],['today','আজকের ও মিস হওয়া ফলো-আপ']],LF.fu||'')}${sel('ls-sc',[['','সব স্কোর'],['Hot','Hot'],['Warm','Warm'],['Cold','Cold']],LF.sc)}</div></div>
  ${dateBar('l',LF)}<div class="tcount">${bn(rows.length)}টা লিড দেখাচ্ছে</div></div>
 <div class="rl lrl"><div class="rlh lrh"><span>লিড</span><span>ক্যাটাগরি</span><span>স্কোর</span><span>সোর্স</span><span>স্ট্যাটাস</span><span>অ্যাসাইন</span><span>সময়</span></div>
 ${rows.map(l=>{const sc=score(l),nm=esc(l.name||'?'),col=AVC[l.id%AVC.length];return `<div class="rr lr" data-id="${l.id}" tabindex="0" role="button" aria-label="${nm} এর প্রোফাইল খুলুন">
  <div class="lc1"><span class="av" style="background:${col}">${nm.slice(0,1)}</span><div style="min-width:0"><b>${nm}</b><small>${esc(l.biz)}${PH[l.phone]>1?' <span class="pill need" style="font-size:11px">একই নম্বরে আরও লিড</span>':''}</small></div></div>
  <div class="lc2">${l.cat!=null?`<span class="ch2">${O.cat[l.cat]}</span>`:'<small>দেওয়া হয়নি</small>'}</div>
  <div class="lc3"><span class="badge ${sc.lv}">${sc.lv}</span></div>
  <div class="lc4"><span class="srcp${l.src==='manual'?' man':''}">${srcOf(l)}</span></div>
  <div class="lc5"><span class="sp ${ST_CL[l.st]}">${ST[l.st]}</span></div>
  <div class="lc6"><select class="sl asg" data-asg="${l.id}" aria-label="সেলস মেম্বার অ্যাসাইন"><option value="">অ্যাসাইন করুন</option>${MEM.map((m,i)=>`<option value="${i}"${l.owner===i?' selected':''}>${m}</option>`).join('')}</select></div>
  <div class="lc7"><small>${ago(l.ts)}</small>${l.nf&&l.st<4?`<small style="display:block;color:${l.nf<dayStart(Date.now())?'#b42318':'#8a5200'}">ফলো-আপ ${fdate(l.nf,false)}</small>`:''}</div></div>`}).join('')}
 ${rows.length?'':`<div class="empty">${ic('search')}<b>এই ফিল্টারে কোনো লিড নেই</b><span>ফিল্টার বদলে দেখুন, অথবা নতুন লিড যোগ করুন</span></div>`}</div>`;
}
let LROWS=[];
document.addEventListener('click',e=>{const b=e.target.closest('button,.lr');if(!b||e.target.closest('select'))return;
 if(b.classList.contains('lr')){openLead(+b.dataset.id);return}
 if(b.id==='lexp'){const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},rows=[['আইডি','তারিখ','বিজনেস','নাম','ফোন','ক্যাটাগরি','স্কোর','সোর্স','স্ট্যাটাস','অ্যাসাইন','পরের ফলো-আপ'],...LROWS.map(l=>[l.id,fdate(l.ts,false),l.biz,l.name,l.phone,l.cat!=null?O.cat[l.cat]:'',score(l).lv,srcOf(l),ST[l.st],l.owner!=null?MEM[l.owner]:'',l.nf?fdate(l.nf,false):''])];repDownload('LensLumino-leads.csv','text/csv;charset=utf-8','\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')).then(r=>{if(r==='saved'){flog('লিড লিস্ট এক্সপোর্ট: '+LROWS.length+'টা ('+WHO()+')');save();toast(bn(LROWS.length)+'টা লিড CSV ফাইলে ডাউনলোড হয়েছে')}});return}
 if(b.dataset.lst!=null){LF.st=b.dataset.lst;renderLeads()}
 if(b.id==='lnew')openLN();
 if(b.id==='limp')toast('ডেমো: আসল সিস্টেমে Excel বা CSV ফাইল থেকে একসাথে অনেক কাস্টমারের ডাটা আমদানি করা যাবে');
});
document.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('.lr');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openLead(+r.dataset.id)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='ls-q'){LF.q=t.value;const p=t.selectionStart;renderLeads();const n=$('#ls-q');n.focus();n.setSelectionRange(p,p)}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='ls-src'){LF.src=t.value;renderLeads()}if(t.id==='ls-own'){LF.own=t.value;renderLeads()}if(t.id==='ls-sc'){LF.sc=t.value;renderLeads()}if(t.id==='ls-fu'){LF.fu=t.value;renderLeads()}
 if(t.dataset.asg){const l=S.leads.find(x=>x.id===+t.dataset.asg),o=t.value===''?null:+t.value,old=l.owner;l.owner=o;l.tl.push({t:Date.now(),x:(o==null?'অ্যাসাইন সরানো হয়েছে':MEM[o]+'-কে অ্যাসাইন করা হয়েছে')+' ('+WHO()+')'});flog('লিড অ্যাসাইন: '+l.biz+' · '+(old==null?'কেউ না':MEM[old])+' থেকে '+(o==null?'কেউ না':MEM[o])+' ('+WHO()+')');save();renderLeads();toast('অ্যাসাইন আপডেট হয়েছে')}});

/* ---- manual lead add ---- */
let LN=null;
function openLN(){
 LN={name:'',phone:'',biz:'',link:'',cat:'',src:0,adb:'',age:'',sv:[],st:'0',own:role==='sales'?'0':'',note:''};drawLN()}
function drawLN(err){
 const o=(arr,v)=>arr.map((x,i)=>`<option value="${i}"${String(v)===String(i)?' selected':''}>${x}</option>`).join('');
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">সেলস ও কাস্টমার রিলেশনশিপ</div><h2 style="font-size:24px;margin:2px 0">নতুন লিড যোগ করুন</h2><div class="small">ফোন, WhatsApp বা রেফারেলে আসা কাস্টমারের তথ্য নিজে হাতে দিন</div></div><button class="mxb" data-qx aria-label="বন্ধ করুন">×</button></div>
 <div class="gcard" style="margin-top:12px"><div class="lnh">কাস্টমার</div><div class="lng">
  <div class="q"><label for="ln-name">নাম *</label><input class="inp" id="ln-name" data-ln="name" value="${esc(LN.name)}" autocomplete="off"></div>
  <div class="q"><label for="ln-phone">মোবাইল নম্বর *</label><input class="inp" id="ln-phone" data-ln="phone" inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(LN.phone)}"></div>
  <div class="q"><label for="ln-biz">বিজনেস / পেজের নাম</label><input class="inp" id="ln-biz" data-ln="biz" value="${esc(LN.biz)}"></div>
  <div class="q"><label for="ln-link">পেজ বা ওয়েবসাইটের লিংক</label><input class="inp" id="ln-link" data-ln="link" value="${esc(LN.link)}"></div>
  <div class="q"><label for="ln-cat">ক্যাটাগরি</label><select class="inp" id="ln-cat" data-ln="cat"><option value="">বেছে নিন</option>${o(O.cat,LN.cat)}</select></div>
  <div class="q"><label for="ln-age">বিজনেসের বয়স</label><select class="inp" id="ln-age" data-ln="age"><option value="">জানা নেই</option>${o(O.age.slice(0,5),LN.age)}</select></div>
  <div class="q"><label for="ln-adb">মাসিক অ্যাড খরচ</label><select class="inp" id="ln-adb" data-ln="adb"><option value="">জানা নেই</option>${o(O.adb,LN.adb)}</select></div>
 </div>
 <div class="q"><div class="ql" style="font-weight:600;margin-bottom:6px">কোন সার্ভিসে আগ্রহী</div><div class="lnchips">${O.sv.map((x,i)=>`<button type="button" data-lnsv="${i}" class="${LN.sv.includes(i)?'on':''}">${x}</button>`).join('')}</div></div></div>
 <div class="gcard" style="margin-top:12px"><div class="lnh">লিডের তথ্য</div><div class="lng">
  <div class="q"><label for="ln-src">কোথা থেকে এসেছে</label><select class="inp" id="ln-src" data-ln="src">${o(MSRC,LN.src)}</select></div>
  <div class="q"><label for="ln-st">শুরুর স্ট্যাটাস</label><select class="inp" id="ln-st" data-ln="st">${o(ST.slice(0,4),LN.st)}</select></div>
  ${role==='admin'?`<div class="q"><label for="ln-own">সেলস মেম্বার</label><select class="inp" id="ln-own" data-ln="own"><option value="">পালা করে অটো ভাগ</option>${o(MEM,LN.own)}</select></div>`:`<div class="q"><label>সেলস মেম্বার</label><div class="inp" style="display:flex;align-items:center">তানিয়া (আপনি)</div></div>`}
 </div><div class="q"><label for="ln-note">প্রথম নোট (ঐচ্ছিক)</label><input class="inp" id="ln-note" data-ln="note" value="${esc(LN.note)}" placeholder="যেমন: WhatsApp-এ প্যাকেজ জানতে চেয়েছেন"></div></div>
 <div class="err" id="ln-err">${err||''}</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" data-lnsave>লিড সেভ করুন</button><button class="btn ghost" data-qx>বাতিল</button></div>`);
}
document.addEventListener('input',e=>{const t=e.target;if(!LN||t.dataset.ln==null)return;LN[t.dataset.ln]=t.value});
document.addEventListener('change',e=>{const t=e.target;if(!LN||t.dataset.ln==null)return;LN[t.dataset.ln]=t.value});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!LN)return;
 if(b.dataset.lnsv!=null){const i=+b.dataset.lnsv,k=LN.sv.indexOf(i);k<0?LN.sv.push(i):LN.sv.splice(k,1);b.classList.toggle('on')}
 if('lnsave' in b.dataset){
  if(!LN.name.trim())return drawLN('নাম লিখুন');
  if(!/^01\d{9}$/.test(LN.phone.replace(/[\s-]/g,'')))return drawLN('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন');
  if(S.leads.some(l=>l.phone===LN.phone.replace(/[\s-]/g,''))&&!LN.dup){LN.dup=1;return drawLN('এই নম্বরে আগেই একটা লিড আছে। তবুও যোগ করতে আবার "লিড সেভ করুন" চাপুন')}
  const now=Date.now(),own=role==='sales'?0:LN.own===''?null:+LN.own;
  const L={...blank(),id:S.nextId++,ts:now,name:LN.name.trim(),phone:LN.phone.replace(/[\s-]/g,''),biz:LN.biz.trim()||LN.name.trim(),link:LN.link.trim(),cat:LN.cat===''?null:+LN.cat,age:LN.age===''?null:+LN.age,adb:LN.adb===''?null:+LN.adb,sv:LN.sv.slice(),src:'manual',msrc:MSRC[+LN.src],st:+LN.st,owner:own,notes:[],tl:[]};
  L.tl.push({t:now,x:`${role==='sales'?'তানিয়া':'অ্যাডমিন'} হাতে যোগ করেছেন (${MSRC[+LN.src]})`});
  if(own!=null)L.tl.push({t:now+1,x:MEM[own]+'-কে অ্যাসাইন করা হয়েছে'});
  if(LN.note.trim())L.notes.push({t:now,by:role==='sales'?'তানিয়া':'অ্যাডমিন',x:LN.note.trim()});
  S.leads.unshift(L);save();closePay();LN=null;LF.st='all';tab='leads';renderDash();toast('নতুন লিড যোগ হয়েছে। এখন কোটেশন বানানো যাবে')}
});

const lst=(k,v)=>v==null?'':Array.isArray(v)?v.map(i=>O[k][i]).join(', '):O[k][v];
let cur=null;
function openLead(id){
 const l=S.leads.find(x=>x.id===id);if(!l)return;cur=l;const s=score(l);
 const kv=rows=>`<dl class="kv">${rows.filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>`;
 $('#dp').innerHTML=`
  <div class="hd"><div><div class="small">লিড #${bn(l.id)} · ${fdate(l.ts)} · ${srcOf(l)}</div><h2 style="font-size:28px;margin:4px 0">${esc(l.biz)}</h2><div>${esc(l.name)} · <a href="https://wa.me/88${esc(l.phone)}" target="_blank" rel="noopener">${esc(l.phone)}</a></div></div><button class="x" id="dx" aria-label="বন্ধ করুন">×</button></div>
  <div style="display:flex;gap:10px;align-items:center;margin-top:12px;flex-wrap:wrap"><span class="badge ${s.lv}">${s.lv} লিড</span><div class="score"><span>বাজেট +${bn(s.b)}</span><span>বিজনেসের বয়স +${bn(s.a)}</span><span>শুরুর গতি +${bn(s.s)}</span><span><b>মোট ${bn(s.t)} / ৮</b></span></div></div>
  <div class="ctl">
   <label>কল স্ট্যাটাস<select id="d-st">${ST.map((x,i)=>`<option value="${i}"${i===l.st?' selected':''}>${x}</option>`).join('')}</select></label>
   <label>পরের ফলো-আপ<input type="date" id="d-fu" value="${l.nf?ymd(new Date(l.nf)):''}"></label>
   ${l.st===5?`<label>হারানোর কারণ<select id="d-lr"><option value="">বেছে নিন</option>${LOSTR.map(x=>`<option${l.lr===x?' selected':''}>${x}</option>`).join('')}</select></label>`:''}
   <label>সেলস মেম্বার<select id="d-own"><option value="">অ্যাসাইন হয়নি</option>${MEM.map((m,i)=>`<option value="${i}"${i===l.owner?' selected':''}>${m}</option>`).join('')}</select></label>
  </div>
  ${(()=>{const D=S.leads.filter(x=>x.phone===l.phone&&x.id!==l.id);return D.length?`<div class="lockbar" style="margin-top:12px"><div><b>এই নম্বরে আরও ${bn(D.length)}টা লিড আছে</b><div>${D.map(x=>'#'+bn(x.id)+' '+esc(x.biz)+' ('+ST[x.st]+')').join(', ')}</div></div></div>`:''})()}
  <div class="sec"><h4>বিজনেসের পরিচয়</h4>${kv([['ক্যাটাগরি',O.cat[l.cat]],[SQL[l.cat]||'',SQO[l.cat]&&l.sq&&l.sq.length?l.sq.map(i=>SQO[l.cat][i]).join(', '):''],['মাসে নতুন খোঁজ',l.vol!=null?O.vol[l.vol]:''],['গ্রাহক কোথা থেকে আসেন',l.lsr&&l.lsr.length?l.lsr.map(i=>O.lsr[i]).join(', '):''],['মূল প্রোডাক্ট / সার্ভিস',esc(l.prod)],['বিজনেসের বয়স',l.age===5?esc(l.ageO||'কাস্টম'):O.age[l.age]],['পেজ / লিংক',esc(l.link)]])}</div>
  <div class="sec"><h4>বিজনেসের অবস্থা</h4>${kv([['বিক্রির জায়গা',lst('ch',l.ch)],['মাসিক অ্যাড খরচ',O.adb[l.adb]],['কনটেন্ট কে বানায়',O.mk[l.mk]],['বড় সমস্যা',lst('pr',l.pr)],['অন্য সমস্যা',esc(l.prO)]])}</div>
  <div class="sec"><h4>লক্ষ্য ও সার্ভিস</h4>${kv([['৩ মাসের লক্ষ্য',O.goal[l.goal]],['আগ্রহী সার্ভিস',lst('sv',l.sv)],['কনটেন্ট: মাসে কতগুলো',lst('cq',l.cq)],['কনটেন্টের ধরন',lst('ct',l.ct)],['কনসালটেশনের ধরন',lst('kt',l.kt)],['কনসালটেশন কবে',lst('kd',l.kd)],['অ্যাড প্ল্যাটফর্ম',lst('ap',l.ap)],['অ্যাড বাজেট',lst('ab',l.ab)],['অ্যাডের লক্ষ্য',lst('ag',l.ag)],['কত দ্রুত শুরু',O.sp[l.sp]],['কল করার সময়',O.tm[l.tm]]])}</div>
  <div class="sec"><h4>নোট</h4><div id="d-notes">${l.notes.length?l.notes.map(n=>`<div class="card" style="padding:10px 14px;margin-bottom:8px"><div class="small">${esc(n.by)} · ${fdate(n.t)}</div>${esc(n.x)}</div>`).join(''):'<p class="small">এখনো কোনো নোট নেই। কলের পর যা জানলেন এখানে লিখুন।</p>'}</div>
   <form class="noteadd" id="d-nf"><input id="d-note" placeholder="কলে কী কথা হলো লিখুন" aria-label="নতুন নোট"><button class="btn sm">যোগ করুন</button></form></div>
  <div class="sec"><h4>টাইমলাইন</h4><ul class="tl">${[...l.tl].reverse().map(t=>`<li><time>${fdate(t.t)}</time>${esc(t.x)}</li>`).join('')}</ul></div>`;
 $('#drawer').classList.add('open');document.body.style.overflow='hidden';$('#dx').focus();
 $('#dx').onclick=closeLead;
 $('#d-st').onchange=e=>{l.st=+e.target.value;l.tl.push({t:Date.now(),x:'স্ট্যাটাস: '+ST[l.st]});save();openLead(l.id);refresh();toast('স্ট্যাটাস আপডেট হয়েছে')};
 $('#d-fu').onchange=e=>{const v=e.target.value;l.nf=v?pymd(v)+10*36e5:null;l.tl.push({t:Date.now(),x:v?'পরের ফলো-আপ: '+fdate(l.nf,false):'ফলো-আপের তারিখ সরানো হয়েছে'});save();refresh();toast(v?'ফলো-আপের তারিখ সেট হয়েছে':'ফলো-আপ সরানো হয়েছে')};
 if($('#d-lr'))$('#d-lr').onchange=e=>{l.lr=e.target.value;l.tl.push({t:Date.now(),x:'হারানোর কারণ: '+l.lr});save();toast('কারণ সেভ হয়েছে')};
 $('#d-own').onchange=e=>{const v=e.target.value,old=l.owner;l.owner=v===''?null:+v;flog('লিড অ্যাসাইন: '+l.biz+' · '+(old==null?'কেউ না':MEM[old])+' থেকে '+(l.owner==null?'কেউ না':MEM[l.owner])+' ('+WHO()+')');l.tl.push({t:Date.now(),x:(v===''?'অ্যাসাইন সরানো হয়েছে':MEM[l.owner]+'-কে অ্যাসাইন করা হয়েছে')+' ('+WHO()+')'});save();openLead(l.id);refresh();toast('মেম্বার আপডেট হয়েছে')};
 $('#d-nf').onsubmit=e=>{e.preventDefault();const x=$('#d-note').value.trim();if(!x)return;l.notes.push({t:Date.now(),by:WHO(),x});l.tl.push({t:Date.now(),x:'নোট যোগ হয়েছে'});save();openLead(l.id)};
}
function closeLead(){$('#drawer').classList.remove('open');document.body.style.overflow='';cur=null}
$('#drawer')?.addEventListener('click',e=>{if(e.target.id==='drawer')closeLead()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)closeLead()});
function refresh(){if(tab==='ov')renderOv();if(tab==='leads')renderLeads()}

function renderSet(){
 $('#offers').innerHTML=OFFERS.map(o=>`<label class="opt${o.k===S.offer?' on':''}"><input type="radio" name="offer" value="${o.k}"${o.k===S.offer?' checked':''}><div><b>${o.n}</b><div class="small">${o.t}</div></div></label>`).join('')+'<button class="btn sm ghost" id="preview" style="margin-top:6px">ল্যান্ডিং পেজে দেখুন</button>';
 $$('input[name=offer]').forEach(r=>r.onchange=()=>{S.offer=r.value;save();renderSet();toast('হেডলাইন বদলানো হয়েছে')});
 $('#preview').onclick=()=>{go('landing')};
 const base='https://আপনার-ডোমেন.com/form';
 $('#links').innerHTML=Object.keys(SRC).filter(k=>k!=='direct'&&k!=='manual').map(k=>`<div class="small">${SRC[k]}</div><div class="linkrow"><code>${base}?src=${k}</code><button class="btn sm ghost" data-copy="${base}?src=${k}">কপি</button></div>`).join('')+`<div class="small">নতুন সোর্স (যেমন আরেকজন ইউটিউবার) হলে শুধু src বদলালেই হবে: ?src=youtuber2</div>`;
 $$('[data-copy]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.copy);toast('লিংক কপি হয়েছে')}catch(e){toast('কপি হয়নি, লিংকটা সিলেক্ট করে কপি করুন')}});
 $('#s-tg').checked=S.tg;
}
if($('#s-tg'))$('#s-tg').onchange=e=>{S.tg=e.target.checked;save();toast(S.tg?'Telegram নোটিফিকেশন চালু (ডেমো)':'Telegram নোটিফিকেশন বন্ধ')};

