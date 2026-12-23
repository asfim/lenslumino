/* ---------- dashboard: server data, menu and overview ---------- */
let tab='ov',role='member',ivf='all',openG=new Set(),cur=null;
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
  if(n!==stateNo||!idle())return;applyState(j.state);if(!['guide','g-up','c-up','set','land'].includes(tab)){const y=scrollY;renderDash();scrollTo(0,y)}
  const nl=S.leads.filter(l=>!seen.has(l.id)).length,nv=S.sales.inv.filter(v=>v.st===2).length-wait;
  if(nl)toast('নতুন লিড এসেছে: '+bn(nl)+'টা');else if(nv>0)toast('নতুন পেমেন্টের তথ্য এসেছে, যাচাই বাকি')}catch(e){}
}
const TAB_URL={
 adm:'/dashboard/admin/overview',perf:'/dashboard/admin/performance',mem:'/dashboard/admin/members','h-kpi':'/dashboard/admin/kpi','h-str':'/dashboard/admin/restrictions',intg:'/dashboard/admin/integrations',land:'/dashboard/admin/landing-page',
 master:'/dashboard/accounts/master',sub:'/dashboard/accounts/sub',due:'/dashboard/accounts/dues',
 ov:'/dashboard/sales/overview',leads:'/dashboard/sales/leads',quo:'/dashboard/sales/quotations',inv:'/dashboard/sales/invoices',cli:'/dashboard/sales/clients',mkt:'/dashboard/sales/marketing',set:'/dashboard/sales/settings',port:'/dashboard/sales/portfolio',
 'c-ov':'/dashboard/content/overview','c-trk':'/dashboard/content/tracking','c-up':'/dashboard/content/upload','c-plan':'/dashboard/content/roadmap','c-cal':'/dashboard/content/calendar','c-kpi':'/dashboard/content/kpi',
 'g-ov':'/dashboard/design/overview','g-up':'/dashboard/design/upload','g-plan':'/dashboard/design/roadmap','g-kpi':'/dashboard/design/kpi',
 rep:'/dashboard/reports',guide:'/dashboard/system-guide'
};
const URL_TAB=Object.fromEntries(Object.entries(TAB_URL).map(([k,v])=>[v,k]));
document.addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;tab=b.dataset.tab;closeSide();renderDash();const u=TAB_URL[tab];if(u&&location.pathname!==u)history.pushState({tab},'',u);window.scrollTo(0,0)});
window.addEventListener('popstate',()=>{const t=URL_TAB[location.pathname];if(t){tab=t;renderDash()}});
function renderDash(){
 const allowed=NAV.filter(seeG).flatMap(g=>navItems(g).map(x=>x[0]));
 if(!allowed.includes(tab)){const own={admin:'adm',sales:'ov',designer:'g-ov',content:'c-ov',acc:'master'}[role];tab=allowed.includes(own)?own:allowed[0]}
 const g0=NAV.find(g=>g.items.some(x=>x[0]===tab));if(g0)openG.add(g0.k);
 renderSide();ss.set('ll-ui',tab);
 const u=TAB_URL[tab];if(u&&location.pathname==='/dashboard')history.replaceState({tab},'',u);
 const gset=['g-ov','g-up','g-plan','g-kpi'],cset=['c-ov','c-trk','c-up','c-plan','c-cal','c-kpi'],fset=['rep','adm','perf','mem','intg','master','sub','mkt','due','h-kpi','h-str'],real=['ov','leads','set','quo','inv','cli','port','lp'],v=tab==='land'?'lp':gset.includes(tab)?'gd':cset.includes(tab)?'cd':fset.includes(tab)?'fd':real.includes(tab)?tab:'ph';
 ['ov','leads','set','quo','inv','cli','gd','cd','fd','ph','port','lp'].forEach(t=>$('#t-'+t).classList.toggle('hidden',t!==v));
 if(v==='ov')renderOv();if(v==='leads')renderLeads();if(v==='set'){renderSet();if(typeof renderCms==='function')renderCms()}if(v==='quo')renderQuo();if(v==='inv')renderInv();if(v==='cli')renderCli();if(v==='ph')renderPh();if(v==='gd')renderDesign();if(v==='cd')renderContent();if(v==='fd')renderFin();if(v==='lp')renderLp();
}
const NAV=[
 {k:'admin',n:'Admin',c:'#15179e',ic:'<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/>',items:[['adm','Business Overview'],['perf','Team Performance'],['mem','Members & Permissions'],['h-kpi','KPI & Targets'],['h-str','Restrictions & Strikes'],['intg','Integrations (API)'],['land','Landing Page']]},
 {k:'acc',n:'Accounts',c:'#0f9f8f',ic:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M16 15h2"/>',items:[['master','Master Account'],['sub','Sub Account'],['due','Dues & Installments']]},
 {k:'sales',n:'Sales & CRM',c:'#2955d7',ic:'<path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/>',items:[['ov','Overview'],['leads','Lead List'],['quo','Quotations'],['inv','Invoices & Payments'],['cli','Clients & Portal'],['mkt','Marketing Spend'],['set','Landing & Lead Settings']]},
 {k:'content',n:'Content',c:'#e8590c',ic:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',items:[['c-ov','Overview & Leaderboard'],['c-trk','Video Tracking'],['c-up','Upload Work'],['c-plan','3-Day Roadmap'],['c-cal','Delivery Calendar'],['c-kpi','KPI & Time']]},
 {k:'design',n:'Graphic Design',c:'#7b5cff',ic:'<path d="M12 3a9 9 0 100 18c1 0 1.5-.8 1.5-1.5 0-1-1-1.3-1-2.3 0-.8.7-1.2 1.5-1.2H16a5 5 0 005-5c0-4.4-4-8-9-8z"/><circle cx="7.5" cy="11" r="1"/><circle cx="12" cy="7.5" r="1"/>',items:[['g-ov','Overview & Leaderboard'],['g-up','Upload Work'],['g-plan','3-Day Roadmap'],['g-kpi','Weekly KPI']]},
 {k:'rep',n:'Reports',c:'#0b7285',ic:'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h5"/>',items:[['rep','Sales, Dues & Member Report']]},
 {k:'hrm',n:'HRM',c:'#0ca678',href:'https://app.buzzblu.com/',ic:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.3-6 6.5-6s5.9 2.4 6.5 6"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14c2 .8 3.3 2.9 3.6 6"/>',items:[]},
 {k:'guide',n:'System Guide',admin:1,c:'#5f3dc4',ic:'<path d="M4 4h11a3 3 0 013 3v13H7a3 3 0 01-3-3z"/><path d="M18 20H7a3 3 0 01-3-3M8 8h6M8 12h6"/>',items:[['guide','Full System Guide']]}
];
const TAB_PERM={
 adm:'admin.overview',perf:'admin.performance',mem:'admin.members.view','h-kpi':'admin.kpi.view','h-str':'admin.discipline.view',intg:'admin.settings.view',land:'admin.landing',
 master:'acc.master.view',sub:'acc.sub.view',due:'acc.dues.view',
 ov:'menu.sales',leads:'sales.leads.view',quo:'sales.quotations.view',inv:'sales.invoices.view',cli:'sales.clients.view',mkt:'sales.marketing.view',set:'sales.cms.view',port:'sales.cms.view',
 'c-ov':'content.overview','c-trk':'content.tracking.view','c-up':'content.upload.create','c-plan':'content.roadmap.view','c-cal':'content.calendar.view','c-kpi':'content.kpi.view',
 'g-ov':'design.overview','g-up':'design.upload.create','g-plan':'design.roadmap.view','g-kpi':'design.kpi.view',
 rep:'reports.view'
};
const hasPerm=p=>{if(role==='admin')return true;const list=ME.perms||[];return list.includes(p)};
const navItems=g=>{
 if(role==='admin')return g.items;
 if(g.k==='acc'&&!ME.menus.includes('acc'))return g.items.filter(x=>x[0]==='due'&&(ME.money||hasPerm('acc.dues')));
 const byMenu=ME.menus.includes(g.k)||(g.k==='rep'&&ME.menus.includes('sales'));
 return g.items.filter(x=>hasPerm(TAB_PERM[x[0]])||(byMenu&&!(ME.perms||[]).some(p=>p===TAB_PERM[x[0]]||p.startsWith(g.k+'.'))));
};
const seeG=g=>{
 if(g.href)return true;
 if(role==='admin')return true;
 if(g.admin)return false;
 if(g.k==='admin')return hasPerm('menu.admin')||g.items.some(x=>hasPerm(TAB_PERM[x[0]]));
 if(g.k==='rep')return ME.menus.includes('sales')||hasPerm('reports.view');
 if(g.k==='acc')return ME.menus.includes('acc')||ME.money||hasPerm('acc.dues');
 return ME.menus.includes(g.k)||navItems(g).length>0;
};
function renderSide(){
 $('#dside').innerHTML=`<div class="dsh">${role==='admin'?'Viewing all departments as Admin':esc(ME.n)+' · Menus based on your permissions'}</div>`+NAV.filter(seeG).map(g=>g.href?`<div class="dg"><a class="gh" href="${g.href}" target="_blank" rel="noopener"><span class="ic" style="--gc:${g.c}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.ic}</svg></span><span class="gn">${g.n}</span><span class="car" aria-hidden="true">↗</span><span class="sr">(নতুন ট্যাবে খুলবে)</span></a></div>`:`<div class="dg${openG.has(g.k)?' open':''}${g.soon?' soon':''}"><button class="gh" data-g="${g.k}" aria-expanded="${openG.has(g.k)}"${g.soon?' disabled':''}><span class="ic" style="--gc:${g.c}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${g.ic}</svg></span><span class="gn">${g.n}</span>${g.soon?'<span class="sn">Soon</span>':'<span class="car">›</span>'}</button>
  ${g.items.length?`<div class="dsub">${navItems(g).map(x=>`<button data-tab="${x[0]}" class="${x[0]===tab?'on':''}">${x[1]}</button>`).join('')}</div>`:''}</div>`).join('');
}
$('#dside')?.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const k=b.dataset.g;openG.has(k)?openG.delete(k):openG.add(k);renderSide()});
function closeSide(){$('#dside').classList.remove('open');$('#dscrim').classList.remove('open')}
if($('#dmenu'))$('#dmenu').onclick=()=>{$('#dside').classList.add('open');$('#dscrim').classList.add('open')};
if($('#dscrim'))$('#dscrim').onclick=closeSide;
$('#ovexp').onclick=()=>{FD.rep={...FD.rep,p:FD.sov.p,f:FD.sov.f,t:FD.sov.t};repExport(role==='admin'?'all':'sales').then(r=>{if(!r){toast('Download failed, please try again');return}act('/exported',{what:'overview'});toast('Excel file downloaded')})};
$('#mypass').onclick=()=>fm('Change Password',[{id:'a',l:'Current Password',pw:'current-password'},{id:'b',l:'New Password (min 8 characters)',pw:'new-password'},{id:'c',l:'Confirm New Password',pw:'new-password'}],(v,er)=>{if(v.b!==v.c){er.textContent='New passwords do not match';return null}return act('/password',{current:v.a,password:v.b},er)},'Password updated');
if($('#myemail'))$('#myemail').onclick=()=>fm('Change Email',[{id:'e',l:'New Email',v:$('#myemail-lbl')?.textContent||''},{id:'a',l:'Current Password',pw:'current-password'}],async(v,er)=>{const r=await act('/email',{email:v.e,current:v.a},er);if(r&&$('#myemail-lbl'))$('#myemail-lbl').textContent=v.e;return r},'Email updated');
if($('#mywork'))$('#mywork').onclick=()=>{const defW={'কনটেন্ট':[['শীতের অফার রিল','স্কিনকেয়ার · Sales content']],'গ্রাফিক ডিজাইন':[['অফার পোস্ট সেট','স্কিনকেয়ার']],'অ্যাড সার্ভিস':[['মেসেজ ক্যাম্পেইন','Facebook · স্কিনকেয়ার']]};const curW=S.work||defW;fm('কাজের নমুনা যোগ করুন',[{id:'c',l:'ক্যাটাগরি',o:Object.keys(curW).map(k=>[k,k]),v:Object.keys(curW)[0]},{id:'nc',l:'অথবা নতুন ক্যাটাগরি লিখুন (ঐচ্ছিক)',opt:1},{id:'t',l:'শিরোনাম'},{id:'s',l:'সাব-টাইটেল (যেমন: স্কিনকেয়ার · Sales content)'},{id:'u',l:'ছবি বা ভিডিওর লিংক (ঐচ্ছিক)',opt:1},{id:'f',l:'অথবা ছবি/ভিডিও আপলোড (ঐচ্ছিক)',file:'image/*,video/*',opt:1}],async(v,er)=>{const cat=(v.nc||'').trim()||v.c;const w=JSON.parse(JSON.stringify(curW));w[cat]=w[cat]||[];w[cat].unshift([v.t,v.s,v.u||'']);const fd=new FormData();fd.append('work',JSON.stringify(w));fd.append('cat',cat);if(v.f&&v.f.files&&v.f.files[0])fd.append('media',v.f.files[0]);const r=await act('/work-samples',fd,er);if(r&&r.work)S.work=r.work;return r},'কাজের নমুনা যোগ হয়েছে')};
document.addEventListener('click',e=>{const b=e.target.closest('[data-rnok]');if(b)act('/renewals',{key:b.dataset.rnok}).then(j=>j&&toast('Renewal follow-up recorded'))});
$('#t-ov')?.addEventListener('click',e=>{const b=e.target.closest('[data-fdp]');if(!b)return;const [k,pp]=b.dataset.fdp.split('.');FD[k].p=pp;FD[k].f='';FD[k].t='';renderOv()});
$('#t-ov')?.addEventListener('change',e=>{const t=e.target;if(!t.dataset.fdi)return;const [k,w]=t.dataset.fdi.split('.');FD[k][w]=t.value;FD[k].p='c';renderOv()});
function renderPh(){
 if($('#gdf'))return;
 $('#t-ph').innerHTML=`<div class="dh"><div><div class="small">System Guide</div><h1>Full System Guide</h1><div class="small">Complete workflow, rules, and page connections for the team and developers.</div></div><button class="btn sm" id="gdprint">Print / PDF</button></div><iframe id="gdf" title="System Guide" style="width:100%;height:calc(100vh - 220px);min-height:520px;border:1px solid #e3e6ef;border-radius:14px;background:#fff"></iframe>`;
 $('#gdf').src=URLS.guide;
 $('#gdprint').onclick=()=>{try{$('#gdf').contentWindow.print()}catch(e){toast('Unable to print')}};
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
 fm('Monthly Target & Reward',[{id:'a',l:'Monthly Sales Target (BDT)',n:1,v:T.amt},{id:'r',l:'Reward (on target achieved)',v:T.rw,p:'e.g. 5,000 BDT Bonus'}],(v,er)=>act('/target',{amt:v.a,rw:v.r},er),'Target & reward updated','Only CEO/Founder can update this. Applies to every sales member.')}
$('#kpis')?.addEventListener('click',e=>{if(e.target.closest('[data-tgt]'))openTG()});
const myQ=()=>ownSales()?S.sales.q.filter(q=>q.by===ME.sales):S.sales.q;
const qTot=q=>q.items.reduce((a,x)=>a+x.q*x.p,0)-(q.disc||0);
const qNo=q=>q.no,iNo=v=>v.no;
const leadOf=id=>S.leads.find(l=>l.id===id)||{name:'',biz:'',phone:''};
const qOf=id=>S.sales.q.find(q=>q.id===id);
/* Labels may hold markup, so callers escape what people typed. */
const hbars=(rows,max)=>rows.map(([l,n])=>`<div class="hb"><span>${l}</span><div class="tr"><i style="width:${max?n/max*100:0}%"></i></div><span class="n">${bn(n)}</span></div>`).join('');
function renderOv(){
 const L=ownLeads(),[ps,pe]=fdRange(FD.sov),inP=t=>t!=null&&t>=ps&&t<pe,PN=fdLabel(FD.sov);
 $('#ovfd').innerHTML=fdBar('sov');
 const mq=myQ(),qids=new Set(mq.map(q=>q.id));
 const lp=L.filter(l=>inP(l.ts)),acc=mq.filter(q=>inP(q.acc)&&!q.cx),SQ=mq.filter(q=>soldIn(q,ps,pe)),inv=S.sales.inv.filter(v=>qids.has(v.q));
 const onb=inv.filter(v=>v.k===1&&v.st===3&&inP(v.paid)),col=inv.filter(v=>v.st===3&&inP(v.paid));
 const nw=L.filter(l=>l.st===0).length,hot=lp.filter(l=>score(l).lv==='Hot').length;
 const cin=col.reduce((a,v)=>a+v.amt,0),cNew=col.filter(v=>v.k===1).reduce((a,v)=>a+v.amt,0),cOld=cin-cNew,sold=SQ.reduce((a,q)=>a+qTot(q),0),wait=acc.filter(q=>saleTs(q)==null).length;
 $('#ov-title').textContent=`${PN}: ${lp.length} Leads · ${acc.length} Bookings · ${SQ.length} Sales · Cash In ${tk(cin)}`;
 const K=(v,l,c,k,sub)=>`<div class="kpi" style="--kc:${c}"><span class="kic">${ic(k)}</span><div class="v">${v}</div><div class="l">${l}</div>${sub?`<div class="ks">${sub}</div>`:''}</div>`;
 const m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);const ms=m0.getTime(),mAcc=mq.filter(q=>soldIn(q,ms)),mSale=mAcc.reduce((x,q)=>x+qTot(q),0),mCash=inv.filter(v=>v.st===3&&v.paid>=ms).reduce((x,v)=>x+v.amt,0),TGT=tgtOf().amt,mp=Math.min(100,Math.round(mSale/TGT*100));
 const T=tgtOf(),hit=mSale>=T.amt;
 const who=ownSales()?'Your':'Team';
 const MS=`<div class="kpi kcash kmonth" style="--kc:#2955d7"><span class="kic">${ic('money')}</span><div class="v">${tk(mSale)}</div><div class="l">${who} Total Sales This Month</div><div class="mbar"><i style="width:${mp}%"></i></div><div class="ks">Monthly Target ${tk(TGT)} · ${mp}% achieved${role==='admin'?' · <button class="lnk" data-tgt="1">Edit Target & Reward</button>':''}</div>${T.rw?`<div class="rwd${hit?' got':''}">${hit?'Reward Earned: ':'Target Reward: '}<b>${esc(T.rw)}</b></div>`:''}<div class="kbr"><div><span>Confirmed Sales</span><b>${mAcc.length}</b></div><div><span>Cash Collected This Month</span><b>${tk(mCash)}</b></div></div>${role==='admin'?`<div class="mmem">${MEM.map((n,i)=>{const sq=S.sales.q.filter(q=>q.by===i&&soldIn(q,ms)),v=sq.reduce((x,q)=>x+qTot(q),0);return `<div><span>${n}</span><b>${tk(v)}</b><small>${sq.length} sales · ${Math.min(100,Math.round(v/TGT*100))}%</small></div>`}).join('')}</div>`:''}</div>`;
 $('#kpis').innerHTML=MS+K(lp.length,'New Leads','#2955d7','search','Form, ads & manual entries')
  +K(acc.length,'Bookings','#7b5cff','check',wait?`Confirmed quotes · ${wait} awaiting advance`:'Confirmed quotes · all advances received')
  +K(SQ.length,'Sales','#0f9f8f','doc',`Advance confirmed · total ${tk(sold)}`)
  +K(hot,'Hot Leads','#d6336c','alert','From this period')
  +`<div class="kpi kcash" style="--kc:#e8590c"><span class="kic">${ic('money')}</span><div class="v">${tk(cin)}</div><div class="l">Total Cash In</div><div class="kbr"><div><span>New Sale Advance</span><b>${tk(cNew)}</b></div><div><span>Previous Due / 2nd Inst.</span><b>${tk(cOld)}</b></div></div><div class="ks">Calculated from confirmed invoices</div></div>`
  +K(inv.filter(v=>v.st===2).length,'Pending Verification','#b45309','check','TrxID received, needs check')
  +K(nw,'Pending Calls','#8a5200','clock','All time');
 const days=[];for(let i=13;i>=0;i--){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-i);const s=d.getTime(),e=s+864e5;days.push({d,n:L.filter(l=>l.ts>=s&&l.ts<e).length,today:i===0})}
 const mx=Math.max(1,...days.map(x=>x.n)),mi=days.findIndex(x=>x.n===mx);
 $('#daychart').innerHTML=days.map((x,i)=>`<div class="col${x.today?' today':''}" data-tip="${fdate(x.d,false)}: ${x.n} leads">${i===mi||x.today?`<b>${x.n}</b>`:''}<i style="height:${x.n/mx*85}%"></i></div>`).join('');
 $('#dayx').innerHTML=days.map((x,i)=>`<span>${x.today?'Today':(i%2===0?x.d.getDate():'')}</span>`).join('');
 $('#daytable').innerHTML='<tr><th>Date</th><th>Leads</th></tr>'+days.map(x=>`<tr><td>${fdate(x.d,false)}</td><td>${x.n}</td></tr>`).join('');
 const sr=Object.keys(SRC).map(k=>{const a=lp.filter(l=>l.src===k),w=a.filter(l=>l.st===4).length;return [esc(SRC[k]),a.length,w]});const smx=Math.max(1,...sr.map(r=>r[1]));
 $('#srcnote').textContent=`${PN}: Detected automatically from ?src= link tag`;
 $('#srcbars').innerHTML=sr.map(([l,n,w])=>`<div class="hb srow"><span>${l}</span><div class="tr"><i style="width:${n/smx*100}%"></i></div><span class="n">${n}</span><span class="cv">${n?`Sold ${w} · ${Math.round(w/n*100)}%`:'No leads yet'}</span></div>`).join('');
 const sc=['Hot','Warm','Cold'].map(k=>[`<span class="badge ${k}">${k}</span>`,lp.filter(l=>score(l).lv===k).length]);$('#scorebars').innerHTML=hbars(sc,Math.max(1,...sc.map(r=>r[1])));
 const pp=ST.map((s,i)=>[s,L.filter(l=>l.st===i).length]);$('#pipebars').innerHTML=hbars(pp,Math.max(...pp.map(r=>r[1])));
 const RN=renewList().filter(x=>!ownSales()||x.by==null||x.by===ME.sales),FU=fuList();
 $('#renewbox').innerHTML=RN.length?'<div class="gl">'+RN.map(x=>`<div class="glr" style="grid-template-columns:1fr auto"><div><b>${esc(x.name)}</b><div class="small">${x.code?x.code+' · ':''}${x.why}${x.by!=null?' · '+mm(x.by):''}</div></div><button class="btn ghost sm" data-rnok="${esc(x.key)}">Contacted</button></div>`).join('')+'</div>':'<p class="small">No clients due for renewal right now.</p>';
 $('#fubox').innerHTML=FU.length?'<div class="gl">'+FU.map(l=>`<div class="glr lr" data-id="${l.id}" style="grid-template-columns:1fr auto;cursor:pointer"><div><b>${esc(l.biz)}</b><div class="small">${esc(l.name)} · ${ST[l.st]}${l.owner!=null?' · '+mm(l.owner):''}</div></div><span class="pill${l.nf<dayStart(Date.now())?' need':''}">${l.nf<dayStart(Date.now())?'Missed':'Today'}</span></div>`).join('')+'</div>':'<p class="small">No follow-ups scheduled for today.</p>';
}

