/* ---------- sales: quotation, invoice, clients ---------- */
const QST=['Draft','Sent','Confirmed','Cancelled'];
/* Closing the popup also drops whatever was being typed in it. */
function closePay(){closeModal()}
onModalClose=()=>{QD=null;LN=null};
const ICO={edit:'<path d="M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/>',eye:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2"/>',check:'<path d="M20 6L9 17l-5-5"/>',send:'<path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/>',doc:'<path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h5"/>',bell:'<path d="M18 8a6 6 0 10-12 0c0 7-3 8-3 8h18s-3-1-3-8M13.7 21a2 2 0 01-3.4 0"/>',cal:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',money:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',alert:'<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.9a2 2 0 00-3.4 0z"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICO[k]}</svg>`;
const ib=(attr,k,txt,pri)=>`<button class="ib${pri?' pri':''}" ${attr}>${ic(k)}<span>${txt}</span></button>`;
function kpiRow(a){return `<div class="kpis kpis2">${a.map(k=>`<div class="kpi" style="--kc:${k[2]}">${k[3]?`<span class="kic">${ic(k[3])}</span>`:''}<div class="v">${typeof k[0]==='number'?bn(k[0]):k[0]}</div><div class="l">${k[1]}</div></div>`).join('')}</div>`}
let QF={st:'all',pre:'all',from:'',to:'',s:''},IF={pre:'all',from:'',to:''};
const DPRE=[['all','All time'],['today','Today'],['week','Last 7 days'],['month','This month'],['last','Last month']];
function setPre(F,pre){F.pre=pre;const n=new Date(),y=n.getFullYear(),m=n.getMonth();
 if(pre==='all'){F.from='';F.to=''}if(pre==='today'){F.from=F.to=ymd(n)}if(pre==='week'){F.from=ymd(new Date(Date.now()-6*864e5));F.to=ymd(n)}
 if(pre==='month'){F.from=ymd(new Date(y,m,1));F.to=ymd(new Date(y,m+1,0))}if(pre==='last'){F.from=ymd(new Date(y,m-1,1));F.to=ymd(new Date(y,m,0))}}
const inR=(t,F)=>{if(!F.from&&!F.to)return true;if(!t)return false;const a=F.from?pymd(F.from):-Infinity,b=F.to?pymd(F.to)+864e5:Infinity;return t>=a&&t<b};
function dateBar(key,F){return `<div class="dbar"><span class="dbl">${ic('cal')}<span>Date</span></span><div class="dchips">${DPRE.map(x=>`<button class="${F.pre===x[0]?'on':''}" data-dp="${key}:${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="drng"><input type="date" class="inp" value="${F.from}" data-dfrom="${key}" aria-label="Start date"><span>to</span><input type="date" class="inp" value="${F.to}" data-dto="${key}" aria-label="End date"></div></div>`}
function renderQuo(){
 const A=myQ().slice().sort((a,b)=>b.ts-a.ts),cnt=k=>A.filter(q=>q.st===k).length,sq=QF.s.trim().toLowerCase();
 const Q=A.filter(q=>(QF.st==='all'||q.st===+QF.st)&&inR(q.ts,QF)&&(!sq||(qNo(q)+' '+leadOf(q.lid).biz+' '+leadOf(q.lid).name).toLowerCase().includes(sq)));
 const paid1=q=>S.sales.inv.some(v=>v.q===q.id&&v.k===1&&v.st===3);
 $('#t-quo').innerHTML=`<div class="dh"><div><div class="small">Sales &amp; CRM</div><h1>Quotations</h1><div class="small">When a client confirms, the client code and invoices are created automatically</div></div><button class="btn sm" id="qnew">+ New Quotation</button></div>
 ${kpiRow([[cnt(0),'Draft','#8a8f98','edit'],[cnt(1),'Sent, awaiting reply','#e8590c','clock'],[cnt(2),'Confirmed','#0f9f8f','check'],[tk(A.filter(q=>q.st===1).reduce((a,q)=>a+qTot(q),0)),'Total pending amount','#7b5cff','money']])}
 <div class="tbar"><div class="trow"><div class="dseg">${[['all','All'],['0','Draft'],['1','Sent'],['2','Confirmed']].map(x=>`<button data-qst="${x[0]}" class="${QF.st===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
  <label class="srch">${ic('search')}<input id="qs-s" value="${esc(QF.s)}" placeholder="Search client or quotation number" aria-label="Search"></label></div>${dateBar('q',QF)}
  <div class="tcount">${bn(Q.length)} quotations shown · Total ${tk(Q.reduce((a,q)=>a+qTot(q),0))}</div></div>
 <div class="rl"><div class="rlh"><span>Quotation</span><span>Client</span><span>Package</span><span>Total</span><span>Status</span><span></span></div>
 ${Q.map(q=>{const l=leadOf(q.lid),lock=q.st===2&&paid1(q);return `<div class="rr"><div class="rc1"><span class="dico">${ic('doc')}</span><div><button class="lnk" data-qv="${q.id}">${qNo(q)}</button><small>${fdate(q.ts,false)} · ${mm(q.by)}</small></div></div>
  <div class="rc2"><b>${esc(l.biz)}</b><small>${esc(l.name)}</small></div>
  <div class="rc3" title="${q.items.map(x=>esc(x.n)+' ×'+x.q).join(', ')}"><span class="ch2">${bn(q.items.length)} services</span><small>${q.items.slice(0,2).map(x=>esc(x.n.split(' ')[0])+' '+bn(x.q)).join(' · ')}${q.items.length>2?' …':''}</small></div>
  <div class="rc4"><b>${tk(qTot(q))}</b></div>
  <div class="rc5"><span class="sp s${q.st}">${QST[q.st]}</span></div>
  <div class="rc6">${q.st===0?ib(`data-qsend="${q.id}"`,'send','Send',1)+ib(`data-qed="${q.id}"`,'edit','Edit')
   :q.st===1?ib(`data-qacc="${q.id}"`,'check','Client confirmed',1)+ib(`data-qed="${q.id}"`,'edit','Edit')+ib(`data-qopen="${q.id}"`,'eye','Open link')+ib(`data-qsend="${q.id}"`,'send','Resend')
   :q.st===2?ib(`data-tab="inv"`,'doc','Invoice',0)+(lock?`<span class="lockn" title="The advance has been paid, so the quotation can no longer be changed. Edit the invoice if needed.">Editing locked</span>`:ib(`data-qed="${q.id}"`,'edit','Edit')):''}</div></div>`}).join('')}
 ${Q.length?'':`<div class="empty">${ic('search')}<b>No quotations match this filter</b><span>Try changing the date or status</span></div>`}</div>
 <p class="small" style="margin-top:10px">Admins can change the service and price list on the Settings page.</p>`;
}
function renderInv(){
 const qids=new Set(myQ().map(q=>q.id)),now=Date.now();
 const V0=S.sales.inv.filter(v=>qids.has(v.q)).sort((a,b)=>(b.ts||0)-(a.ts||0));
 const V=V0.filter(v=>inR(v.ts,IF));
 const od=v=>v.st>=0&&v.st<2&&v.due&&v.due<now;
 const ms=new Date();ms.setDate(1);ms.setHours(0,0,0,0);
 const F={all:V,ver:V.filter(v=>v.st===2),due:V.filter(od),paid:V.filter(v=>v.st===3),wait:V.filter(v=>v.st===-1)}[ivf];
 const lab=v=>v.st===-2?['Cancelled','s0']:v.st===-3?['Written off','s0']:v.st===-1?['Not sent','s0']:v.st===3?['Paid','s2']:v.st===2?['Pending verification','s1']:od(v)?['Overdue','s3']:v.st===1?['Viewed','s4']:['Sent','s4'];
 $('#t-inv').innerHTML=`<div class="dh"><div><div class="small">Sales &amp; CRM</div><h1>Invoices &amp; Payments</h1><div class="small">Installment invoices are generated automatically when a quotation is confirmed</div></div></div>
 ${kpiRow([[V0.filter(v=>v.st===2).length,'Pending verification (TrxID received)','#e8590c','check'],[tk(V0.filter(od).reduce((a,v)=>a+v.amt,0)),'Overdue','#d6336c','alert'],[tk(V0.filter(v=>v.st===3&&v.paid>=ms.getTime()).reduce((a,v)=>a+v.amt,0)),'Paid this month','#0f9f8f','money'],[V0.filter(v=>v.st===-1).length,'2nd installment, sent at 50% progress','#8a8f98','clock']])}
 <div class="tbar"><div class="trow"><div class="dseg" id="ivseg">${[['all','All'],['ver','Pending verification'],['due','Overdue'],['paid','Paid'],['wait','Not sent']].map(x=>`<button data-ivf="${x[0]}" class="${x[0]===ivf?'on':''}">${x[1]}</button>`).join('')}</div></div>${dateBar('i',IF)}<div class="tcount">${bn(F.length)} invoices shown · Total ${tk(F.reduce((a,v)=>a+v.amt,0))}</div></div>
 <div class="rl"><div class="rlh"><span>Invoice</span><span>Client</span><span>Installment</span><span>Amount</span><span>Status</span><span></span></div>
 ${F.map(v=>{const q=qOf(v.q),l=leadOf(q.lid),[t,c]=lab(v);return `<div class="rr"><div class="rc1"><span class="dico">${ic('doc')}</span><div><button class="lnk" data-iv="${v.id}">${iNo(v)}</button><small>${v.code} · ${v.k===1?'1st installment':'2nd installment'}</small></div></div>
  <div class="rc2"><b>${esc(l.biz)}</b><small>${v.due?'Due '+fdate(v.due,false):'Date set after sending'}</small></div>
  <div class="rc3"><span class="ch2">${v.k===1?'1st installment':'2nd installment'}</span><small>${v.k===1?'50% advance':'At 50% progress'}</small></div>
  <div class="rc4"><b>${tk(v.amt)}</b></div>
  <div class="rc5"><span class="sp ${c}">${t}</span>${v.st===2?`<small>${PM[v.pm||0]} · ${v.trx?esc(v.trx):v.shot?'Screenshot provided':'Entered manually'}</small>`:v.st===3?`<small>${fdate(v.paid)}</small>`:''}</div>
  <div class="rc6">${v.st<-1?ib(`data-iv="${v.id}"`,'doc','View'):v.st===-1?ib(`data-isend="${v.id}"`,'send','Send now',1)+ib(`data-ie="${v.id}"`,'edit','Edit')
   :v.st===2?ib(`data-iok="${v.id}"`,'check','Confirm payment',1)+ib(`data-iv="${v.id}"`,'doc','View')
   :v.st===3?ib(`data-irc="${v.id}"`,'doc','View receipt')
   :(od(v)?ib(`data-irem="${v.id}"`,'bell','Reminder',1):ib(`data-isend="${v.id}"`,'send','Resend'))+ib(`data-ie="${v.id}"`,'edit','Edit')+ib(`data-itrx="${v.id}"`,'check','TrxID received')}</div></div>`}).join('')}
 ${F.length?'':`<div class="empty">${ic('search')}<b>No invoices match this filter</b><span>Try changing the date or status</span></div>`}</div>
 <p class="small" style="margin-top:10px">Confirming a payment automatically adds the amount to the master account in Accounts, and the client can see the receipt in their link and portal.</p>`;
}
function renderCli(){
 const rows=S.sales.cl.slice().reverse().map(c=>{const q=qOf(c.q),l=leadOf(c.lid),vs=S.sales.inv.filter(v=>v.q===c.q),t=qTot(q),pd=vs.filter(v=>v.st===3).reduce((a,v)=>a+v.amt,0),left=vs.filter(v=>v.st>=-1&&v.st<3).reduce((a,v)=>a+v.amt,0),on=!!saleTs(q);return {id:c.id,name:l.biz,code:c.code,by:mm(c.by),t,pd,left,on,ask:c.ask,fb:c.fb,mine:!ownSales()||c.by===ME.sales||c.by==null,pct:on||q.cx?cliPct(c.code):0,q}});
 $('#t-cli').innerHTML=`<div class="dh"><div><div class="small">Sales &amp; CRM</div><h1>Clients &amp; Portal</h1><div class="small">Client portal activates once advance payment is confirmed${role==='sales'&&ME.portals?' · You have read-only access to all portals':''}</div></div></div>
 <div class="kpis kpis2">${[[bn(rows.length),'Total clients','#2955d7'],[bn(rows.filter(r=>r.on).length),'Portal active','#0f9f8f'],[bn(rows.filter(r=>!r.on&&!r.q.cx).length),'Awaiting advance','#e8590c'],[tk(rows.reduce((a,r)=>a+r.left,0)),'Total due','#d6336c']].map(k=>`<div class="kpi" style="--kc:${k[2]}"><div class="v">${k[0]}</div><div class="l">${k[1]}</div></div>`).join('')}</div>
 <div class="clg">${rows.map(r=>`<div class="panel clc"><div class="clh"><div class="cav">${esc(r.name).slice(0,1)}</div><div style="min-width:0"><b>${esc(r.name)}</b><div class="small">${r.code} · Sales: ${r.by}</div></div>${(()=>{const q=r.q,s=q&&q.cx?['late','Cancelled']:q&&q.lock?['late','Work locked']:q&&q.pl&&r.pd<r.t?['ok','Pay later · In progress']:r.on?['ok','Portal active']:['need','Booked · Awaiting advance'];return `<span class="pill ${s[0]}">${s[1]}</span>`})()}</div>
  <div class="clm"><div><span class="small">Package</span><b>${tk(r.t)}</b></div><div><span class="small">Paid</span><b>${tk(r.pd)}</b></div><div><span class="small">Due</span><b>${tk(r.left)}</b></div></div>
  <div class="hb" style="grid-template-columns:5em minmax(0,1fr) 3em;margin:10px 0 12px"><span class="small">Progress</span><div class="tr"><i style="width:${r.pct}%"></i></div><span class="n">${bn(r.pct)}%</span></div>
  ${r.ask?'<div class="lockbar" style="margin-bottom:10px"><div><b>Password reset requested</b><div>Send a new password using the button below</div></div></div>':''}${r.fb?`<p style="margin:0 0 8px"><span class="pill need">${bn(r.fb)} new feedback</span></p>`:''}
  ${r.on&&ME.portals?`<a class="btn sm" href="${URLS.portal}/view/${r.code}">View portal</a>`:''}${r.on&&r.mine?`<button class="btn sm ghost" data-cwel="${r.id}">Login details</button><button class="btn sm ${r.ask?'':'ghost'}" data-cpw="${r.id}">Reset &amp; send password</button>`:''}${r.on&&(r.pct>=90)?'<span class="pill need" style="margin-left:6px">Due for renewal</span>':''}
  ${role==='admin'&&!r.q.cx?`<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;border-top:1px dashed #d8dce6;padding-top:8px"><span class="small" style="width:100%">Admin / CEO / Founder only</span>${!r.on?`<button class="btn sm ghost" data-cpl="${r.q.id}">Pay later: start work first</button>`:''}${r.q.pl?`<button class="btn sm ghost" data-clk="${r.q.id}">${r.q.lock?'Unlock':'Lock work'}</button>`:''}<button class="btn sm ghost" data-ccx="${r.q.id}">Cancel / Refund</button></div>`:''}</div>`).join('')}${rows.length?'':`<div class="empty">${ic('search')}<b>No clients yet</b><span>Clients appear here once a quotation is confirmed</span></div>`}</div>`;
}
let QD=null;
function openQB(editId){
 const eq=editId?qOf(editId):null;
 const ls=eq?[leadOf(eq.lid)]:myLeads().filter(l=>l.st<=3);
 QD=eq?{ls,edit:eq.id,lid:eq.lid,items:eq.items.map(x=>({...x})),disc:eq.disc||0,dl:eq.dl||30}:{ls,lid:ls[0]?.id,items:[{n:SVCI[0][0],q:1,p:SVCI[0][1]}],disc:0,dl:30};
 const draw=()=>{const t=QD.items.reduce((a,x)=>a+x.q*x.p,0)-QD.disc,a=Math.round(t/2);
  qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">Sales</div><h2 style="font-size:24px;margin:2px 0">${eq?'Edit Quotation · '+qNo(eq):'New Quotation'}</h2></div>${MX}</div>
  <div class="q"><label for="qb-ls">Lead</label><div class="lpick"><input class="inp" id="qb-ls" role="combobox" aria-expanded="false" aria-controls="qb-ll" aria-autocomplete="list" autocomplete="off" placeholder="Search by business, name or phone number" value="${esc(lpLabel(QD.lid))}"${eq?' disabled':''}><ul class="lpl" id="qb-ll" role="listbox" hidden></ul></div>${ls.length?'':'<p class="small" style="margin:6px 0 0">No leads available for a quotation.</p>'}</div>
  <div class="ql" style="margin:12px 0 6px;font-weight:700">Package items</div>
  <div class="qbi">${QD.items.map((x,i)=>`<div class="qbr"><select class="inp" data-qi="${i}" data-f="n" aria-label="Service">${(SVCI.some(s=>s[0]===x.n)?SVCI:[[x.n],...SVCI]).map(s=>`<option${s[0]===x.n?' selected':''}>${esc(s[0])}</option>`).join('')}</select><input class="inp" type="number" min="1" value="${x.q}" data-qi="${i}" data-f="q" aria-label="Quantity"><input class="inp" type="number" min="0" step="100" value="${x.p}" data-qi="${i}" data-f="p" aria-label="Unit price"><b class="qbt">${tk(x.q*x.p)}</b><button class="mxb sm" data-qdel="${i}" aria-label="Remove">×</button></div>`).join('')}</div>
  <div class="qbh small"><span>Service</span><span>Qty</span><span>Unit price ৳</span></div>
  <button class="btn sm ghost" data-qadd style="margin-top:8px">+ Add item</button>
  <div class="q" style="margin-top:12px"><label for="qb-d">Discount (৳)</label><input class="inp" id="qb-d" type="number" min="0" step="100" value="${QD.disc}"></div>
  <div class="q"><label for="qb-dl">Delivery time <span class="hint">(days after advance payment)</span></label><input class="inp" id="qb-dl" type="number" min="1" value="${QD.dl}"></div>
  ${(()=>{const e=capETA(QD.items);return `<div class="gcard" style="margin:-4px 0 12px;padding:10px 12px"><b class="small">Estimated first delivery based on team workload (info only)</b><div class="small">Graphic design team: ${e.d?fdate(e.d,false)+' ('+bn(e.dB)+' queued)':'No design in this package'}</div><div class="small">Video editing team: ${e.v?fdate(e.v,false)+' ('+bn(e.vB)+' videos in progress)':'No video in this package'}</div><div class="small">Fridays are excluded. You decide which date to give the client.</div></div>`})()}
  <div class="qbsum"><div><span>Total</span><b>${tk(t)}</b></div><div class="small"><span>1st installment (50% advance)</span><span>${tk(a)}</span></div><div class="small"><span>2nd installment (at 50% progress)</span><span>${tk(t-a)}</span></div></div>
  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${eq&&eq.st===2?`<button class="btn" data-qsave="0">Update</button>`:`<button class="btn" data-qsave="1">${eq?'Update &amp; resend':'Save &amp; send via WhatsApp'}</button><button class="btn ghost" data-qsave="0">${eq?'Save only':'Save as draft'}</button>`}</div>${eq&&eq.st===2?'<p class="small" style="margin-top:8px">This quotation is already confirmed. Updating it automatically adjusts the remaining invoice amounts to the new total, and the client link will show the update too.</p>':''}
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
 ul.innerHTML=lpHits.length?lpHits.map((l,i)=>`<li role="option" id="lp-${l.id}" data-lp="${l.id}" aria-selected="${i===0}" class="${i===0?'on':''}${l.id===QD.lid?' cur':''}"><b>${esc(l.biz)}</b><span>${esc(l.name)} · ${esc(l.phone)}</span><i class="sp ${ST_CL[l.st]}">${ST[l.st]}</i></li>`).join(''):'<li class="none">No matching leads</li>';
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
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px"><div><div class="small">Client view</div><h2 style="font-size:22px;margin:2px 0">Quotation ${qNo(q)}</h2></div>${MX}</div>
 <div class="doc"><div class="doch"><b>LensLumino</b><span class="small">${fdate(q.ts,false)}</span></div><div class="small">To: <b>${esc(l.biz)}</b> · ${esc(l.name)}</div>
 <table><tr><th>Service</th><th>Qty</th><th>Amount</th></tr>${q.items.map(x=>`<tr><td>${esc(x.n)}</td><td>${bn(x.q)}</td><td>${tk(x.q*x.p)}</td></tr>`).join('')}${q.disc?`<tr><td>Discount</td><td></td><td>-${tk(q.disc)}</td></tr>`:''}<tr class="tot"><td>Total</td><td></td><td>${tk(t)}</td></tr></table>
 <div class="small">Payment: 1st installment (advance) ${tk(a)}, 2nd installment at 50% progress ${tk(t-a)}</div><div class="small">Delivery: within ${bn(q.dl||30)} days of advance payment</div></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px">${q.st<2?`<button class="btn" data-qacc="${q.id}">Client confirmed</button>`:''}<button class="btn ghost" data-qopen="${q.id}">Open link</button><button class="btn ghost" data-qlink="${q.id}">Copy link</button></div>`)}
function salesInvObj(v){const q=qOf(v.q),l=leadOf(q.lid),all=S.sales.inv.filter(x=>x.q===q.id).sort((a,b)=>a.k-b.k);
 return invObj({code:v.code,biz:l.biz,name:l.name,phone:l.phone,qno:qNo(q),by:mm(q.by),items:q.items,disc:q.disc,dl:q.dl,start:saleTs(q)},all,v,false,true)}
function iDoc(v){
 qModal(`<div class="noprint" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:12px"><div><div class="small">Team view · The client sees exactly this invoice</div><h2 style="font-size:20px;margin:2px 0">${iNo(v)}</h2></div>${MX}</div>
 ${invHTML(salesInvObj(v))}
 <div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-iprint>Download PDF / Print</button><button class="btn ghost" data-ishare="${v.id}">Send via WhatsApp</button>${v.st===2?`<button class="btn ghost" data-iok="${v.id}">Confirm payment</button>`:''}</div>`);
 $('#mbox').classList.add('invm');
}
function openIE(id){const v=S.sales.inv.find(x=>x.id===id),q=qOf(v.q),t=qTot(q),o=S.sales.inv.find(x=>x.q===v.q&&x.k!==v.k),d=v.due?new Date(v.due):null,ymd2=d?d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'):'';
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">Sales · ${esc(leadOf(q.lid).biz)}</div><h2 style="font-size:22px;margin:2px 0">Edit Invoice · ${iNo(v)}</h2></div>${MX}</div>
 <div class="gcard" style="margin-top:12px"><div class="ql" style="font-weight:700">${v.k===1?'1st installment · Advance':'2nd installment · At 50% progress'}</div><div class="small">Package total ${tk(t)} · Other installment ${o?tk(o.amt)+(o.st===3?' (paid)':''):''}</div>
 <div class="q" style="margin-top:12px"><label for="ie-a">Installment amount (৳)</label><input class="inp" id="ie-a" type="number" min="0" step="100" value="${v.amt}"></div>
 <div class="q"><label for="ie-d">Due date</label><input class="inp" id="ie-d" type="date" value="${ymd2}"></div>
 <div class="q"><label for="ie-n">Note (visible to client, optional)</label><input class="inp" id="ie-n" value="${esc(v.note||'')}" placeholder="e.g. Due date extended as discussed"></div>
 <div class="err" id="ie-err"></div><p class="small">Changing one installment amount automatically adjusts the other unpaid installment so the package total stays the same. To change package items, edit the quotation.</p></div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn" data-iesave="${v.id}">Save</button><button class="btn ghost" data-qx>Cancel</button></div>`)}
async function acceptQ(id){const j=await act('/quotations/'+id+'/confirm');if(j){closePay();toast(`Booked: client code ${j.code}. Now send the advance invoice; the sale counts once payment arrives`)}}
const copy=async(x,m)=>{try{await navigator.clipboard.writeText(x);toast(m)}catch(e){prompt('Copy from here',x)}};
async function saveQ(b,send){const D=QD,er=$('#qb-err');if(!D.lid){er.textContent='Select a lead first';return}if(!D.items.length){er.textContent='Add at least one item';return}
 const j=await act('/quotations'+(D.edit?'/'+D.edit:''),{lid:D.lid,items:D.items.map(x=>({n:x.n,q:x.q,p:x.p})),disc:D.disc,dl:D.dl},er);if(!j)return;
 closePay();tab='quo';renderDash();const q=qOf(j.id);if(send)openFlow(q.id);else toast(q.st===2?'Quotation updated; remaining invoice amounts adjusted':D.edit?'Quotation updated':'Draft saved')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,V=id=>S.sales.inv.find(v=>v.id===+id);
 if(b.id==='qnew'){if(S.leads.some(l=>l.st<=3))openQB();else toast('Add a lead first')}
 if('qadd' in d){const s=SVCI[1]||SVCI[0];QD.items.push({n:s[0],q:1,p:s[1]});QD.draw()}
 if(d.qdel){QD.items.splice(+d.qdel,1);QD.draw()}
 if(d.qsave&&QD)busy(b,()=>saveQ(b,+d.qsave));
 if(d.qsend)openFlow(+d.qsend);
 if(d.qflow)busy(b,async()=>{const j=await actWA('/quotations/'+d.qflow+'/send',{msg:$('#cf-txt').value},$('#cf-err'));if(j){closePay();toast('WhatsApp opened. Press "Send" there. The booking appears here once the client confirms from the link')}});
 if(d.qopen)window.open(qOf(+d.qopen).url,'_blank','noopener');
 if(d.qlink)copy(qOf(+d.qlink).url,'Quotation link copied');
 if(d.qed)openQB(+d.qed);
 if(d.ie)openIE(+d.ie);
 if(d.iesave)busy(b,async()=>{const v=V(d.iesave),j=await act('/invoices/'+v.id,{amt:Math.round(+$('#ie-a').value||0),due:$('#ie-d').value||null,note:$('#ie-n').value.trim()},$('#ie-err'));if(j){closePay();toast(iNo(v)+' updated. The client link shows it too')}});
 if(d.qacc)busy(b,()=>acceptQ(+d.qacc));
 if(d.qv)qDoc(qOf(+d.qv));
 if(d.iv)iDoc(V(d.iv));
 if(d.ivf){ivf=d.ivf;renderInv()}
 if(d.qst){QF.st=d.qst;renderQuo()}
 if(d.dp){const [k,pr]=d.dp.split(':'),F={q:QF,i:IF,l:LF}[k];setPre(F,pr);({q:renderQuo,i:renderInv,l:renderLeads})[k]()}
 if(d.isend||d.ishare)busy(b,async()=>{const j=await actWA('/invoices/'+(d.isend||d.ishare)+'/send');if(j)toast('WhatsApp opened. Press "Send" there. It also appears in the portal Payments tab')});
 if(d.irem)busy(b,async()=>{const j=await actWA('/invoices/'+d.irem+'/remind');if(j)toast('Reminder ready in WhatsApp. Press "Send"')});
 if(d.itrx){const v=V(d.itrx);fm('Payment details: '+iNo(v),[{id:'pm',l:'Payment method',o:PM.map((x,i)=>[i,x]),v:0},{id:'t',l:'TrxID / Reference (required for bKash and Nagad)',p:'e.g. 8N7A2KQ9'}],(x,er)=>act('/invoices/'+v.id+'/record',{pm:+x.pm,trx:x.t},er),'Moved to "Pending verification". Check the amount, then press "Confirm payment"','Record it here when the client reports a payment by phone or inbox. Amount: '+tk(v.amt)+'.')}
 if(d.iok)busy(b,async()=>{const v=V(d.iok),j=await act('/invoices/'+v.id+'/confirm');if(!j)return;
  if(v.k===1)await openWelcome(S.sales.cl.find(c=>c.code===v.code).id,true);else if($('#modal').classList.contains('open'))iDoc(V(v.id));
  toast(tk(v.amt)+' added to the master account'+(j.made?'. Tasks created: '+j.made:''))});
 if(d.irc)iDoc(V(d.irc));
 if(d.cwel)busy(b,()=>openWelcome(+d.cwel));
 if(d.cpw)busy(b,()=>openWelcome(+d.cpw,false,true));
});

/* ---------- portal login details ---------- */
async function openWelcome(id,fresh,reset){const j=await act('/clients/'+id+(reset?'/reset':'/welcome'));if(!j)return;const a=j.login,row=(l,v)=>`<div class="glr" style="grid-template-columns:1fr auto"><span class="small">${l}</span><b>${v}</b></div>`;
 if(reset)toast('New password created. The old password no longer works');
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px"><div>${fresh?'<span class="pill ok">Payment confirmed</span>':''}<h2 style="font-size:24px;margin:8px 0 0">${fresh?'Client portal active, login details created':'Client login details'}</h2></div>${MX}</div>
 <div class="welg"><div>
  <div class="gl">${row('Client code (User ID)',a.code)+row('Login phone number',esc(a.phone))+row(a.password?'Temporary password':'Password',a.password||'Set by the client')}</div>
  <p class="small" style="margin-top:12px">${a.password?'The client sets their own password at first login. After that, this is no longer shown.':'If the client forgets the password, reset it and send a new temporary password.'}</p>
  <div style="display:flex;gap:8px;flex-wrap:wrap"><a class="btn" href="${esc(a.whatsapp)}" target="_blank" rel="noopener">Send via WhatsApp</a><button class="btn ghost" id="wl-copy">Copy message</button><button class="btn ghost" data-cpw="${a.id}">Reset password</button></div>
 </div><div><div class="small" style="margin-bottom:6px">What the client receives on WhatsApp</div><div class="waph"><div class="wah"><b>LensLumino</b></div><div class="wab"><div class="wamsg">${esc(a.message).replace(/\n/g,'<br>')}</div></div></div></div></div>`);
 $('#wl-copy').onclick=()=>copy(a.message,'Message copied. Paste it in WhatsApp and send')}

/* Cancel reasons: [stored value, label]. The stored value stays as before so existing reports keep matching. */
const CXR=[['ক্লায়েন্ট কাজ বন্ধ করতে চান','Client wants to stop'],['পেমেন্ট দিচ্ছেন না','Not paying'],['সার্ভিসে সন্তুষ্ট নন','Not satisfied with the service'],['বিজনেস বন্ধ','Business closed'],['অন্যান্য','Other']];
document.addEventListener('click',e=>{const b=e.target.closest('[data-cpl],[data-clk],[data-ccx]');if(!b)return;const d=b.dataset,q=qOf(+(d.cpl||d.clk||d.ccx)),l=leadOf(q.lid);
 if(d.cpl)ask('Work for '+l.biz+' will start now without an advance; the invoice is due in 30 days. Proceed?',{ok:'Yes, start'}).then(y=>y&&busy(b,async()=>{const j=await act('/quotations/'+q.id+'/pay-later');if(j)toast('Work started (invoice due in 30 days)'+(j.made?' · '+j.made:''))}));
 if(d.clk)busy(b,async()=>{if(await act('/quotations/'+q.id+'/lock'))toast(qOf(q.id).lock?'Work locked. It unlocks automatically when payment arrives':'Unlocked')});
 if(d.ccx){const pd=S.sales.inv.filter(v=>v.q===q.id&&v.st===3).reduce((a,v)=>a+v.amt,0);
  fm('Cancel / Refund: '+esc(l.biz),[{id:'w',l:'Reason',o:CXR,v:CXR[0][0]},{id:'r',l:'Refund amount (paid so far: '+tk(pd)+')',n:1,z:1,v:0}],(v,er)=>act('/quotations/'+q.id+'/cancel',{why:v.w,refund:v.r},er),'Client cancelled','Remaining invoices will be cancelled and the client portal will be closed. Unreceived amounts will show as write-offs in reports.')}
});
/* ---------- the WhatsApp message that carries the quotation link ---------- */
function waText(q){const l=leadOf(q.lid),t=qTot(q),a=Math.round(t/2);
 return `আসসালামু আলাইকুম, ${l.name}।\nLensLumino-এর সাথে কথা বলার জন্য ধন্যবাদ। আলোচনা অনুযায়ী ${l.biz}-এর জন্য কোটেশন তৈরি করেছি:\n\n${q.items.map(x=>`• ${x.n}: ${bn(x.q)}টি`).join('\n')}\n\nমোট: ${tk(t)}\nঅ্যাডভান্স (৫০%): ${tk(a)}\n\nবিস্তারিত দেখে কনফার্ম করতে নিচের লিংকে ক্লিক করুন:\n${q.url}\n\n${q.by!=null?mm(q.by)+', ':''}LensLumino`}
function openFlow(id){const q=qOf(id),l=leadOf(q.lid);
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">${esc(l.name)} · ${esc(l.phone)}</div><h2 style="font-size:22px;margin:2px 0">${qNo(q)} · ${esc(l.biz)}</h2></div>${MX}</div>
 <p class="small" style="margin-top:8px">This message was generated automatically; edit it if needed. Pressing "Send" opens your own WhatsApp with the message filled in. The client opens the link to confirm the quotation, then submits the advance TrxID there.</p>
 <textarea class="inp" id="cf-txt" rows="14" aria-label="Message">${esc(waText(q))}</textarea><div class="err" id="cf-err" role="alert"></div>
 <button class="btn" style="width:100%;margin-top:10px" data-qflow="${q.id}">Send via WhatsApp</button>`)}
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;if(!d.dfrom&&!d.dto)return;const k=d.dfrom||d.dto,F={q:QF,i:IF,l:LF}[k];if(d.dfrom)F.from=t.value;else F.to=t.value;F.pre='';({q:renderQuo,i:renderInv,l:renderLeads})[k]()});
document.addEventListener('input',e=>{if(e.target.id!=='qs-s')return;QF.s=e.target.value;const p=e.target.selectionStart;renderQuo();const n=$('#qs-s');n.focus();n.setSelectionRange(p,p)});
document.addEventListener('input',e=>{const t=e.target;if(!QD||!$('#modal').contains(t))return;
 if(t.id==='qb-ls')return;
 if(t.id==='qb-dl'){QD.dl=Math.max(1,+t.value||30);return}
 if(t.id==='qb-d'){QD.disc=Math.max(0,+t.value||0);QD.draw();$('#qb-d').focus();return}
 if(t.dataset.qi!=null){const x=QD.items[+t.dataset.qi],f=t.dataset.f;if(f==='n'){const s=SVCI.find(s=>s[0]===t.value);x.n=t.value;if(s)x.p=s[1];delete x.k;QD.draw()}else{x[f]=Math.max(f==='q'?1:0,+t.value||0);const row=t.closest('.qbr');row.querySelector('.qbt').textContent=tk(x.q*x.p);const tt=QD.items.reduce((a,y)=>a+y.q*y.p,0)-QD.disc,a=Math.round(tt/2);const sm=$('.qbsum');sm.innerHTML=`<div><span>Total</span><b>${tk(tt)}</b></div><div class="small"><span>1st installment (50% advance)</span><span>${tk(a)}</span></div><div class="small"><span>2nd installment (at 50% progress)</span><span>${tk(tt-a)}</span></div>`}}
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
   <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm ghost" id="lexp">Export (CSV)</button><button class="btn sm ghost" id="limp">Import from file</button><button class="btn sm" id="lnew">+ Add New Lead</button></div></div>
 ${kpiRow([[A.length,'Total leads','#2955d7','search'],[A.filter(l=>l.ts>=today).length,'New today','#7b5cff','cal'],[cnt(0),'To call','#e8590c','clock'],[A.filter(l=>score(l).lv==='Hot').length,'Hot leads','#d6336c','alert'],[cnt(4),'Sold','#0f9f8f','check']])}
 <div class="tbar"><div class="trow"><div class="dseg lseg">${[['all','All',A.length],...ST.map((x,i)=>[String(i),x,cnt(i)])].map(x=>`<button data-lst="${x[0]}" class="${LF.st===x[0]?'on':''}">${x[1]}<i>${bn(x[2])}</i></button>`).join('')}</div></div>
  <div class="trow"><label class="srch">${ic('search')}<input id="ls-q" value="${esc(LF.q)}" placeholder="Search by name, page or number" aria-label="Search"></label>
   <div class="sls">${sel('ls-src',[['','All sources'],...Object.keys(SRC).map(k=>[k,esc(SRC[k].split(' (')[0])])],LF.src)}${sel('ls-own',[['','All members'],...S.team.sales.n.map((m,i)=>[i,m]),['none','Unassigned']],LF.own)}${sel('ls-fu',[['','All follow-ups'],['today','Today &amp; missed follow-ups']],LF.fu||'')}${sel('ls-sc',[['','All scores'],['Hot','Hot'],['Warm','Warm'],['Cold','Cold']],LF.sc)}</div></div>
  ${dateBar('l',LF)}<div class="tcount">${bn(rows.length)} leads shown</div></div>
 <div class="rl lrl"><div class="rlh lrh"><span>Lead</span><span>Category</span><span>Score</span><span>Source</span><span>Status</span><span>Assigned</span><span>Time</span></div>
 ${rows.map(l=>{const sc=score(l),nm=esc(l.name||'?'),col=AVC[l.id%AVC.length];return `<div class="rr lr" data-id="${l.id}" tabindex="0" role="button" aria-label="Open profile: ${nm}">
  <div class="lc1"><span class="av" style="background:${col}">${nm.slice(0,1)}</span><div style="min-width:0"><b>${nm}</b><small>${esc(l.biz)}${PH[l.phone]>1?' <span class="pill need" style="font-size:11px">More leads on this number</span>':''}</small></div></div>
  <div class="lc2">${l.cat!=null?`<span class="ch2">${O.cat[l.cat]}</span>`:'<small>Not given</small>'}</div>
  <div class="lc3"><span class="badge ${sc.lv}">${sc.lv}</span></div>
  <div class="lc4"><span class="srcp${l.src==='manual'?' man':''}">${esc(srcOf(l))}</span></div>
  <div class="lc5"><span class="sp ${ST_CL[l.st]}">${ST[l.st]}</span></div>
  <div class="lc6"><select class="sl asg" data-asg="${l.id}" aria-label="Assign sales member"><option value="">Assign</option>${l.owner>=MEM.length?`<option value="${l.owner}" selected disabled>${mm(l.owner)} (removed)</option>`:''}${MEM.map((m,i)=>`<option value="${i}"${l.owner===i?' selected':''}>${m}</option>`).join('')}</select></div>
  <div class="lc7"><small>${ago(l.ts)}</small>${l.nf&&l.st<4?`<small style="display:block;color:${l.nf<dayStart(Date.now())?'#b42318':'#8a5200'}">Follow-up ${fdate(l.nf,false)}</small>`:''}</div></div>`}).join('')}
 ${rows.length?'':`<div class="empty">${ic('search')}<b>No leads match this filter</b><span>Try changing the filters, or add a new lead</span></div>`}</div>`;
}
let LROWS=[];
document.addEventListener('click',e=>{const b=e.target.closest('button,.lr');if(!b||e.target.closest('select'))return;
 if(b.classList.contains('lr')){openLead(+b.dataset.id);return}
 if(b.id==='lexp'){const q=v=>{v=String(v??'');if(/^[=+\-@]/.test(v))v="'"+v;return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v},rows=[['ID','Date','Business','Name','Phone','Category','Score','Source','Status','Assigned','Next follow-up'],...LROWS.map(l=>[l.id,fdate(l.ts,false),l.biz,l.name,l.phone,l.cat!=null?O.cat[l.cat]:'',score(l).lv,srcOf(l),ST[l.st],l.owner!=null?mm(l.owner):'',l.nf?fdate(l.nf,false):''])];repDownload('LensLumino-leads.csv','text/csv;charset=utf-8','\ufeff'+rows.map(r=>r.map(q).join(',')).join('\n')).then(r=>{if(r){act('/exported',{what:'leads',count:LROWS.length});toast(bn(LROWS.length)+' leads downloaded as CSV')}else toast('Download failed, please try again')});return}
 if(b.dataset.lst!=null){LF.st=b.dataset.lst;renderLeads()}
 if(b.id==='lnew')openLN();
 if(b.id==='limp')fm('Import leads from file',[{id:'f',l:'Excel (.xlsx) or CSV file',file:'.xlsx,.csv'}],(v,er)=>act('/leads/import',formOf({file:v.f}),er),j=>bn(j.added)+' leads added'+(j.duplicate?' · '+bn(j.duplicate)+' numbers already existed':'')+(j.invalid?' · '+bn(j.invalid)+' rows with an invalid name or number':''),'The first row must contain column names: "Name" and "Phone" are required; "Business", "Link" and "Note" are optional. Numbers that already exist are skipped.');
});
document.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('.lr');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openLead(+r.dataset.id)}});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='ls-q'){LF.q=t.value;const p=t.selectionStart;renderLeads();const n=$('#ls-q');n.focus();n.setSelectionRange(p,p)}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='ls-src'){LF.src=t.value;renderLeads()}if(t.id==='ls-own'){LF.own=t.value;renderLeads()}if(t.id==='ls-sc'){LF.sc=t.value;renderLeads()}if(t.id==='ls-fu'){LF.fu=t.value;renderLeads()}
 if(t.dataset.asg)act('/leads/'+t.dataset.asg+'/assign',{owner:t.value===''?null:memId(+t.value)}).then(j=>{if(j)toast('Assignment updated');else renderLeads()})});

/* ---- manual lead add ---- */
let LN=null;
function openLN(){
 LN={name:'',phone:'',biz:'',link:'',cat:'',src:0,adb:'',age:'',sv:[],st:'0',own:'',note:''};drawLN()}
function drawLN(err){
 const o=(arr,v)=>arr.map((x,i)=>`<option value="${i}"${String(v)===String(i)?' selected':''}>${x}</option>`).join('');
 qModal(`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">Sales &amp; CRM</div><h2 style="font-size:24px;margin:2px 0">Add New Lead</h2><div class="small">Manually enter customers who came via phone, WhatsApp or referral</div></div>${MX}</div>
 <div class="gcard" style="margin-top:12px"><div class="lnh">Customer</div><div class="lng">
  <div class="q"><label for="ln-name">Name *</label><input class="inp" id="ln-name" data-ln="name" value="${esc(LN.name)}" autocomplete="off"></div>
  <div class="q"><label for="ln-phone">Mobile number *</label><input class="inp" id="ln-phone" data-ln="phone" inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(LN.phone)}"></div>
  <div class="q"><label for="ln-biz">Business / Page name</label><input class="inp" id="ln-biz" data-ln="biz" value="${esc(LN.biz)}"></div>
  <div class="q"><label for="ln-link">Page or website link</label><input class="inp" id="ln-link" data-ln="link" value="${esc(LN.link)}"></div>
  <div class="q"><label for="ln-cat">Category</label><select class="inp" id="ln-cat" data-ln="cat"><option value="">Select</option>${o(O.cat,LN.cat)}</select></div>
  <div class="q"><label for="ln-age">Business age</label><select class="inp" id="ln-age" data-ln="age"><option value="">Unknown</option>${o(O.age.slice(0,5),LN.age)}</select></div>
  <div class="q"><label for="ln-adb">Monthly ad spend</label><select class="inp" id="ln-adb" data-ln="adb"><option value="">Unknown</option>${o(O.adb,LN.adb)}</select></div>
 </div>
 <div class="q"><div class="ql" style="font-weight:600;margin-bottom:6px">Interested services</div><div class="lnchips">${O.sv.map((x,i)=>`<button type="button" data-lnsv="${i}" class="${LN.sv.includes(i)?'on':''}">${x}</button>`).join('')}</div></div></div>
 <div class="gcard" style="margin-top:12px"><div class="lnh">Lead details</div><div class="lng">
  <div class="q"><label for="ln-src">Source</label><select class="inp" id="ln-src" data-ln="src">${o(MSRC,LN.src)}</select></div>
  <div class="q"><label for="ln-st">Initial status</label><select class="inp" id="ln-st" data-ln="st">${o(ST.slice(0,4),LN.st)}</select></div>
  ${ownSales()?`<div class="q"><label>Sales member</label><div class="inp" style="display:flex;align-items:center">${mm(ME.sales)} (you)</div></div>`:`<div class="q"><label for="ln-own">Sales member</label><select class="inp" id="ln-own" data-ln="own"><option value="">Assign later</option>${o(MEM,LN.own)}</select></div>`}
 </div><div class="q"><label for="ln-note">First note (optional)</label><input class="inp" id="ln-note" data-ln="note" value="${esc(LN.note)}" placeholder="e.g. Asked about packages on WhatsApp"></div></div>
 <div class="err" id="ln-err">${err||''}</div>
 <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn" data-lnsave="1">Save Lead</button><button class="btn ghost" data-qx>Cancel</button></div>`);
}
document.addEventListener('input',e=>{const t=e.target;if(!LN||t.dataset.ln==null)return;LN[t.dataset.ln]=t.value});
document.addEventListener('change',e=>{const t=e.target;if(!LN||t.dataset.ln==null)return;LN[t.dataset.ln]=t.value});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!LN)return;
 if(b.dataset.lnsv!=null){const i=+b.dataset.lnsv,k=LN.sv.indexOf(i);k<0?LN.sv.push(i):LN.sv.splice(k,1);b.classList.toggle('on')}
 if('lnsave' in b.dataset){
  if(!LN.name.trim())return drawLN('Enter a name');
  if(!/^01\d{9}$/.test(LN.phone.replace(/[\s-]/g,'')))return drawLN('Enter a valid 11-digit mobile number');
  if(S.leads.some(l=>l.phone===LN.phone.replace(/[\s-]/g,''))&&!LN.dup){LN.dup=1;return drawLN('A lead with this number already exists. Press "Save Lead" again to add it anyway')}
  const L=LN,n=x=>x===''?null:+x;busy(b,async()=>{const j=await act('/leads',{name:L.name.trim(),phone:L.phone,biz:L.biz.trim(),link:L.link.trim(),cat:n(L.cat),age:n(L.age),adb:n(L.adb),sv:L.sv,src:+L.src,st:+L.st,owner:L.own===''?null:memId(+L.own),note:L.note.trim()},$('#ln-err'));if(!j)return;
   closePay();LF={pre:'all',from:'',to:'',st:'all',src:'',own:'',sc:'',q:''};tab='leads';renderDash();toast('New lead added. You can now create a quotation')})}
});

