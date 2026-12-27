/* ---------- discipline: restrictions and strikes (design + content). Missed deadlines are added by the server. ---------- */
function discOf(n){const X=S.disc,ms=mStart(),f90=Date.now()-90*864e5,L=X.list.filter(x=>x.n===n&&x.ts>=ms),L90=X.list.filter(x=>x.n===n&&x.ts>=f90),r=L.length,s=Math.floor(L90.length/X.per);return {L,r,r90:L90.length,s,left:X.per-L90.length%X.per,red:s>=X.max,pun:s?X.pun[Math.min(s,X.pun.length)-1]:''}}
function discPill(n){const d=discOf(n);return d.red?`<span class="pill late">Strikes ${bn(d.s)} · Red alert</span>`:d.s?`<span class="pill need">Strikes ${bn(d.s)} · Restrictions ${bn(d.r)}</span>`:d.r?`<span class="pill">Restrictions ${bn(d.r)}</span>`:`<span class="pill ok">Clear</span>`}
const KL={d:'Graphic designer: approved work per day',c:'Video editor: daily target',cm:'Video editor: daily minimum',cam:'Cinematographer: shoots per day',camd:'Cinematographer: shoot days per month',sw:'Script writer: scripts per day'};

/* ---------- content dept: roles, video cards, deadlines ---------- */
const CCAT=['Reel / Short Video','Promo Video','Product Review','Testimonial','Other'];
const CROLE={ed:'Editor',cam:'Cinematographer',sw:'Script Writer'};
const STR=['cam','sw','cam','ed'],RST={sw:1,cam:2,ed:3};
const CMEM=()=>S.fin.mem.filter(m=>m.dep==='Content').flatMap(m=>posOf(m).map(r=>({n:m.n,r})));
const cOf=r=>CMEM().filter(m=>m.r===r).map(m=>m.n);
const cDl=c=>c.obts+c.dld*864e5;
/* While a card waits for the client its deadline keeps moving. */
function cEff(J,g){return g.due+(J.hold&&!g.dn?Math.max(0,Date.now()-J.hold):0)}
function cLate(J,g){return (g.dn||Date.now())>cEff(J,g)}
function cCorOpen(J){const c=J.cor[J.cor.length-1];return c&&!c.fx?c:null}
function cWorks(){const o=[];S.content.jobs.forEach(J=>J.stg.forEach((g,s)=>{if(s>0&&g.dn)o.push({ty:STR[s],by:g.by,ts:g.dn,c:J.c,cat:J.cat,J,s,g})}));return o}
const cDur=ms=>{const h=ms/36e5;return h<24?Math.max(1,Math.round(h)).toLocaleString('en-US')+' hr':(h/24).toLocaleString('en-US',{maximumFractionDigits:1})+' days'};
const cStage=J=>J.st>=4?(cCorOpen(J)?'Correction in progress':'Delivered'):STG[J.st];
FD.cov={p:'w',f:'',t:'',ps:[['d','Today'],['tw','This Week'],['w','Last 7 Days'],['m','This Month'],['lm','Last Month'],['all','All Time']]};
let CV={cl:'all',sf:'all',up:{r:null,cl:0,j:'',cat:0,by:'',t:'',link:'',d:''}};
const ccl=i=>S.content.cls[i];
FD.ckpi={p:'w',f:'',t:''};
/* The KPI page's period: its days (newest last), working days without Fridays, and whether each day gets a column. */
function ckRange(){let [f0,f1]=fdRange(FD.ckpi);const e=dayStart(Date.now())+864e5;if(f1>e)f1=e;if(!f0)f0=dayStart(Math.min(Date.now(),...cWorks().map(x=>x.ts)));
 const days=[];for(let t=f0;t<f1;t+=864e5)days.push(dayStart(t+36e5));const wd=days.filter(t=>new Date(t).getDay()!==5).length;return {f0,f1,days,wd,cols:days.length<=14}}
function cRange(){let [f0,f1]=fdRange(FD.cov);const e=dayStart(Date.now())+864e5;if(f1>e)f1=e;if(!f0)f0=dayStart(Math.min(Date.now(),...S.content.cls.map(c=>c.obts)));return [f0,f1]}
function cJobRow(J){const g=J.stg[J.st],co=cCorOpen(J),late=g&&!g.dn&&cLate(J,g);
 return `<div class="panel jc${J.urg?' urg':''}"><div class="jch"><div><b>${esc(J.t)}</b><div class="small">${esc(ccl(J.c).n)} · ${CCAT[J.cat]}</div></div><div class="jtg">${J.urg?`<span class="pill late">Urgent${J.udl?' · '+fdate(J.udl,false):''}</span>`:''}${late?'<span class="pill late">Overdue</span>':''}${J.hold?'<span class="pill need">Waiting on client</span>':''}${J.cor.length?`<span class="pill">${bn(J.cor.length)}× corrected</span>`:''}</div></div>
 <div class="jst">${[0,1,2,3,4].map(s=>`<div class="js ${s<J.st||(s===4&&J.st===4)?'d':s===J.st?'c':''}"><i></i><span>${s<4?STG[s]:'Delivery'}</span></div>`).join('')}</div>
 <div class="jnow"><span class="small">${co?`Correction in progress · ${esc(co.by)} · "${esc(co.note)}"`:J.st>=4?'Delivered '+fdate(J.stg[3].dn):g?`${STG[J.st]} · ${esc(g.by)} · Assigned ${fdate(g.as)} · Deadline ${fdate(cEff(J,g))}${g.ac?'':' · Not yet accepted'}`:'Not started yet, awaiting promoter selection'}</span><button class="btn ghost sm" data-cjob="${J.id}">Details</button></div></div>`}
