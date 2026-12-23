/* ---------- sales: quotation, invoice, clients ---------- */
const QST=['ড্রাফট','পাঠানো হয়েছে','কনফার্ম','বাতিল'];
/* Closing the popup also drops whatever was being typed in it. */
function closePay(){closeModal()}
onModalClose=()=>{QD=null;LN=null};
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
 $('#t-quo').innerHTML=`<div class="dh"><div><div class="small">Sales &amp; CRM</div><h1>Quotations</h1><div class="small">When a client confirms, the client code and invoices are created automatically</div></div><button class="btn sm" id="qnew">+ New Quotation</button></div>
 ${kpiRow([[cnt(0),'ড্রাফট','#8a8f98','edit'],[cnt(1),'পাঠানো, উত্তরের অপেক্ষায়','#e8590c','clock'],[cnt(2),'কনফার্ম হয়েছে','#0f9f8f','check'],[tk(A.filter(q=>q.st===1).reduce((a,q)=>a+qTot(q),0)),'অপেক্ষায় থাকা মোট টাকা','#7b5cff','money']])}
 <div class="tbar"><div class="trow"><div class="dseg">${[['all','সব'],['0','ড্রাফট'],['1','পাঠানো'],['2','কনফার্ম']].map(x=>`<button data-qst="${x[0]}" class="${QF.st===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
  <label class="srch">${ic('search')}<input id="qs-s" value="${esc(QF.s)}" placeholder="ক্লায়েন্ট বা কোটেশন নম্বর খুঁজুন" aria-label="খুঁজুন"></label></div>${dateBar('q',QF)}
  <div class="tcount">${bn(Q.length)}টা কোটেশন দেখাচ্ছে · মোট ${tk(Q.reduce((a,q)=>a+qTot(q),0))}</div></div>
 <div class="rl"><div class="rlh"><span>কোটেশন</span><span>ক্লায়েন্ট</span><span>প্যাকেজ</span><span>মোট</span><span>অবস্থা</span><span></span></div>
 ${Q.map(q=>{const l=leadOf(q.lid),lock=q.st===2&&paid1(q);return `<div class="rr"><div class="rc1"><span class="dico">${ic('doc')}</span><div><button class="lnk" data-qv="${q.id}">${qNo(q)}</button><small>${fdate(q.ts,false)} · ${mm(q.by)}</small></div></div>
  <div class="rc2"><b>${esc(l.biz)}</b><small>${esc(l.name)}</small></div>
  <div class="rc3" title="${q.items.map(x=>esc(x.n)+' ×'+x.q).join(', ')}"><span class="ch2">${bn(q.items.length)}টি সার্ভিস</span><small>${q.items.slice(0,2).map(x=>esc(x.n.split(' ')[0])+' '+bn(x.q)).join(' · ')}${q.items.length>2?' …':''}</small></div>
  <div class="rc4"><b>${tk(qTot(q))}</b></div>
  <div class="rc5"><span class="sp s${q.st}">${QST[q.st]}</span></div>
  <div class="rc6">${q.st===0?ib(`data-qsend="${q.id}"`,'send','পাঠান',1)+ib(`data-qed="${q.id}"`,'edit','এডিট')
   :q.st===1?ib(`data-qacc="${q.id}"`,'check','ক্লায়েন্ট কনফার্ম করেছেন',1)+ib(`data-qed="${q.id}"`,'edit','এডিট')+ib(`data-qopen="${q.id}"`,'eye','লিংক খুলুন')+ib(`data-qsend="${q.id}"`,'send','আবার পাঠান')
   :q.st===2?ib(`data-tab="inv"`,'doc','ইনভয়েস',0)+(lock?`<span class="lockn" title="অ্যাডভান্স পরিশোধ হয়ে গেছে, তাই কোটেশন আর বদলানো যাবে না। দরকার হলে ইনভয়েস এডিট করুন।">এডিট বন্ধ</span>`:ib(`data-qed="${q.id}"`,'edit','এডিট')):''}</div></div>`}).join('')}
 ${Q.length?'':`<div class="empty">${ic('search')}<b>এই ফিল্টারে কোনো কোটেশন নেই</b><span>তারিখ বা অবস্থা বদলে দেখুন</span></div>`}</div>
 <p class="small" style="margin-top:10px">সার্ভিস ও দামের তালিকা অ্যাডমিন "ল্যান্ডিং পেজ ও লিড সেটিংস" পেজ থেকে বদলাতে পারেন।</p>`;
}
function renderInv(){
 const qids=new Set(myQ().map(q=>q.id)),now=Date.now();
 const V0=S.sales.inv.filter(v=>qids.has(v.q)).sort((a,b)=>(b.ts||0)-(a.ts||0));
 const V=V0.filter(v=>inR(v.ts,IF));
 const od=v=>v.st>=0&&v.st<2&&v.due&&v.due<now;
 const ms=new Date();ms.setDate(1);ms.setHours(0,0,0,0);
 const F={all:V,ver:V.filter(v=>v.st===2),due:V.filter(od),paid:V.filter(v=>v.st===3),wait:V.filter(v=>v.st===-1)}[ivf];
 const lab=v=>v.st===-2?['বাতিল','s0']:v.st===-3?['রাইট-অফ','s0']:v.st===-1?['পাঠানো হয়নি','s0']:v.st===3?['পরিশোধিত','s2']:v.st===2?['যাচাই বাকি','s1']:od(v)?['বকেয়া','s3']:v.st===1?['দেখেছেন','s4']:['পাঠানো হয়েছে','s4'];
 $('#t-inv').innerHTML=`<div class="dh"><div><div class="small">Sales &amp; CRM</div><h1>Invoices &amp; Payments</h1><div class="small">Installment invoices are generated automatically when a quotation is confirmed</div></div></div>
 ${kpiRow([[V0.filter(v=>v.st===2).length,'যাচাই বাকি (TrxID এসেছে)','#e8590c','check'],[tk(V0.filter(od).reduce((a,v)=>a+v.amt,0)),'বকেয়া','#d6336c','alert'],[tk(V0.filter(v=>v.st===3&&v.paid>=ms.getTime()).reduce((a,v)=>a+v.amt,0)),'এই মাসে পরিশোধিত','#0f9f8f','money'],[V0.filter(v=>v.st===-1).length,'২য় কিস্তি, কাজ ৫০% হলে যাবে','#8a8f98','clock']])}
 <div class="tbar"><div class="trow"><div class="dseg" id="ivseg">${[['all','সব'],['ver','যাচাই বাকি'],['due','বকেয়া'],['paid','পরিশোধিত'],['wait','পাঠানো হয়নি']].map(x=>`<button data-ivf="${x[0]}" class="${x[0]===ivf?'on':''}">${x[1]}</button>`).join('')}</div></div>${dateBar('i',IF)}<div class="tcount">${bn(F.length)}টা ইনভয়েস দেখাচ্ছে · মোট ${tk(F.reduce((a,v)=>a+v.amt,0))}</div></div>
 <div class="rl"><div class="rlh"><span>ইনভয়েস</span><span>ক্লায়েন্ট</span><span>কিস্তি</span><span>টাকা</span><span>অবস্থা</span><span></span></div>
 ${F.map(v=>{const q=qOf(v.q),l=leadOf(q.lid),[t,c]=lab(v);return `<div class="rr"><div class="rc1"><span class="dico">${ic('doc')}</span><div><button class="lnk" data-iv="${v.id}">${iNo(v)}</button><small>${v.code} · ${v.k===1?'১ম কিস্তি':'২য় কিস্তি'}</small></div></div>
  <div class="rc2"><b>${esc(l.biz)}</b><small>${v.due?'শেষ তারিখ '+fdate(v.due,false):'পাঠানোর পর তারিখ বসবে'}</small></div>
  <div class="rc3"><span class="ch2">${v.k===1?'১ম কিস্তি':'২য় কিস্তি'}</span><small>${v.k===1?'অ্যাডভান্স ৫০%':'কাজ ৫০% হলে'}</small></div>
  <div class="rc4"><b>${tk(v.amt)}</b></div>
  <div class="rc5"><span class="sp ${c}">${t}</span>${v.st===2?`<small>${PM[v.pm||0]} · ${v.trx?esc(v.trx):v.shot?'স্ক্রিনশট দেওয়া':'হাতে লেখা'}</small>`:v.st===3?`<small>${fdate(v.paid)}</small>`:''}</div>
  <div class="rc6">${v.st<-1?ib(`data-iv="${v.id}"`,'doc','দেখুন'):v.st===-1?ib(`data-isend="${v.id}"`,'send','এখনই পাঠান',1)+ib(`data-ie="${v.id}"`,'edit','এডিট')
   :v.st===2?ib(`data-iok="${v.id}"`,'check','পেমেন্ট কনফার্ম',1)+ib(`data-iv="${v.id}"`,'doc','দেখুন')
   :v.st===3?ib(`data-irc="${v.id}"`,'doc','রিসিট দেখুন')
   :(od(v)?ib(`data-irem="${v.id}"`,'bell','রিমাইন্ডার',1):ib(`data-isend="${v.id}"`,'send','আবার পাঠান'))+ib(`data-ie="${v.id}"`,'edit','এডিট')+ib(`data-itrx="${v.id}"`,'check','TrxID পেয়েছি')}</div></div>`}).join('')}
 ${F.length?'':`<div class="empty">${ic('search')}<b>এই ফিল্টারে কোনো ইনভয়েস নেই</b><span>তারিখ বা অবস্থা বদলে দেখুন</span></div>`}</div>
 <p class="small" style="margin-top:10px">পেমেন্ট কনফার্ম করলে টাকা নিজে থেকে অ্যাকাউন্টসের মাস্টার অ্যাকাউন্টে যোগ হবে, আর ক্লায়েন্ট নিজের লিংক ও পোর্টালে রিসিট দেখতে পাবেন।</p>`;
}
function renderCli(){
 const rows=S.sales.cl.slice().reverse().map(c=>{const q=qOf(c.q),l=leadOf(c.lid),vs=S.sales.inv.filter(v=>v.q===c.q),t=qTot(q),pd=vs.filter(v=>v.st===3).reduce((a,v)=>a+v.amt,0),left=vs.filter(v=>v.st>=-1&&v.st<3).reduce((a,v)=>a+v.amt,0),on=!!saleTs(q);return {id:c.id,name:l.biz,code:c.code,by:mm(c.by),t,pd,left,on,ask:c.ask,fb:c.fb,mine:!ownSales()||c.by===ME.sales||c.by==null,pct:on||q.cx?cliPct(c.code):0,q}});
 $('#t-cli').innerHTML=`<div class="dh"><div><div class="small">Sales &amp; CRM</div><h1>Clients &amp; Portal</h1><div class="small">Client portal activates once advance payment is confirmed${role==='sales'&&ME.portals?' · You have read-only access to all portals':''}</div></div></div>
 <div class="kpis kpis2">${[[bn(rows.length),'মোট ক্লায়েন্ট','#2955d7'],[bn(rows.filter(r=>r.on).length),'পোর্টাল চালু','#0f9f8f'],[bn(rows.filter(r=>!r.on&&!r.q.cx).length),'অ্যাডভান্সের অপেক্ষায়','#e8590c'],[tk(rows.reduce((a,r)=>a+r.left,0)),'মোট বাকি','#d6336c']].map(k=>`<div class="kpi" style="--kc:${k[2]}"><div class="v">${k[0]}</div><div class="l">${k[1]}</div></div>`).join('')}</div>
 <div class="clg">${rows.map(r=>`<div class="panel clc"><div class="clh"><div class="cav">${esc(r.name).slice(0,1)}</div><div style="min-width:0"><b>${esc(r.name)}</b><div class="small">${r.code} · সেলস: ${r.by}</div></div>${(()=>{const q=r.q,s=q&&q.cx?['late','বাতিল']:q&&q.lock?['late','কাজ লক']:q&&q.pl&&r.pd<r.t?['ok','পে-লেটার · কাজ চলছে']:r.on?['ok','পোর্টাল চালু']:['need','বুকিং · অ্যাডভান্সের অপেক্ষায়'];return `<span class="pill ${s[0]}">${s[1]}</span>`})()}</div>
  <div class="clm"><div><span class="small">প্যাকেজ</span><b>${tk(r.t)}</b></div><div><span class="small">পরিশোধ</span><b>${tk(r.pd)}</b></div><div><span class="small">বাকি</span><b>${tk(r.left)}</b></div></div>
  <div class="hb" style="grid-template-columns:5em minmax(0,1fr) 3em;margin:10px 0 12px"><span class="small">কাজ</span><div class="tr"><i style="width:${r.pct}%"></i></div><span class="n">${bn(r.pct)}%</span></div>
  ${r.ask?'<div class="lockbar" style="margin-bottom:10px"><div><b>পাসওয়ার্ড রিসেট চেয়েছেন</b><div>নিচের বাটন থেকে নতুন পাসওয়ার্ড পাঠান</div></div></div>':''}${r.fb?`<p style="margin:0 0 8px"><span class="pill need">${bn(r.fb)}টা নতুন মতামত</span></p>`:''}
  ${r.on&&ME.portals?`<a class="btn sm" href="${URLS.portal}/view/${r.code}">পোর্টাল দেখুন</a>`:''}${r.on&&r.mine?`<button class="btn sm ghost" data-cwel="${r.id}">লগইন তথ্য</button><button class="btn sm ${r.ask?'':'ghost'}" data-cpw="${r.id}">পাসওয়ার্ড রিসেট করে পাঠান</button>`:''}${r.on&&(r.pct>=90)?'<span class="pill need" style="margin-left:6px">রিনিউয়ের সময়</span>':''}
  ${role==='admin'&&!r.q.cx?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;border-top:1px dashed #d8dce6;padding-top:8px"><span class="small" style="width:100%">শুধু অ্যাডমিন / CEO / ফাউন্ডার</span>${!r.on?`<button class="btn sm ghost" data-cpl="${r.q.id}">পে-লেটার: কাজ আগে শুরু</button>`:''}${r.q.pl?`<button class="btn sm ghost" data-clk="${r.q.id}">${r.q.lock?'লক খুলুন':'কাজ লক করুন'}</button>`:''}<button class="btn sm ghost" data-ccx="${r.q.id}">ক্যানসেল / রিফান্ড</button></div>`:''}</div>`).join('')}${rows.length?'':`<div class="empty">${ic('search')}<b>এখনো কোনো ক্লায়েন্ট নেই</b><span>কোটেশন কনফার্ম হলে এখানে আসবে</span></div>`}</div>`;
}
let QD=null;
function openQB(editId){
 const eq=editId?qOf(editId):null;
 const ls=eq?[leadOf(eq.lid)]:myLeads().filter(l=>l.st<=3);
 QD=eq?{ls,edit:eq.id,lid:eq.lid,items:eq.items.map(x=>({...x})),disc:eq.disc||0,dl:eq.dl||30}:{ls,lid:ls[0]?.id,items:[{n:SVCI[0][0],q:1,p:SVCI[0][1]}],disc:0,dl:30};
 const draw=()=>{const t=QD.items.reduce((a,x)=>a+x.q*x.p,0)-QD.disc,a=Math.round(t/2);
  qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">সেলস</div><h2 style="font-size:24px;margin:2px 0">${eq?'কোটেশন এডিট · '+qNo(eq):'নতুন কোটেশন'}</h2></div>${MX}</div>
  <div class="q"><label for="qb-ls">কোন লিডের জন্য</label><div class="lpick"><input class="inp" id="qb-ls" role="combobox" aria-expanded="false" aria-controls="qb-ll" aria-autocomplete="list" autocomplete="off" placeholder="ব্যবসা, নাম বা ফোন নম্বর লিখে খুঁজুন" value="${esc(lpLabel(QD.lid))}"${eq?' disabled':''}><ul class="lpl" id="qb-ll" role="listbox" hidden></ul></div>${ls.length?'':'<p class="small" style="margin:6px 0 0">কোটেশন দেওয়ার মতো কোনো লিড নেই।</p>'}</div>
  <div class="ql" style="margin:12px 0 6px;font-weight:700">প্যাকেজের আইটেম</div>
  <div class="qbi">${QD.items.map((x,i)=>`<div class="qbr"><select class="inp" data-qi="${i}" data-f="n" aria-label="সার্ভিস">${(SVCI.some(s=>s[0]===x.n)?SVCI:[[x.n],...SVCI]).map(s=>`<option${s[0]===x.n?' selected':''}>${esc(s[0])}</option>`).join('')}</select><input class="inp" type="number" min="1" value="${x.q}" data-qi="${i}" data-f="q" aria-label="সংখ্যা"><input class="inp" type="number" min="0" step="100" value="${x.p}" data-qi="${i}" data-f="p" aria-label="প্রতিটার দাম"><b class="qbt">${tk(x.q*x.p)}</b><button class="mxb sm" data-qdel="${i}" aria-label="মুছুন">×</button></div>`).join('')}</div>
  <div class="qbh small"><span>সার্ভিস</span><span>সংখ্যা</span><span>প্রতিটা ৳</span></div>
  <button class="btn sm ghost" data-qadd style="margin-top:8px">+ আইটেম যোগ করুন</button>
  <div class="q" style="margin-top:12px"><label for="qb-d">ডিসকাউন্ট (৳)</label><input class="inp" id="qb-d" type="number" min="0" step="100" value="${QD.disc}"></div>
  <div class="q"><label for="qb-dl">কাজ শেষ করার সময় <span class="hint">(অ্যাডভান্স পেমেন্টের পর কত দিনে)</span></label><input class="inp" id="qb-dl" type="number" min="1" value="${QD.dl}"></div>
  ${(()=>{const e=capETA(QD.items);return `<div class="gcard" style="margin:-4px 0 12px;padding:10px 12px"><b class="small">টিমের কাজের চাপ দেখে সম্ভাব্য প্রথম ডেলিভারি (শুধু তথ্য)</b><div class="small">গ্রাফিক ডিজাইন টিম: ${e.d?fdate(e.d,false)+' (জমে আছে '+bn(e.dB)+'টি)':'এই প্যাকেজে ডিজাইন নেই'}</div><div class="small">ভিডিও এডিটর টিম: ${e.v?fdate(e.v,false)+' (চলছে '+bn(e.vB)+'টি ভিডিও)':'এই প্যাকেজে ভিডিও নেই'}</div><div class="small">শুক্রবার বাদ দিয়ে হিসাব। ক্লায়েন্টকে কোন তারিখ বলবেন সেটা আপনি ঠিক করবেন।</div></div>`})()}
  <div class="qbsum"><div><span>মোট</span><b>${tk(t)}</b></div><div class="small"><span>১ম কিস্তি (অ্যাডভান্স ৫০%)</span><span>${tk(a)}</span></div><div class="small"><span>২য় কিস্তি (কাজ ৫০% হলে)</span><span>${tk(t-a)}</span></div></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${eq&&eq.st===2?`<button class="btn" data-qsave="0">আপডেট করুন</button>`:`<button class="btn" data-qsave="1">${eq?'আপডেট করে আবার পাঠান':'সেভ করে WhatsApp-এ পাঠান'}</button><button class="btn ghost" data-qsave="0">${eq?'শুধু সেভ করুন':'ড্রাফট হিসেবে রাখুন'}</button>`}</div>${eq&&eq.st===2?'<p class="small" style="margin-top:8px">কোটেশন কনফার্ম হয়ে গেছে। আপডেট করলে বাকি থাকা ইনভয়েসের টাকা নিজে থেকে নতুন মোট অনুযায়ী বদলাবে, আর ক্লায়েন্টের লিংকেও আপডেট দেখাবে।</p>':''}
  <div class="err" id="qb-err" role="alert"></div>`)};
 QD.draw=draw;draw();
}
/* ---------- lead search in the quotation form ---------- */
const lpLabel=id=>{const l=QD.ls.find(x=>x.id===id);return l?l.biz+' · '+l.name+' ('+ST[l.st]+')':''};
const lpNorm=v=>String(v||'').toLowerCase().replace(/[০-৯]/g,d=>'০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/[\s-]/g,'');
let lpAt=0,lpHits=[];
/* Every word typed must appear in the business, the name or the phone number. */
function lpShow(q){
 const words=String(q||'').trim().split(/\s+/).map(lpNorm).filter(Boolean);
 lpHits=QD.ls.filter(l=>{const hay=lpNorm(l.biz)+'|'+lpNorm(l.name)+'|'+lpNorm(l.phone);return words.every(w=>hay.includes(w))}).slice(0,40);lpAt=0;
 const ul=$('#qb-ll'),inp=$('#qb-ls');
 ul.innerHTML=lpHits.length?lpHits.map((l,i)=>`<li role="option" id="lp-${l.id}" data-lp="${l.id}" aria-selected="${i===0}" class="${i===0?'on':''}${l.id===QD.lid?' cur':''}"><b>${esc(l.biz)}</b><span>${esc(l.name)} · ${esc(l.phone)}</span><i class="sp ${ST_CL[l.st]}">${ST[l.st]}</i></li>`).join(''):'<li class="none">কোনো লিড মেলেনি</li>';
 ul.hidden=false;inp.setAttribute('aria-expanded','true');lpMark();
}
function lpMark(){$$('#qb-ll [data-lp]').forEach((li,i)=>{li.classList.toggle('on',i===lpAt);li.setAttribute('aria-selected',i===lpAt)});const on=$('#qb-ll .on');$('#qb-ls').setAttribute('aria-activedescendant',on?on.id:'');on?.scrollIntoView({block:'nearest'})}
function lpClose(){const ul=$('#qb-ll'),inp=$('#qb-ls');if(!ul)return;ul.hidden=true;inp.setAttribute('aria-expanded','false');inp.value=lpLabel(QD.lid)}
function lpPick(id){QD.lid=id;lpClose()}
document.addEventListener('focusin',e=>{if(e.target.id==='qb-ls'){e.target.select();lpShow('')}});
/* Clicked again after Escape closed the list: the field still has focus, so focusin does not fire. */
document.addEventListener('click',e=>{if(e.target.id==='qb-ls'&&$('#qb-ll').hidden){e.target.select();lpShow('')}});
document.addEventListener('input',e=>{if(e.target.id==='qb-ls')lpShow(e.target.value)});
document.addEventListener('focusout',e=>{if(e.target.id==='qb-ls')lpClose()});
document.addEventListener('mousedown',e=>{const li=e.target.closest('#qb-ll [data-lp]');if(li){e.preventDefault();lpPick(+li.dataset.lp)}});
document.addEventListener('keydown',e=>{if(e.target.id!=='qb-ls')return;const ul=$('#qb-ll');
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();if(ul.hidden){lpShow(e.target.value);return}if(lpHits.length){lpAt=(lpAt+(e.key==='ArrowDown'?1:-1)+lpHits.length)%lpHits.length;lpMark()}}
 else if(e.key==='Enter'){e.preventDefault();if(!ul.hidden&&lpHits[lpAt])lpPick(lpHits[lpAt].id)}
 else if(e.key==='Escape'&&!ul.hidden){e.preventDefault();e.stopPropagation();lpClose()}},true);

function qDoc(q){const l=leadOf(q.lid),t=qTot(q),a=Math.round(t/2);
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px"><div><div class="small">ক্লায়েন্ট যা দেখবেন</div><h2 style="font-size:22px;margin:2px 0">কোটেশন ${qNo(q)}</h2></div>${MX}</div>
 <div class="doc"><div class="doch"><b>LensLumino</b><span class="small">${fdate(q.ts,false)}</span></div><div class="small">প্রাপক: <b>${esc(l.biz)}</b> · ${esc(l.name)}</div>
 <table><tr><th>সার্ভিস</th><th>সংখ্যা</th><th>টাকা</th></tr>${q.items.map(x=>`<tr><td>${esc(x.n)}</td><td>${bn(x.q)}</td><td>${tk(x.q*x.p)}</td></tr>`).join('')}${q.disc?`<tr><td>ডিসকাউন্ট</td><td></td><td>-${tk(q.disc)}</td></tr>`:''}<tr class="tot"><td>মোট</td><td></td><td>${tk(t)}</td></tr></table>
 <div class="small">পেমেন্ট: ১ম কিস্তি অ্যাডভান্স ${tk(a)}, ২য় কিস্তি কাজ ৫০% হলে ${tk(t-a)}</div><div class="small">কাজ শেষ: অ্যাডভান্স পেমেন্টের ${bn(q.dl||30)} দিনের মধ্যে</div></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${q.st<2?`<button class="btn" data-qacc="${q.id}">ক্লায়েন্ট কনফার্ম করেছেন</button>`:''}<button class="btn ghost" data-qopen="${q.id}">লিংক খুলুন</button><button class="btn ghost" data-qlink="${q.id}">লিংক কপি করুন</button></div>`)}
