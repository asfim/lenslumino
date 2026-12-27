/* ---------- admin, accounts, members and reports ---------- */
const num=v=>parseInt(String(v||'').replace(/[^0-9]/g,''),10)||0,dec=v=>parseFloat(String(v||'').replace(/[^0-9.]/g,''))||0;
function rkey(t){const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
/* The rate of that day, or the latest one before it, the same way the server picks it. */
function rateOf(k){const R=S.fin.rates;if(R[k])return R[k];const ks=Object.keys(R).filter(x=>x<=k).sort();return ks.length?R[ks[ks.length-1]]:125}
const mStart=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1).getTime()};
const paidInv=()=>S.sales.inv.filter(v=>v.st===3);
const clientIn=()=>paidInv().reduce((a,v)=>a+v.amt,0);
const masterBal=()=>S.fin.inv.reduce((a,x)=>a+x.amt,0)+clientIn()-S.fin.tr.reduce((a,x)=>a+x.amt,0)-(S.fin.lr||[]).reduce((a,x)=>a+x.amt,0)-(S.fin.rf||[]).reduce((a,x)=>a+x.amt,0);
const loanDue=()=>S.fin.inv.filter(x=>x.ty!=='inv').reduce((a,x)=>a+x.amt,0)-(S.fin.lr||[]).reduce((a,x)=>a+x.amt,0);
const mktTot=(f=0)=>S.fin.mk.filter(x=>x.ts>=f).reduce((a,x)=>a+x.amt,0);
const exTot=(f=0)=>S.fin.ex.filter(x=>x.ts>=f).reduce((a,x)=>a+x.amt,0);
const subBal=()=>S.fin.tr.reduce((a,x)=>a+x.amt,0)-exTot()-mktTot();
const dueList=()=>S.sales.inv.filter(v=>v.st>=0&&v.st!==3&&v.ts).map(v=>{const q=qOf(v.q);return {id:v.id,pl:q.pl,n:leadOf(q.lid).biz,code:v.code,amt:v.amt,due:v.due,k:v.k}});
function memKpi(m){
 if(m.dep==='Sales'){const i=S.team.sales.id.indexOf(m.id),ms=mStart(),v=S.sales.q.filter(q=>q.by===i&&soldIn(q,ms)).reduce((a,q)=>a+qTot(q),0);return Math.round(v/tgtOf().amt*100)}
 if(m.dep==='Content'){const P=posOf(m),K=S.fin.kpi,t=P.reduce((a,r)=>a+({ed:K.c,cam:K.cam,sw:K.sw}[r]||1),0),c=cWorks().filter(x=>x.by===m.n&&P.includes(x.ty)&&dDay(x.ts)<7).length;return Math.round(c/((t||1)*6)*100)}
 if(m.dep!=='Graphic Design')return null;
 const i=S.team.design.id.indexOf(m.id);return Math.round(S.design.w.filter(x=>x.by===i&&!x.rd&&dDay(x.ts)<7).length/(DTGT*6)*100)}
  const kpiCell=k=>k==null?'—':k+'%',kpiPill=k=>k==null?'<span class="pill">No KPI</span>':`<span class="pill ${k>=100?'ok':k>=70?'need':'late'}">${k>=100?'On Target':k>=70?'On Track':'Below Target'}</span>`;
/* A small form in the popup. Fields: n whole number, z zero allowed, o options, file, pw password, t textarea.
   ok(values, errorElement) does the work and gives something truthy when it went through; done is the message (or makes it). */
function fm(title,fields,ok,done,note){
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px"><h2 style="font-size:24px;margin:0">${title}</h2>${MX}</div>${note?`<p class="small">${note}</p>`:''}
 <form id="fm-form">${fields.map(f=>`<div class="q"><label for="fm-${f.id}">${f.l}</label>${f.o?`<select class="inp" id="fm-${f.id}">${f.o.map(o=>`<option value="${esc(o[0])}"${String(o[0])===String(f.v)?' selected':''}>${esc(o[1])}</option>`).join('')}</select>`
  :f.t?`<textarea class="inp" id="fm-${f.id}" rows="${f.t}" placeholder="${esc(f.p||'')}">${esc(f.v||'')}</textarea>`
  :`<input class="inp" id="fm-${f.id}" ${f.file?`type="file" accept="${f.file}"`:f.pw?`type="password" autocomplete="${f.pw}"`:f.d?'type="date"':f.n?'inputmode="numeric"':''} value="${esc(f.v==null?'':String(f.v))}" placeholder="${esc(f.p||'')}">`}</div>`).join('')}
 <div class="err" id="fm-err" role="alert"></div><button class="btn" style="width:100%" id="fm-ok">Save</button></form>`;
 $('#modal').classList.add('open');
 const er=$('#fm-err');
 $("#fm-form").onsubmit=e=>{e.preventDefault();const v={};for(const f of fields){const i=$('#fm-'+f.id);let x=f.file?i.files[0]:f.pw?i.value:i.value.trim();
   if(f.file&&!x&&!f.opt){er.textContent='Choose a file';return}
   if(f.n){x=num(x);if(!x&&!f.z){er.textContent=f.l+' is invalid';return}}v[f.id]=x}
  er.textContent='';busy($('#fm-ok'),async()=>{const j=await ok(v,er);if(j){closePay();toast(typeof done==='function'?done(j):done||'Saved')}},er)};
}
function prodHTML(){
 const t0=dayStart(Date.now());
 const dep=(nm,c,Dd,names,tg,unit)=>{const tw=Dd.w.filter(x=>dDay(x.ts)===0),tot=tw.length,T=tg*names.length,p=Math.min(100,Math.round(tot/T*100));
  const wk=[6,5,4,3,2,1,0].map(d=>Dd.w.filter(x=>dDay(x.ts)===d).length),mx=Math.max(1,...wk,T);
  return `<div class="panel pdc" style="--kc:${c}"><div class="pdh"><span class="pdi"></span><div><b>${nm}</b><div class="small">Today’s target: ${bn(T)} ${unit}</div></div><span class="pill ${tot>=T?'ok':p>=60?'need':'late'}">${bn(p)}%</span></div>
   <div class="dnum"><b>${bn(tot)}</b><span>/ ${bn(T)} confirmed today</span></div><div class="mbar"><i style="width:${p}%;background:${c}"></i></div>
   <div class="pdm">${names.map((n,i)=>{const k=tw.filter(x=>x.by===i).length;return `<div><span>${n}</span><b>${bn(k)}<small>/${bn(tg)}</small></b></div>`}).join('')}</div>
   <div class="pdw" aria-label="Last 7 Days">${wk.map((v,i)=>`<i title="${i===6?'Today':fdate(Date.now()-(6-i)*864e5,false)}: ${bn(v)}" style="height:${Math.max(6,v/mx*100)}%"${i===6?' class="td"':''}></i>`).join('')}</div><div class="small" style="text-align:right">Last 7 Days</div></div>`};
 const sq=S.sales.q,qs=sq.filter(q=>q.ts>=t0).length,qa=sq.filter(q=>soldIn(q,t0)),nl=S.leads.filter(l=>l.ts>=t0).length,cash=paidInv().filter(v=>v.paid>=t0).reduce((a,v)=>a+v.amt,0);
 const sl=`<div class="panel pdc" style="--kc:#2955d7"><div class="pdh"><span class="pdi"></span><div><b>Sales</b><div class="small">Today’s work</div></div><span class="pill ok">${bn(qa.length)} sales</span></div>
  <div class="dnum"><b>${tk(qa.reduce((a,q)=>a+qTot(q),0))}</b><span>Confirmed sales today</span></div>
  <div class="pdm">${MEM.map((n,i)=>{const v=qa.filter(q=>q.by===i).reduce((a,q)=>a+qTot(q),0);return `<div><span>${n}</span><b>${tk(v)}</b></div>`}).join('')}</div>
  <div class="kbr" style="margin-top:10px"><div><span>New Leads</span><b>${bn(nl)}</b></div><div><span>Quotations Sent</span><b>${bn(qs)}</b></div><div><span>Collected Today</span><b>${tk(cash)}</b></div><div><span>Monthly Target</span><b>${tk(tgtOf().amt)}</b></div></div></div>`;
 return `<div class="dh" style="margin:8px 0 12px"><div><h2 style="margin:0;font-size:24px">Today’s Production by Department</h2><div class="small">Only client-confirmed work is counted · ${fdate(Date.now(),false)}</div></div></div>
 <div class="pdg">${dep('Graphic Design','#7b5cff',S.design,DGN,DTGT,'designs')}${dep('Content · Video Editing','#e8590c',{w:cWorks().filter(x=>x.ty==='ed').map(x=>({ts:x.ts,by:cOf('ed').indexOf(x.by)}))},cOf('ed'),CTGT,'videos')}${sl}</div>`}
const PGN={acc:'Accounts',sales:'Sales',content:'Content',design:'Graphic Design'};
const DEPK={'Sales':'sales','Graphic Design':'design','Content':'content','Accounts':'acc'};
/* The server stores departments, roles and expense categories as Bengali labels; these maps only change what is shown. */
const DEPN={'Sales':'Sales','Graphic Design':'Graphic Design','Content':'Content','Accounts':'Accounts'},ROLEN={'Member':'Member','Department Head':'Department Head','Admin':'Admin'},CATN={'অফিস ভাড়া':'Office Rent','ইন্টারনেট ও বিল':'Internet & Bills','সফটওয়্যার':'Software','নাস্তা ও অন্যান্য':'Snacks & Misc','বেতন':'Salary'};
const dn=x=>DEPN[x]||x,catn=x=>CATN[x]||x;
const permOf=m=>m.perm;
function openMem(i){const F=S.fin,m=i>=0?F.mem[i]:{n:'',email:'',dep:'Sales',role:'Member',sal:'',perm:{g:['sales'],pv:true,own:false,money:false}},P=i>=0?permOf(m):m.perm;
 const ck=(id,l,sub,on)=>`<label class="pck"><input type="checkbox" id="${id}"${on?' checked':''}><span><b>${l}</b>${sub?`<em>${sub}</em>`:''}</span></label>`;
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px"><h2 style="font-size:24px;margin:0">${i>=0?'Edit Member':'Add Member'}</h2><button id="mx" aria-label="Close" style="background:none;border:0;font-size:26px;cursor:pointer;color:inherit">×</button></div>
 <div class="q"><label for="mm-n">Name</label><input class="inp" id="mm-n" value="${esc(m.n)}" placeholder="e.g. Sadia"></div>
 <div class="mm2"><div class="q"><label for="mm-e">Email <span class="hint">(for login)</span></label><input class="inp" id="mm-e" type="email" value="${esc(m.email)}" autocomplete="off"></div><div class="q"><label for="mm-w">Password <span class="hint">${i>=0?'(leave blank to keep current)':'(at least 8 characters)'}</span></label><input class="inp" id="mm-w" type="text" autocomplete="off"></div></div>
 <div class="mm2"><div class="q"><label for="mm-d">Department</label><select class="inp" id="mm-d">${Object.keys(DEPK).map(x=>`<option value="${x}"${x===m.dep?' selected':''}>${dn(x)}</option>`).join('')}</select></div>
 <div class="q"><label for="mm-r">Role</label><select class="inp" id="mm-r">${['Member','Department Head','Admin'].map(r=>`<option value="${r}"${r===m.role?' selected':''}>${ROLEN[r]}</option>`).join('')}</select></div></div>
 <div class="q" id="mm-pw"${m.dep==='Content'?'':' hidden'}><label>Positions (Content team) <span class="hint">One person can hold several positions</span></label><div class="pgrid" id="mm-p">${Object.entries(CROLE).map(([k,v])=>`<label class="ck"><input type="checkbox" data-mmp="${k}"${posOf(m).includes(k)?' checked':''}> ${v}</label>`).join('')}</div></div>
 <div class="q"><label for="mm-s">Monthly Salary <span class="hint">(visible to admins only)</span></label><input class="inp" id="mm-s" inputmode="numeric" value="${m.sal}"></div>
 <div class="q"><label>Menu Access</label><div class="pgrid">${Object.keys(PGN).map(k=>ck('pg-'+k,PGN[k],'',P.g.includes(k))).join('')}</div></div>
 <div class="q"><label>Extra Permissions</label><div class="pgrid one">${ck('pp-pv','Can view all client portals','View only, no payments or edits',P.pv)}${ck('pp-own','Sees only their own leads and work','If unchecked, sees data for the whole department',P.own)}${ck('pp-money','Can view financial figures','Invoice, payment and due amounts',P.money)}</div></div>
 <p class="small">Role "Admin" unlocks all menus automatically. A Department Head can view and edit all work in their own department.</p>
 <div class="err" id="mm-err"></div><button class="btn" style="width:100%" id="mm-ok">${i>=0?'Save':'Add Member'}</button>`;
 $('#modal').classList.add('open');$('#mx').onclick=closePay;
 $('#mm-d').onchange=e=>{const k=DEPK[e.target.value];$('#mm-pw').hidden=e.target.value!=='Content';Object.keys(PGN).forEach(g=>$('#pg-'+g).checked=g===k);$('#pp-pv').checked=k==='sales';$('#pp-own').checked=k==='sales'};
 $('#mm-ok').onclick=e=>busy(e.target,async()=>{const j=await act('/members'+(i>=0?'/'+m.id:''),{name:$('#mm-n').value.trim(),email:$('#mm-e').value.trim(),password:$('#mm-w').value||null,department:DEPK[$('#mm-d').value],role:{'Member':'member','Department Head':'head','Admin':'admin'}[$('#mm-r').value],salary:num($('#mm-s').value),
   positions:$$('[data-mmp]:checked').map(x=>x.dataset.mmp),menus:Object.keys(PGN).filter(k=>$('#pg-'+k).checked),can_view_portals:$('#pp-pv').checked,own_only:$('#pp-own').checked,can_view_money:$('#pp-money').checked},$('#mm-err'));
  if(j){closePay();toast(i>=0?'Member updated':'Member added. Share the email and password with them')}})}