function openJob(id){const C=S.content,J=C.jobs.find(x=>x.id===id);if(!J)return;const me=ME.self?ME.n:null,adm=!ME.self,g=J.stg[J.st],co=cCorOpen(J),pick=!g&&J.st<4&&ME.pos.includes(STR[J.st]);
 const can=adm||(me&&((g&&g.by===me)||(co&&co.by===me)||pick));
 const rows=STG.map((n,s)=>{const x=J.stg[s];if(!x)return [n,'—','—','—','—','—','—','<span class="small">Pending</span>',''];const lt=cLate(J,x);
  return [`<b>${n}</b>`,esc(x.by),fdate(x.as),x.ac?fdate(x.ac):'—',x.dn?fdate(x.dn):'—',x.dn?cDur(x.dn-x.as):'In progress',fdate(cEff(J,x)),x.dn?(lt?'<span class="pill late">Late</span>':'<span class="pill ok">On time</span>'):(lt?'<span class="pill late">Overdue</span>':'<span class="pill need">In progress</span>'),x.link?`<a href="${esc(x.link)}" target="_blank" rel="noopener">Link</a>`:''] });
 const tb=(h,r)=>`<div style="overflow:auto"><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${r.map(x=>`<tr>${x.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="small">Nothing here</td></tr>`}</tbody></table></div>`;
 $('#mbox').classList.add('rbox');
 $('#mbox').innerHTML=`<div style="display:flex;justify-content:space-between;gap:10px;align-items:start"><div><div class="small">${esc(ccl(J.c).n)} · ${CCAT[J.cat]}</div><h2 style="font-size:22px;margin:2px 0">${esc(J.t)}</h2><div class="small">Now: <b>${cStage(J)}</b>${J.urg?' · <b style="color:#b42318">Urgent</b>':''}</div></div><button id="mx" aria-label="Close" style="background:none;border:0;font-size:26px;cursor:pointer;color:inherit">×</button></div>
 <h3 style="margin:14px 0 6px">Time by Stage</h3>${tb(['Stage','Who','Assigned','Accepted','Submitted','Time Taken','Deadline','Status','File'],rows)}
 <h3 style="margin:14px 0 6px">Corrections · ${J.cor.length?bn(J.cor.length)+'×':'None yet'}</h3>${tb(['#','When','Requested Change','Fixed By','Time Taken','File'],J.cor.map((c,k)=>[bn(k+1),fdate(c.ts),esc(c.note),esc(c.by),c.fx?cDur(c.fx-c.ts):'<span class="pill need">In progress</span>',c.link?`<a href="${esc(c.link)}" target="_blank" rel="noopener">Link</a>`:'']))}
 ${J.hold?`<div class="lockbar" style="margin-top:12px"><div><b>Clock paused</b><div>${esc(J.hw)}</div></div></div>`:''}
 <div class="jact">
 ${J.st<4&&can&&(pick||(g&&!g.ac))?`<button class="btn ghost" id="jb-ac">Accept task</button>`:''}
 ${(J.st<4&&can)||(co&&can)?`<div class="jsub"><label for="jb-l">${co?'Corrected file link':J.st===0?'Promoter name or profile link':'Work link (Google Drive)'}</label><div class="jrow"><input class="inp" id="jb-l" placeholder="${J.st===0&&!co?'e.g. Model Rima · 017...':'https://drive.google.com/...'}"><button class="btn" id="jb-sub">${co?'Submit correction':STG[J.st]+' done, submit'}</button></div></div>`:''}<div class="err" id="jb-err" role="alert"></div>
 ${adm&&J.st>=4&&!co?`<div class="jsub"><label for="jb-c">Client requested a correction? Describe what to change</label><div class="jrow"><input class="inp" id="jb-c" placeholder="e.g. Change the first 3 seconds"><button class="btn ghost" id="jb-cor">Add correction</button></div></div>`:''}
 ${adm&&J.st<4?`<div class="jsub"><label>${role==='admin'?'Admin & department head only':'Department head'}</label><div class="jrow">${role!=='admin'?'':J.urg?`<button class="btn ghost" id="jb-urg">Remove urgent</button>`:`<input class="inp" type="date" id="jb-ud" aria-label="Urgent due date" style="max-width:180px"><button class="btn ghost" id="jb-urg">Mark urgent</button>`}<button class="btn ghost" id="jb-hold">${J.hold?'Client delivered, resume clock':'Waiting on client, pause clock'}</button></div></div>`:''}
 ${!can&&!adm?'<p class="small">This stage belongs to another member; you can only view it.</p>':''}</div>`;
 $('#modal').classList.add('open');const close=()=>{$('#mbox').classList.remove('rbox');closePay()};$('#mx').onclick=close;
 const er=$('#jb-err'),go=async(b,path,data,msg)=>busy(b,async()=>{const j=await act('/videos/'+id+'/'+path,data,er);if(j){openJob(id);toast(j.message||msg)}});
 if($('#jb-ac'))$('#jb-ac').onclick=e=>go(e.target,'accept',{},'Acceptance time recorded');
 if($('#jb-sub'))$('#jb-sub').onclick=e=>{const link=$('#jb-l').value.trim();if(!link){er.textContent=J.st===0&&!co?'Enter the promoter name or link':'Enter a Google Drive link';return}go(e.target,'submit',{link})};
 if($('#jb-cor'))$('#jb-cor').onclick=e=>go(e.target,'correction',{note:$('#jb-c').value.trim()},'Correction added, sent to '+J.stg[3].by);
 if($('#jb-urg'))$('#jb-urg').onclick=e=>go(e.target,'urgent',{day:J.urg?null:$('#jb-ud').value||null},J.urg?'Urgent removed':'Marked urgent, it moves to the top of the roadmap');
 if($('#jb-hold'))$('#jb-hold').onclick=e=>{if(J.hold){go(e.target,'hold',{},'Clock resumed; the deadline was extended by the paused time');return}
  fm('Pause clock: '+esc(J.t),[{id:'w',l:'Why are you pausing the clock?',p:'e.g. The client product has not arrived yet'}],(v,x)=>act('/videos/'+id+'/hold',{reason:v.w},x),'Clock paused; the reason is shown in the client portal','The reason is also shown in the client portal. This time will not count toward the deadline.')};
}
function renderContent(){
 const C=S.content,el=$('#t-cd'),K=S.fin.kpi,me=ME.self?ME.n:null,now=Date.now(),D=864e5,M=CMEM();
 const head=(t,sub,btn)=>`<div class="dh"><div><div class="small">Content</div><h1>${t}</h1>${sub?`<div class="small">${sub}</div>`:''}</div>${btn||''}</div>`;
 const tbl=(h,rows,empty)=>`<div class="panel" style="overflow:auto"><table class="stack"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${h.length}" class="small">${empty||'Nothing here'}</td></tr>`}</tbody></table></div>`;
 const tg={ed:K.c,cam:K.cam,sw:K.sw},W=cWorks();
 if(tab==='c-ov'){
  const [f0,f1]=cRange(),inR=t=>t>=f0&&t<f1,WR=W.filter(x=>inR(x.ts)),nd=wdays(f0,f1),cnt=t=>WR.filter(x=>x.ty===t).length,cors=C.jobs.reduce((a,J)=>a+J.cor.filter(c=>inR(c.ts)).length,0);
  const lateN=C.jobs.reduce((a,J)=>a+J.stg.filter(g=>g.by!=='Admin'&&cLate(J,g)&&inR(Math.min(now,cEff(J,g)))).length,0);
  const ord=C.cls.reduce((a,c)=>a+c.t,0),dl=C.cls.reduce((a,c)=>a+c.d,0),pc=Math.round(dl/(ord||1)*100),[w0]=fdRange({p:'tw'}),wk=W.filter(x=>x.ty==='ed'&&x.ts>=w0).length,ms=mStart(),mo=W.filter(x=>x.ty==='ed'&&x.ts>=ms).length;
  const days=[];for(let t=dayStart(f1-1);t>=f0&&days.length<31;t-=D)days.push(dayStart(t+36e5));
  el.innerHTML=head('Overview & Leaderboard','Calculated automatically from video cards · '+fdLabel(FD.cov))+fdBar('cov')
  +kpiRow([[cnt('ed'),'Edited & Delivered','#e8590c','check'],[cnt('cam'),'Shot','#7b5cff','doc'],[cnt('sw'),'Scripted','#2955d7','doc'],[cors,'Corrections','#d6336c','alert'],[lateN,'Missed Deadlines','#b42318','clock']])
  +`<div class="dgrid" style="margin-bottom:14px"><div class="panel"><h3>Orders vs Delivery</h3><div class="dnum"><b>${bn(dl)} / ${bn(ord)}</b><span>videos delivered</span></div><div class="mbar"><i style="width:${pc}%"></i></div><div class="kbr" style="margin-top:10px"><div><span>Remaining</span><b>${bn(ord-dl)}</b></div><div><span>Completed</span><b>${bn(pc)}%</b></div><div><span>Delivered this week</span><b>${bn(wk)}</b></div><div><span>Delivered this month</span><b>${bn(mo)}</b></div></div></div>
   <div class="panel"><h3>Videos per Stage</h3><div class="kbr">${STG.map((n,s)=>`<div><span>${n}</span><b>${bn(C.jobs.filter(J=>J.st===s).length)}</b></div>`).join('')}<div><span>Correction in progress</span><b>${bn(C.jobs.filter(cCorOpen).length)}</b></div><div><span>Urgent</span><b style="color:#b42318">${bn(C.jobs.filter(J=>J.urg&&J.st<4).length)}</b></div></div></div></div>`
  +`<h3 style="margin:14px 0 8px">Leaderboard · ${bn(nd)} days</h3>`+tbl(['Member','Role','Work','Target','Achievement','Today','This Month'],M.filter(m=>!me||m.n===me).map(m=>{const c=WR.filter(x=>x.by===m.n).length,T=tg[m.r]*nd,p=Math.round(c/(T||1)*100),td=W.filter(x=>x.by===m.n&&dDay(x.ts)===0).length;
   const chip=m.r==='ed'?(td>=K.c?'<span class="pill ok">Target met</span>':td>=K.cm?'<span class="pill need">Minimum met</span>':'<span class="pill late">Below minimum</span>'):`<span class="small">${bn(td)}</span>`;
   return [`<b>${m.n}</b>`,CROLE[m.r],bn(c),bn(T)+(m.r==='sw'?' <span class="small">(provisional)</span>':''),`<div class="hb" style="grid-template-columns:minmax(0,1fr) 3.5em;margin:0"><div class="tr"><i style="width:${Math.min(100,p)}%"></i></div><span class="n">${bn(p)}%</span></div>`,chip,discPill(m.n)]}))
  +`<h3 style="margin:14px 0 8px">Work by Day</h3>`+tbl(['Date','Script','Shoot','Edit','Corrections','Total'],days.map(d=>{const w=WR.filter(x=>x.ts>=d&&x.ts<d+D),k=t=>w.filter(x=>x.ty===t).length,cr=C.jobs.reduce((a,J)=>a+J.cor.filter(c=>c.ts>=d&&c.ts<d+D).length,0);return [`<b>${dDay(d)===0?'Today':fdate(d,false)}</b>`,bn(k('sw')),bn(k('cam')),bn(k('ed')),bn(cr),`<b>${bn(w.length)}</b>`]}))
  +`<h3 style="margin:14px 0 8px">Deadlines & Progress by Client</h3>`+tbl(['Client','Due Date','Ordered','Delivered','Remaining','By Stage',''],C.cls.map((c,i)=>{const rm=c.t-c.d,left=Math.ceil((cDl(c)-now)/D),js=C.jobs.filter(J=>J.c===i),u=js.filter(J=>J.urg&&J.st<4).length;
   const pill=!rm?'<span class="pill ok">All done</span>':left<0?`<span class="pill late">${bn(-left)} days overdue</span>`:left<=5?`<span class="pill need">${bn(left)} days left</span>`:`<span class="pill">${bn(left)} days left</span>`;
   return [`<b>${esc(c.n)}</b><div class="small">Onboarded ${fdate(c.obts,false)} · ${bn(c.dld)}-day commitment</div>`,`${fdate(cDl(c),false)}<div>${pill}</div>`,bn(c.t),bn(c.d),bn(rm),`<span class="small">${STG.map((n,s)=>n.split(' ')[0]+' '+bn(js.filter(J=>J.st===s).length)).join(' · ')}</span>${u?` <span class="pill late">${bn(u)} urgent</span>`:''}`,c.po?`<a class="lnk" href="${URLS.portal}/view/${c.code}">View portal</a>`:'']}))}
 if(tab==='c-trk'){
  const SF=[['all','All'],['0',STG[0]],['1',STG[1]],['2',STG[2]],['3',STG[3]],['cor','Corrections'],['4','Delivered'],['urg','Urgent'],['late','Overdue']];
  let L=C.jobs.filter(J=>CV.cl==='all'||String(J.c)===CV.cl);
  if(me)L=L.filter(J=>J.stg.some(g=>g.by===me)||J.cor.some(c=>c.by===me)||(!J.stg.length&&ME.pos.includes('cam')));
  const f=CV.sf,lateOf=J=>{const g=J.stg[J.st];return g&&!g.dn&&cLate(J,g)};
  L=L.filter(J=>f==='all'||(f==='urg'?J.urg&&J.st<4:f==='late'?lateOf(J):f==='cor'?!!cCorOpen(J):f==='4'?J.st===4&&!cCorOpen(J):String(J.st)===f&&J.st<4));
  L.sort((a,b)=>(b.urg&&b.st<4)-(a.urg&&a.st<4)||lateOf(b)-lateOf(a)||(a.st===4)-(b.st===4)||ccl(a.c).obts-ccl(b.c).obts||a.id-b.id);
  el.innerHTML=head('Video Tracking','Every video is a card tracking assignments, submissions, and corrections'+(me?' · Your assigned work':''))
  +`<div class="panel fdbar"><div class="tabs" style="margin:0">${SF.map(x=>`<button class="${f===x[0]?'on':''}" data-csf="${x[0]}">${x[1]}</button>`).join('')}</div><select class="inp" id="cu-tc" style="width:auto" aria-label="Client"><option value="all">All clients</option>${C.cls.map((c,i)=>`<option value="${i}"${CV.cl===String(i)?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div>`
  +`<div class="jlist">${L.slice(0,40).map(cJobRow).join('')||'<div class="panel small">No videos match this filter</div>'}</div>${L.length>40?`<p class="small">${bn(L.length-40)} more videos; use the filters to find them.</p>`:''}`}
 if(tab==='c-up'){
  const u=CV.up,PO=Object.entries(CROLE).filter(([k])=>!me||ME.pos.includes(k));if(!PO.some(([k])=>k===u.r))u.r=(PO[0]||['ed'])[0];const r=u.r,s=RST[r],ppl=cOf(r);if(me)u.by=me;else if(!ppl.includes(u.by))u.by=ppl[0]||'';
  const cand=C.jobs.filter(J=>J.c===u.cl&&(J.st===s||(r==='ed'&&cCorOpen(J))||(u.rd>0&&J.st>s))).sort((a,b)=>(b.urg-a.urg)||a.id-b.id);if(!cand.some(J=>String(J.id)===String(u.j)))u.j=cand[0]?String(cand[0].id):'';
  const LB={ed:['Edited by','Edited work link'],cam:['Shot by','Raw footage link'],sw:['Written by','Script link']}[r];
  const recent=[...W.map(x=>({ts:x.ts,r:x.ty,c:x.c,t:x.J.t,by:x.by,link:x.g.link,k:''})),...C.jobs.flatMap(J=>J.cor.filter(c=>c.fx).map(c=>({ts:c.fx,r:'ed',c:J.c,t:J.t,by:c.by,link:c.link,k:' (correction)'})))].filter(x=>!me||x.by===me).sort((a,b)=>b.ts-a.ts).slice(0,15);
  el.innerHTML=head('Upload Work','Upload files to Google Drive and submit the link to advance the video card')+`<div class="upg"><div class="panel"><h3>Submit New Work</h3>
  ${PO.length<2?`<div class="small" style="margin-bottom:8px">Your role: <b>${CROLE[r]}</b></div>`:`<div class="q"><label>Role</label><div class="tabs" style="margin:0">${PO.map(([k,v])=>`<button class="${r===k?'on':''}" data-cur="${k}">${v}</button>`).join('')}</div></div>`}
  <div class="mm2"><div class="q"><label for="cu-d">Date</label><input class="inp" type="date" id="cu-d" max="${ymd(new Date())}" value="${u.d||ymd(new Date())}"></div><div class="q"><label for="cu-c">Client</label><select class="inp" id="cu-c">${C.cls.map((c,i)=>`<option value="${i}"${u.cl===i?' selected':''}>${esc(c.n)}</option>`).join('')}</select></div></div>
  <div class="q"><label for="cu-j">Video</label><select class="inp" id="cu-j">${cand.map(J=>`<option value="${J.id}"${String(J.id)===u.j?' selected':''}>${esc(J.t)}${cCorOpen(J)?' · Correction':''}${J.urg?' · Urgent':''}</option>`).join('')||'<option value="">This client has no videos at this stage</option>'}</select></div>
  <div class="q"><label for="cu-k">${r==='sw'?'Content type':'Category'}</label><select class="inp" id="cu-k">${CCAT.map((c,i)=>`<option value="${i}"${u.cat===i?' selected':''}>${c}</option>`).join('')}</select></div>
  ${me?'':`<div class="q"><label for="cu-b">${LB[0]}</label><select class="inp" id="cu-b">${ppl.map(n=>`<option${n===u.by?' selected':''}>${n}</option>`).join('')}</select></div>`}
  ${r==='ed'?`<div class="q"><label for="cu-t">Content title</label><input class="inp" id="cu-t" value="${esc(u.t)}" placeholder="e.g. New serum launch reel"></div>`:''}
  <div class="q"><label for="cu-l">${LB[1]}</label><input class="inp" id="cu-l" value="${esc(u.link)}" placeholder="https://drive.google.com/..."></div>
  ${(()=>{const cJ=C.jobs.find(J=>String(J.id)===u.j),dv=u.rd??(cJ&&cCorOpen(cJ)?Math.min(3,Math.max(1,cJ.cor.length)):0);return `<div class="q"><label for="cu-rd">Which round is this?</label><select class="inp" id="cu-rd">${RDN.map((x,i)=>`<option value="${i}"${dv===i?' selected':''}>${x}</option>`).join('')}</select><div class="small" style="margin-top:4px">Correction counts and times are tracked from here. No separate log needed.</div></div>`})()}
  <div class="err" id="cu-err" role="alert"></div><button class="btn" style="width:100%" id="cu-go"${u.j?'':' disabled'}>Submit</button>
  <p class="small" style="margin:10px 0 0">Submitting records the time. A submitted edit marks the video as delivered and sends it to the client portal. Scripts are not sent to the portal.</p></div>
  <div class="panel"><h3>Recent Submissions</h3><div style="overflow:auto"><table class="stack"><thead><tr><th>When</th><th>Role</th><th>Video</th><th>Who</th><th></th></tr></thead><tbody>${recent.map(x=>`<tr><td>${fdate(x.ts)}</td><td>${CROLE[x.r]}${x.k}</td><td>${esc(x.t)}</td><td>${esc(x.by)}</td><td>${x.link?`<a href="${esc(x.link)}" target="_blank" rel="noopener">Open</a>`:''}</td></tr>`).join('')||'<tr><td colspan="5" class="small">Nothing yet</td></tr>'}</tbody></table></div></div></div>`}
 if(tab==='c-plan'){
  const cap={0:4,1:cOf('sw').length*K.sw,2:cOf('cam').length*K.cam,3:cOf('ed').length*K.c},DN=['Today','Tomorrow','Day After'],RN=['Promoter Selection (Cinematographer)','Script Writer','Cinematographer','Editor'];
  const pri=J=>[J.urg?0:1,J.urg?(J.udl||0):0,cCorOpen(J)?0:1,ccl(J.c).obts,J.id];const cmp=(a,b)=>{const x=pri(a),y=pri(b);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]-y[i];return 0};
  const plan=[[],[],[]].map(()=>[[],[],[],[]]);let over=0;
  [0,1,2,3].forEach(s=>{const q=C.jobs.filter(J=>(J.st===s)||(s===3&&cCorOpen(J))).sort(cmp),cp=Math.max(1,cap[s]);q.forEach((J,k)=>{const d=Math.floor(k/cp);if(d<3)plan[d][s].push(J);else over++})});
  el.innerHTML=head('3-Day Roadmap','Who works on which video stage over the next 3 days')+`<div class="panel" style="margin-bottom:14px"><b>How it is scheduled</b><div class="small">Capacity per day: Editors ${cOf('ed').length} × ${K.c} = ${cap[3]}/day, Cinematographer ${cap[2]} shoots/day, Script ${cap[1]}/day. Priority: Urgent → Corrections → Oldest onboarded client.</div></div>
  ${over?`<div class="lockbar" style="margin-bottom:14px"><div><b>${bn(over)} items will not fit in 3 days</b><div>Consider more members or overtime to meet the deadlines.</div></div></div>`:''}
  <div class="rm3">${plan.map((day,di)=>`<div class="panel rmc"><div class="rmh"><b>${DN[di]}</b><span class="small">${fdate(now+di*D,false)}</span><span class="pill">${bn(day.flat().length)} items</span></div>
   ${day.map((L,s)=>L.length?`<div class="rms"><div class="small"><b>${RN[s]}</b> · ${bn(L.length)}/${bn(cap[s])}</div>${L.map(J=>`<button class="rmi rmj" data-cjob="${J.id}"><div><b>${esc(J.t)}</b><div class="small">${cCorOpen(J)&&s===3?'Correction · ':''}${J.stg[J.st]?esc(J.stg[J.st].by):'Unassigned'}</div></div>${J.urg?'<span class="pill late">Urgent</span>':''}</button>`).join('')}</div>`:'').join('')||'<p class="small">No work</p>'}</div>`).join('')}</div>`}
 if(tab==='c-cal'){
  const b=new Date();b.setDate(1);b.setMonth(b.getMonth()+(CV.mo||0));b.setHours(0,0,0,0);const y=b.getFullYear(),mo=b.getMonth(),nd=new Date(y,mo+1,0).getDate(),lead=(b.getDay()+1)%7,ev={},add=(t,o)=>{const k=rkey(t);(ev[k]=ev[k]||[]).push(o)};
  C.jobs.forEach(J=>{if(me&&!J.stg.some(g=>g.by===me))return;const g=J.stg[J.st];if(J.st<4&&g)add(cEff(J,g),{j:J.id,t:STG[J.st]+': '+J.t,w:g.by,c:J.urg?'u':cLate(J,g)?'l':'o'});if(J.urg&&J.udl&&J.st<4)add(J.udl,{j:J.id,t:'Urgent due: '+J.t,w:'',c:'u'});if(J.st===4&&J.stg[3].dn)add(J.stg[3].dn,{j:J.id,t:'Delivery: '+J.t,w:J.stg[3].by,c:'d'})});
  C.cls.forEach(c=>add(cDl(c),{t:'Client due date: '+c.n,w:bn(c.t-c.d)+' left',c:c.d>=c.t?'d':'u'}));
  const WD=['Sat','Sun','Mon','Tue','Wed','Thu','Fri'],cells=[];for(let i=0;i<lead;i++)cells.push('<div class="cd emp"></div>');
  for(let d=1;d<=nd;d++){const t=new Date(y,mo,d).getTime(),k=rkey(t),E=(ev[k]||[]).sort((a,b)=>'ulod'.indexOf(a.c)-'ulod'.indexOf(b.c));cells.push(`<div class="cd${dDay(t)===0?' td':''}"><b>${bn(d)}</b>${E.slice(0,3).map(e=>e.j?`<button class="ce ${e.c}" data-cjob="${e.j}" title="${esc(e.t)}">${esc(e.t)}</button>`:`<div class="ce ${e.c}" title="${esc(e.t)}">${esc(e.t)}</div>`).join('')}${E.length>3?`<span class="small">+${bn(E.length-3)} more</span>`:''}</div>`)}
  el.innerHTML=head('Delivery Calendar','Stage deadlines and client delivery dates',`<div style="display:flex;gap:8px;align-items:center"><button class="btn ghost sm" data-cmo="-1">← Prev Month</button><b>${b.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</b><button class="btn ghost sm" data-cmo="1">Next Month →</button></div>`)
  +`<div class="calk small"><span><i class="u"></i>Urgent / client due date</span><span><i class="l"></i>Overdue</span><span><i class="o"></i>Active stage</span><span><i class="d"></i>Delivered</span></div>
  <div class="panel cal"><div class="cw">${WD.map(w=>`<div>${w}</div>`).join('')}</div><div class="cg">${cells.join('')}</div></div><p class="small">Shoot dates are the shooting stage deadlines. Click an entry to open that video card.</p>`}
 if(tab==='c-kpi'){
  const R=ckRange(),PL=fdLabel(FD.ckpi),days=R.cols?R.days:[],inR=t=>t>=R.f0&&t<R.f1,cell=(n,d)=>W.filter(x=>x.by===n&&dayStart(x.ts)===d).length,vis=n=>!me||n===me,t0=dayStart(now);
  const th=`${days.map(d=>`<th>${d===t0?'Today ('+fdate(d,false)+')':fdate(d,false)}</th>`).join('')}`;
  const sec=(r,title,cls,note)=>{const ns=cOf(r).filter(vis);if(!ns.length)return '';return `<h3 style="margin:16px 0 8px">${title}</h3><div class="panel" style="overflow:auto"><table class="stack kt"><thead><tr><th>${CROLE[r]}</th>${th}<th>Total</th><th>Target</th><th>Achievement</th><th>Restrictions</th></tr></thead><tbody>${ns.map(n=>{const v=days.map(d=>cell(n,d)),t=W.filter(x=>x.by===n&&inR(x.ts)).length,T=tg[r]*R.wd,p=Math.round(t/(T||1)*100);return `<tr><td><b>${n}</b></td>${v.map(x=>`<td><span class="kc ${cls(x)}">${bn(x)}</span></td>`).join('')}<td><b>${bn(t)}</b></td><td>${bn(T)}</td><td><span class="pill ${p>=100?'ok':p>=70?'need':'late'}">${bn(p)}%</span></td><td>${discPill(n)}</td></tr>`}).join('')}</tbody></table></div>${note?`<p class="small">${note}</p>`:''}`};
  const mo=new Date(),mdays=new Date(mo.getFullYear(),mo.getMonth()+1,0).getDate();let mwd=0;for(let d=1;d<=mdays;d++)if(new Date(mo.getFullYear(),mo.getMonth(),d).getDay()!==5)mwd++;
  const camT=FD.ckpi.p==='m'?K.camd:Math.max(1,Math.round(K.camd*R.wd/(mwd||1)));
  const camRows=cOf('cam').filter(vis).map(n=>{const w=W.filter(x=>x.by===n&&x.ty==='cam'&&inR(x.ts)),dd=new Set(w.map(x=>dayStart(x.ts))).size,p=Math.round(dd/(camT||1)*100);return [`<b>${n}</b>`,bn(w.length)+' shoots',bn(dd)+' days',bn(camT)+' days',`<span class="pill ${p>=100?'ok':p>=60?'need':'late'}">${bn(p)}%</span>`]});
  const tm=M.filter(m=>vis(m.n)).map(m=>{const G=[];C.jobs.forEach(J=>J.stg.forEach((g,s)=>{if(s>0&&g.by===m.n&&g.dn&&inR(g.dn))G.push([J,g])}));const avg=G.length?G.reduce((a,[J,g])=>a+(g.dn-g.as),0)/G.length:0,ok=G.filter(([J,g])=>!cLate(J,g)).length,vids=m.r==='ed'?C.jobs.filter(J=>J.stg[3]&&J.stg[3].by===m.n&&J.stg[3].dn&&inR(J.stg[3].dn)):[],cr=vids.reduce((a,J)=>a+J.cor.length,0);
   return [`<b>${m.n}</b><div class="small">${CROLE[m.r]}</div>`,bn(G.length),G.length?cDur(avg):'—',G.length?bn(Math.round(ok/G.length*100))+'%':'—',m.r==='ed'?bn(cr):'—',m.r==='ed'&&vids.length?(cr/vids.length).toLocaleString('en-US',{maximumFractionDigits:1}):'—']});
  el.innerHTML=head('KPI & Time','Calculated automatically from video card submission timestamps · '+PL+' · '+bn(R.wd)+' working days')+fdBar('ckpi')
  +(R.cols?'':`<p class="small" style="margin:0 0 4px">${bn(R.days.length)}-day period, so only totals are shown instead of daily columns. Pick 14 days or fewer to see daily figures.</p>`)
  +sec('ed','Video Editor · Daily target '+bn(K.c)+', minimum '+bn(K.cm),x=>x>=K.c?'g':x>=K.cm?'y':'r','Green = target met, yellow = minimum met, red = below minimum.')
  +(camRows.length?`<h3 style="margin:16px 0 8px">Cinematographer · Shoot Days · ${PL}</h3><div class="panel" style="overflow:auto"><table class="stack"><thead><tr><th>Cinematographer</th><th>Shoots</th><th>Shoot Days</th><th>Target</th><th>Achievement</th></tr></thead><tbody>${camRows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`:'')
  +sec('cam','Cinematographer · Daily target '+bn(K.cam)+' shoots',x=>x>=K.cam?'g':x>0?'y':'r')
  +sec('sw','Script Writer · '+bn(K.sw)+' per day (provisional target)',x=>x>=K.sw?'g':x>0?'y':'r','The script writer KPI is not final yet. When an admin changes the numbers on the "KPI & Targets" page, they update here immediately.')
  +`<h3 style="margin:16px 0 8px">Time & Corrections · ${PL}</h3>`+tbl(['Member','Submitted','Avg. Time Taken','On Time','Total Corrections','Corrections per Video'],tm)}
 if(tab==='c-ov'){const CJ=S.content.jobs,cr=[1,2,3].map(k=>CJ.reduce((a,J)=>a+J.cor.filter(c=>(c.rd||Math.min(3,J.cor.indexOf(c)+1))===k).length,0)),fx=CJ.flatMap(J=>J.cor.filter(c=>c.fx&&c.ts)),avg=fx.length?fx.reduce((a,c)=>a+(c.fx-c.ts),0)/fx.length:0;
  $('#t-cd').insertAdjacentHTML('beforeend',`<div class="panel" style="margin-top:14px"><h3>Correction Rounds</h3><div class="kbr"><div><span>1st Correction</span><b>${bn(cr[0])}</b></div><div><span>2nd Correction</span><b>${bn(cr[1])}</b></div><div><span>3rd Correction</span><b>${bn(cr[2])}</b></div><div><span>Avg. Time to Fix</span><b>${avg?cDur(avg):'—'}</b></div></div><p class="small">Counted automatically from the round selected at upload.</p></div>`+['sw','cam','ed'].map(CBOARD).join(''))}
}
$('#t-cd')?.addEventListener('change',e=>{const t=e.target,u=CV.up;
 if(t.dataset.fdi){const [k,w]=t.dataset.fdi.split('.');FD[k][w]=t.value;FD[k].p='c';renderContent();return}
 if(t.id==='cu-tc'){CV.cl=t.value;renderContent();return}
 if(['cu-c','cu-d','cu-j','cu-k','cu-b','cu-rd'].includes(t.id)){cKeep();if(t.id==='cu-c'||t.id==='cu-j')u.rd=null;if(t.id==='cu-c')u.j='';renderContent()}});