const lst=(k,v)=>v==null?'':Array.isArray(v)?v.map(i=>O[k][i]).join(', '):O[k][v];
function openLead(id){
 const l=S.leads.find(x=>x.id===id);if(!l)return;cur=l;const s=score(l);
 const kv=rows=>`<dl class="kv">${rows.filter(r=>r[1]).map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl>`;
 $('#dp').innerHTML=`
  <div class="hd"><div><div class="small">Lead #${bn(l.id)} · ${fdate(l.ts)} · ${esc(srcOf(l))}</div><h2 style="font-size:28px;margin:4px 0">${esc(l.biz)}</h2><div>${esc(l.name)} · <a href="https://wa.me/88${esc(l.phone)}" target="_blank" rel="noopener">${esc(l.phone)}</a></div></div><button class="x" id="dx" aria-label="Close">×</button></div>
  <div style="display:flex;gap:10px;align-items:center;margin-top:12px;flex-wrap:wrap"><span class="badge ${s.lv}">${s.lv} lead</span><div class="score"><span>Budget +${bn(s.b)}</span><span>Business age +${bn(s.a)}</span><span>Urgency +${bn(s.s)}</span><span><b>Total ${bn(s.t)} / 8</b></span></div></div>
  <div class="ctl">
   <label>Call status<select id="d-st">${ST.map((x,i)=>`<option value="${i}"${i===l.st?' selected':''}>${x}</option>`).join('')}</select></label>
   <label>Next follow-up<input type="date" id="d-fu" value="${l.nf?ymd(new Date(l.nf)):''}"></label>
   ${l.st===5?`<label>Lost reason<select id="d-lr"><option value="">Select</option>${LOSTR.map(x=>`<option${l.lr===x?' selected':''}>${x}</option>`).join('')}</select></label>`:''}
   <label>Sales member<select id="d-own"><option value="">Unassigned</option>${l.owner>=MEM.length?`<option value="${l.owner}" selected disabled>${mm(l.owner)} (removed)</option>`:''}${MEM.map((m,i)=>`<option value="${i}"${i===l.owner?' selected':''}>${m}</option>`).join('')}</select></label>
  </div>
  ${(()=>{const D=S.leads.filter(x=>x.phone===l.phone&&x.id!==l.id);return D.length?`<div class="lockbar" style="margin-top:12px"><div><b>${bn(D.length)} more lead(s) on this number</b><div>${D.map(x=>'#'+bn(x.id)+' '+esc(x.biz)+' ('+ST[x.st]+')').join(', ')}</div></div></div>`:''})()}
  <div class="sec"><h4>Business profile</h4>${kv([['Category',O.cat[l.cat]],[SQL[l.cat]||'',SQO[l.cat]&&l.sq&&l.sq.length?l.sq.map(i=>SQO[l.cat][i]).join(', '):''],['Monthly new inquiries',l.vol!=null?O.vol[l.vol]:''],['Customer sources',l.lsr&&l.lsr.length?l.lsr.map(i=>O.lsr[i]).join(', '):''],['Main product / service',esc(l.prod)],['Business age',l.age===5?esc(l.ageO||'Custom'):O.age[l.age]],['Page / Link',esc(l.link)]])}</div>
  <div class="sec"><h4>Business status</h4>${kv([['Sales channels',lst('ch',l.ch)],['Monthly ad spend',O.adb[l.adb]],['Who creates content',O.mk[l.mk]],['Main problems',lst('pr',l.pr)],['Other problems',esc(l.prO)]])}</div>
  <div class="sec"><h4>Goals &amp; services</h4>${kv([['3-month goal',O.goal[l.goal]],['Interested services',lst('sv',l.sv)],['Content per month',lst('cq',l.cq)],['Content type',lst('ct',l.ct)],['Consultation type',lst('kt',l.kt)],['Consultation timing',lst('kd',l.kd)],['Ad platforms',lst('ap',l.ap)],['Ad budget',lst('ab',l.ab)],['Ad goals',lst('ag',l.ag)],['Start timeline',O.sp[l.sp]],['Preferred call time',O.tm[l.tm]]])}</div>
  <div class="sec"><h4>Notes</h4><div id="d-notes">${l.notes.length?l.notes.map(n=>`<div class="card" style="padding:10px 14px;margin-bottom:8px"><div class="small">${esc(n.by)} · ${fdate(n.t)}</div>${esc(n.x)}</div>`).join(''):'<p class="small">No notes yet. After a call, write down what you learned here.</p>'}</div>
   <form class="noteadd" id="d-nf"><input id="d-note" placeholder="What was discussed on the call?" aria-label="New note"><button class="btn sm">Add</button></form></div>
  <div class="sec"><h4>Timeline</h4><ul class="tl">${[...l.tl].reverse().map(t=>`<li><time>${fdate(t.t)}</time>${esc(t.x)}</li>`).join('')}</ul></div>`;
 $('#drawer').classList.add('open');document.body.style.overflow='hidden';$('#dx').focus();
 $('#dx').onclick=closeLead;
 const go=async(p,x,m)=>{const j=await act('/leads/'+l.id+'/'+p,x);openLead(l.id);if(j&&m)toast(m)};
 $('#d-st').onchange=e=>go('status',{st:+e.target.value},'Status updated');
 $('#d-fu').onchange=e=>go('follow-up',{date:e.target.value||null},e.target.value?'Follow-up date set':'Follow-up removed');
 if($('#d-lr'))$('#d-lr').onchange=e=>e.target.value&&go('lost',{reason:e.target.value},'Reason saved');
 $('#d-own').onchange=e=>go('assign',{owner:e.target.value===''?null:memId(+e.target.value)},'Member updated');
 $('#d-nf').onsubmit=e=>{e.preventDefault();const x=$('#d-note').value.trim();if(x)busy(e.target.querySelector('button'),async()=>{if(await act('/leads/'+l.id+'/note',{x}))openLead(l.id)})};
}
function closeLead(){$('#drawer').classList.remove('open');document.body.style.overflow='';cur=null}
$('#drawer')?.addEventListener('click',e=>{if(e.target.id==='drawer')closeLead()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&cur)closeLead()});