function salesInvObj(v){const q=qOf(v.q),l=leadOf(q.lid),all=S.sales.inv.filter(x=>x.q===q.id).sort((a,b)=>a.k-b.k);
 return invObj({code:v.code,biz:l.biz,name:l.name,phone:l.phone,qno:qNo(q),by:mm(q.by),items:q.items,disc:q.disc,dl:q.dl,start:saleTs(q)},all,v,false,true)}
function iDoc(v){
 qModal(`<div class="noprint" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:12px"><div><div class="small">টিমের ভিউ · ক্লায়েন্ট হুবহু এই ইনভয়েস দেখবেন</div><h2 style="font-size:20px;margin:2px 0">${iNo(v)}</h2></div>${MX}</div>
 ${invHTML(salesInvObj(v))}
 <div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-iprint>PDF ডাউনলোড / প্রিন্ট</button><button class="btn ghost" data-ishare="${v.id}">WhatsApp-এ পাঠান</button>${v.st===2?`<button class="btn ghost" data-iok="${v.id}">পেমেন্ট কনফার্ম</button>`:''}</div>`);
 $('#mbox').classList.add('invm');
}
function openIE(id){const v=S.sales.inv.find(x=>x.id===id),q=qOf(v.q),t=qTot(q),o=S.sales.inv.find(x=>x.q===v.q&&x.k!==v.k),d=v.due?new Date(v.due):null,ymd2=d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):'';
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">সেলস · ${esc(leadOf(q.lid).biz)}</div><h2 style="font-size:22px;margin:2px 0">ইনভয়েস এডিট · ${iNo(v)}</h2></div>${MX}</div>
 <div class="gcard" style="margin-top:12px"><div class="ql" style="font-weight:700">${v.k===1?'১ম কিস্তি · অ্যাডভান্স':'২য় কিস্তি · কাজ ৫০% হলে'}</div><div class="small">প্যাকেজের মোট ${tk(t)} · অন্য কিস্তি ${o?tk(o.amt)+(o.st===3?' (পরিশোধিত)':''):''}</div>
 <div class="q" style="margin-top:12px"><label for="ie-a">এই কিস্তির টাকা (৳)</label><input class="inp" id="ie-a" type="number" min="0" step="100" value="${v.amt}"></div>
 <div class="q"><label for="ie-d">শেষ তারিখ</label><input class="inp" id="ie-d" type="date" value="${ymd2}"></div>
 <div class="q"><label for="ie-n">নোট (ক্লায়েন্ট দেখবেন, ঐচ্ছিক)</label><input class="inp" id="ie-n" value="${esc(v.note||'')}" placeholder="যেমন: আলোচনা অনুযায়ী তারিখ বাড়ানো হয়েছে"></div>
 <div class="err" id="ie-err"></div><p class="small">এক কিস্তির টাকা বদলালে অন্য বাকি কিস্তি নিজে থেকে বদলাবে, যাতে প্যাকেজের মোট ঠিক থাকে। প্যাকেজের আইটেম বদলাতে চাইলে কোটেশন এডিট করুন।</p></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-iesave="${v.id}">সেভ করুন</button><button class="btn ghost" data-qx>বাতিল</button></div>`)}
async function acceptQ(id){const j=await act('/quotations/'+id+'/confirm');if(j){closePay();toast(`বুকিং হলো: ক্লায়েন্ট কোড ${j.code}। এখন অ্যাডভান্সের ইনভয়েস পাঠান, টাকা এলে সেল গোনা হবে`)}}
const copy=async(x,m)=>{try{await navigator.clipboard.writeText(x);toast(m)}catch(e){prompt('এখান থেকে কপি করুন',x)}};
async function saveQ(b,send){const D=QD,er=$('#qb-err');if(!D.lid){er.textContent='আগে একটা লিড বেছে নিন';return}if(!D.items.length){er.textContent='অন্তত একটা আইটেম দিন';return}
 const j=await act('/quotations'+(D.edit?'/'+D.edit:''),{lid:D.lid,items:D.items.map(x=>({n:x.n,q:x.q,p:x.p})),disc:D.disc,dl:D.dl},er);if(!j)return;
 closePay();tab='quo';renderDash();const q=qOf(j.id);if(send)openFlow(q.id);else toast(q.st===2?'কোটেশন আপডেট হয়েছে, বাকি ইনভয়েসের টাকা বদলেছে':D.edit?'কোটেশন আপডেট হয়েছে':'ড্রাফট সেভ হয়েছে')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,V=id=>S.sales.inv.find(v=>v.id===+id);
 if(b.id==='qnew'){if(S.leads.some(l=>l.st<=3))openQB();else toast('আগে একটা লিড যোগ করুন')}
 if('qadd' in d){const s=SVCI[1]||SVCI[0];QD.items.push({n:s[0],q:1,p:s[1]});QD.draw()}
 if(d.qdel){QD.items.splice(+d.qdel,1);QD.draw()}
 if(d.qsave&&QD)busy(b,()=>saveQ(b,+d.qsave));
 if(d.qsend)openFlow(+d.qsend);
 if(d.qflow)busy(b,async()=>{const j=await actWA('/quotations/'+d.qflow+'/send',{msg:$('#cf-txt').value},$('#cf-err'));if(j){closePay();toast('WhatsApp খুলেছে, সেখানে "Send" চাপুন। ক্লায়েন্ট লিংক থেকে কনফার্ম করলে এখানে বুকিং দেখাবে')}});
 if(d.qopen)window.open(qOf(+d.qopen).url,'_blank','noopener');
 if(d.qlink)copy(qOf(+d.qlink).url,'কোটেশনের লিংক কপি হয়েছে');
 if(d.qed)openQB(+d.qed);
 if(d.ie)openIE(+d.ie);
 if(d.iesave)busy(b,async()=>{const v=V(d.iesave),j=await act('/invoices/'+v.id,{amt:Math.round(+$('#ie-a').value||0),due:$('#ie-d').value||null,note:$('#ie-n').value.trim()},$('#ie-err'));if(j){closePay();toast(iNo(v)+' আপডেট হয়েছে, ক্লায়েন্টের লিংকেও দেখাবে')}});
 if(d.qacc)busy(b,()=>acceptQ(+d.qacc));
 if(d.qv)qDoc(qOf(+d.qv));
 if(d.iv)iDoc(V(d.iv));
 if(d.ivf){ivf=d.ivf;renderInv()}
 if(d.qst){QF.st=d.qst;renderQuo()}
 if(d.dp){const [k,pr]=d.dp.split(':'),F={q:QF,i:IF,l:LF}[k];setPre(F,pr);({q:renderQuo,i:renderInv,l:renderLeads})[k]()}
 if(d.isend||d.ishare)busy(b,async()=>{const j=await actWA('/invoices/'+(d.isend||d.ishare)+'/send');if(j)toast('WhatsApp খুলেছে, সেখানে "Send" চাপুন। পোর্টালের পেমেন্ট ট্যাবেও দেখাবে')});
 if(d.irem)busy(b,async()=>{const j=await actWA('/invoices/'+d.irem+'/remind');if(j)toast('রিমাইন্ডার WhatsApp-এ তৈরি, "Send" চাপুন')});
 if(d.itrx){const v=V(d.itrx);fm('পেমেন্টের তথ্য: '+iNo(v),[{id:'pm',l:'কোন মাধ্যমে এসেছে',o:PM.map((x,i)=>[i,x]),v:0},{id:'t',l:'TrxID / রেফারেন্স (বিকাশ ও নগদে লাগবে)',p:'যেমন 8N7A2KQ9'}],(x,er)=>act('/invoices/'+v.id+'/record',{pm:+x.pm,trx:x.t},er),'"যাচাই বাকি" তালিকায় গেছে। টাকা মিলিয়ে "পেমেন্ট কনফার্ম" চাপুন','ক্লায়েন্ট ফোনে বা ইনবক্সে পেমেন্টের কথা জানালে এখানে লিখুন। পরিমাণ '+tk(v.amt)+'।')}
 if(d.iok)busy(b,async()=>{const v=V(d.iok),j=await act('/invoices/'+v.id+'/confirm');if(!j)return;
  if(v.k===1)await openWelcome(S.sales.cl.find(c=>c.code===v.code).id,true);else if($('#modal').classList.contains('open'))iDoc(V(v.id));
  toast(tk(v.amt)+' মাস্টার অ্যাকাউন্টে যোগ হলো'+(j.made?'। কাজ তৈরি হয়েছে: '+j.made:''))});
 if(d.irc)iDoc(V(d.irc));
 if(d.cwel)busy(b,()=>openWelcome(+d.cwel));
 if(d.cpw)busy(b,()=>openWelcome(+d.cpw,false,true));
});

/* ---------- portal login details ---------- */
async function openWelcome(id,fresh,reset){const j=await act('/clients/'+id+(reset?'/reset':'/welcome'));if(!j)return;const a=j.login,row=(l,v)=>`<div class="glr" style="grid-template-columns:1fr auto"><span class="small">${l}</span><b>${v}</b></div>`;
 if(reset)toast('নতুন পাসওয়ার্ড তৈরি হয়েছে। আগের পাসওয়ার্ড আর চলবে না');
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px"><div>${fresh?'<span class="pill ok">পেমেন্ট কনফার্ম হয়েছে</span>':''}<h2 style="font-size:24px;margin:8px 0 0">${fresh?'ক্লায়েন্টের পোর্টাল চালু, লগইন তথ্য তৈরি':'ক্লায়েন্টের লগইন তথ্য'}</h2></div>${MX}</div>
 <div class="welg"><div>
  <div class="gl">${row('ক্লায়েন্ট কোড (ইউজার আইডি)',a.code)+row('লগইন ফোন নম্বর',esc(a.phone))+row(a.password?'অস্থায়ী পাসওয়ার্ড':'পাসওয়ার্ড',a.password||'ক্লায়েন্ট নিজেরটা দিয়েছেন')}</div>
  <p class="small" style="margin-top:12px">${a.password?'ক্লায়েন্ট প্রথমবার লগইন করে নিজের পাসওয়ার্ড দেবেন, তারপর এটা আর দেখা যাবে না।':'ক্লায়েন্ট পাসওয়ার্ড ভুলে গেলে রিসেট করে নতুন অস্থায়ী পাসওয়ার্ড পাঠান।'}</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="${esc(a.whatsapp)}" target="_blank" rel="noopener">WhatsApp-এ পাঠান</a><button class="btn ghost" id="wl-copy">মেসেজ কপি করুন</button><button class="btn ghost" data-cpw="${a.id}">পাসওয়ার্ড রিসেট</button></div>
 </div><div><div class="small" style="margin-bottom:6px">ক্লায়েন্টের WhatsApp-এ যা যাবে</div><div class="waph"><div class="wah"><b>LensLumino</b></div><div class="wab"><div class="wamsg">${esc(a.message).replace(/\n/g,'<br>')}</div></div></div></div></div>`);
 $('#wl-copy').onclick=()=>copy(a.message,'মেসেজ কপি হয়েছে, WhatsApp-এ পেস্ট করে পাঠান')}