function delMem(i){const F=S.fin,m=F.mem[i];
 $('#mbox').innerHTML=`<h2 style="font-size:24px;margin:0 0 8px">Remove ${esc(m.n)}?</h2><p class="small">They will no longer be able to log in, and their open video tasks will move to another member. Their past work, leads and KPI history stay on record.</p>
 <div style="display:flex;gap:8px;margin-top:14px"><button class="btn ghost" style="flex:1" id="md-no">Cancel</button><button class="btn" style="flex:1;background:#d6336c" id="md-yes">Yes, delete</button></div>`;
 $('#modal').classList.add('open');$('#md-no').onclick=closePay;
 $('#md-yes').onclick=e=>busy(e.target,async()=>{if(await act('/members/'+m.id+'/remove')){closePay();toast('Member deleted')}})}
/* Date filters, one per page. sov: sales overview, gov: design overview. */
const FD={sov:{p:'d',f:'',t:''},gov:{p:'d',f:'',t:''},adm:{p:'m',f:'',t:''},master:{p:'all',f:'',t:''},mkt:{p:'m',f:'',t:''}};
const FDP=[['d','Today'],['y','Yesterday'],['w','Last 7 Days'],['m','This Month'],['lm','Last Month'],['all','All Time']];
function fdRange(o){const t0=dayStart(Date.now()),d=new Date(),M=mStart();
 if(o.p==='d')return [t0,t0+864e5];if(o.p==='y')return [t0-864e5,t0];if(o.p==='w')return [t0-6*864e5,t0+864e5];if(o.p==='m')return [M,Infinity];if(o.p==='lm')return [new Date(d.getFullYear(),d.getMonth()-1,1).getTime(),M];
 if(o.p==='tw'||o.p==='lw'){const off=(d.getDay()+1)%7,ws=t0-off*864e5;return o.p==='tw'?[ws,t0+864e5]:[ws-7*864e5,ws]}
 if(o.p==='c')return [o.f?pymd(o.f):0,o.t?pymd(o.t)+864e5:Infinity];return [0,Infinity]}