/* ---------- landing page, price list and company settings ---------- */
function renderSet(){
 $('#offers').innerHTML=OFFERS.map(o=>`<label class="opt${o.k===S.offer?' on':''}"><input type="radio" name="offer" value="${o.k}"${o.k===S.offer?' checked':''}><div><b>${o.n}</b><div class="small">${o.t}</div></div></label>`).join('')+`<a class="btn sm ghost" href="${URLS.landing}" target="_blank" rel="noopener" style="margin-top:6px">View on landing page</a>`;
 $$('input[name=offer]').forEach(r=>r.onchange=()=>act('/offer',{offer:r.value}).then(j=>j?toast('Headline updated'):renderSet()));
 const base=URLS.landing.replace(/\/$/,'');
 $('#links').innerHTML=Object.keys(SRC).filter(k=>k!=='direct'&&k!=='manual').map(k=>`<div class="small">${esc(SRC[k])}</div><div class="linkrow"><code>${base}?src=${k}</code><button class="btn sm ghost" data-copy="${base}?src=${k}">Copy</button></div>`).join('')+`<div class="small">For a new source (e.g. another YouTuber), just change src: ?src=youtuber2. The source appears in this list once its first lead arrives.</div>`;
 $$('[data-copy]').forEach(b=>b.onclick=()=>copy(b.dataset.copy,'Link copied'));
 if(role!=='admin')return;
 const KN={post:'Design (regular)',ad:'Design (ad copy)',motion:'Motion graphics',video:'Video / Reel',other:'Other services'},row=s=>`<div class="srvr" style="display:grid;gap:8px;grid-template-columns:minmax(0,2fr) minmax(0,1fr) minmax(0,1.4fr) auto;align-items:center;margin-bottom:8px"><input class="inp" value="${esc(s[0])}" aria-label="Service name"><input class="inp" inputmode="numeric" value="${s[1]}" aria-label="Price"><select class="inp" aria-label="Type">${Object.entries(KN).map(([k,n])=>`<option value="${k}"${k===s[2]?' selected':''}>${n}</option>`).join('')}</select><button type="button" class="mxb sm" data-srvdel aria-label="Remove">×</button></div>`;
 $('#set-srv').hidden=$('#set-co').hidden=false;
 $('#set-srv').innerHTML=`<h3>Services &amp; Price List</h3><p class="small">These prices are used when creating quotations. Design or video tasks are created automatically from the package based on each service type. Existing quotations keep their prices.</p><div id="srvs">${S.services.map(row).join('')}</div><div class="err" id="srv-err"></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn sm" id="srv-ok">Save list</button><button class="btn sm ghost" id="srv-add">+ Add service</button></div>`;
 $('#srv-add').onclick=()=>$('#srvs').insertAdjacentHTML('beforeend',row(['','','other']));
 $('#srvs').onclick=e=>{const b=e.target.closest('[data-srvdel]');if(b)b.closest('.srvr').remove()};
 $('#srv-ok').onclick=e=>busy(e.target,async()=>{const L=$$('#srvs .srvr').map(r=>{const [n,p,k]=r.querySelectorAll('.inp');return [n.value.trim(),num(p.value),k.value]});if(await act('/services',{services:L},$('#srv-err')))toast('Price list saved')});
 const C=S.company,F=[['phone','Phone number (shown on invoices)'],['whatsapp','WhatsApp number (site and portal button)'],['bkash','bKash merchant number'],['nagad','Nagad merchant number'],['email','Email'],['address','Address']];
 $('#set-co').innerHTML=`<h3>Business Contact &amp; Address</h3><p class="small">These are shown on invoices, quotation links, the portal and the website.</p>${F.map(([k,l])=>`<div class="q"><label for="co-${k}">${l}</label><input class="inp" id="co-${k}" value="${esc(C[k]||'')}"></div>`).join('')}<div class="err" id="co-err"></div><button class="btn sm" id="co-ok">Save</button>`;
 $('#co-ok').onclick=e=>busy(e.target,async()=>{if(await act('/company',Object.fromEntries(F.map(([k])=>[k,$('#co-'+k).value.trim()])),$('#co-err')))toast('Contact details saved')});
}