const CXR=['ক্লায়েন্ট কাজ বন্ধ করতে চান','পেমেন্ট দিচ্ছেন না','সার্ভিসে সন্তুষ্ট নন','বিজনেস বন্ধ','অন্যান্য'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-cpl],[data-clk],[data-ccx]');if(!b)return;const d=b.dataset,q=qOf(+(d.cpl||d.clk||d.ccx)),l=leadOf(q.lid);
 if(d.cpl)ask(l.biz+'-এর কাজ অ্যাডভান্স ছাড়াই এখন শুরু হবে, ইনভয়েসের সময় ৩০ দিন। চালু করবেন?',{ok:'হ্যাঁ, চালু করুন'}).then(y=>y&&busy(b,async()=>{const j=await act('/quotations/'+q.id+'/pay-later');if(j)toast('কাজ শুরু হলো (ইনভয়েসে ৩০ দিন সময়)'+(j.made?' · '+j.made:''))}));
 if(d.clk)busy(b,async()=>{if(await act('/quotations/'+q.id+'/lock'))toast(qOf(q.id).lock?'কাজ লক হলো। পেমেন্ট এলে নিজে থেকে খুলে যাবে':'লক খোলা হলো')});
 if(d.ccx){const pd=S.sales.inv.filter(v=>v.q===q.id&&v.st===3).reduce((a,v)=>a+v.amt,0);
  fm('ক্যানসেল / রিফান্ড: '+esc(l.biz),[{id:'w',l:'কারণ',o:CXR.map(x=>[x,x]),v:CXR[0]},{id:'r',l:'কত টাকা ফেরত দেবেন (পরিশোধ হয়েছে '+tk(pd)+')',n:1,z:1,v:0}],(v,er)=>act('/quotations/'+q.id+'/cancel',{why:v.w,refund:v.r},er),'ক্লায়েন্ট বাতিল হলো','বাকি ইনভয়েস বাতিল হবে, আর ক্লায়েন্টের পোর্টাল বন্ধ হয়ে যাবে। না পাওয়া টাকা রাইট-অফ হিসেবে রিপোর্টে দেখাবে।')}
});
/* ---------- the WhatsApp message that carries the quotation link ---------- */
function waText(q){const l=leadOf(q.lid),t=qTot(q),a=Math.round(t/2);
 return `আসসালামু আলাইকুম, ${l.name}।\nLensLumino-এর সাথে কথা বলার জন্য ধন্যবাদ। আলোচনা অনুযায়ী ${l.biz}-এর জন্য কোটেশন তৈরি করেছি:\n\n${q.items.map(x=>`• ${x.n}: ${bn(x.q)}টি`).join('\n')}\n\nমোট: ${tk(t)}\nঅ্যাডভান্স (৫০%): ${tk(a)}\n\nবিস্তারিত দেখে কনফার্ম করতে নিচের লিংকে ক্লিক করুন:\n${q.url}\n\n${q.by!=null?mm(q.by)+', ':''}LensLumino`}