function fdLabel(o){if(o.p==='c')return (o.f?fdate(pymd(o.f),false):'Start')+' to '+(o.t?fdate(pymd(o.t),false):'Today');return ((o.ps||FDP).find(x=>x[0]===o.p)||['','All Time'])[1]}
function fdBar(k){const o=FD[k];return `<div class="panel fdbar"><div class="tabs" style="margin:0">${(o.ps||FDP).map(x=>`<button class="${o.p===x[0]?'on':''}" data-fdp="${k}.${x[0]}">${x[1]}</button>`).join('')}</div><div class="drange"><label>From<input type="date" data-fdi="${k}.f" value="${o.p==='c'?o.f:''}"></label><label>To<input type="date" data-fdi="${k}.t" value="${o.p==='c'?o.t:''}"></label></div></div>`}
/* ---------- report export ---------- */
const REPP=[['tw','This Week'],['lw','Last Week'],['w','Last 7 Days'],['m','This Month'],['lm','Last Month'],['all','All Time']];
FD.rep={p:'tw',f:'',t:'',ps:REPP};
const REPS=['biz','sales','mkt','acc','prod'];
const RWHO=()=>ME.n+(role==='admin'?' (Admin)':'');
const Mn=v=>({v:Math.round(v),m:1}),Nn=v=>({v});
function repRange(){let [f0,f1]=fdRange(FD.rep);const e=dayStart(Date.now())+864e5;if(f1>e)f1=e;if(!f0){const ts=[...S.leads.map(l=>l.ts),...S.fin.mk.map(x=>x.ts),...S.fin.ex.map(x=>x.ts),...S.fin.inv.map(x=>x.ts)];f0=dayStart(Math.min(Date.now(),...ts))}return [f0,f1]}
function repDays(f0,f1){const o=[];for(let t=f0;t<f1;t+=864e5)o.push(dayStart(t+36e5));return o}
function repData(k,f0,f1){
 const F=S.fin,inR=t=>t>=f0&&t<f1,AQ=myQ(),AI=new Set(AQ.map(q=>q.id)),QA=AQ.filter(q=>soldIn(q,f0,f1)),sale=QA.reduce((a,q)=>a+qTot(q),0),PI=paidInv().filter(v=>inR(v.paid)&&AI.has(v.q)),cash=PI.reduce((a,v)=>a+v.amt,0);
 const EX=F.ex.filter(x=>inR(x.ts)),MK=F.mk.filter(x=>inR(x.ts)),mk=MK.reduce((a,x)=>a+x.amt,0),ex=EX.reduce((a,x)=>a+x.amt,0),LD=ownLeads().filter(l=>inR(l.ts));
 const cname=q=>{const l=leadOf(q.lid);return l?l.biz:'—'};
 if(k==='biz'){const cats={};EX.forEach(x=>cats[catn(x.cat)]=(cats[catn(x.cat)]||0)+x.amt);if(mk)cats['Marketing (Meta Ads)']=mk;
  return {t:'Business Summary',sum:[['New Leads',Nn(LD.length)],['Confirmed Sales',Mn(sale)],['Cash Received',Mn(cash)],['Total Expenses',Mn(ex+mk)],['Net Cash Profit (received − expenses)',Mn(cash-ex-mk)],['Loan Received',Mn(F.inv.filter(x=>inR(x.ts)).reduce((a,x)=>a+x.amt,0))],['Total Due (to date)',Mn(dueList().reduce((a,x)=>a+x.amt,0))]],
  sec:[{h:'By Day',c:['Date','New Leads','Confirmed Sales','Cash Received','Expenses','Net Cash Profit'],r:repDays(f0,f1).reverse().map(d=>{const e=d+864e5,w=t=>t>=d&&t<e,ca=PI.filter(v=>w(v.paid)).reduce((a,v)=>a+v.amt,0),sp=EX.filter(x=>w(x.ts)).reduce((a,x)=>a+x.amt,0)+MK.filter(x=>w(x.ts)).reduce((a,x)=>a+x.amt,0);return [fdate(d,false),Nn(LD.filter(l=>w(l.ts)).length),Mn(QA.filter(q=>w(saleTs(q))).reduce((a,q)=>a+qTot(q),0)),Mn(ca),Mn(sp),Mn(ca-sp)]})},
   {h:'Client Payment',c:['Date','Client','Code','Installment','Amount'],r:PI.slice().sort((a,b)=>b.paid-a.paid).map(v=>{const q=qOf(v.q);return [fdate(v.paid,false),q?cname(q):'—',v.code,v.k===1?'Advance':'Second Installment',Mn(v.amt)]})},
   {h:'Expenses by Category',c:['Category','Amount','% of Total Expenses'],r:Object.entries(cats).sort((a,b)=>b[1]-a[1]).map(([c,v])=>[c,Mn(v),bn(Math.round(v/((ex+mk)||1)*100))+'%'])}]}}
 if(k==='sales'){const QS=AQ.filter(q=>inR(q.ts));
  return {t:'Sales Report',sum:[['New Leads',Nn(LD.length)],['Quotations Sent',Nn(QS.length)],['Confirmed Sales',Nn(QA.length)],['Sales Value',Mn(sale)],['Collected',Mn(cash)],['Monthly Target (per person)',Mn(tgtOf().amt)]],
  sec:[{h:'By Member',c:['Member','Leads','Quotations','Confirmed Sales','Sales Value'],r:(ownSales()?[ME.sales]:S.team.sales.n.map((_,i)=>i)).map(i=>[mm(i),i]).map(([n,i])=>[n,Nn(LD.filter(l=>l.owner===i).length),Nn(QS.filter(q=>q.by===i).length),Nn(QA.filter(q=>q.by===i).length),Mn(QA.filter(q=>q.by===i).reduce((a,q)=>a+qTot(q),0))])},
   {h:'By Lead Source',c:['Source','Leads','Confirmed Sales','Sales Value'],r:Object.keys(SRC).map(s=>{const qq=QA.filter(q=>leadOf(q.lid).src===s);return [SRC[s],Nn(LD.filter(l=>l.src===s).length),Nn(qq.length),Mn(qq.reduce((a,q)=>a+qTot(q),0))]})},
   {h:'Confirmed Sales List',c:['Date','Client','Member','Source','Value'],r:QA.slice().sort((a,b)=>saleTs(b)-saleTs(a)).map(q=>[fdate(saleTs(q),false),cname(q),mm(q.by),SRC[leadOf(q.lid).src]||'—',Mn(qTot(q))])}]}}
 if(k==='mkt'){const usd=MK.reduce((a,x)=>a+(x.usd||0),0),msg=MK.reduce((a,x)=>a+(x.msg||0),0),d2=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const day={};MK.forEach(x=>{const k=rkey(x.ts);(day[k]=day[k]||{u:0,b:0,m:0,s:0});day[k].u+=x.usd||0;day[k].b+=x.amt;day[k].m+=x.msg||0});QA.forEach(q=>{const k=rkey(saleTs(q));(day[k]=day[k]||{u:0,b:0,m:0,s:0});day[k].s+=qTot(q)});
  const by={};MK.forEach(x=>{const k=x.cmp||'Other';(by[k]=by[k]||{id:x.cid||'',u:0,b:0,m:0});by[k].u+=x.usd||0;by[k].b+=x.amt;by[k].m+=x.msg||0});
  return {t:'Marketing Report (Meta Ads)',sum:[['Total USD Spend','$'+d2(usd)],['Spend in BDT',Mn(mk)],['Avg. Dollar Rate','৳'+d2(usd?mk/usd:0)],['Messages Received',Nn(msg)],['Cost per Message',Mn(msg?mk/msg:0)],['Total Confirmed Sales',Mn(sale)],['ROAS',d2(mk?sale/mk:0)+'x'],['ROI',bn(mk?Math.round((sale-mk)/mk*100):0)+'%']],
  sec:[{h:'By Day: Total Sales vs Marketing Spend',c:['Date','USD','Dollar Rate','Marketing Spend','Messages','Total Sales','ROAS'],r:Object.entries(day).sort((a,b)=>a[0]<b[0]?1:-1).map(([k,v])=>[fdate(pymd(k),false),'$'+d2(v.u),'৳'+rateOf(k),Mn(v.b),Nn(v.m),Mn(v.s),v.b?d2(v.s/v.b)+'x':'—'])},
   {h:'By Campaign',c:['Campaign','ID','USD','Amount','Messages','Per Message'],r:Object.entries(by).sort((a,b)=>b[1].b-a[1].b).map(([k,v])=>[k,v.id||'—','$'+d2(v.u),Mn(v.b),Nn(v.m),Mn(v.m?v.b/v.m:0)])}]}}
 if(k==='acc'){
  const all=[...F.inv.map(x=>({ts:x.ts,t:x.ty==='inv'?'Investment Received':'Loan Received',n:x.note,a:x.amt,in:1})),...paidInv().map(v=>{const q=qOf(v.q);return {ts:v.paid,t:'Client Payment',n:(q?cname(q):'')+' · '+v.code,a:v.amt,in:1}}),...F.tr.map(x=>({ts:x.ts,t:'Transfer to Sub Account',n:x.note,a:x.amt,in:0})),...(F.lr||[]).map(x=>({ts:x.ts,t:'Loan Repayment',n:x.note,a:x.amt,in:0})),...(F.rf||[]).map(x=>({ts:x.ts,t:'Refund',n:x.note,a:x.amt,in:0}))].sort((a,b)=>a.ts-b.ts);
  let bal=0;all.forEach(r=>{bal+=r.in?r.a:-r.a;r.b=bal});const mr=all.filter(r=>inR(r.ts)).reverse();
  const sr=[...F.tr.map(x=>({ts:x.ts,c:'Transfer from Master',n:x.note,a:x.amt,in:1})),...EX.map(x=>({ts:x.ts,c:catn(x.cat),n:x.note,a:x.amt,in:0})),...MK.map(x=>({ts:x.ts,c:'Marketing (Meta Ads)',n:(x.cmp||'')+(x.usd?' · $'+x.usd:''),a:x.amt,in:0}))].filter(r=>inR(r.ts)).sort((a,b)=>b.ts-a.ts);
  const mi=mr.filter(r=>r.in).reduce((a,r)=>a+r.a,0),mo=mr.filter(r=>!r.in).reduce((a,r)=>a+r.a,0);
  return {t:'Master & Sub Accounts',sum:[['Master Balance (now)',Mn(masterBal())],['Sub Balance (now)',Mn(subBal())],['Into Master',Mn(mi)],['Out of Master',Mn(mo)],['Spent from Sub',Mn(ex+mk)]],
  sec:[{h:'Master Account Transactions',c:['Date','Type','Description','Credit','Expenses','Balance'],r:mr.map(r=>[fdate(r.ts,false),r.t,r.n,r.in?Mn(r.a):'',r.in?'':Mn(r.a),Mn(r.b)])},
   {h:'Sub Account Transactions',c:['Date','Category','Description','Credit','Expenses'],r:sr.map(r=>[fdate(r.ts,false),r.c,r.n,r.in?Mn(r.a):'',r.in?'':Mn(r.a)])}]}}
 if(k==='prod'){const nd=wdays(f0,f1),sec=[],sum=[];
  const dep=(nm,Dd,names,tg,cats)=>{const W=Dd.w.filter(x=>!x.rd&&inR(x.ts)),T=tg*nd;sum.push([nm+': Confirmed Work',Nn(W.length)],[nm+': Team Target',Nn(T*names.length)]);
   sec.push({h:nm+': KPI by Member',c:['Member','Confirmed Work','Target ('+bn(nd)+' days × '+bn(tg)+')','KPI'],r:names.map((n,i)=>{const c=W.filter(x=>x.by===i).length;return [n,Nn(c),Nn(T),bn(Math.round(c/(T||1)*100))+'%']})},
    {h:nm+': By Client',c:['Client','Delivered in Period','Package Total','Done in Total','Remaining'],r:Dd.cls.map((c,i)=>[c.n,Nn(W.filter(x=>x.c===i).length),Nn(c.t),Nn(c.d),Nn(c.t-c.d)])},
    {h:nm+': By Work Type',c:['Type','Count'],r:cats.map((c,i)=>[c,Nn(W.filter(x=>x.cat===i).length)]).filter(r=>r[1].v)})};
  dep('Graphic Design',S.design,DGN,DTGT,DCAT);{const Wc=cWorks().filter(x=>inR(x.ts)),K=S.fin.kpi,tg={ed:K.c,cam:K.cam,sw:K.sw},cc=t=>Wc.filter(x=>x.ty===t).length;sum.push(['Content: Edited & Delivered',Nn(cc('ed'))],['Content: Shoots',Nn(cc('cam'))],['Content: Scripts',Nn(cc('sw'))]);
   sec.push({h:'Content: KPI by Member',c:['Member','Position','Work','Target','KPI','Restrictions (this month)','Strikes'],r:CMEM().map(m=>{const c=Wc.filter(x=>x.by===m.n).length,T=tg[m.r]*nd,dc=discOf(m.n);return [m.n,CROLE[m.r],Nn(c),Nn(T),bn(Math.round(c/(T||1)*100))+'%',Nn(dc.r),Nn(dc.s)]})},
    {h:'Content: By Client',c:['Client','End Date','Ordered','Delivered','Remaining','Corrections'],r:S.content.cls.map((c,i)=>[c.n,fdate(cDl(c),false),Nn(c.t),Nn(c.d),Nn(c.t-c.d),Nn(S.content.jobs.filter(J=>J.c===i).reduce((a,J)=>a+J.cor.length,0))])})}
  return {t:'Production & KPI',sum,sec}}
}
/* Text that starts like a formula is kept as text when a spreadsheet opens the file. */
const rRaw=x=>x==null?'':typeof x==='object'?x.v:String(x);
const repList=k=>k==='all'?REPS:[k];
function repFile(k,ext){const [f0,f1]=repRange(),d=t=>rkey(t);return 'LensLumino-'+k+'-report-'+d(f0)+'-to-'+d(f1-1)+'.'+ext}
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(u){let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0}
function zipStore(files){const te=new TextEncoder(),parts=[],cen=[];let off=0;const h16=v=>[v&255,(v>>8)&255],h32=v=>[v&255,(v>>8)&255,(v>>16)&255,(v>>>24)&255];
 files.forEach(([name,txt])=>{const nb=te.encode(name),d=te.encode(txt),cr=crc32(d);const lh=new Uint8Array([0x50,0x4b,3,4,...h16(20),...h16(0x800),...h16(0),...h16(0),...h16(0x21),...h32(cr),...h32(d.length),...h32(d.length),...h16(nb.length),...h16(0)]);
  parts.push(lh,nb,d);cen.push(new Uint8Array([0x50,0x4b,1,2,...h16(20),...h16(20),...h16(0x800),...h16(0),...h16(0),...h16(0x21),...h32(cr),...h32(d.length),...h32(d.length),...h16(nb.length),...h16(0),...h16(0),...h16(0),...h16(0),...h32(0),...h32(off)]),nb);off+=lh.length+nb.length+d.length});
 const cs=cen.reduce((a,x)=>a+x.length,0),end=new Uint8Array([0x50,0x4b,5,6,0,0,0,0,...h16(files.length),...h16(files.length),...h32(cs),...h32(off),0,0]);
 const all=[...parts,...cen,end],out=new Uint8Array(all.reduce((a,x)=>a+x.length,0));let p=0;all.forEach(x=>{out.set(x,p);p+=x.length});return out}
