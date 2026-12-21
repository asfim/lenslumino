/* ---------- dashboard: server data, menu and overview ---------- */
let tab='ov',role='member',per='d',ivf='all',openG=new Set(),cur=null;
/* People are referred to by their position in a list. Active members come first, so MEM and DGN (active only)
   share positions with the full lists, which also keep the names of members who have left. */
let ME={},MEM=[],DGN=[],SVCI=[],DTGT=0,CTGT=0;
const mm=i=>S.team.sales.n[i]??'—',dm=i=>S.team.design.n[i]??'—',memId=i=>S.team.sales.id[i]??null;
/* Own leads and deals only, for a sales member the admin limited to their own work. */
const ownSales=()=>ME.self&&ME.sales!=null;
function applyState(p){Object.assign(S,p);ME=S.team.me;role=ME.role;MEM=S.team.sales.n.slice(0,S.team.sales.on);DGN=S.team.design.n.slice(0,S.team.design.on);SVCI=S.services;DTGT=S.fin.kpi.d;CTGT=S.fin.kpi.c;
 S.sources.forEach(x=>{if(!SRC[x])SRC[x]='পার্টনার লিংক: '+x})}
let stateNo=0;const RUN=new Set();
/* Send an action, take the changed parts of the state back and redraw. Gives null when it did not go through. */
async function act(path,data,errEl){
 if(RUN.has(path))return null;RUN.add(path);if(errEl)errEl.textContent='';
 try{const j=await post(URLS.dash+path,data);if(j.state){stateNo++;applyState(j.state)}renderDash();return j}
 catch(e){if(errEl&&errEl.isConnected)errEl.textContent=e.message;else toast(e.message);return null}
 finally{RUN.delete(path)}
}
/* WhatsApp has to open from the tap itself or the browser blocks it, so the tab opens first and gets its address after. */
async function actWA(path,data,errEl){const w=window.open('','_blank');if(w)w.opener=null;const j=await act(path,data,errEl);if(j&&j.whatsapp){if(w)w.location=j.whatsapp;else location.href=j.whatsapp}else if(w)w.close();return j}
const idle=()=>!RUN.size&&!document.hidden&&!$('#modal').classList.contains('open')&&!$('#drawer').classList.contains('open')&&!/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
/* Pick up what others did: new leads, payments from the links, finished work. */
async function pull(){
 if(!idle())return;const n=stateNo,seen=new Set(S.leads.map(l=>l.id)),wait=S.sales.inv.filter(v=>v.st===2).length;
 try{const r=await fetch(URLS.dash+'/state',{headers:{Accept:'application/json'},credentials:'same-origin'});if(r.status===401){location.reload();return}if(!r.ok)return;const j=await r.json();
  if(n!==stateNo||!idle())return;applyState(j.state);if(!['guide','g-up','c-up','set'].includes(tab)){const y=scrollY;renderDash();scrollTo(0,y)}
  const nl=S.leads.filter(l=>!seen.has(l.id)).length,nv=S.sales.inv.filter(v=>v.st===2).length-wait;
  if(nl)toast('নতুন লিড এসেছে: '+bn(nl)+'টা');else if(nv>0)toast('নতুন পেমেন্টের তথ্য এসেছে, যাচাই বাকি')}catch(e){}
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;closeSide();renderDash();window.scrollTo(0,0)});
function renderDash(){
 const allowed=NAV.filter(seeG).flatMap(g=>navItems(g).map(x=>x[0]));
 if(!allowed.includes(tab)){const own={admin:'adm',sales:'ov',designer:'g-ov',content:'c-ov',acc:'master'}[role];tab=allowed.includes(own)?own:allowed[0]}
 const g0=NAV.find(g=>g.items.some(x=>x[0]===tab));if(g0)openG.add(g0.k);
 renderSide();ss.set('ll-ui',tab);
 const gset=['g-ov','g-up','g-plan','g-kpi'],cset=['c-ov','c-trk','c-up','c-plan','c-cal','c-kpi'],fset=['rep','adm','perf','mem','intg','master','sub','mkt','due','h-kpi','h-str'],real=['ov','leads','set','quo','inv','cli'],v=gset.includes(tab)?'gd':cset.includes(tab)?'cd':fset.includes(tab)?'fd':real.includes(tab)?tab:'ph';
 ['ov','leads','set','quo','inv','cli','gd','cd','fd','ph'].forEach(t=>$('#t-'+t).classList.toggle('hidden',t!==v));
 if(v==='ov')renderOv();if(v==='leads')renderLeads();if(v==='set'){renderSet();if(typeof renderCms==='function')renderCms()}if(v==='quo')renderQuo();if(v==='inv')renderInv();if(v==='cli')renderCli();if(v==='ph')renderPh();if(v==='gd')renderDesign();if(v==='cd')renderContent();if(v==='fd')renderFin();
}
const NAV=[
 {k:'admin',n:'অ্যাডমিন',c:'#15179e',ic:'<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>',items:[['adm','বিজনেস ওভারভিউ'],['perf','টিম পারফরম্যান্স'],['mem','মেম্বার ও পারমিশন'],['h-kpi','KPI ও টার্গেট'],['h-str','রেস্ট্রিকশন ও স্ট্রাইক'],['intg','ইন্টিগ্রেশন (API)']]},
 {k:'acc',n:'অ্যাকাউন্টস',c:'#0f9f8f',ic:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',items:[['master','মাস্টার অ্যাকাউন্ট'],['sub','সাব অ্যাকাউন্ট'],['due','বকেয়া ও কিস্তি']]},
 {k:'sales',n:'সেলস ও কাস্টমার রিলেশনশিপ',c:'#2955d7',ic:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',items:[['ov','ওভারভিউ'],['leads','লিড লিস্ট'],['quo','কোটেশন'],['inv','ইনভয়েস ও পেমেন্ট'],['cli','ক্লায়েন্ট ও পোর্টাল'],['mkt','মার্কেটিং খরচ'],['set','ল্যান্ডিং পেজ ও লিড সেটিংস']]},
 {k:'content',n:'কনটেন্ট',c:'#e8590c',ic:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',items:[['c-ov','ওভারভিউ ও লিডার বোর্ড'],['c-trk','ভিডিও ট্র্যাকিং'],['c-up','কাজ আপলোড'],['c-plan','৩ দিনের রোডম্যাপ'],['c-cal','ডেলিভারি ক্যালেন্ডার'],['c-kpi','KPI ও সময়']]},
 {k:'design',n:'গ্রাফিক ডিজাইন',c:'#7b5cff',ic:'<path d="M12 3a9 9 0 100 18c1 0 1.5-.8 1.5-1.5 0-1-1-1.3-1-2.3 0-.8.7-1.2 1.5-1.2H16a5 5 0 005-5c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/>',items:[['g-ov','ওভারভিউ ও লিডার বোর্ড'],['g-up','কাজ আপলোড'],['g-plan','৩ দিনের রোডম্যাপ'],['g-kpi','সাপ্তাহিক KPI']]},
 {k:'rep',n:'রিপোর্ট',c:'#0b7285',ic:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',items:[['rep','সেল, বকেয়া ও মেম্বার রিপোর্ট']]},
 {k:'guide',n:'সিস্টেম গাইডলাইন',c:'#5f3dc4',ic:'<path d="M4 4h11a3 3 0 013 3v13H7a3 3 0 01-3-3z"/><path d="M18 20H7a3 3 0 01-3-3M8 8h6M8 12h6"/>',items:[['guide','পুরো সিস্টেমের গাইড']]}
];
const TAB_PERM={
 adm:'admin.overview',perf:'admin.performance',mem:'admin.members','h-kpi':'admin.kpi','h-str':'admin.discipline',intg:'admin.settings',
 master:'acc.master',sub:'acc.sub',due:'acc.dues',
 ov:'menu.sales',leads:'sales.leads.view',quo:'sales.quotations',inv:'sales.invoices',cli:'sales.clients',mkt:'sales.marketing',set:'sales.offer',
 'c-ov':'content.overview','c-trk':'content.tracking','c-up':'content.upload','c-plan':'content.roadmap','c-cal':'content.calendar','c-kpi':'content.kpi',
 'g-ov':'design.overview','g-up':'design.upload','g-plan':'design.roadmap','g-kpi':'design.kpi',
 rep:'reports.view'
};
const hasPerm=p=>{if(role==='admin')return true;const list=ME.perms||[];return list.includes(p)};
const navItems=g=>{
 if(role==='admin'||g.k==='guide')return g.items;
 if(g.k==='acc'&&!ME.menus.includes('acc'))return g.items.filter(x=>x[0]==='due'&&(ME.money||hasPerm('acc.dues')));
 const byMenu=ME.menus.includes(g.k)||(g.k==='rep'&&ME.menus.includes('sales'));
 return g.items.filter(x=>hasPerm(TAB_PERM[x[0]])||(byMenu&&!(ME.perms||[]).some(p=>p===TAB_PERM[x[0]]||p.startsWith(g.k+'.'))));
};
const seeG=g=>{
 if(role==='admin'||g.k==='guide')return true;
 if(g.k==='admin')return hasPerm('menu.admin')||g.items.some(x=>hasPerm(TAB_PERM[x[0]]));
 if(g.k==='rep')return ME.menus.includes('sales')||hasPerm('reports.view');
 if(g.k==='acc')return ME.menus.includes('acc')||ME.money||hasPerm('acc.dues');
 return ME.menus.includes(g.k)||navItems(g).length>0;
};
function renderSide(){
 $('#dside').innerHTML=`<div class="dsh">${role==='admin'?'অ্যাডমিন হিসেবে সব ডিপার্টমেন্ট দেখছেন':esc(ME.n)+' · অ্যাডমিনের দেওয়া পারমিশন অনুযায়ী মেনু দেখছেন'}</div>`+NAV.filter(seeG).map(g=>`<div class="dg${openG.has(g.k)?' open':''}${g.soon?' soon':''}"><button class="gh" data-g="${g.k}" aria-expanded="${openG.has(g.k)}"${g.soon?' disabled':''}><span class="ic" style="--gc:${g.c}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.ic}</svg></span><span class="gn">${g.n}</span>${g.soon?'<span class="sn">শীঘ্রই</span>':'<span class="car">›</span>'}</button>
  ${g.items.length?`<div class="dsub">${navItems(g).map(x=>`<button data-tab="${x[0]}" class="${x[0]===tab?'on':''}">${x[1]}</button>`).join('')}</div>`:''}</div>`).join('');
}
$('#dside')?.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const k=b.dataset.g;openG.has(k)?openG.delete(k):openG.add(k);renderSide()});
function closeSide(){$('#dside').classList.remove('open');$('#dscrim').classList.remove('open')}
if($('#dmenu'))$('#dmenu').onclick=()=>{$('#dside').classList.add('open');$('#dscrim').classList.add('open')};
if($('#dscrim'))$('#dscrim').onclick=closeSide;
$('#ovexp').onclick=()=>{FD.rep={...FD.rep,p:{d:'d',w:'tw',m:'m'}[per],f:'',t:''};repExport(role==='admin'?'all':'sales').then(r=>{if(!r){toast('ডাউনলোড হয়নি, আবার চেষ্টা করুন');return}act('/exported',{what:'overview'});toast('Excel ফাইল ডাউনলোড হয়েছে')})};
$('#mypass').onclick=()=>fm('পাসওয়ার্ড বদলান',[{id:'a',l:'এখনকার পাসওয়ার্ড',pw:'current-password'},{id:'b',l:'নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)',pw:'new-password'},{id:'c',l:'নতুন পাসওয়ার্ড আবার',pw:'new-password'}],(v,er)=>{if(v.b!==v.c){er.textContent='নতুন পাসওয়ার্ড দুটো মেলেনি';return null}return act('/password',{current:v.a,password:v.b},er)},'পাসওয়ার্ড বদলেছে');
if($('#myemail'))$('#myemail').onclick=()=>fm('ইমেইল বদলান',[{id:'e',l:'নতুন ইমেইল',v:$('#myemail-lbl')?.textContent||''},{id:'a',l:'এখনকার পাসওয়ার্ড',pw:'current-password'}],async(v,er)=>{const r=await act('/email',{email:v.e,current:v.a},er);if(r&&$('#myemail-lbl'))$('#myemail-lbl').textContent=v.e;return r},'ইমেইল বদলেছে');
document.addEventListener('click',e=>{const b=e.target.closest('[data-rnok]');if(b)act('/renewals',{key:b.dataset.rnok}).then(j=>j&&toast('রিনিউ ফলো-আপ রেকর্ড হলো'))});
$('#perseg')?.addEventListener('click',e=>{const b=e.target.closest('[data-per]');if(!b)return;per=b.dataset.per;$$('#perseg button').forEach(x=>x.classList.toggle('on',x===b));renderOv()});
function renderPh(){
 if($('#gdf'))return;
 $('#t-ph').innerHTML=`<div class="dh"><div><div class="small">সিস্টেম গাইডলাইন</div><h1>পুরো সিস্টেমের গাইড</h1><div class="small">কেন, কোন ডিপার্টমেন্ট কী করে, কোন পেজ কোনটার সাথে যুক্ত, সব নিয়ম। ডেভেলপার আর টিম দুজনের জন্যই।</div></div><button class="btn sm" id="gdprint">প্রিন্ট / PDF</button></div><iframe id="gdf" title="সিস্টেম গাইডলাইন" style="width:100%;height:calc(100vh - 220px);min-height:520px;border:1px solid #e3e6ef;border-radius:14px;background:#fff"></iframe>`;
 $('#gdf').src=URLS.guide;
 $('#gdprint').onclick=()=>{try{$('#gdf').contentWindow.print()}catch(e){toast('প্রিন্ট করা যাচ্ছে না')}};
}
const myLeads=()=>S.leads;
const ownLeads=()=>ownSales()?S.leads.filter(l=>l.owner===ME.sales):S.leads;
const saleTs=q=>{if(!q||q.cx)return null;if(q.pl)return q.pl;const v=S.sales.inv.find(v=>v.q===q.id&&v.k===1);return v&&v.st===3?v.paid:null};
const soldIn=(q,f,t)=>{const s=saleTs(q);return s!=null&&s>=(f||0)&&(t==null||s<t)};
const cliPct=code=>{const a=[S.design&&S.design.cls.find(c=>c.code===code),S.content&&S.content.cls.find(c=>c.code===code)].filter(Boolean);const t=a.reduce((x,c)=>x+c.t0,0),n=a.reduce((x,c)=>x+Math.min(c.d,c.t0),0);return t?Math.round(n/t*100):0};
const renewList=()=>{const now=Date.now(),o=[],RN=S.sales.rn,seen=new Set();S.sales.cl.forEach(c=>{const q=qOf(c.q),s=saleTs(q);if(s==null||RN[c.code])return;const p=cliPct(c.code),age=Math.floor((now-s)/864e5),l=leadOf(c.lid);seen.add(l.biz);if(p>=90||age>=23)o.push({key:c.code,code:c.code,name:l.biz,by:c.by,p,age,why:p>=90?'কাজ '+bn(p)+'% শেষ':'প্যাকেজের '+bn(age)+' দিন পার'})});
 const nm={};[...(S.design?S.design.cls:[]),...(S.content?S.content.cls:[])].filter(c=>!c.code).forEach(c=>{const x=nm[c.n]=nm[c.n]||{t:0,d:0,ob:0};x.t+=c.t;x.d+=Math.min(c.d,c.t);x.ob=Math.max(x.ob,c.ob||0)});
 Object.entries(nm).forEach(([n,x])=>{if(seen.has(n)||RN[n])return;const p=x.t?Math.round(x.d/x.t*100):0;if(p>=90||x.ob>=23)o.push({key:n,code:'',name:n,by:null,p,age:x.ob,why:p>=90?'কাজ '+bn(p)+'% শেষ':'প্যাকেজের '+bn(x.ob)+' দিন পার'})});return o};
const fuList=()=>{const e=dayStart(Date.now())+864e5;return ownLeads().filter(l=>l.nf&&l.nf<e&&l.st<4)};
const tgtOf=()=>S.sales.tgt;
function openTG(){const T=tgtOf();
 fm('মাসিক লক্ষ্য ও রিওয়ার্ড',[{id:'a',l:'মাসিক সেল লক্ষ্য (টাকা)',n:1,v:T.amt},{id:'r',l:'রিওয়ার্ড (লক্ষ্য পূর্ণ হলে)',v:T.rw,p:'যেমন: ৳৫,০০০ বোনাস'}],(v,er)=>act('/target',{amt:v.a,rw:v.r},er),'লক্ষ্য ও রিওয়ার্ড আপডেট হয়েছে','শুধু সিইও/ফাউন্ডার এটা বদলাতে পারবেন। প্রতিটি সেলস মেম্বারের জন্য একই লক্ষ্য।')}
$('#kpis')?.addEventListener('click',e=>{if(e.target.closest('[data-tgt]'))openTG()});
const myQ=()=>ownSales()?S.sales.q.filter(q=>q.by===ME.sales):S.sales.q;
const qTot=q=>q.items.reduce((a,x)=>a+x.q*x.p,0)-(q.disc||0);
const qNo=q=>q.no,iNo=v=>v.no;
const leadOf=id=>S.leads.find(l=>l.id===id)||{name:'',biz:'',phone:''};
const qOf=id=>S.sales.q.find(q=>q.id===id);
/* Labels may hold markup, so callers escape what people typed. */
const hbars=(rows,max)=>rows.map(([l,n])=>`<div class="hb"><span>${l}</span><div class="tr"><i style="width:${max?n/max*100:0}%"></i></div><span class="n">${bn(n)}</span></div>`).join('');
function perStart(){const t=dayStart(Date.now());if(per==='d')return t;if(per==='w')return fdRange({p:'tw'})[0];const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1).getTime()}
function renderOv(){
 const L=ownLeads(),ps=perStart(),PN={d:'আজ',w:'এই সপ্তাহে',m:'এই মাসে'}[per];
 const mq=myQ(),qids=new Set(mq.map(q=>q.id));
 const lp=L.filter(l=>l.ts>=ps),acc=mq.filter(q=>q.acc&&q.acc>=ps&&!q.cx),SQ=mq.filter(q=>soldIn(q,ps)),inv=S.sales.inv.filter(v=>qids.has(v.q));
 const onb=inv.filter(v=>v.k===1&&v.st===3&&v.paid>=ps),col=inv.filter(v=>v.st===3&&v.paid>=ps);
 const nw=L.filter(l=>l.st===0).length,hot=lp.filter(l=>score(l).lv==='Hot').length;
 const cin=col.reduce((a,v)=>a+v.amt,0),cNew=col.filter(v=>v.k===1).reduce((a,v)=>a+v.amt,0),cOld=cin-cNew,sold=SQ.reduce((a,q)=>a+qTot(q),0),wait=acc.filter(q=>saleTs(q)==null).length;
 $('#ov-title').textContent=`${PN}: লিড ${bn(lp.length)} · বুকিং ${bn(acc.length)} · সেল ${bn(SQ.length)} · ক্যাশ ইন ${tk(cin)}`;
 const K=(v,l,c,k,sub)=>`<div class="kpi" style="--kc:${c}"><span class="kic">${ic(k)}</span><div class="v">${v}</div><div class="l">${l}</div>${sub?`<div class="ks">${sub}</div>`:''}</div>`;
 const m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);const ms=m0.getTime(),mAcc=mq.filter(q=>soldIn(q,ms)),mSale=mAcc.reduce((x,q)=>x+qTot(q),0),mCash=inv.filter(v=>v.st===3&&v.paid>=ms).reduce((x,v)=>x+v.amt,0),TGT=tgtOf().amt,mp=Math.min(100,Math.round(mSale/TGT*100));
 const T=tgtOf(),hit=mSale>=T.amt;
 const who=ownSales()?'আপনার':'টিমের';
 const MS=`<div class="kpi kcash kmonth" style="--kc:#2955d7"><span class="kic">${ic('money')}</span><div class="v">${tk(mSale)}</div><div class="l">${who} এই মাসের মোট সেল</div><div class="mbar"><i style="width:${mp}%"></i></div><div class="ks">মাসিক লক্ষ্য ${tk(TGT)} · ${bn(mp)}% অর্জিত${role==='admin'?' · <button class="lnk" data-tgt="1">লক্ষ্য ও রিওয়ার্ড এডিট</button>':''}</div>${T.rw?`<div class="rwd${hit?' got':''}">${hit?'রিওয়ার্ড অর্জিত: ':'লক্ষ্য পূর্ণ হলে রিওয়ার্ড: '}<b>${esc(T.rw)}</b></div>`:''}<div class="kbr"><div><span>কনফার্ম সেল</span><b>${bn(mAcc.length)}টি</b></div><div><span>এই মাসে হাতে পাওয়া টাকা</span><b>${tk(mCash)}</b></div></div>${role==='admin'?`<div class="mmem">${MEM.map((n,i)=>{const sq=S.sales.q.filter(q=>q.by===i&&soldIn(q,ms)),v=sq.reduce((x,q)=>x+qTot(q),0);return `<div><span>${n}</span><b>${tk(v)}</b><small>${bn(sq.length)}টি সেল · ${bn(Math.min(100,Math.round(v/TGT*100)))}%</small></div>`}).join('')}</div>`:''}</div>`;
 $('#kpis').innerHTML=MS+K(bn(lp.length),'নতুন লিড','#2955d7','search','ফর্ম, অ্যাড ও হাতে যোগ করা')
  +K(bn(acc.length),'বুকিং','#7b5cff','check',wait?`কোটেশন কনফার্ম · ${bn(wait)}টার অ্যাডভান্স বাকি`:'কোটেশন কনফার্ম · সবার অ্যাডভান্স এসেছে')
  +K(bn(SQ.length),'সেল','#0f9f8f','doc',`অ্যাডভান্স পাওয়া ও কনফার্ম · মোট ${tk(sold)}`)
  +K(bn(hot),'Hot লিড','#d6336c','alert','এই সময়ের লিড থেকে')
  +`<div class="kpi kcash" style="--kc:#e8590c"><span class="kic">${ic('money')}</span><div class="v">${tk(cin)}</div><div class="l">মোট ক্যাশ ইন</div><div class="kbr"><div><span>নতুন সেলের অ্যাডভান্স</span><b>${tk(cNew)}</b></div><div><span>পুরোনো বকেয়া / ২য় কিস্তি</span><b>${tk(cOld)}</b></div></div><div class="ks">কনফার্ম হওয়া ইনভয়েস থেকে হিসাব</div></div>`
  +K(bn(inv.filter(v=>v.st===2).length),'পেমেন্ট যাচাই বাকি','#b45309','check','TrxID এসেছে, মেলাতে হবে')
  +K(bn(nw),'কল বাকি','#8a5200','clock','সব সময়ের');
 const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);const s=d.getTime(),e=s+864e5;days.push({d,n:L.filter(l=>l.ts>=s&&l.ts<e).length,today:i===0})}
 const mx=Math.max(1,...days.map(x=>x.n)),mi=days.findIndex(x=>x.n===mx);
 $('#daychart').innerHTML=days.map((x,i)=>`<div class="col${x.today?' today':''}" data-tip="${fdate(x.d,false)}: ${bn(x.n)}টা লিড">${i===mi||x.today?`<b>${bn(x.n)}</b>`:''}<i style="height:${x.n/mx*85}%"></i></div>`).join('');
 $('#dayx').innerHTML=days.map((x,i)=>`<span>${x.today?'আজ':(i%2===0?bn(x.d.getDate()):'')}</span>`).join('');
 $('#daytable').innerHTML='<tr><th>তারিখ</th><th>লিড</th></tr>'+days.map(x=>`<tr><td>${fdate(x.d,false)}</td><td>${bn(x.n)}</td></tr>`).join('');
 const sr=Object.keys(SRC).map(k=>{const a=lp.filter(l=>l.src===k),w=a.filter(l=>l.st===4).length;return [esc(SRC[k]),a.length,w]});const smx=Math.max(1,...sr.map(r=>r[1]));
 $('#srcnote').textContent=`${PN}: লিংকের ?src= ট্যাগ থেকে নিজে থেকে ধরা হয়`;
 $('#srcbars').innerHTML=sr.map(([l,n,w])=>`<div class="hb srow"><span>${l}</span><div class="tr"><i style="width:${n/smx*100}%"></i></div><span class="n">${bn(n)}</span><span class="cv">${n?`বিক্রি ${bn(w)} · ${bn(Math.round(w/n*100))}%`:'এখনো লিড নেই'}</span></div>`).join('');
 const sc=['Hot','Warm','Cold'].map(k=>[`<span class="badge ${k}">${k}</span>`,lp.filter(l=>score(l).lv===k).length]);$('#scorebars').innerHTML=hbars(sc,Math.max(1,...sc.map(r=>r[1])));
 const pp=ST.map((s,i)=>[s,L.filter(l=>l.st===i).length]);$('#pipebars').innerHTML=hbars(pp,Math.max(...pp.map(r=>r[1])));
 const RN=renewList().filter(x=>!ownSales()||x.by==null||x.by===ME.sales),FU=fuList();
 $('#renewbox').innerHTML=RN.length?'<div class="gl">'+RN.map(x=>`<div class="glr" style="grid-template-columns:1fr auto"><div><b>${esc(x.name)}</b><div class="small">${x.code?x.code+' · ':''}${x.why}${x.by!=null?' · '+mm(x.by):''}</div></div><button class="btn ghost sm" data-rnok="${esc(x.key)}">যোগাযোগ হয়েছে</button></div>`).join('')+'</div>':'<p class="small">এখন রিনিউয়ের সময় হয়নি কারো।</p>';
 $('#fubox').innerHTML=FU.length?'<div class="gl">'+FU.map(l=>`<div class="glr lr" data-id="${l.id}" style="grid-template-columns:1fr auto;cursor:pointer"><div><b>${esc(l.biz)}</b><div class="small">${esc(l.name)} · ${ST[l.st]}${l.owner!=null?' · '+mm(l.owner):''}</div></div><span class="pill${l.nf<dayStart(Date.now())?' need':''}">${l.nf<dayStart(Date.now())?'মিস হয়েছে':'আজ'}</span></div>`).join('')+'</div>':'<p class="small">আজ কোনো ফলো-আপ নেই। লিড প্রোফাইলে পরের ফলো-আপের তারিখ দিলে এখানে আসবে।</p>';
}