function openFlow(id){const q=qOf(id),l=leadOf(q.lid);
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">${esc(l.name)} · ${esc(l.phone)}</div><h2 style="font-size:22px;margin:2px 0">${qNo(q)} · ${esc(l.biz)}</h2></div>${MX}</div>
 <p class="small" style="margin-top:8px">এই মেসেজ নিজে থেকে তৈরি হয়েছে, দরকার হলে বদলে নিন। "পাঠান" চাপলে আপনার নিজের WhatsApp খুলবে, মেসেজ বসানো থাকবে। ক্লায়েন্ট লিংক খুলে কোটেশন কনফার্ম করবেন, তারপর সেখানেই অ্যাডভান্সের TrxID দেবেন।</p>
 <textarea class="inp" id="cf-txt" rows="14" aria-label="মেসেজ">${esc(waText(q))}</textarea><div class="err" id="cf-err" role="alert"></div>
 <button class="btn" style="width:100%;margin-top:10px" data-qflow="${q.id}">WhatsApp-এ পাঠান</button>`)}
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!d.dfrom&&!d.dto)return;const k=d.dfrom||d.dto,F={q:QF,i:IF,l:LF}[k];if(d.dfrom)F.from=t.value;else F.to=t.value;F.pre='';({q:renderQuo,i:renderInv,l:renderLeads})[k]()});
document.addEventListener('input',e=>{if(e.target.id!=='qs-s')return;QF.s=e.target.value;const p=e.target.selectionStart;renderQuo();const n=$('#qs-s');n.focus();n.setSelectionRange(p,p)});
document.addEventListener('input',e=>{const t=e.target;if(!QD||!$('#modal').contains(t))return;
 if(t.id==='qb-ls')return;
 if(t.id==='qb-dl'){QD.dl=Math.max(1,+t.value||30);return}
 if(t.id==='qb-d'){QD.disc=Math.max(0,+t.value||0);QD.draw();$('#qb-d').focus();return}
 if(t.dataset.qi!=null){const x=QD.items[+t.dataset.qi],f=t.dataset.f;if(f==='n'){const s=SVCI.find(s=>s[0]===t.value);x.n=t.value;if(s)x.p=s[1];delete x.k;QD.draw()}else{x[f]=Math.max(f==='q'?1:0,+t.value||0);const row=t.closest('.qbr');row.querySelector('.qbt').textContent=tk(x.q*x.p);const tt=QD.items.reduce((a,y)=>a+y.q*y.p,0)-QD.disc,a=Math.round(tt/2);const sm=$('.qbsum');sm.innerHTML=`<div><span>মোট</span><b>${tk(tt)}</b></div><div class="small"><span>১ম কিস্তি (অ্যাডভান্স ৫০%)</span><span>${tk(a)}</span></div><div class="small"><span>২য় কিস্তি (কাজ ৫০% হলে)</span><span>${tk(tt-a)}</span></div>`}}
});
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
 $('#t-leads').innerHTML=`<div class="dh"><div><div class="small">Sales &amp; CRM</div><h1>Lead List</h1><div class="small">All leads from forms, ads, and manual entries in one place</div></div>
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" id="lexp">এক্সপোর্ট (CSV)</button><button class="btn sm ghost" id="limp">ফাইল থেকে আমদানি</button><button class="btn sm" id="lnew">+ নতুন লিড যোগ করুন</button></div></div>
 ${kpiRow([[A.length,'মোট লিড','#2955d7','search'],[A.filter(l=>l.ts>=today).length,'আজকের লিড','#7b5cff','cal'],[cnt(0),'কল বাকি','#e8590c','clock'],[A.filter(l=>score(l).lv==='Hot').length,'Hot লিড','#d6336c','alert'],[cnt(4),'সেল হয়েছে','#0f9f8f','check']])}
 <div class="tbar"><div class="trow"><div class="dseg lseg">${[['all','সব',A.length],...ST.map((x,i)=>[String(i),x,cnt(i)])].map(x=>`<button data-lst="${x[0]}" class="${LF.st===x[0]?'on':''}">${x[1]}<i>${bn(x[2])}</i></button>`).join('')}</div></div>
  <div class="trow"><label class="srch">${ic('search')}<input id="ls-q" value="${esc(LF.q)}" placeholder="নাম, পেজ বা নম্বর দিয়ে খুঁজুন" aria-label="খুঁজুন"></label>
   <div class="sls">${sel('ls-src',[['','সব সোর্স'],...Object.keys(SRC).map(k=>[k,esc(SRC[k].split(' (')[0])])],LF.src)}${sel('ls-own',[['','সব মেম্বার'],...S.team.sales.n.map((m,i)=>[i,m]),['none','অ্যাসাইন হয়নি']],LF.own)}${sel('ls-fu',[['','সব ফলো-আপ'],['today','আজকের ও মিস হওয়া ফলো-আপ']],LF.fu||'')}${sel('ls-sc',[['','সব স্কোর'],['Hot','Hot'],['Warm','Warm'],['Cold','Cold']],LF.sc)}</div></div>
  ${dateBar('l',LF)}<div class="tcount">${bn(rows.length)}টা লিড দেখাচ্ছে</div></div>
 <div class="rl lrl"><div class="rlh lrh"><span>লিড</span><span>ক্যাটাগরি</span><span>স্কোর</span><span>সোর্স</span><span>স্ট্যাটাস</span><span>অ্যাসাইন</span><span>সময়</span></div>
 ${rows.map(l=>{const sc=score(l),nm=esc(l.name||'?'),col=AVC[l.id%AVC.length];return `<div class="rr lr" data-id="${l.id}" tabindex="0" role="button" aria-label="${nm} এর প্রোফাইল খুলুন">
  <div class="lc1"><span class="av" style="background:${col}">${nm.slice(0,1)}</span><div style="min-width:0"><b>${nm}</b><small>${esc(l.biz)}${PH[l.phone]>1?' <span class="pill need" style="font-size:11px">একই নম্বরে আরও লিড</span>':''}</small></div></div>
  <div class="lc2">${l.cat!=null?`<span class="ch2">${O.cat[l.cat]}</span>`:'<small>দেওয়া হয়নি</small>'}</div>
  <div class="lc3"><span class="badge ${sc.lv}">${sc.lv}</span></div>
  <div class="lc4"><span class="srcp${l.src==='manual'?' man':''}">${esc(srcOf(l))}</span></div>
  <div class="lc5"><span class="sp ${ST_CL[l.st]}">${ST[l.st]}</span></div>
  <div class="lc6"><select class="sl asg" data-asg="${l.id}" aria-label="সেলস মেম্বার অ্যাসাইন"><option value="">অ্যাসাইন করুন</option>${l.owner>=MEM.length?`<option value="${l.owner}" selected disabled>${mm(l.owner)} (নেই)</option>`:''}${MEM.map((m,i)=>`<option value="${i}"${l.owner===i?' selected':''}>${m}</option>`).join('')}</select></div>
  <div class="lc7"><small>${ago(l.ts)}</small>${l.nf&&l.st<4?`<small style="display:block;color:${l.nf<dayStart(Date.now())?'#b42318':'#8a5200'}">ফলো-আপ ${fdate(l.nf,false)}</small>`:''}</div></div>`}).join('')}
 ${rows.length?'':`<div class="empty">${ic('search')}<b>এই ফিল্টারে কোনো লিড নেই</b><span>ফিল্টার বদলে দেখুন, অথবা নতুন লিড যোগ করুন</span></div>`}</div>`;
}
let LROWS=[];
document.addEventListener('click',e=>{const b=e.target.closest('button,.lr');if(!b||e.target.closest('select'))return;
 if(b.classList.contains('lr')){openLead(+b.dataset.id);return}
 if(b.id==='lexp'){const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},rows=[['আইডি','তারিখ','বিজনেস','নাম','ফোন','ক্যাটাগরি','স্কোর','সোর্স','স্ট্যাটাস','অ্যাসাইন','পরের ফলো-আপ'],...LROWS.map(l=>[l.id,fdate(l.ts,false),l.biz,l.name,l.phone,l.cat!=null?O.cat[l.cat]:'',score(l).lv,srcOf(l),ST[l.st],l.owner!=null?mm(l.owner):'',l.nf?fdate(l.nf,false):''])];repDownload('LensLumino-leads.csv','text/csv;charset=utf-8','\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')).then(r=>{if(r){act('/exported',{what:'leads',count:LROWS.length});toast(bn(LROWS.length)+'টা লিড CSV ফাইলে ডাউনলোড হয়েছে')}else toast('ডাউনলোড হয়নি, আবার চেষ্টা করুন')});return}
 if(b.dataset.lst!=null){LF.st=b.dataset.lst;renderLeads()}
 if(b.id==='lnew')openLN();
 if(b.id==='limp')fm('ফাইল থেকে লিড আমদানি',[{id:'f',l:'Excel (.xlsx) বা CSV ফাইল',file:'.xlsx,.csv'}],(v,er)=>act('/leads/import',formOf({file:v.f}),er),j=>bn(j.added)+'টা লিড যোগ হয়েছে'+(j.duplicate?' · '+bn(j.duplicate)+'টা নম্বর আগে থেকেই ছিল':'')+(j.invalid?' · '+bn(j.invalid)+'টা সারিতে নাম বা নম্বর ঠিক নেই':''),'প্রথম সারিতে কলামের নাম থাকতে হবে: "নাম" আর "ফোন" লাগবেই, "বিজনেস", "লিংক" আর "নোট" ঐচ্ছিক। আগে থেকে থাকা নম্বর বাদ যাবে।');
});
document.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('.lr');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openLead(+r.dataset.id)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='ls-q'){LF.q=t.value;const p=t.selectionStart;renderLeads();const n=$('#ls-q');n.focus();n.setSelectionRange(p,p)}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='ls-src'){LF.src=t.value;renderLeads()}if(t.id==='ls-own'){LF.own=t.value;renderLeads()}if(t.id==='ls-sc'){LF.sc=t.value;renderLeads()}if(t.id==='ls-fu'){LF.fu=t.value;renderLeads()}
 if(t.dataset.asg)act('/leads/'+t.dataset.asg+'/assign',{owner:t.value===''?null:memId(+t.value)}).then(j=>{if(j)toast('অ্যাসাইন আপডেট হয়েছে');else renderLeads()})});

/* ---- manual lead add ---- */
let LN=null;
function openLN(){
 LN={name:'',phone:'',biz:'',link:'',cat:'',src:0,adb:'',age:'',sv:[],st:'0',own:'',note:''};drawLN()}
function drawLN(err){
 const o=(arr,v)=>arr.map((x,i)=>`<option value="${i}"${String(v)===String(i)?' selected':''}>${x}</option>`).join('');
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">সেলস ও কাস্টমার রিলেশনশিপ</div><h2 style="font-size:24px;margin:2px 0">নতুন লিড যোগ করুন</h2><div class="small">ফোন, WhatsApp বা রেফারেলে আসা কাস্টমারের তথ্য নিজে হাতে দিন</div></div>${MX}</div>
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
  ${ownSales()?`<div class="q"><label>সেলস মেম্বার</label><div class="inp" style="display:flex;align-items:center">${mm(ME.sales)} (আপনি)</div></div>`:`<div class="q"><label for="ln-own">সেলস মেম্বার</label><select class="inp" id="ln-own" data-ln="own"><option value="">পরে অ্যাসাইন করব</option>${o(MEM,LN.own)}</select></div>`}
 </div><div class="q"><label for="ln-note">প্রথম নোট (ঐচ্ছিক)</label><input class="inp" id="ln-note" data-ln="note" value="${esc(LN.note)}" placeholder="যেমন: WhatsApp-এ প্যাকেজ জানতে চেয়েছেন"></div></div>
 <div class="err" id="ln-err">${err||''}</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" data-lnsave="1">লিড সেভ করুন</button><button class="btn ghost" data-qx>বাতিল</button></div>`);
}
document.addEventListener('input',e=>{const t=e.target;if(!LN||t.dataset.ln==null)return;LN[t.dataset.ln]=t.value});
document.addEventListener('change',e=>{const t=e.target;if(!LN||t.dataset.ln==null)return;LN[t.dataset.ln]=t.value});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!LN)return;
 if(b.dataset.lnsv!=null){const i=+b.dataset.lnsv,k=LN.sv.indexOf(i);k<0?LN.sv.push(i):LN.sv.splice(k,1);b.classList.toggle('on')}
 if('lnsave' in b.dataset){
  if(!LN.name.trim())return drawLN('নাম লিখুন');
  if(!/^01\d{9}$/.test(LN.phone.replace(/[\s-]/g,'')))return drawLN('সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন');
  if(S.leads.some(l=>l.phone===LN.phone.replace(/[\s-]/g,''))&&!LN.dup){LN.dup=1;return drawLN('এই নম্বরে আগেই একটা লিড আছে। তবুও যোগ করতে আবার "লিড সেভ করুন" চাপুন')}
  const L=LN,n=x=>x===''?null:+x;busy(b,async()=>{const j=await act('/leads',{name:L.name.trim(),phone:L.phone,biz:L.biz.trim(),link:L.link.trim(),cat:n(L.cat),age:n(L.age),adb:n(L.adb),sv:L.sv,src:+L.src,st:+L.st,owner:L.own===''?null:memId(+L.own),note:L.note.trim()},$('#ln-err'));if(!j)return;
   closePay();LF={pre:'all',from:'',to:'',st:'all',src:'',own:'',sc:'',q:''};tab='leads';renderDash();toast('নতুন লিড যোগ হয়েছে। এখন কোটেশন বানানো যাবে')})}
});