function xlsxBuild(rows){const xe=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),col=i=>{let s='';i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s};
 const sd=rows.map((r,ri)=>`<row r="${ri+1}">`+r.map((c,ci)=>{if(c==null||c==='')return '';const o=typeof c==='object'?c:{v:c},ref=col(ci)+(ri+1),st=o.b?1:(typeof o.v==='number'?2:0);return typeof o.v==='number'?`<c r="${ref}" s="${st}"><v>${o.v}</v></c>`:`<c r="${ref}" t="inlineStr" s="${st}"><is><t xml:space="preserve">${xe(o.v)}</t></is></c>`}).join('')+'</row>').join('');
 return zipStore([['[Content_Types].xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>'],
  ['_rels/.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
  ['xl/workbook.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Report" sheetId="1" r:id="rId1"/></sheets></workbook>'],
  ['xl/_rels/workbook.xml.rels','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
  ['xl/styles.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>'],
  ['xl/worksheets/sheet1.xml','<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="34" customWidth="1"/><col min="2" max="9" width="20" customWidth="1"/></cols><sheetData>'+sd+'</sheetData></worksheet>']])}
async function repDownload(name,mime,body){
 try{const b=new Blob([body],{type:mime}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return true}catch(e){return false}}
/* Everything for the chosen period as one Excel file. */
function repExport(k){const [f0,f1]=repRange(),L=repList(k).map(x=>repData(x,f0,f1));
 const rows=[[{v:'LensLumino · '+(k==='all'?'Full Report':L[0].t),b:1}],['Period',fdate(f0,false)+' to '+fdate(f1-1,false)],['Generated',fdate(Date.now())+' · '+RWHO()],[]];
 L.forEach(R=>{rows.push([{v:R.t,b:1}]);R.sum.forEach(([l,v])=>rows.push([l,rRaw(v)]));rows.push([]);R.sec.forEach(s=>{rows.push([{v:s.h,b:1}]);rows.push(s.c.map(c=>({v:c,b:1})));s.r.forEach(r=>rows.push(r.map(rRaw)));rows.push([])})});
 return repDownload(repFile(k,'xlsx'),'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',xlsxBuild(rows))}
function openAd(id){const F=S.fin,x=F.mk.find(a=>a.id===id)||{},cm=[...new Set(F.mk.map(x=>x.cmp).filter(Boolean))],day=x.ts?rkey(x.ts):ymd(new Date());
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px"><h2 style="font-size:24px;margin:0">${id?'Edit Ad Spend':'Add Meta Ad Spend'}</h2><button id="mx" aria-label="Close" style="background:none;border:0;font-size:26px;cursor:pointer;color:inherit">×</button></div>
 <div class="mm2"><div class="q"><label for="ad-d">Date</label><input class="inp" id="ad-d" type="date" max="${ymd(new Date())}" value="${day}"${role==='admin'?'':' disabled'}></div><div class="q"><label for="ad-i">Campaign ID <span class="hint">(optional)</span></label><input class="inp" id="ad-i" value="${esc(x.cid||'')}"></div></div>
 <div class="q"><label for="ad-c">Campaign Name</label><input class="inp" id="ad-c" value="${esc(x.cmp||'')}" list="ad-cl" placeholder="e.g. Cam-19/message"><datalist id="ad-cl">${cm.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></div>
 <div class="mm2"><div class="q"><label for="ad-u">USD Spend ($)</label><input class="inp" id="ad-u" value="${x.usd||''}" inputmode="decimal" placeholder="e.g. 3.85"></div><div class="q"><label>Dollar Rate (that day)</label><div class="adrate" id="ad-r">৳${rateOf(day)}</div></div></div>
 <div class="small" style="margin:-4px 0 10px">The rate is filled in automatically from the rate you set at the top of the Marketing page.</div>
 <div class="q"><label for="ad-f">Card Charge % <span class="hint">(extra bank / card fee)</span></label><input class="inp" id="ad-f" inputmode="decimal" value="${x.fee??F.fee}"></div>
 <div class="q"><label for="ad-m">Messages Received</label><input class="inp" id="ad-m" value="${x.msg??''}" inputmode="numeric" placeholder="e.g. 12"></div>
 <div class="adsum" id="ad-s">In BDT: ৳0</div>
 <div class="err" id="ad-err"></div><button class="btn" style="width:100%" id="ad-ok">Save</button>`;
 $('#modal').classList.add('open');$('#mx').onclick=closePay;
 const v=k=>dec($('#ad-'+k).value),rt=()=>rateOf($('#ad-d').value||day),upd=()=>{$('#ad-r').textContent='৳'+rt();$('#ad-s').textContent='In BDT: '+tk(v('u')*rt()*(1+v('f')/100))};['#ad-u','#ad-d','#ad-f'].forEach(k=>$(k).oninput=upd);upd();
 $('#ad-ok').onclick=e=>busy(e.target,async()=>{const j=await act('/ads'+(id?'/'+id:''),{day:$('#ad-d').value,campaign:$('#ad-c').value.trim(),campaign_id:$('#ad-i').value.trim(),usd:v('u')||null,fee:v('f'),messages:num($('#ad-m').value)},$('#ad-err'));if(j){closePay();toast(id?'Ad spend updated':'Ad spend added')}})}
function renderFin(){
 const F=S.fin,el=$('#t-fd'),ms=mStart(),mo=new Date().toLocaleDateString('en-US',{month:'long'});
 const head=(g,t,sub,btn)=>`<div class="dh"><div><div class="small">${g}</div><h1>${t}</h1>${sub?`<div class="small">${sub}</div>`:''}</div>${btn||''}</div>`;
 const tbl=(h,rows,empty)=>`<div class="panel" style="overflow:auto"><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="small">${empty||'Nothing here'}</td></tr>`}</tbody></table></div>`;
 const A='Admin',AC='Accounts';
 if(tab==='adm'){
  const [f0,f1]=fdRange(FD.adm),inR=t=>t>=f0&&t<f1,nl=S.leads.filter(l=>inR(l.ts)).length,sale=S.sales.q.filter(q=>soldIn(q,f0,f1)).reduce((a,q)=>a+qTot(q),0),pin=paidInv().filter(v=>inR(v.paid)),cash=pin.reduce((a,v)=>a+v.amt,0),c1=pin.filter(v=>v.k===1).reduce((a,v)=>a+v.amt,0),mk=F.mk.filter(x=>inR(x.ts)).reduce((a,x)=>a+x.amt,0),spend=F.ex.filter(x=>inR(x.ts)).reduce((a,x)=>a+x.amt,0)+mk,due=dueList().reduce((a,x)=>a+x.amt,0),loan=F.inv.filter(x=>inR(x.ts)).reduce((a,x)=>a+x.amt,0);
  const dRem=S.design.cls.reduce((a,c)=>a+c.t-c.d,0),cRem=S.content.cls.reduce((a,c)=>a+c.t-c.d,0);
  el.innerHTML=head(A,'Business Overview','CEO & Founder View · '+fdLabel(FD.adm))+fdBar('adm')+kpiRow([[nl,'New Leads','#2955d7','search'],[tk(sale),'Confirmed Sales','#7b5cff','doc'],[tk(cash),'Cash Collected','#0f9f8f','money'],[tk(spend),'Total Spend (incl. Ads)','#e8590c','alert'],[tk(due),'Total Dues','#d6336c','clock'],[S.sales.cl.filter(c=>saleTs(qOf(c.q))).length,'Active Clients','#15179e','check']])+prodHTML()
  +`<h2 style="margin:26px 0 12px;font-size:24px">Finance &amp; Operations</h2><div class="dgrid"><div class="panel"><h3>Account Balances</h3><div class="gl"><div class="glr" style="grid-template-columns:1fr auto"><div><b>Master Account</b><div class="small">Client payments &amp; loans</div></div><b>${tk(masterBal())}</b></div><div class="glr" style="grid-template-columns:1fr auto"><div><b>Sub Account</b><div class="small">Daily &amp; monthly expenses</div></div><b>${tk(subBal())}</b></div></div></div>
  <div class="panel"><h3>Cash Flow</h3><div class="small">${fdLabel(FD.adm)}</div><div class="dnum"><b>${tk(cash)}</b><span>Received</span></div><div class="kbr"><div><span>New Sale Advance</span><b>${tk(c1)}</b></div><div><span>2nd Installment</span><b>${tk(cash-c1)}</b></div><div><span>Loans Received</span><b>${tk(loan)}</b></div><div><span>Marketing Spend</span><b>${tk(mk)}</b></div></div></div>
  <div class="panel"><h3>Pending Work by Department</h3><div class="gl"><div class="glr" style="grid-template-columns:1fr auto"><b>Graphic Design</b><b>${dRem}</b></div><div class="glr" style="grid-template-columns:1fr auto"><b>Content</b><b>${cRem}</b></div></div></div>
  <div class="panel"><h3>Marketing</h3><div class="dnum"><b>${tk(mk)}</b><span>Ad Spend · ${fdLabel(FD.adm)}</span></div><p class="small">Cost per lead: ${nl&&mk?tk(mk/nl):'—'}</p></div></div>`}
 if(tab==='perf'){
  el.innerHTML=head(A,'Team Performance','Calculated automatically from KPI and member salaries')+tbl(['Member','Department','Salary','KPI Score','Status'],F.mem.map(m=>{const k=memKpi(m);return [`<b>${m.n}</b>`,dn(m.dep),tk(m.sal),kpiCell(k),kpiPill(k)]}))+`<p class="small" style="margin-top:10px">Sales KPI uses the monthly target; Design &amp; Content KPIs use confirmed work over the last 7 days (6 working days, excluding Friday).</p>`}
 if(tab==='mem'){
  const RB=S.rbac||{roles:[],permissions:[],groups:[]};
  const perms=RB.permissions||[],groups=RB.groups||[],pMap=Object.fromEntries(perms.map(p=>[p.name,p]));
  const pTxt=n=>(pMap[n]&&pMap[n].label)||n;
  const roleIcon=`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/></svg>`;
  const trashIcon=`<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>`;
  const roleCards=RB.roles.map(r=>{
   const isFull=r.name==='admin';
   const shown=r.permissions.slice(0,14),more=r.permissions.length-shown.length;
   return `<div class="rx-card">
    <div class="rx-head">
     <div class="rx-title-wrap">
      <div class="rx-ico">${roleIcon}</div>
      <div>
       <div class="rx-name"><b>${esc(r.name)}</b>${r.core?' <span class="rx-core">CORE</span>':''}</div>
       <div class="small">${r.users_count||0} user(s) assigned</div>
      </div>
     </div>
     ${r.core?'':`<button type="button" class="rx-trash" data-rbdel="${r.id}" title="Delete role" aria-label="Delete role">${trashIcon}</button>`}
    </div>
    <div class="rx-divider"></div>
    <div class="rx-sublabel">GRANTED PERMISSIONS (${isFull?perms.length:r.permissions.length})</div>
    <div class="rx-perms">${isFull
      ?'<div class="rx-full">✓ Full System Access (All Permissions Granted)</div>'
      :(shown.length?shown.map(p=>`<span class="rx-chip">${esc(p)}</span>`).join('')+(more>0?`<span class="rx-chip more">+${more} more</span>`:''):'<span class="small">No permissions assigned yet</span>')
    }</div>
    <button type="button" class="rx-cfg" data-rbedit="${r.id}">${ic('edit')} Configure Permissions</button>
   </div>`;
  }).join('');
  const groupCards=groups.map(g=>`<div class="rbac-grp">
   <div class="rbac-gh">
    <div class="rbac-gt"><span class="rbac-dot"></span><b>${esc(g.label)}</b><span class="pill">${g.permissions.length}</span></div>
    <button class="btn ghost sm" data-rbperm="${esc(g.key)}">+ Permission</button>
   </div>
   <div class="rbac-plist">${g.permissions.map(p=>{
    const who=RB.roles.filter(r=>r.permissions.includes(p.name)).map(r=>r.name);
    return `<div class="rbac-prow">
     <div class="rbac-pinfo"><b>${esc(p.label)}</b><div class="rbac-pmeta"><code>${esc(p.name)}</code>${who.length?who.map(w=>`<span class="rbac-tag">${esc(w)}</span>`).join(''):'<span class="small">Unassigned</span>'}</div></div>
     <div class="rbac-pacts">${p.core?'<span class="pill">core</span>':`<button class="ib" data-rbpedit="${p.id}" title="Edit">${ic('edit')}<span>Edit</span></button><button class="ib mdel" data-rbpdel="${p.id}" title="Delete">✕<span>Delete</span></button>`}</div>
    </div>`;
   }).join('')}</div>
  </div>`).join('');
  el.innerHTML=head(A,'Members, Roles & Permissions','Menu-based RBAC powered by spatie/laravel-permission',`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-rbperm="">+ New Permission</button><button class="btn ghost sm" data-rbrole="1">+ New Role</button><button class="btn sm" data-fmadd="1">+ Add Member</button></div>`)
  +`<div class="rx-grid">${roleCards}</div>`
  +`<div class="panel rbac-wrap" style="margin-top:16px"><div class="rbac-top"><div><h3 style="margin:0">Permissions by Menu</h3><div class="small">${groups.length} menu groups · ${perms.length} permissions</div></div><button class="btn ghost sm" data-rbperm="">+ Add Permission</button></div><div class="rbac-ggrid">${groupCards}</div></div>`
  +`<h3 style="margin:18px 0 10px">Team Members</h3><div class="mgl">${F.mem.map((m,i)=>{const P=permOf(m),sp=(P&&P.spatie)||[];return `<div class="panel mcard"><div class="clh"><div class="cav">${esc(m.n).slice(0,1)}</div><div style="min-width:0"><b>${esc(m.n)}</b><div class="small">${esc(dn(m.dep))} · Role: <b>${esc(m.spatie_role||ROLEN[m.role]||m.role)}</b></div><div class="small">${esc(m.email||'')}</div></div><div class="mact"><button class="ib" data-medit="${i}" title="Edit">${ic('edit')}<span>Edit</span></button><button class="ib mdel" data-mdel="${i}" title="Delete">✕<span>Delete</span></button></div></div>
   <div class="small" style="margin:12px 0 6px">Active Permissions (${sp.length})</div><div class="pchips">${m.spatie_role==='admin'?'<span class="pch on">All Permissions (admin)</span>':sp.length?sp.slice(0,6).map(p=>`<span class="pch on">${esc(pTxt(p))}</span>`).join('')+(sp.length>6?`<span class="pch">+${sp.length-6} more</span>`:''):'<span class="small">No permissions assigned</span>'}</div></div>`}).join('')}</div>`
  +`<div class="panel" style="margin-top:14px"><h3>Audit Log</h3><div class="gl" style="max-height:420px;overflow:auto">${F.log.slice(0,60).map(x=>`<div class="glr" style="grid-template-columns:150px 1fr"><span class="small">${fdate(x.ts)}</span><span>${esc(x.x)}</span></div>`).join('')}</div></div>`}
 if(tab==='intg'){
  const I=[['WhatsApp Business API','Auto-send quotation & invoice links','Manual WhatsApp link','Phase 4'],['bKash / Nagad Gateway','Auto-confirm payments without TrxID matching','Manual team verification','Phase 4'],['Meta Ads','Auto-sync daily ad spend & messages','Manual entry','Phase 4'],['Telegram Bot','Work uploads, approvals & alerts','Managed via dashboard','Phase 4'],['Google Drive','Store approved files in client folders','Local storage / pasted Drive links','Phase 4'],['Buzzblu HRM','Sync salaries, attendance & staff profiles','Uses member profile salary','Phase 4'],['Claude AI Assistant','Natural language updates & reports','Dashboard interface','Phase 4']];
  el.innerHTML=head(A,'Integrations (API)','Manual fallback active until connected')+`<div class="dgrid">${I.map(x=>`<div class="panel"><div style="display:flex;justify-content:space-between;gap:8px"><b>${x[0]}</b><span class="pill need">${x[3]}</span></div><p class="small" style="margin:8px 0 4px">${x[1]}</p><p class="small" style="margin:0"><b>Status:</b> ${x[2]}</p></div>`).join('')}</div>`}
 if(tab==='master'){
  const all=[...F.inv.map(x=>({ts:x.ts,t:x.ty==='inv'?'Investment Received':'Loan Received',n:x.note,a:x.amt,in:1})),...paidInv().map(v=>{const q=qOf(v.q),l=q&&leadOf(q.lid);return {ts:v.paid,t:'Client Payment',n:(l?l.biz:'')+' · '+v.code,a:v.amt,in:1}}),...F.tr.map(x=>({ts:x.ts,t:'Transfer to Sub Account',n:x.note,a:x.amt,in:0})),...(F.lr||[]).map(x=>({ts:x.ts,t:'Loan Repayment',n:x.note,a:x.amt,in:0})),...(F.rf||[]).map(x=>({ts:x.ts,t:'Refund',n:x.note,a:x.amt,in:0}))].sort((a,b)=>a.ts-b.ts);
  let bal=0;all.forEach(r=>{bal+=r.in?r.a:-r.a;r.b=bal});
  const [f0,f1]=fdRange(FD.master),rows=all.filter(r=>r.ts>=f0&&r.ts<f1).reverse(),sm=(t)=>rows.filter(r=>r.t===t).reduce((a,r)=>a+r.a,0);
  el.innerHTML=head(AC,'Master Account','Main funds held by Founder & CEO · '+fdLabel(FD.master),`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-fminv="1">Add Loan / Investment</button><button class="btn ghost sm" data-fmlr="1">Repay Loan</button><button class="btn sm" data-fmtr="1">Transfer to Sub Account</button></div>`)+fdBar('master')
  +kpiRow([[tk(masterBal()),'Current Balance','#15179e','money'],[tk(sm('Client Payment')),'Client Payments','#0f9f8f','check'],[tk(sm('Loan Received')+sm('Investment Received')),'Loans / Investment','#7b5cff','doc'],[tk(loanDue()),'Loan Balance Due','#b42318','alert'],[tk(sm('Transfer to Sub Account')),'Transferred to Sub','#e8590c','send']])
  +`<h3 style="margin:14px 0 8px">Transaction History <span class="small" style="font-weight:400">· ${rows.length} entries</span></h3>`+tbl(['Date','Type','Description','Amount','Balance'],rows.map(r=>[fdate(r.ts),r.t,esc(r.n),`<b style="color:${r.in?'#11663d':'#b42318'}">${r.in?'+':'−'}${tk(r.a)}</b>`,tk(r.b)]),'No transactions in this period')}
 if(tab==='sub'){
  const rows=[...F.tr.map(x=>({ts:x.ts,c:'Transfer from Master',n:x.note,a:x.amt,in:1})),...F.ex.map(x=>({id:x.id,ts:x.ts,c:catn(x.cat),n:x.note,a:x.amt,in:0,p:x.prj,w:x.wal,rc:x.rc})),...F.mk.map(x=>({ts:x.ts,c:'Marketing (Meta Ads)',n:(x.cmp||x.note)+(x.usd?' · $'+x.usd:''),a:x.amt,in:0}))].sort((a,b)=>b.ts-a.ts);
  const cats={};F.ex.filter(x=>x.ts>=ms).forEach(x=>cats[catn(x.cat)]=(cats[catn(x.cat)]||0)+x.amt);cats['Marketing']=mktTot(ms);const cr=Object.entries(cats).filter(x=>x[1]),mx=Math.max(1,...cr.map(x=>x[1]));
  el.innerHTML=head(AC,'Sub Account','Expense & Operations Account',`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-fmpay="1">Post Monthly Salaries</button><button class="btn sm" data-fmex="1">Add Expense</button></div>`)+kpiRow([[tk(subBal()),'Current Balance','#0f9f8f','money'],[tk(exTot(ms)+mktTot(ms)),'Total Spend This Month','#e8590c','alert'],[tk(exTot(dayStart(Date.now()))+mktTot(dayStart(Date.now()))),'Spend Today','#d6336c','clock']])
  +(F.warn&&subBal()<F.warn?`<div class="lockbar" style="margin-bottom:14px"><div><b>Sub account balance is low</b><div>It has dropped below ${tk(F.warn)}. Transfer from Master.</div></div></div>`:'')+`<div class="dgrid" style="margin-bottom:14px"><div class="panel"><h3>This Month’s Expenses by Category</h3>${hbars(cr.map(x=>[esc(x[0]),x[1]]),mx)}</div><div class="panel"><h3>This Month’s Expenses by Project</h3>${(()=>{const pp={};F.ex.filter(x=>x.ts>=ms).forEach(x=>{const k=x.prj||'LensLumino';pp[k]=(pp[k]||0)+x.amt});pp['LensLumino']=(pp['LensLumino']||0)+mktTot(ms);const pr=Object.entries(pp).filter(x=>x[1]);return hbars(pr.map(x=>[esc(x[0]),x[1]]),Math.max(1,...pr.map(x=>x[1])))})()}<button class="btn ghost sm" data-fmacl="1" style="margin-top:10px">Projects & Accounts List</button></div></div>`+tbl(['Date','Category','Description','Project','Paid From','Amount','Action'],rows.slice(0,100).map(r=>[fdate(r.ts,false),r.c,esc(r.n)+(r.rc?` <a href="${r.rc}" target="_blank" rel="noopener">Receipt</a>`:''),r.p?esc(r.p):'—',r.w?esc(r.w):r.in?'Master':'—',`<b style="color:${r.in?'#11663d':'#b42318'}">${r.in?'+':'−'}${tk(r.a)}</b>`,r.id?`<div style="display:flex;gap:6px"><button class="btn ghost sm" data-exed="${r.id}">Edit</button><button class="btn ghost sm" style="color:#b42318" data-exdel="${r.id}">Delete</button></div>`:'—']))}
 if(tab==='mkt'){
  const [f0,f1]=fdRange(FD.mkt),inR=t=>t>=f0&&t<f1,M=F.mk.filter(x=>inR(x.ts)),usd=M.reduce((a,x)=>a+(x.usd||0),0),bdt=M.reduce((a,x)=>a+x.amt,0),msg=M.reduce((a,x)=>a+(x.msg||0),0),rate=usd?bdt/usd:0;
  const ML=S.leads.filter(l=>l.src==='fb-ad'&&inR(l.ts)),QW=S.sales.q.filter(q=>soldIn(q,f0,f1)&&leadOf(q.lid).src==='fb-ad'),sale=QW.reduce((a,q)=>a+qTot(q),0),qids=new Set(QW.map(q=>q.id)),cash=paidInv().filter(v=>qids.has(v.q)).reduce((a,v)=>a+v.amt,0);
  const TS=S.sales.q.filter(q=>soldIn(q,f0,f1)),tsale=TS.reduce((a,q)=>a+qTot(q),0),tk0=rkey(Date.now()),trate=(F.rates||{})[tk0];
  const day={};M.forEach(x=>{const k=rkey(x.ts);(day[k]=day[k]||{usd:0,bdt:0,msg:0,sale:0,n:0});day[k].usd+=x.usd||0;day[k].bdt+=x.amt;day[k].msg+=x.msg||0});TS.forEach(q=>{const k=rkey(saleTs(q));(day[k]=day[k]||{usd:0,bdt:0,msg:0,sale:0,n:0});day[k].sale+=qTot(q);day[k].n++});
  const roas=bdt?tsale/bdt:0,roi=bdt?Math.round((tsale-bdt)/bdt*100):0,pct=tsale?bdt/tsale*100:0,mroas=bdt?sale/bdt:0,d2=n=>n.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
  const by={};M.forEach(x=>{const k=x.cmp||'Other';(by[k]=by[k]||{usd:0,bdt:0,msg:0,id:x.cid||''});by[k].usd+=x.usd||0;by[k].bdt+=x.amt;by[k].msg+=x.msg||0});
  const hist=Object.entries(F.rates||{}).sort((a,b)=>b[0]<a[0]?-1:1).slice(0,7);
  el.innerHTML=head('Sales & CRM','Marketing Spend · Meta Ads','Facebook & Instagram ad spend only · '+fdLabel(FD.mkt),`<button class="btn sm" data-fmmk="1">Add Ad Spend</button>`)
  +`<div class="panel ratep"><div class="rp1"><h3>Today’s Dollar Rate</h3><div class="small">${trate?'Today’s rate is set. Changing it recalculates all of today’s ad spend at the new rate.':'Today’s rate has not been set yet. Using the previous day’s rate (৳'+rateOf(tk0)+') for now.'}</div>
   <div class="rp2"><label class="sr" for="rt-d">Date</label><input class="inp" id="rt-d" type="date" max="${tk0}" value="${tk0}"${role==='admin'?'':' disabled'}><label class="sr" for="rt-v">Rate</label><div class="rtin"><span>৳</span><input class="inp" id="rt-v" inputmode="decimal" value="${rateOf(tk0)}"></div><button class="btn sm" data-fsrt="1">Save Rate</button></div></div>
   <div class="rph"><div class="small">Recent Rates</div>${hist.map(([k,v])=>`<div><span>${fdate(pymd(k),false)}</span><b>৳${v}</b></div>`).join('')}</div></div>`+fdBar('mkt')
  +kpiRow([['$'+d2(usd),'Total USD Spend','#1877f2','money'],[tk(bdt),'Spend in BDT','#e8590c','money'],['৳'+d2(rate),'Avg. Dollar Rate','#7b5cff','doc'],[msg,'Messages Received','#0f9f8f','send'],[msg?tk(bdt/msg):'—','Cost per Message','#d6336c','alert']])
  +`<div class="dgrid" style="margin-bottom:14px"><div class="panel roic"><h3>Total Sales vs Marketing Spend</h3><div class="dnum"><b>${tk(tsale)}</b><span>Total Sales (${bn(TS.length)})</span></div><div class="small">Marketing spend ${tk(bdt)}, ${bn(Math.round(pct))}% of sales</div></div>
   <div class="panel roic"><h3>ROAS</h3><div class="dnum"><b>${d2(roas)}x</b><span>৳1 in ads = ৳${d2(roas)} in sales</span></div><div class="small">Total Confirmed Sales ÷ Ad Spend</div></div>
   <div class="panel roic"><h3>ROI</h3><div class="dnum"><b style="color:${roi>=0?'#11663d':'#b42318'}">${roi>=0?'+':''}${bn(roi)}%</b><span>${roi>=0?'Profit':'Loss'}</span></div><div class="small">(Total Sales − Ad Spend) ÷ Ad Spend</div></div></div><div class="dgrid" style="margin-bottom:14px">
   <div class="panel"><h3>Sales from Meta</h3><div class="kbr"><div><span>Meta Leads</span><b>${bn(ML.length)}</b></div><div><span>Confirmed Sales</span><b>${bn(QW.length)}</b></div><div><span>Sales Value</span><b>${tk(sale)}</b></div><div><span>Collected</span><b>${tk(cash)}</b></div><div><span>Cost per Lead</span><b>${ML.length?tk(bdt/ML.length):'—'}</b></div><div><span>Cost per Sale</span><b>${QW.length?tk(bdt/QW.length):'—'}</b></div><div><span>ROAS (Meta sales only)</span><b>${d2(mroas)}x</b></div></div></div></div>`
  +`<h3 style="margin:14px 0 8px">By Day: Total Sales vs Marketing Spend</h3>`+tbl(['Date','USD','Rate','Marketing Spend','Total Sales','% of Sales','ROAS','Result'],Object.entries(day).sort((a,b)=>a[0]<b[0]?1:-1).map(([k,v])=>{const p=v.sale?v.bdt/v.sale*100:0,ro=v.bdt?v.sale/v.bdt:0;return [`<b>${fdate(pymd(k),false)}</b>`,v.usd?'$'+d2(v.usd):'—','৳'+rateOf(k),tk(v.bdt),v.sale?tk(v.sale)+`<div class="small">${bn(v.n)} sales</div>`:'৳0',v.sale?bn(Math.round(p))+'%':'—',v.bdt?d2(ro)+'x':'—',!v.sale?'<span class="pill late">No sales</span>':v.sale>=v.bdt?'<span class="pill ok">Sales exceed spend</span>':'<span class="pill need">Spend exceeds sales</span>']}),'Nothing in this period')
  +`<h3 style="margin:14px 0 8px">By Campaign</h3>`+tbl(['Campaign','Campaign ID','USD','Amount','Messages','Per Message'],Object.entries(by).sort((a,b)=>b[1].bdt-a[1].bdt).map(([k,v])=>[`<b>${esc(k)}</b>`,v.id?esc(v.id):'—','$'+d2(v.usd),tk(v.bdt),bn(v.msg),v.msg?tk(v.bdt/v.msg):'—']),'No ad spend in this period')
  +`<h3 style="margin:14px 0 8px">Daily Entries</h3>`+tbl(['Date','Campaign','USD','Rate','Amount','Messages',''],M.slice().reverse().slice(0,30).map(x=>[fdate(x.ts,false),esc(x.cmp||x.note||''),x.usd?'$'+d2(x.usd):'—',x.rate?'৳'+bn(x.rate):'—',tk(x.amt)+(x.fee?` <span class="small">(incl. ${bn(x.fee)}% charge)</span>`:''),bn(x.msg),role==='admin'||rkey(x.ts)===tk0?`<button class="btn ghost sm" data-aded="${x.id}">Edit</button>`:'<span class="small">Locked</span>']),'No entries in this period')
  +`<p class="small" style="margin-top:10px">YouTube and other paid spend are not included here. Once the Meta Ads API is connected, campaigns, USD spend and messages will come in automatically, and only the dollar rate will need to be entered.</p>`}
 if(tab==='rep'){const [f0,f1]=fdRange(FD.rep),inR=t=>t>=f0&&t<f1,own=ownSales(),now=Date.now();
  const Q=myQ(),QI=new Set(Q.map(q=>q.id)),BK=Q.filter(q=>q.acc&&inR(q.acc)),SL=Q.filter(q=>soldIn(q,f0,f1)),INV=S.sales.inv.filter(v=>QI.has(v.q)),BL=INV.filter(v=>v.st>=0&&v.ts&&inR(v.ts)),PD=INV.filter(v=>v.st===3&&inR(v.paid)),DU=INV.filter(v=>v.st>=0&&v.st!==3&&v.ts&&!qOf(v.q).cx),CX=Q.filter(q=>q.cx&&inR(q.cx.ts)),WO=INV.filter(v=>v.st===-3&&inR(v.wo||0));
  const sum=a=>a.reduce((x,y)=>x+y,0),qv=a=>sum(a.map(qTot)),va=a=>sum(a.map(v=>v.amt)),mk=sum(F.mk.filter(x=>inR(x.ts)).map(x=>x.amt)),sale=qv(SL),T=tgtOf().amt;
  const me=own?[ME.sales]:S.team.sales.n.map((_,i)=>i).filter(i=>i<MEM.length||Q.some(q=>q.by===i)).concat(Q.some(q=>q.by==null)?[null]:[]),rowsM=me.map(i=>{const f=a=>a.filter(q=>q.by===i),fi=a=>a.filter(v=>qOf(v.q).by===i),s=qv(f(SL));return [`<b>${i==null?'No member assigned':mm(i)}</b>`,bn(S.leads.filter(l=>l.owner===i&&inR(l.ts)).length),bn(f(BK).length),bn(f(SL).length),tk(s),tk(va(fi(BL))),tk(va(fi(PD))),tk(va(fi(DU))),i==null?'—':bn(Math.round(qv(f(Q.filter(q=>soldIn(q,mStart()))))/T*100))+'%']});
  el.innerHTML=head('Reports','Reports',(own?'Your ':'')+'Sales, Dues & Member Summary · '+fdLabel(FD.rep))+fdBar('rep')
  +kpiRow([[tk(sale),'Sales ('+SL.length+')','#0f9f8f','check'],[BK.length,'Bookings (Confirmed)','#7b5cff','doc'],[tk(va(BL)),'Billed (Invoiced)','#2955d7','doc'],[tk(va(PD)),'Collected','#15179e','money'],[tk(va(DU)),'Total Dues (Now)','#d6336c','alert'],[tk(mk),'Marketing Spend','#e8590c','money']])
  +`<h3 style="margin:14px 0 8px">By Member</h3>`+tbl(['Member','New Leads','Bookings','Sales','Sales Value','Billed','Collected','Dues (Now)','Monthly Target'],rowsM)
  +`<div class="dgrid" style="margin:14px 0"><div class="panel"><h3>Marketing vs Sales</h3><div class="kbr"><div><span>Marketing Spend</span><b>${tk(mk)}</b></div><div><span>Sales</span><b>${tk(sale)}</b></div><div><span>ROAS</span><b>${mk?(sale/mk).toFixed(2)+'x':'—'}</b></div></div><p class="small">The sales team enters daily spend on the "Marketing Spend" page</p></div>
   <div class="panel"><h3>Cancellations, Refunds & Write-offs</h3><div class="kbr"><div><span>Cancelled</span><b>${bn(CX.length)}</b></div><div><span>Refunded</span><b>${tk(sum(CX.map(q=>q.cx.ref)))}</b></div><div><span>Written Off (not recoverable)</span><b>${tk(sum(CX.map(q=>q.cx.wo))+va(WO))}</b></div></div>${CX.length?`<div class="gl" style="margin-top:8px">${CX.map(q=>`<div class="glr" style="grid-template-columns:1fr auto"><span>${esc(leadOf(q.lid).biz)} · ${esc(q.cx.why)}</span><span class="small">${fdate(q.cx.ts,false)}</span></div>`).join('')}</div>`:''}</div></div>`
  +`<h3 style="margin:14px 0 8px">Dues List</h3>`+tbl(['Client','Member','Installment','Amount','End Date'],DU.slice().sort((a,b)=>(a.due||9e15)-(b.due||9e15)).map(v=>{const q=qOf(v.q);return [`<b>${esc(leadOf(q.lid).biz)}</b><div class="small">${v.code}${q.pl?' · Pay Later':''}</div>`,mm(q.by),v.k===1?'Advance':'2nd Installment',tk(v.amt),v.due?(v.due<now?'<span class="pill late">'+fdate(v.due,false)+'</span>':fdate(v.due,false)):'—']}),'No dues')
  +`<h3 style="margin:14px 0 8px">Sales List</h3>`+tbl(['Date','Client','Member','How','Value'],SL.slice().sort((a,b)=>saleTs(b)-saleTs(a)).map(q=>[fdate(saleTs(q),false),esc(leadOf(q.lid).biz),mm(q.by),q.pl?'Pay Later (Admin)':'Advance received & confirmed',tk(qTot(q))]),'No sales in this period')}
 if(tab==='due'){
  const L=dueList().sort((a,b)=>a.due-b.due),now=Date.now();
  el.innerHTML=head(AC,'Dues & Installments','Automatically pulled from sales invoices')+kpiRow([[tk(L.reduce((a,x)=>a+x.amt,0)),'Total Dues','#d6336c','money'],[L.length,'Open Invoices','#e8590c','doc'],[L.filter(x=>x.due<now).length,'Overdue','#b42318','alert']])+tbl(['Client','Installment','Amount','Due Date','Status',''],L.map(x=>[`<b>${esc(x.n)}</b><div class="small">${x.code}${x.pl?' · Pay-later':''}</div>`,x.k===1?'Advance':'2nd Installment',tk(x.amt),x.due?fdate(x.due,false):'—',x.due&&x.due<now?'<span class="pill late">Overdue</span>':'<span class="pill need">Due</span>',role==='admin'?`<button class="btn ghost sm" data-wo="${x.id}">Write-off</button>`:'']),'No dues found')}
 if(tab==='h-kpi'){
  const eb=k=>`<button class="btn ghost sm" data-fmk="${k}">Edit</button>`;
  el.innerHTML=head(A,'KPI & Targets','Set targets per role · Fridays are excluded from targets')+tbl(['Role','Target','How It Is Counted','Action'],[['Graphic Designer',`${F.kpi.d}/day`,'Client-approved designs',eb('d')],['Video Editor',`${F.kpi.c}/day`,'Delivered edited videos',eb('c')],['Video Editor · Minimum',`${F.kpi.cm}/day`,'Below this shows red',eb('cm')],['Cinematographer',`${F.kpi.cam} shoot/day`,'Raw footage submitted',eb('cam')],['Cinematographer · Shoot Days',`${F.kpi.camd} days/month`,'Days with at least 1 shoot',eb('camd')],['Script Writer',`${F.kpi.sw}/day <span class="small">(temp)</span>`,'Submitted scripts',eb('sw')],['Sales Member',`${tk(tgtOf().amt)}/month`,'Confirmed quotation value','<span class="small">Set by CEO / Founder</span>']])+`<p class="small" style="margin-top:10px">Changes apply immediately across Design &amp; Content leaderboards, roadmaps, and KPIs.</p>`
  +`<div class="panel" style="margin-top:14px"><h3>Content Stage Deadlines (Days)</h3><p class="small">Days allowed for each production stage. Updates apply to upcoming work.</p><div class="kbr">${STG.map((n,i)=>`<div><span>${n}</span><b>${S.content.sla[i]} days</b></div>`).join('')}</div><button class="btn ghost sm" data-fmsla="1" style="margin-top:10px">Edit Stage Days</button></div>`}
 if(tab==='h-str'){const X=S.disc,ms=mStart(),MM=F.mem.filter(m=>m.dep==='Graphic Design'||m.dep==='Content'),L=X.list.filter(x=>x.ts>=ms).sort((a,b)=>b.ts-a.ts),red=MM.filter(m=>discOf(m.n).red);
  el.innerHTML=head(A,'Restrictions & Strikes','Design & Content · Restrictions counted monthly, strikes over last 90 days',`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" data-fmdr="1">Edit Rules</button><button class="btn sm" data-fmdadd="1">Add Restriction</button></div>`)
  +(red.length?`<div class="lockbar" style="margin-bottom:14px"><div><b>${red.map(m=>m.n).join(', ')}: ${bn(X.max)} strikes reached</b><div>Red alert. You decide the next step; the system will not act on its own.</div></div></div>`:'')
  +`<div class="dgrid" style="margin-bottom:14px"><div class="panel"><h3>Rules</h3><div class="kbr"><div><span>Restrictions</span><b>${bn(X.per)} = 1 strike</b></div>${X.pun.map((p,i)=>`<div><span>Strike ${bn(i+1)}</span><b>${esc(p)}</b></div>`).join('')}<div><span>Red Alert</span><b>${bn(X.max)} strikes</b></div></div></div>
   <div class="panel"><h3>When Restrictions Apply</h3><div class="small" style="line-height:1.7">• Added automatically when a content stage deadline is missed<br>• The CEO or an admin can also add one manually with a reason (design too)<br>• Time spent waiting on the client does not count toward deadlines<br>• Corrections do not cause restrictions; they are only counted<br>• An admin can remove one given by mistake</div></div></div>`
  +tbl(['Member','Department','Restrictions This Month','Strikes','Next Strike','Current Penalty','Status'],MM.map(m=>{const d=discOf(m.n);return [`<b>${m.n}</b>`,dn(m.dep)+(m.dep==='Content'?' · '+posOf(m).map(r=>CROLE[r]).join(' + '):''),bn(d.r),bn(d.s),d.red?'—':`${bn(d.left)} more to next strike`,d.pun?esc(d.pun):'—',discPill(m.n)]}))
  +`<h3 style="margin:14px 0 8px">This Month’s Restrictions</h3>`+tbl(['Date','Member','Reason','How',''],L.map(x=>[fdate(x.ts),`<b>${x.n}</b>`,esc(x.why),x.auto?'<span class="pill">Automatic</span>':'<span class="pill need">Manual</span>',`<button class="btn ghost sm" data-ddel="${x.id}">Remove</button>`]),'No restrictions this month')}
 if(tab==='perf')el.insertAdjacentHTML('beforeend',`<h2 style="margin:22px 0 4px;font-size:22px">Daily Work by Position & 20-Day Leaderboard</h2>`+DBOARD()+['sw','cam','ed'].map(CBOARD).join(''));
}
$('#t-fd')?.addEventListener('change',e=>{const t=e.target,F=S.fin;
 if(t.dataset.fdi){const [k,w]=t.dataset.fdi.split('.');FD[k][w]=t.value;FD[k].p='c';renderFin()}
 });
$('#t-fd')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const F=S.fin,d=b.dataset;
 if(d.fdp){const [k,pp]=d.fdp.split('.');FD[k].p=pp;FD[k].f='';FD[k].t='';renderFin();return}
 if(d.fminv)fm('Add Loan / Investment',[{id:'a',l:'Amount',n:1},{id:'n',l:'From',v:'Founder'},{id:'ty',l:'Type',o:[['loan','Loan (to be repaid)'],['invest','Investment (no repayment)']],v:'loan'}],(v,er)=>act('/transactions',{type:v.ty,amount:v.a,note:v.n},er),'Added to Master Account','A loan is recorded in the Master Account as borrowed money, not income');
 if(d.fmtr)fm('Transfer to Sub Account',[{id:'a',l:'Amount',n:1},{id:'n',l:'Reason',v:'Monthly budget'}],(v,er)=>act('/transactions',{type:'transfer',amount:v.a,note:v.n},er),'Transferred','Money moves from Master to the expense account. Master balance now: '+tk(masterBal()));
 if(d.fmex)fm('Add Expense',[{id:'a',l:'Amount',n:1},{id:'p',l:'Project',o:F.prj.map(x=>[x,x]),v:F.prj[0]},{id:'w',l:'Paid From Account',o:F.wal.map(x=>[x,x]),v:'হাতে ক্যাশ'},{id:'c',l:'Category',o:['অফিস ভাড়া','ইন্টারনেট ও বিল','সফটওয়্যার','নাস্তা ও অন্যান্য','বেতন'].map(x=>[x,catn(x)]),v:'নাস্তা ও অন্যান্য'},{id:'n',l:'Description'},{id:'f',l:'Receipt Photo (optional)',file:'image/*',opt:1}],async(v,er)=>act('/expenses',formOf({amount:v.a,project:v.p,wallet:v.w,category:v.c,note:v.n,receipt:await photo(v.f)}),er),'Expense added');
 if(d.exed){const x=F.ex.find(e=>e.id===+d.exed);if(x)fm('Edit Expense',[{id:'a',l:'Amount',n:1,v:x.amt},{id:'p',l:'Project',o:F.prj.map(k=>[k,k]),v:x.prj},{id:'w',l:'Paid From Account',o:F.wal.map(k=>[k,k]),v:x.wal},{id:'c',l:'Category',o:['অফিস ভাড়া','ইন্টারনেট ও বিল','সফটওয়্যার','নাস্তা ও অন্যান্য','বেতন'].map(k=>[k,catn(k)]),v:x.cat},{id:'n',l:'Description',v:x.note},{id:'f',l:'New Receipt Photo (optional)',file:'image/*',opt:1}],async(v,er)=>act('/expenses/'+x.id,formOf({amount:v.a,project:v.p,wallet:v.w,category:v.c,note:v.n,receipt:await photo(v.f)}),er),'Expense updated')}
 if(d.exdel){ask('Permanently delete this expense?',{danger:1}).then(y=>y&&act('/expenses/'+d.exdel+'/remove',{}).then(()=>toast('Expense deleted')))}
 if(d.fmacl)fm('Projects & Accounts List',[{id:'p',l:'Projects (comma-separated)',v:F.prj.join(', ')},{id:'w',l:'Money Accounts (comma-separated)',v:F.wal.join(', ')},{id:'m',l:'Warn when Sub Account balance falls below (0 = off)',n:1,z:1,v:F.warn}],(v,er)=>{const sp=x=>x.split(/[,،]/).map(y=>y.trim()).filter(Boolean);return act('/account-lists',{projects:sp(v.p),wallets:sp(v.w),warn:v.m},er)},'Lists updated','These lists are used when adding expenses.');
 if(d.fmmk)openAd();
 if(d.aded)openAd(+d.aded);
 if(d.fmlr)fm('Loan Repayment',[{id:'a',l:'Amount (remaining '+tk(loanDue())+')',n:1},{id:'n',l:'To',v:'Founder'}],(v,er)=>act('/transactions',{type:'repay',amount:v.a,note:v.n},er),'Loan repayment deducted from Master');
 if(d.fmpay){const {tot,done}=F.pay;if(!tot){toast('Set salaries in member profiles first');return}if(done>=tot){toast('This month’s salary has already been added to expenses');return}fm('Add This Month’s Salary to Expenses',[{id:'a',l:'Amount',n:1,v:tot-done}],(v,er)=>act('/payroll',{amount:v.a},er),'Salary added to expenses','Total salary '+tk(tot)+', already added this month '+tk(done)+'. The rest will be added as one expense.')}
 if(d.wo)ask('Write off this due? The amount will be treated as not recoverable.',{ok:'Yes, write off'}).then(y=>y&&busy(b,async()=>{if(await act('/invoices/'+d.wo+'/write-off'))toast('Written off; it will show in reports')}));
 if(d.fmdr){const X=S.disc;fm('Restriction Rules',[{id:'per',l:'Restrictions per strike',n:1,v:X.per},{id:'max',l:'Strikes before red alert',n:1,v:X.max},...[0,1,2].map(i=>({id:'p'+i,l:'Strike '+bn(i+1)+' Penalty',v:X.pun[i]}))],(v,er)=>act('/discipline',{per:v.per,max:v.max,pun:[v.p0,v.p1,v.p2]},er),'Rules updated')}
 if(d.fmdadd){const MM=F.mem.filter(m=>m.dep==='Graphic Design'||m.dep==='Content');if(!MM.length){toast('No members in Design or Content');return}fm('Add Restriction',[{id:'n',l:'Member',o:MM.map(m=>[m.id,m.n+' · '+dn(m.dep)])},{id:'w',l:'Reason',p:'e.g. Missed client delivery date'}],async(v,er)=>{const n=MM.find(m=>m.id===+v.n).n,s=discOf(n).s,j=await act('/restrictions',{member:+v.n,why:v.w},er),a=discOf(n);return j&&{m:a.s>s?n+' has reached strike '+bn(a.s)+': '+a.pun:'Restriction added'}},j=>j.m)}
 if(d.ddel){const x=S.disc.list.find(y=>y.id===+d.ddel);fm('Remove restriction: '+x.n,[{id:'w',l:'Reason for removal',p:'e.g. Given by mistake'}],(v,er)=>act('/restrictions/'+x.id+'/lift',{why:v.w},er),'Restriction removed','Restriction: '+esc(x.why)+'. It stays on record with the reason.')}
 if(d.fsrt)busy(b,async()=>{const v=dec($('#rt-v').value),j=await act('/rates',{day:$('#rt-d').value,rate:v||null});if(j)toast('Dollar rate ৳'+bn(v)+' saved'+(j.count?' · '+bn(j.count)+' entries moved to the new rate':''))});
 if(d.fmadd)openMem(-1);
 if(d.medit!=null)openMem(+d.medit);
 if(d.mdel!=null)delMem(+d.mdel);
 if(d.rbrole||d.rbedit){const RB=S.rbac||{roles:[],permissions:[],groups:[]},r=d.rbedit?RB.roles.find(x=>x.id===+d.rbedit):null,sel=new Set(r?r.permissions:[]);
  const actTag=name=>{const last=(name.split('.').pop()||'').toLowerCase();
   if(last==='view'||last==='overview')return ['VIEW','v'];
   if(last==='create'||last==='import'||last==='upload')return ['CREATE','c'];
   if(last==='edit'||last==='assign'||last==='lock'||last==='hold'||last==='urgent'||last==='correction'||last==='reset_password'||last==='pay_later'||last==='send'||last==='confirm')return ['EDIT','e'];
   if(last==='delete'||last==='cancel'||last==='write_off')return ['DELETE','d'];
   return [last.slice(0,6).toUpperCase()||'ACCESS','a'];};
  const folderSvg=`<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>`;
  $('#mbox').classList.add('rx-modal');
  $('#mbox').innerHTML=`<div class="rx-mhead"><div><h2>${ic('edit')} Configure Role Permissions: <span>${esc(r?r.name:'New Role')}</span></h2><div class="small">Update module view and action authorizations for this role.</div></div>${MX}</div>
  <div class="rx-mtop">
   <div class="q" style="margin:0"><label for="rr-n">Role Name *</label><input class="inp" id="rr-n" value="${esc(r?r.name:'')}" placeholder="e.g. manager"${r&&r.core?' disabled':''}></div>
   <div class="q" style="margin:0"><label for="rr-q">Search Permissions</label><input class="inp" id="rr-q" placeholder="Type module or action (e.g. view, create, edit, delete)..." autocomplete="off"></div>
  </div>
  <div class="rx-mbar"><b>Module Permissions Matrix</b><div style="display:flex;gap:8px"><button class="btn sm rx-selall" type="button" id="rr-all">Select All</button><button class="btn ghost sm" type="button" id="rr-none">Deselect All</button></div></div>
  <div class="rx-mgrid">${RB.groups.map(g=>{
   const allChecked=g.permissions.length&&g.permissions.every(p=>sel.has(p.name));
   return `<div class="rx-mgrp" data-rxgrp="${esc(g.key)}" data-search="${esc((g.label+' '+g.key).toLowerCase())}">
    <div class="rx-mgh"><b><span class="rx-folder">${folderSvg}</span>${esc(g.label)}</b><label class="rx-mall"><input type="checkbox" data-rbgall="${esc(g.key)}"${allChecked?' checked':''}><span>Module All</span></label></div>
    <div class="rx-mbody">${g.permissions.map(p=>{const [tag,cls]=actTag(p.name);return `<label class="rx-pitem" data-search="${esc((p.name+' '+p.label+' '+tag).toLowerCase())}"><input type="checkbox" data-rrp="${esc(p.name)}" data-grp="${esc(g.key)}"${sel.has(p.name)?' checked':''}><span class="rx-act ${cls}">${tag}</span><span class="rx-plbl">${esc(p.label)}</span></label>`}).join('')}</div>
   </div>`;
  }).join('')}</div>
  <div class="err" id="rr-err"></div>
  <div class="rx-mfoot"><button class="btn ghost" type="button" onclick="$('#mbox').classList.remove('rx-modal');closePay()">Cancel</button><button class="btn" id="rr-ok">${r?'Save Permissions':'Create Role'}</button></div>`;
  $('#modal').classList.add('open');
  const syncGrp=k=>{const bx=$$(`[data-grp="${k}"]`),all=$('#mbox').querySelector(`[data-rbgall="${k}"]`);if(all)all.checked=bx.length>0&&bx.every(x=>x.checked)};
  $('#mbox').querySelectorAll('[data-rbgall]').forEach(chk=>chk.onchange=()=>$$(`[data-grp="${chk.dataset.rbgall}"]`).forEach(x=>x.checked=chk.checked));
  $('#mbox').querySelectorAll('[data-rrp]').forEach(chk=>chk.onchange=()=>syncGrp(chk.dataset.grp));
  $('#rr-all').onclick=()=>{$$('[data-rrp]').forEach(x=>x.checked=true);$$('[data-rbgall]').forEach(x=>x.checked=true)};
  $('#rr-none').onclick=()=>{$$('[data-rrp]').forEach(x=>x.checked=false);$$('[data-rbgall]').forEach(x=>x.checked=false)};
  $('#rr-q').oninput=ev=>{const q=ev.target.value.trim().toLowerCase();$('#mbox').querySelectorAll('.rx-mgrp').forEach(grp=>{let vis=0;grp.querySelectorAll('.rx-pitem').forEach(it=>{const hit=!q||it.dataset.search.includes(q)||grp.dataset.search.includes(q);it.hidden=!hit;if(hit)vis++});grp.hidden=!vis})};
  $('#rr-ok').onclick=ev=>busy(ev.target,async()=>{const payload={permissions:$$('[data-rrp]:checked').map(x=>x.dataset.rrp)};if(!r||!r.core)payload.name=$('#rr-n').value.trim().toLowerCase();if(await act(r?'/roles/'+r.id:'/roles',payload,$('#rr-err'))){$('#mbox').classList.remove('rx-modal');closePay();toast(r?'Role updated':'Role created')}});return}
 if(d.rbdel)ask('Delete this role?',{danger:1}).then(y=>y&&busy(b,async()=>{if(await act('/roles/'+d.rbdel+'/remove'))toast('Role deleted')}));
 if(d.rbperm!=null){const pre=d.rbperm&&d.rbperm!=='custom'?d.rbperm+'.':'';fm('New Permission (Spatie)',[{id:'n',l:'Permission Name (lowercase, with dots)',p:'sales.discount',v:pre}],(v,er)=>act('/permissions',{name:v.n.toLowerCase()},er),'Permission created','e.g. sales.discount, design.approve, reports.print');return}
 if(d.rbpedit){const p=(S.rbac.permissions||[]).find(x=>x.id===+d.rbpedit);if(!p)return;fm('Edit Permission (Spatie)',[{id:'n',l:'New Name',v:p.name}],(v,er)=>act('/permissions/'+p.id,{name:v.n.toLowerCase()},er),'Permission updated');return}
 if(d.rbpdel)ask('Delete this permission?',{danger:1}).then(y=>y&&busy(b,async()=>{if(await act('/permissions/'+d.rbpdel+'/remove'))toast('Permission deleted')}));
 if(d.fmk)fm('KPI Target',[{id:'a',l:KL[d.fmk],n:1,v:F.kpi[d.fmk]}],(v,er)=>act('/kpi',{key:d.fmk,value:v.a},er),'Target updated');
 if(d.fmsla)fm('Content Stage Durations',STG.map((n,i)=>({id:'d'+i,l:n+' (days)',n:1,v:S.content.sla[i]})),(v,er)=>act('/stage-days',{days:STG.map((_,i)=>v['d'+i])},er),'Stage durations updated');
});

/* ---------- admin: the private landing page ---------- */
let lpW='100%';
function renderLp(){
 const el=$('#t-lp');if(!el)return;
 el.innerHTML=`<div class="dh"><div><div class="small">Admin</div><h1>Landing Page</h1><div class="small">The landing page with the form is private. Only people with this link can see it.</div></div></div>
 <div class="panel lpbox"><h3>Landing Page Link</h3>
  <div class="linkrow"><code id="lp-url">${esc(URLS.landing)}</code><button class="btn sm" data-lpcopy>Copy</button><a class="btn sm ghost" href="${esc(URLS.landing)}" target="_blank" rel="noopener">Open in new tab ↗</a></div>
  <p class="small" style="margin:10px 0 0">Links with a source for ads or partners: Sales &amp; CRM → Landing &amp; Lead Settings. If the link leaks, generate a new one; the old one stops working immediately (links in running ads must be updated too).</p>
  <button class="btn sm ghost rbac-del" data-lpnew style="margin-top:10px">Generate New Link</button></div>
 <div class="panel lpprev"><div class="lph"><h3 style="margin:0">designs</h3><div class="dseg"><button data-lpw="100%" class="${lpW==='100%'?'on':''}">Desktop</button><button data-lpw="390px" class="${lpW==='390px'?'on':''}">Mobile</button></div></div>
  <div class="lpframe"><iframe id="lp-if" title="Landing Page" src="${esc(URLS.landing)}" style="width:${lpW}"></iframe></div></div>`;
}
$('#t-lp')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.lpcopy!=null)copy(URLS.landing,'Link copied');
 if(d.lpw){lpW=d.lpw;$$('[data-lpw]').forEach(x=>x.classList.toggle('on',x===b));$('#lp-if').style.width=lpW}
 if(d.lpnew!=null)ask('Once a new link is generated, the old link will stop working. Links in running ads or shared elsewhere must be updated too.',{title:'Generate a new link?',ok:'Yes, generate'}).then(y=>y&&busy(b,async()=>{const j=await act('/landing-link');if(j&&j.url){URLS.landing=j.url;renderLp();toast('New link generated; the old one is disabled')}}));
});