function renderPort(){
 const defW={'কনটেন্ট':[['শীতের অফার রিল','স্কিনকেয়ার · Sales content']],'গ্রাফিক ডিজাইন':[['অফার পোস্ট সেট','স্কিনকেয়ার']],'অ্যাড সার্ভিস':[['মেসেজ ক্যাম্পেইন','Facebook · স্কিনকেয়ার']]};
 const W=S.work||defW,el=$('#port-panel');if(!el)return;
 const cats=Object.keys(W);
 el.innerHTML=`<div class="dh"><div><div class="small">পোর্টফোলিও ম্যানেজমেন্ট</div><h1>আমাদের কাজের নমুনা</h1></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost sm" id="p-addcat">+ নতুন ক্যাটাগরি</button><button class="btn sm" id="p-add">+ কাজের নমুনা যোগ করুন</button></div></div>`
  +cats.map(c=>`<div class="panel" style="margin-bottom:16px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><h3>${esc(c)} (${(W[c]||[]).length})</h3><button class="btn ghost sm" style="color:#b42318" data-pcdel="${esc(c)}">ক্যাটাগরি ডিলিট</button></div>`
  +((W[c]||[]).length?`<div class="scroll"><table><thead><tr><th>শিরোনাম</th><th>সাব-টাইটেল</th><th>মিডিয়া</th><th>অ্যাকশন</th></tr></thead><tbody>${W[c].map((x,i)=>`<tr><td><b>${esc(x[0])}</b></td><td>${esc(x[1])}</td><td>${x[2]?`<a href="${esc(x[2])}" target="_blank" rel="noopener">দেখুন</a>`:'—'}</td><td><div style="display:flex;gap:6px"><button class="btn ghost sm" data-ped="${esc(c)}|${i}">এডিট</button><button class="btn ghost sm" style="color:#b42318" data-pdel="${esc(c)}|${i}">ডিলিট</button></div></td></tr>`).join('')}</tbody></table></div>`:'<p class="small">এই ক্যাটাগরিতে কোনো কাজ নেই।</p>')
  +'</div>').join('');
 const saveW=async(w,fd,msg)=>{if(!fd){fd=new FormData();fd.append('work',JSON.stringify(w))}const r=await act('/work-samples',fd);if(r&&r.work){S.work=r.work;renderPort();toast(msg)}return r};
 $('#p-addcat').onclick=()=>fm('নতুন ক্যাটাগরি যোগ করুন',[{id:'n',l:'ক্যাটাগরির নাম'}],async v=>{const w=JSON.parse(JSON.stringify(W));const k=v.n.trim();if(!k)return;w[k]=w[k]||[];return saveW(w,null,'ক্যাটাগরি যোগ হয়েছে')},'ক্যাটাগরি যোগ হয়েছে');
 $('#p-add').onclick=()=>fm('কাজের নমুনা যোগ করুন',[{id:'c',l:'ক্যাটাগরি',o:cats.map(k=>[k,k]),v:cats[0]},{id:'t',l:'শিরোনাম'},{id:'s',l:'সাব-টাইটেল'},{id:'u',l:'ছবি/ভিডিও/YouTube লিংক (ঐচ্ছিক)',opt:1},{id:'f',l:'অথবা ফাইল আপলোড (ঐচ্ছিক)',file:'image/*,video/*',opt:1}],async v=>{const w=JSON.parse(JSON.stringify(W));w[v.c]=w[v.c]||[];w[v.c].unshift([v.t,v.s,v.u||'']);const fd=new FormData();fd.append('work',JSON.stringify(w));fd.append('cat',v.c);if(v.f&&v.f.files&&v.f.files[0])fd.append('media',v.f.files[0]);return saveW(w,fd,'কাজের নমুনা যোগ হয়েছে')},'কাজের নমুনা যোগ হয়েছে');
}
document.addEventListener('click',e=>{
 const ed=e.target.closest('[data-ped]'),dl=e.target.closest('[data-pdel]'),cdl=e.target.closest('[data-pcdel]');
 if(!ed&&!dl&&!cdl)return;
 const defW={'কনটেন্ট':[['শীতের অফার রিল','স্কিনকেয়ার · Sales content']],'গ্রাফিক ডিজাইন':[['অফার পোস্ট সেট','স্কিনকেয়ার']],'অ্যাড সার্ভিস':[['মেসেজ ক্যাম্পেইন','Facebook · স্কিনকেয়ার']]};
 const W=JSON.parse(JSON.stringify(S.work||defW));
 if(ed){const [c,i]=ed.dataset.ped.split('|'),x=W[c][+i];fm('কাজের নমুনা এডিট করুন',[{id:'t',l:'শিরোনাম',v:x[0]},{id:'s',l:'সাব-টাইটেল',v:x[1]},{id:'u',l:'ছবি/ভিডিও/YouTube লিংক (ঐচ্ছিক)',v:x[2]||'',opt:1},{id:'f',l:'অথবা নতুন ছবি/ভিডিও আপলোড (ঐচ্ছিক)',file:'image/*,video/*',opt:1}],async v=>{W[c][+i]=[v.t,v.s,v.u||''];const fd=new FormData();fd.append('work',JSON.stringify(W));fd.append('cat',c);if(v.f&&v.f.files&&v.f.files[0]){fd.append('media',v.f.files[0]);fd.append('idx',i)}const r=await act('/work-samples',fd);if(r&&r.work){S.work=r.work;renderPort()}return r},'আপডেট হয়েছে')}
 if(dl){const [c,i]=dl.dataset.pdel.split('|');ask('এই কাজের নমুনাটি ডিলিট করতে চান?',{danger:1}).then(y=>{if(!y)return;W[c].splice(+i,1);act('/work-samples',{work:W}).then(r=>{if(r&&r.work){S.work=r.work;renderPort();toast('ডিলিট হয়েছে')}})})}
 if(cdl){const c=cdl.dataset.pcdel;ask(`"${c}" ক্যাটাগরি এবং এর সব কাজ ডিলিট করতে চান?`,{danger:1}).then(y=>{if(!y)return;delete W[c];act('/work-samples',{work:W}).then(r=>{if(r&&r.work){S.work=r.work;renderPort();toast('ক্যাটাগরি ডিলিট হয়েছে')}})})}
});