function cKeep(){if($('#cu-rd'))CV.up.rd=+$('#cu-rd').value;const u=CV.up,v=id=>$(id)?$(id).value:null;u.d=v('#cu-d')||u.d;u.cl=+(v('#cu-c')??u.cl);u.j=v('#cu-j')??u.j;u.cat=+(v('#cu-k')??u.cat);if($('#cu-b'))u.by=v('#cu-b');if($('#cu-t'))u.t=v('#cu-t');if($('#cu-l'))u.link=v('#cu-l')}
$('#t-cd')?.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const C=S.content,d=b.dataset;
 if(d.fdp){const [k,pp]=d.fdp.split('.');FD[k].p=pp;FD[k].f='';FD[k].t='';renderContent();return}
 if(d.csf){CV.sf=d.csf;renderContent();return}
 if(d.cmo){CV.mo=(CV.mo||0)+ +d.cmo;renderContent();return}
 if(d.cjob){openJob(+d.cjob);return}
 if(d.cur){cKeep();CV.up.r=d.cur;CV.up.j='';renderContent();return}
 if(b.id==='cu-go'){cKeep();const u=CV.up,er=$('#cu-err');if(!u.j){er.textContent='Choose a video';return}
  busy(b,async()=>{const by=S.fin.mem.find(m=>m.n===u.by),j=await act('/videos/upload',{job:+u.j,position:u.r,member:by?by.id:null,category:u.cat,title:u.r==='ed'?u.t.trim():null,link:u.link.trim(),round:u.rd||0,day:u.d||null},er);
   if(j){CV.up={r:u.r,cl:u.cl,j:'',cat:u.cat,by:u.by,t:'',link:'',d:''};renderContent();toast(j.message)}});}
});