const lst=(k,v)=>v==null?'':Array.isArray(v)?v.map(i=>O[k][i]).join(', '):O[k][v];
function openLead(id){
 const l=S.leads.find(x=>x.id===id);if(!l)return;cur=l;const s=score(l);
 const kv=rows=>`<dl class="kv">${rows.filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>`;
 $('#dp').innerHTML=`
  <div class="hd"><div><div class="small">লিড #${bn(l.id)} · ${fdate(l.ts)} · ${esc(srcOf(l))}</div><h2 style="font-size:28px;margin:4px 0">${esc(l.biz)}</h2><div>${esc(l.name)} · <a href="https://wa.me/88${esc(l.phone)}" target="_blank" rel="noopener">${esc(l.phone)}</a></div></div><button class="x" id="dx" aria-label="বন্ধ করুন">×</button></div>
  <div style="display:flex;gap:10px;align-items:center;margin-top:12px;flex-wrap:wrap"><span class="badge ${s.lv}">${s.lv} লিড</span><div class="score"><span>বাজেট +${bn(s.b)}</span><span>বিজনেসের বয়স +${bn(s.a)}</span><span>শুরুর গতি +${bn(s.s)}</span><span><b>মোট ${bn(s.t)} / ৮</b></span></div></div>
  <div class="ctl">
   <label>কল স্ট্যাটাস<select id="d-st">${ST.map((x,i)=>`<option value="${i}"${i===l.st?' selected':''}>${x}</option>`).join('')}</select></label>
   <label>পরের ফলো-আপ<input type="date" id="d-fu" value="${l.nf?ymd(new Date(l.nf)):''}"></label>
   ${l.st===5?`<label>হারানোর কারণ<select id="d-lr"><option value="">বেছে নিন</option>${LOSTR.map(x=>`<option${l.lr===x?' selected':''}>${x}</option>`).join('')}</select></label>`:''}
   <label>সেলস মেম্বার<select id="d-own"><option value="">অ্যাসাইন হয়নি</option>${l.owner>=MEM.length?`<option value="${l.owner}" selected disabled>${mm(l.owner)} (নেই)</option>`:''}${MEM.map((m,i)=>`<option value="${i}"${i===l.owner?' selected':''}>${m}</option>`).join('')}</select></label>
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
 const go=async(p,x,m)=>{const j=await act('/leads/'+l.id+'/'+p,x);openLead(l.id);if(j&&m)toast(m)};
 $('#d-st').onchange=e=>go('status',{st:+e.target.value},'স্ট্যাটাস আপডেট হয়েছে');
 $('#d-fu').onchange=e=>go('follow-up',{date:e.target.value||null},e.target.value?'ফলো-আপের তারিখ সেট হয়েছে':'ফলো-আপ সরানো হয়েছে');
 if($('#d-lr'))$('#d-lr').onchange=e=>e.target.value&&go('lost',{reason:e.target.value},'কারণ সেভ হয়েছে');
 $('#d-own').onchange=e=>go('assign',{owner:e.target.value===''?null:memId(+e.target.value)},'মেম্বার আপডেট হয়েছে');
 $('#d-nf').onsubmit=e=>{e.preventDefault();const x=$('#d-note').value.trim();if(x)busy(e.target.querySelector('button'),async()=>{if(await act('/leads/'+l.id+'/note',{x}))openLead(l.id)})};
}
function closeLead(){$('#drawer').classList.remove('open');document.body.style.overflow='';cur=null}
$('#drawer')?.addEventListener('click',e=>{if(e.target.id==='drawer')closeLead()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)closeLead()});

/* ---------- landing page, price list and company settings ---------- */
function renderSet(){
 $('#offers').innerHTML=OFFERS.map(o=>`<label class="opt${o.k===S.offer?' on':''}"><input type="radio" name="offer" value="${o.k}"${o.k===S.offer?' checked':''}><div><b>${o.n}</b><div class="small">${o.t}</div></div></label>`).join('')+`<a class="btn sm ghost" href="${URLS.landing}" target="_blank" rel="noopener" style="margin-top:6px">ল্যান্ডিং পেজে দেখুন</a>`;
 $$('input[name=offer]').forEach(r=>r.onchange=()=>act('/offer',{offer:r.value}).then(j=>j?toast('হেডলাইন বদলানো হয়েছে'):renderSet()));
 const base=URLS.landing.replace(/\/$/,'');
 $('#links').innerHTML=Object.keys(SRC).filter(k=>k!=='direct'&&k!=='manual').map(k=>`<div class="small">${esc(SRC[k])}</div><div class="linkrow"><code>${base}?src=${k}</code><button class="btn sm ghost" data-copy="${base}?src=${k}">কপি</button></div>`).join('')+`<div class="small">নতুন সোর্স (যেমন আরেকজন ইউটিউবার) হলে শুধু src বদলালেই হবে: ?src=youtuber2। প্রথম লিড এলে সোর্সটা এই তালিকায় চলে আসবে।</div>`;
 $$('[data-copy]').forEach(b=>b.onclick=()=>copy(b.dataset.copy,'লিংক কপি হয়েছে'));
 if(role!=='admin')return;
 const KN={post:'ডিজাইন (রেগুলার)',ad:'ডিজাইন (অ্যাড কপি)',motion:'মোশন গ্রাফিক্স',video:'ভিডিও / রিল',other:'অন্যান্য সার্ভিস'},row=s=>`<div class="srvr" style="display:grid;gap:8px;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1.4fr) auto;align-items:center;margin-bottom:8px"><input class="inp" value="${esc(s[0])}" aria-label="সার্ভিসের নাম"><input class="inp" inputmode="numeric" value="${s[1]}" aria-label="দাম"><select class="inp" aria-label="ধরন">${Object.entries(KN).map(([k,n])=>`<option value="${k}"${k===s[2]?' selected':''}>${n}</option>`).join('')}</select><button type="button" class="mxb sm" data-srvdel aria-label="মুছুন">×</button></div>`;
 $('#set-srv').hidden=$('#set-co').hidden=false;
 $('#set-srv').innerHTML=`<h3>সার্ভিস ও দামের তালিকা</h3><p class="small">কোটেশন বানানোর সময় এই দাম বসে। ধরন অনুযায়ী প্যাকেজ থেকে ডিজাইন বা ভিডিওর কাজ নিজে থেকে তৈরি হয়। আগের কোটেশনের দাম বদলাবে না।</p><div id="srvs">${S.services.map(row).join('')}</div><div class="err" id="srv-err"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="srv-ok">তালিকা সেভ করুন</button><button class="btn sm ghost" id="srv-add">+ সার্ভিস যোগ করুন</button></div>`;
 $('#srv-add').onclick=()=>$('#srvs').insertAdjacentHTML('beforeend',row(['','','other']));
 $('#srvs').onclick=e=>{const b=e.target.closest('[data-srvdel]');if(b)b.closest('.srvr').remove()};
 $('#srv-ok').onclick=e=>busy(e.target,async()=>{const L=$$('#srvs .srvr').map(r=>{const [n,p,k]=r.querySelectorAll('.inp');return [n.value.trim(),num(p.value),k.value]});if(await act('/services',{services:L},$('#srv-err')))toast('দামের তালিকা সেভ হয়েছে')});
 const C=S.company,F=[['phone','ফোন নম্বর (ইনভয়েসে দেখাবে)'],['whatsapp','WhatsApp নম্বর (সাইট ও পোর্টালের বাটন)'],['bkash','বিকাশ মার্চেন্ট নম্বর'],['nagad','নগদ মার্চেন্ট নম্বর'],['email','ইমেইল'],['address','ঠিকানা']];
 $('#set-co').innerHTML=`<h3>ব্যবসার নম্বর ও ঠিকানা</h3><p class="small">ইনভয়েস, কোটেশনের লিংক, পোর্টাল আর ওয়েবসাইটে এগুলোই দেখায়।</p>${F.map(([k,l])=>`<div class="q"><label for="co-${k}">${l}</label><input class="inp" id="co-${k}" value="${esc(C[k]||'')}"></div>`).join('')}<div class="err" id="co-err"></div><button class="btn sm" id="co-ok">সেভ করুন</button>`;
 $('#co-ok').onclick=e=>busy(e.target,async()=>{if(await act('/company',Object.fromEntries(F.map(([k])=>[k,$('#co-'+k).value.trim()])),$('#co-err')))toast('নম্বর ও ঠিকানা সেভ হয়েছে')});
}