function renderPartners(){
 const el=$('#partners-panel');if(!el)return;
 const P=S.partners||[['GlowUp Skin','Skincare',''],['Velvet Wear','Fashion',''],['Urban Bite','Food & Cafe',''],['TechNest BD','Gadgets',''],['PureAura','Beauty',''],['CraftHome','Home Decor',''],['FitFuel','Health',''],['StyleCraft','Clothing','']];
 el.innerHTML=`<div class="dh"><div><div class="small">মার্কেটিং পার্টনার</div><h1>Marketing Partner of (${P.length})</h1></div><button class="btn sm" id="pt-add">+ নতুন পার্টনার যোগ করুন</button></div>`
  +`<div class="scroll"><table><thead><tr><th>লোগো</th><th>নাম</th><th>ক্যাটাগরি</th><th>অ্যাকশন</th></tr></thead><tbody>${P.map((x,i)=>`<tr><td>${x[2]?`<img src="${esc(x[2])}" style="width:34px;height:34px;object-fit:contain;border-radius:6px">`:'—'}</td><td><b>${esc(x[0])}</b></td><td>${esc(x[1]||'—')}</td><td><div style="display:flex;gap:6px"><button class="btn ghost sm" data-pted="${i}">এডিট</button><button class="btn ghost sm" style="color:#b42318" data-ptdel="${i}">ডিলিট</button></div></td></tr>`).join('')}</tbody></table></div>`;
 const saveP=async(list,fd,msg)=>{if(!fd){fd=new FormData();fd.append('partners',JSON.stringify(list))}const r=await act('/partners',fd);if(r&&r.partners){S.partners=r.partners;renderPartners();toast(msg)}return r};
 $('#pt-add').onclick=()=>fm('নতুন পার্টনার যোগ করুন',[{id:'n',l:'পার্টনারের নাম'},{id:'c',l:'ক্যাটাগরি (ঐচ্ছিক)',opt:1},{id:'u',l:'লোগো লিংক (ঐচ্ছিক)',opt:1},{id:'f',l:'অথবা লোগো আপলোড (ঐচ্ছিক)',file:'image/*',opt:1}],async v=>{const list=JSON.parse(JSON.stringify(P));list.unshift([v.n,v.c||'',v.u||'']);const fd=new FormData();fd.append('partners',JSON.stringify(list));fd.append('idx','0');if(v.f&&v.f.files&&v.f.files[0])fd.append('logo',v.f.files[0]);return saveP(list,fd,'পার্টনার যোগ হয়েছে')},'পার্টনার যোগ হয়েছে');
}
document.addEventListener('click',e=>{
 const ed=e.target.closest('[data-pted]'),dl=e.target.closest('[data-ptdel]');
 if(!ed&&!dl)return;
 const P=JSON.parse(JSON.stringify(S.partners||[]));
 if(ed){const i=+ed.dataset.pted,x=P[i];fm('পার্টনার এডিট করুন',[{id:'n',l:'নাম',v:x[0]},{id:'c',l:'ক্যাটাগরি',v:x[1]||'',opt:1},{id:'u',l:'লোগো লিংক (ঐচ্ছিক)',v:x[2]||'',opt:1},{id:'f',l:'অথবা নতুন লোগো আপলোড (ঐচ্ছিক)',file:'image/*',opt:1}],async v=>{P[i]=[v.n,v.c||'',v.u||''];const fd=new FormData();fd.append('partners',JSON.stringify(P));fd.append('idx',String(i));if(v.f&&v.f.files&&v.f.files[0])fd.append('logo',v.f.files[0]);const r=await act('/partners',fd);if(r&&r.partners){S.partners=r.partners;renderPartners()}return r},'আপডেট হয়েছে')}
 if(dl){const i=+dl.dataset.ptdel;ask('এই পার্টনারকে ডিলিট করতে চান?',{danger:1}).then(y=>{if(!y)return;P.splice(i,1);act('/partners',{partners:P}).then(r=>{if(r&&r.partners){S.partners=r.partners;renderPartners();toast('ডিলিট হয়েছে')}})})}
});
