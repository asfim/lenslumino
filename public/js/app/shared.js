/* Used by the dashboard, the client portal and the public quotation page. */
const PTYPES=EN?['Design','Motion Graphics','Promotional Content / Reels']:['ডিজাইন','মোশন গ্রাফিক্স','প্রমোশনাল কনটেন্ট / রিলস'];
const STG=EN?['Promoter Selection','Script','Shooting','Editing']:['প্রোমোটার সিলেকশন','স্ক্রিপ্ট','শুটিং','এডিটিং'];
const PM=EN?['bKash','Nagad','Bank','Cash']:['বিকাশ','নগদ','ব্যাংক','ক্যাশ'];
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const pymd=v=>{const [y,m,d]=v.split('-').map(Number);return new Date(y,m-1,d).getTime()};
const tk=n=>'৳'+Math.round(n).toLocaleString(EN?'en-US':'bn-BD');
const GRT=['#ffd7c2,#ff8a65','#d4f1e8,#62c3a4','#fff1b8,#ffc93c','#dfe6ff,#7b96ff','#f6d6ff,#c07be8','#ffe0e6,#ff8fa8'];

/* ---------- popup ---------- */
function qModal(html){$('#mbox').classList.add('wide');$('#mbox').innerHTML=html;$('#modal').classList.add('open')}
let onModalClose=null;
function closeModal(){$('#modal').classList.remove('open');$('#mbox').classList.remove('wide','invm','rbox');if(onModalClose)onModalClose()}
$('#modal')?.addEventListener('click',e=>{if(e.target.id==='modal'||e.target.closest('[data-qx],#mx'))closeModal()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#modal')?.classList.contains('open'))closeModal()});
const MX='<button class="mxb" data-qx aria-label="'+(EN?'Close':'বন্ধ করুন')+'">×</button>';
/* Run an async action from a button that stays disabled until it is done. Errors land in errEl or a toast. */
async function busy(b,fn,errEl){if(b.disabled)return;b.disabled=true;if(errEl)errEl.textContent='';try{return await fn()}catch(e){if(errEl&&errEl.isConnected)errEl.textContent=e.message;else toast(e.message)}finally{b.disabled=false}}

/* ---------- files ---------- */
/* A smaller JPEG of a picture, or the first frames of a video. Gives null when the browser cannot read the file. */
async function shrink(file,max,quality=.82){
 const u=URL.createObjectURL(file),video=file.type.startsWith('video/');
 try{const m=document.createElement(video?'video':'img');
  await new Promise((ok,no)=>{m.onerror=no;if(video){m.muted=true;m.onloadeddata=()=>{m.currentTime=Math.min(.5,m.duration/2||0)};m.onseeked=ok;setTimeout(no,8000)}else m.onload=ok;m.src=u});
  const w=m.videoWidth||m.naturalWidth,h=m.videoHeight||m.naturalHeight,k=Math.min(1,max/Math.max(w,h)),c=document.createElement('canvas');
  c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(m,0,0,c.width,c.height);
  return await new Promise(ok=>c.toBlob(ok,'image/jpeg',quality))}
 catch(e){return null}finally{URL.revokeObjectURL(u)}
}
/* Screenshots and receipts only need to be readable, so they go up small. */
const photo=async file=>file?await shrink(file,1600)||file:null;

/* ---------- ONE invoice design, used everywhere (dashboard, quotation link, portal) ---------- */
const vSt=v=>v.st===3?'paid':v.st===2?'ver':v.st<-1?'off':(v.st>=0&&v.due&&v.due<Date.now())?'od':'un';
/* D: client and package, inv: both installments, v: the one to show. pay: show the TrxID box. */
const invObj=(D,inv,v,pay,team)=>({id:v.id,no:v.no,code:D.code,biz:D.biz,name:D.name,phone:D.phone,issue:v.ts||Date.now(),due:v.due,qno:D.qno,by:D.by,items:D.items,disc:D.disc,dl:D.dl,start:D.start,
 inst:inv.map(x=>({k:x.k,amt:x.amt,no:x.no,cur:x.id===v.id,st:{paid:'paid',ver:'ver',off:'off'}[vSt(x)]||(x.st===-1?'later':'due')})),amt:v.amt,st:vSt(v),paid:v.paid,pm:v.pm,trx:v.trx,shot:v.shot||'',note:v.note,pay:pay&&v.st>=0&&v.st<2,team});
function invHTML(o){
 const stamp=(EN?{paid:['Paid','PAID'],ver:['Verifying','VERIFYING'],od:['Overdue','OVERDUE'],off:['Cancelled','CANCELLED'],un:['Unpaid','UNPAID']}:{paid:['পরিশোধিত','PAID'],ver:['যাচাই চলছে','VERIFYING'],od:['বকেয়া','OVERDUE'],off:['বাতিল','CANCELLED'],un:['অপরিশোধিত','UNPAID']})[o.st];
 const CO=S.company||{},yr=t=>fdate(t,false)+' '+new Date(t).getFullYear();
 const sub=o.items.reduce((a,x)=>a+x.q*x.p,0),tot=sub-(o.disc||0);
 return `<div class="invd">
  <div class="ivtop"><div class="ivbrand"><img src="${URLS.logo}" alt="LensLumino"><div class="small">Creative Content Marketing ${EN?'&amp;':'ও'} Business Growth Agency<br>Sister Concern of Buzzblu Group<br>${[CO.address,CO.phone,CO.email].filter(Boolean).map(esc).join(' · ')}</div></div>
   <div class="ivttl"><div class="ivword">INVOICE</div><div class="ivno">${o.no}</div><span class="ivst ${o.st}">${stamp[0]} · ${stamp[1]}</span></div></div>
  <div class="ivmeta">
   <div><span>${EN?'Bill To':'বিল প্রাপক'}</span><b>${esc(o.biz)}</b>${o.name?`<div>${esc(o.name)}</div>`:''}${o.phone?`<div>${o.phone}</div>`:''}<div>${EN?'Client Code':'ক্লায়েন্ট কোড'}: <b>${o.code}</b></div></div>
   <div class="ivdates"><div><span>${EN?'Issue Date':'ইস্যুর তারিখ'}</span><b>${yr(o.issue)}</b></div><div><span>${EN?'Due Date':'শেষ তারিখ'}</span><b>${o.due?yr(o.due):(EN?'At 50% completion':'কাজ ৫০% হলে')}</b></div><div><span>${EN?'Quotation':'কোটেশন'}</span><b>${o.qno}</b></div><div><span>${EN?'Sales':'সেলস'}</span><b>${o.by}</b></div>${o.dl?`<div><span>${EN?'Delivery Date':'কাজ শেষের তারিখ'}</span><b>${o.start?yr(o.start+o.dl*864e5):(EN?'Within '+o.dl+' days of advance':'অ্যাডভান্সের '+bn(o.dl)+' দিনের মধ্যে')}</b></div>`:''}</div>
  </div>
  <div class="ivsec">${EN?'Package Details':'প্যাকেজের বিবরণ'}</div>
  <table class="ivt"><thead><tr><th>#</th><th>${EN?'Service':'সার্ভিস'}</th><th>${EN?'Qty':'সংখ্যা'}</th><th>${EN?'Rate':'দর'}</th><th>${EN?'Total':'মোট'}</th></tr></thead><tbody>
   ${o.items.map((x,i)=>`<tr><td>${bn(i+1)}</td><td>${esc(x.n)}</td><td>${bn(x.q)}</td><td>${tk(x.p)}</td><td>${tk(x.q*x.p)}</td></tr>`).join('')}
  </tbody></table>
  <div class="ivsum"><div><span>${EN?'Subtotal':'সাবটোটাল'}</span><b>${tk(sub)}</b></div>${o.disc?`<div><span>${EN?'Discount':'ডিসকাউন্ট'}</span><b>-${tk(o.disc)}</b></div>`:''}<div class="g"><span>${EN?'Package Total':'প্যাকেজের মোট মূল্য'}</span><b>${tk(tot)}</b></div></div>
  <div class="ivsec">${EN?'Installments':'কিস্তির হিসাব'}</div>
  <div class="ivins">${o.inst.map(x=>`<div class="${x.cur?'cur':''}"><div><b>${(x.k===1?(EN?'1st Installment · Advance ':'১ম কিস্তি · অ্যাডভান্স '):(EN?'2nd Installment · At 50% completion · ':'২য় কিস্তি · কাজ ৫০% হলে · '))+bn(Math.round(x.amt/(tot||1)*100))+'%'}</b><span>${x.cur?(EN?'This invoice':'এই ইনভয়েস'):x.no}</span></div><b>${tk(x.amt)}</b><span class="pill ${x.st==='paid'?'ok':x.st==='ver'?'need':x.st==='later'?'':'done'}">${(EN?{paid:'Paid',ver:'Verifying',later:'Later',due:'Due',off:'Cancelled'}:{paid:'পরিশোধিত',ver:'যাচাই চলছে',later:'পরে',due:'বাকি',off:'বাতিল'})[x.st]}</span></div>`).join('')}</div>
  <div class="ivdue"><div><span>${EN?'Amount Due on This Invoice':'এই ইনভয়েসে পরিশোধযোগ্য'}</span><b>${tk(o.amt)}</b></div>${o.st==='paid'?`<div class="ivpaid">✓ ${EN?'Paid':'পরিশোধিত'} · ${fdate(o.paid)}<br><small>${PM[o.pm||0]} · ${o.trx?'TrxID '+esc(o.trx):(EN?'Verified':'যাচাই করা')}</small></div>`:o.st==='ver'?`<div class="ivpaid ver">${EN?'Payment details submitted, verification in progress':'পেমেন্টের তথ্য জমা হয়েছে, যাচাই চলছে'}<br><small>${PM[o.pm||0]} · ${o.trx?'TrxID '+esc(o.trx):(EN?'No TrxID provided':'TrxID দেওয়া হয়নি')}</small></div>`:''}</div>${(o.st==='paid'||o.st==='ver')&&o.shot?`<div class="ivshotw"><div class="ivsec" style="margin:0 0 6px">${EN?'Payment Screenshot from Client':'ক্লায়েন্টের দেওয়া পেমেন্টের স্ক্রিনশট'}</div><a href="${o.shot}" target="_blank" rel="noopener"><img class="ivshot" src="${o.shot}" alt="${EN?'Payment screenshot':'পেমেন্টের স্ক্রিনশট'}"></a></div>`:''}
  ${o.note?`<div class="ivnote"><b>${EN?'Note':'নোট'}</b><div>${esc(o.note)}</div></div>`:''}
  ${o.st==='un'||o.st==='od'?`<div class="ivpay"><div class="ivsec" style="margin-top:0">${EN?'How to Pay':'কীভাবে পরিশোধ করবেন'}</div><ol><li>${EN?'Open the <b>Payment</b> option in the bKash or Nagad app':'বিকাশ বা নগদ অ্যাপ থেকে <b>Payment</b> অপশনে যান'}</li><li>${CO.bkash||CO.nagad?(EN?'Merchant number: ':'মার্চেন্ট নম্বর: ')+[CO.bkash&&'<b>'+CO.bkash+'</b> ('+PM[0]+')',CO.nagad&&'<b>'+CO.nagad+'</b> ('+PM[1]+')'].filter(Boolean).join(' · '):(EN?'Message your sales representative for the payment number':'পেমেন্ট নম্বর জানতে আপনার সেলস প্রতিনিধিকে মেসেজ দিন')}</li><li>${EN?'Amount':'টাকার পরিমাণ'}: <b>${tk(o.amt)}</b> · ${EN?'Reference':'রেফারেন্স'}: <b>${o.code}</b></li><li>${EN?'After paying, enter the TrxID below or upload a payment screenshot':'পেমেন্টের পর নিচে TrxID দিন, অথবা পেমেন্টের স্ক্রিনশট দিন'}</li></ol>
   ${o.pay?`<div class="noprint"><div class="pm" style="margin-top:10px">${PM.slice(0,2).map((m,i)=>`<button type="button" data-ivpm="${i}" class="${i===IVPAY.pm?'on':''}">${m}</button>`).join('')}</div><label class="ivup"><input type="file" id="iv-shot" accept="image/*"><span class="ivupb"><i>＋</i><span><b>${EN?'Upload Payment Screenshot':'পেমেন্টের স্ক্রিনশট দিন'}</b><em>${EN?'Screenshot of a successful bKash/Nagad payment (optional if you enter a TrxID)':'বিকাশ/নগদের সফল পেমেন্টের ছবি (TrxID দিলে ঐচ্ছিক)'}</em></span></span></label><div class="ivtrx"><input class="inp" id="iv-trx" placeholder="${EN?'Enter TrxID, e.g. 8N7A2KQ9':'TrxID লিখুন, যেমন 8N7A2KQ9'}" aria-label="TrxID" autocomplete="off" autocapitalize="characters"><button class="btn sm" data-ivpay="${o.id}">${EN?'Submit':'জমা দিন'}</button></div><div class="err" id="iv-err" role="alert"></div></div>`
   :o.team?'<p class="small noprint" style="margin:6px 0 0">'+(EN?'Team view: in the client link and portal, this area has a box for the TrxID and screenshot.':'টিমের ভিউ: ক্লায়েন্টের লিংক আর পোর্টালে এখানে TrxID ও স্ক্রিনশট দেওয়ার বক্স থাকে।')+'</p>':''}</div>`:''}
  <div class="ivnote"><b>${EN?'Terms':'শর্তাবলি'}</b><div>${EN?'Work starts and the portal opens once the advance is paid. If the second installment is outstanding, further deliveries will be paused. See "Terms &amp; Agreement" in the portal for details.':'অ্যাডভান্স পরিশোধের পর কাজ শুরু হবে ও পোর্টাল চালু হবে। দ্বিতীয় কিস্তি বাকি থাকলে পরবর্তী ডেলিভারি সাময়িকভাবে স্থগিত থাকবে। বিস্তারিত পোর্টালের "শর্তাবলি ও চুক্তি" অংশে।'}</div></div>
  <div class="ivfoot"><div>${EN?'Thank you for working with LensLumino.':'LensLumino-এর সাথে কাজ করার জন্য ধন্যবাদ।'}<br><small>${EN?'This is a computer-generated invoice; no signature is required.':'এটি কম্পিউটারে তৈরি ইনভয়েস, স্বাক্ষরের প্রয়োজন নেই।'}</small></div><div class="ivsig"><span></span>${EN?'Approved by: Accounts':'অনুমোদন: অ্যাকাউন্টস'}</div></div>
 </div>`;
}
/* The payment box on an open invoice. Each page sets IVPAY.send to post the form and redraw. */
const IVPAY={pm:0,shot:null,send:null};
document.addEventListener('change',async e=>{if(e.target.id!=='iv-shot'||!e.target.files[0])return;const box=e.target.closest('.ivup').querySelector('.ivupb'),f=await photo(e.target.files[0]);IVPAY.shot=f;
 box.innerHTML=`<img src="${URL.createObjectURL(f)}" alt=""><span><b>${EN?'Screenshot added':'স্ক্রিনশট যোগ হয়েছে'}</b><em>${EN?'Tap again to change':'বদলাতে আবার চাপুন'}</em></span>`;toast(EN?'Screenshot added, now click "Submit"':'স্ক্রিনশট যোগ হয়েছে, এবার "জমা দিন" চাপুন')});
document.addEventListener('click',e=>{const b=e.target.closest('[data-ivpm],[data-ivpay],[data-iprint]');if(!b)return;
 if('iprint' in b.dataset){document.body.classList.add('pinv');window.print();setTimeout(()=>document.body.classList.remove('pinv'),500);return}
 if(b.dataset.ivpm){IVPAY.pm=+b.dataset.ivpm;$$('[data-ivpm]').forEach(x=>x.classList.toggle('on',x===b));return}
 const t=$('#iv-trx').value.trim(),er=$('#iv-err');
 if(t?!/^[a-z0-9]{6,60}$/i.test(t):!IVPAY.shot){er.textContent=EN?(t?'Enter a valid TrxID (English letters and numbers only), or leave it blank and upload a screenshot':'Enter a TrxID (at least 6 characters) or upload a payment screenshot'):(t?'সঠিক TrxID দিন (শুধু ইংরেজি অক্ষর ও সংখ্যা), অথবা ঘরটা খালি রেখে স্ক্রিনশট দিন':'TrxID দিন (কমপক্ষে ৬ অক্ষর) অথবা পেমেন্টের স্ক্রিনশট দিন');return}
 busy(b,async()=>{await IVPAY.send(b.dataset.ivpay,formOf({pm:IVPAY.pm,trx:t.toUpperCase(),shot:IVPAY.shot}));IVPAY.shot=null;toast(EN?'Payment details submitted. You will get a receipt once the team verifies it':'পেমেন্টের তথ্য জমা হয়েছে। টিম যাচাই করলে রিসিট পাবেন')},er)});

/* ---------- hover labels on charts ---------- */
const tip=$('#tip');
if(tip){document.addEventListener('mouseover',e=>{const c=e.target.closest('[data-tip]');if(c){tip.textContent=c.dataset.tip;tip.style.display='block'}else tip.style.display='none'});
document.addEventListener('mousemove',e=>{if(tip.style.display==='block'){tip.style.left=Math.min(e.clientX+12,innerWidth-180)+'px';tip.style.top=(e.clientY-36)+'px'}})}
