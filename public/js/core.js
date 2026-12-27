/* Shared by every page: options, lead scoring, server calls and helpers. */
/* Column labels for .stack tables on phones (read by the td::before rule in the CSS). */
new MutationObserver(()=>{for(const c of document.querySelectorAll('.stack td:not([data-l])')){let i=0,p=c;while(p=p.previousElementSibling)i+=p.colSpan;c.dataset.l=c.closest('table').rows[0].cells[i]?.textContent||''}}).observe(document,{childList:true,subtree:true})
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
/* The team dashboard is in English; the landing page, client portal and quote page stay in Bengali. */
const EN=document.body.dataset.page==='dash';
const bn=n=>EN?String(n):String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

/* ---------- options ---------- */
const SQO={5:['যুক্তরাজ্য','কানাডা','অস্ট্রেলিয়া','ইউরোপ','মালয়েশিয়া / এশিয়া','অন্যান্য দেশ'],6:['দেশের ভেতরে ট্যুর','বিদেশ ট্যুর','হজ্জ / উমরাহ','এয়ার টিকেট','হোটেল বুকিং'],7:['স্টুডেন্ট ভিসা','ট্যুরিস্ট ভিসা','ওয়ার্ক ভিসা','বিজনেস / ফ্যামিলি ভিসা'],8:['ফ্ল্যাট বিক্রি','জমি / প্লট','বাসা ভাড়া','কমার্শিয়াল স্পেস']};
const SQL={5:'কোন দেশের স্টুডেন্ট বেশি পেতে চান?',6:'কোন প্যাকেজের ক্লায়েন্ট বেশি চান?',7:'কোন ভিসার ক্লায়েন্ট বেশি চান?',8:'কোন প্রপার্টির ক্লায়েন্ট বেশি চান?'};
const O={
 vol:['১০ জনের কম','১০ থেকে ৫০','৫০ থেকে ২০০','২০০-এর বেশি'],
 lsr:['ফেসবুক পেজ / অ্যাড','রেফারেন্স','অফিসে এসে','গুগল / ওয়েবসাইট','অন্য এজেন্ট'],
 sq:[],
 cat:['ফ্যাশন ও পোশাক','কসমেটিকস ও স্কিনকেয়ার','গ্যাজেট ও ইলেকট্রনিকস','খাবার','হোম ও লাইফস্টাইল','স্টুডেন্ট কনসালটেশন','ট্রাভেল এজেন্সি','ভিসা প্রসেসিং','রিয়েল এস্টেট','অন্যান্য'],
 age:['শুরু করব','৬ মাসের কম','৬ মাস থেকে ১ বছর','১ থেকে ৩ বছর','৩ বছরের বেশি','কাস্টম'],
 ch:['ফেসবুক / ইনস্টাগ্রাম','ওয়েবসাইট','ফিজিক্যাল শপ'],
 adb:['১০ হাজারের কম','১০ থেকে ৩০ হাজার','৩০ থেকে ৭০ হাজার','৭০ হাজারের বেশি','এখন অ্যাড চালাই না'],
 mk:['নিজে বানাই','নিজস্ব ডিজাইনার','অন্য এজেন্সি','ফ্রিল্যান্সার','কেউ না'],
 pr:['সেল কমে গেছে','অ্যাডে টাকা যায়, রেজাল্ট নেই','কনটেন্ট প্রফেশনাল না','নিয়মিত পোস্ট করতে পারি না','ব্র্যান্ড ভ্যালু তৈরি হচ্ছে না'],
 goal:['সেল / ক্লায়েন্ট বাড়ানো','ব্র্যান্ড পরিচিতি','নতুন প্রোডাক্ট বা সার্ভিস লঞ্চ','অ্যাড খরচ কমানো'],
 sv:['কনটেন্ট','কনসালটেশন','অ্যাড সার্ভিস'],
 cq:['৮ থেকে ১০টি','১৫ থেকে ২০টি','৩০টির বেশি','এখনো নিশ্চিত না'],
 ct:['প্রোডাক্ট ফটোগ্রাফি','ভিডিও / রিলস','গ্রাফিক ডিজাইন','ফুল প্যাকেজ'],
 kt:['বিজনেস অডিট','কনটেন্ট অডিট','ফ্রি কনসালটেশন কল'],
 kd:['আজই','আগামীকাল','এই সপ্তাহের যেকোনো দিন'],
 ap:['Facebook','Instagram','YouTube','TikTok'],
 ab:['১০ হাজারের কম','১০ থেকে ৩০ হাজার','৩০ থেকে ৭০ হাজার','৭০ হাজারের বেশি'],
 ag:['সেল / মেসেজ বাড়ানো','ফলোয়ার বাড়ানো','ব্র্যান্ড রিচ','ওয়েবসাইট ভিজিট'],
 sp:['এই সপ্তাহেই','১ মাসের মধ্যে','শুধু জানতে চাই'],
 tm:['সকাল (৯টা থেকে ১২টা)','দুপুর (১২টা থেকে ৩টা)','বিকাল (৩টা থেকে ৬টা)','সন্ধ্যা (৬টা থেকে ৯টা)']
};
const ST=['নতুন','কল করা হয়েছে','আগ্রহী','প্রপোজাল পাঠানো','সেল হয়েছে','হারানো'];
const SRC={'fb-ad':'মেটা অ্যাডস',youtube:'YouTube / পার্টনার লিংক',direct:'ল্যান্ডিং পেজ (সরাসরি)',manual:'হাতে যোগ করা (WhatsApp, কল, রেফারেল)'};
const MSRC=['WhatsApp / ইনবক্স','ফোন কল','রেফারেল (পরিচিত কেউ)','ইভেন্ট / মিটআপ','অফিসে এসেছেন','অন্য'];
const srcOf=l=>l.src==='manual'?(EN?'Manual · ':'হাতে যোগ · ')+(l.msrc||(EN?'Other':'অন্য')):SRC[l.src]||l.src;
const LOSTR=['দাম বেশি মনে হয়েছে','অন্য এজেন্সি নিয়েছে','এখন বাজেট নেই','যোগাযোগ করা যায়নি','শুধু তথ্য জানতে চেয়েছিলেন','অন্যান্য'];
const OFFERS=[
 {k:'default',n:'ডিফল্ট: গ্রোথ ও কনটেন্টের জন্য তথ্য',tag:'যেকোনো বিজনেসের গ্রোথের জন্য',t:'আপনার বিজনেসের গ্রোথ ও কনটেন্টের জন্য বেসিক তথ্য দিন, যাতে আমরা সঠিক সাপোর্ট দিতে পারি',s:'২-৩ মিনিটের একটা ছোট ফর্ম। আপনার বিজনেস, সমস্যা আর লক্ষ্য জেনে আমাদের টিম আপনার জন্য সঠিক পরামর্শ নিয়ে কল করবে।',b:'এখনই তথ্য দিন',f:'আপনার বিজনেস সম্পর্কে বলুন'},
 {k:'audit',n:'ফ্রি বিজনেস অডিট',tag:'সীমিত সময়ের জন্য ফ্রি',t:'ফ্রি বিজনেস অডিট: আপনার বিজনেস কোথায় আটকে আছে, আমরা খুঁজে দেব',s:'ফর্মে বেসিক তথ্য দিন। আমাদের টিম আপনার পেজ, কনটেন্ট আর অ্যাড দেখে কলে একটা পরিষ্কার অডিট দেবে।',b:'ফ্রি অডিট নিন',f:'ফ্রি বিজনেস অডিটের জন্য তথ্য দিন'},
 {k:'content',n:'ফ্রি কনটেন্ট অডিট',tag:'সীমিত সময়ের জন্য ফ্রি',t:'ফ্রি কনটেন্ট অডিট: আপনার পেজের কনটেন্ট কেন সেল আনছে না, জেনে নিন',s:'আপনার পেজের পোস্ট, ভিডিও আর ডিজাইন দেখে আমরা বলব কোথায় বদলালে রেজাল্ট আসবে।',b:'ফ্রি কনটেন্ট অডিট নিন',f:'ফ্রি কনটেন্ট অডিটের জন্য তথ্য দিন'},
 {k:'call',n:'ফ্রি কনসালটেশন কল',tag:'২০ মিনিটের ফ্রি কল',t:'ফ্রি কনসালটেশন কল বুক করুন, আপনার বিজনেসের গ্রোথ প্ল্যান নিয়ে কথা বলি',s:'ফর্মে আপনার সুবিধামতো সময় বেছে নিন। সেই সময়ে আমাদের একজন কনসালট্যান্ট কল করবেন।',b:'ফ্রি কল বুক করুন',f:'ফ্রি কলের জন্য তথ্য দিন'}
];

/* English labels for the dashboard. The stored values are indexes, so only the words change. */
if(EN){
 const put=(a,b)=>a.splice(0,a.length,...b);
 put(SQO[5],['United Kingdom','Canada','Australia','Europe','Malaysia / Asia','Other countries']);
 put(SQO[6],['Domestic tours','International tours','Hajj / Umrah','Air tickets','Hotel booking']);
 put(SQO[7],['Student visa','Tourist visa','Work visa','Business / family visa']);
 put(SQO[8],['Flat sale','Land / plot','House rent','Commercial space']);
 Object.assign(SQL,{5:'Which country do you want more students for?',6:'Which package do you want more clients for?',7:'Which visa do you want more clients for?',8:'Which property do you want more clients for?'});
 const OE={
  vol:['Fewer than 10','10 to 50','50 to 200','More than 200'],
  lsr:['Facebook page / ads','Referral','Walk-in','Google / website','Other agents'],
  cat:['Fashion & Apparel','Cosmetics & Skincare','Gadgets & Electronics','Food','Home & Lifestyle','Student Consultancy','Travel Agency','Visa Processing','Real Estate','Other'],
  age:['Just starting','Less than 6 months','6 months to 1 year','1 to 3 years','More than 3 years','Custom'],
  ch:['Facebook / Instagram','Website','Physical shop'],
  adb:['Under 10k','10k to 30k','30k to 70k','Over 70k','Not running ads now'],
  mk:['Make it ourselves','In-house designer','Another agency','Freelancer','Nobody'],
  pr:['Sales have dropped','Ads cost money, no results','Content is not professional','Can\'t post regularly','No brand value being built'],
  goal:['More sales / clients','Brand awareness','Launch a new product or service','Lower ad costs'],
  sv:['Content','Consultation','Ad service'],
  cq:['8 to 10','15 to 20','More than 30','Not sure yet'],
  ct:['Product photography','Video / Reels','Graphic design','Full package'],
  kt:['Business audit','Content audit','Free consultation call'],
  kd:['Today','Tomorrow','Any day this week'],
  ab:['Under 10k','10k to 30k','30k to 70k','Over 70k'],
  ag:['More sales / messages','More followers','Brand reach','Website visits'],
  sp:['This week','Within a month','Just exploring'],
  tm:['Morning (9 to 12)','Noon (12 to 3)','Afternoon (3 to 6)','Evening (6 to 9)']
 };
 for(const k in OE)if(Array.isArray(O[k])&&O[k].length===OE[k].length)put(O[k],OE[k]);
 put(ST,['New','Called','Interested','Proposal Sent','Won','Lost']);
 Object.assign(SRC,{'fb-ad':'Meta Ads',youtube:'YouTube / Partner link',direct:'Landing page (direct)',manual:'Added manually (WhatsApp, call, referral)'});
 put(MSRC,['WhatsApp / Inbox','Phone call','Referral (someone known)','Event / Meetup','Walked into the office','Other']);
 put(LOSTR,['Price felt too high','Went with another agency','No budget right now','Could not reach them','Only wanted information','Other']);
 const OFE={default:['Default: growth & content info','Basic information about your business growth and content, so we can give the right support'],audit:['Free Business Audit','Free business audit: we find where your business is stuck'],content:['Free Content Audit','Free content audit: learn why your page content is not selling'],call:['Free Consultation Call','Book a free consultation call to talk through your growth plan']};
 OFFERS.forEach(o=>{if(OFE[o.k]){o.n=OFE[o.k][0];o.t=OFE[o.k][1]}});
}

/* ---------- scoring ---------- */
function score(l){
 const b=[0,1,2,3,0][l.adb]??0, a=[0,0,1,2,2,1][l.age]??0, s=[3,2,0][l.sp]??0, t=b+a+s;
 return {b,a,s,t,lv:t>=6?'Hot':t>=3?'Warm':'Cold'};
}

/* ---------- state from the server ---------- */
let S=window.STATE||{};
const PAGE=document.body.dataset.page,URLS=JSON.parse(document.body.dataset.urls),CSRF=document.querySelector('meta[name=csrf-token]').content;
/* POST to the server. data is a plain object or a FormData. Throws an Error whose message can be shown as it is. */
async function post(url,data){
 const form=data instanceof FormData;let r;
 try{r=await fetch(url,{method:'POST',credentials:'same-origin',headers:{Accept:'application/json','X-CSRF-TOKEN':CSRF,...(form?{}:{'Content-Type':'application/json'})},body:form?data:JSON.stringify(data||{})})}
 catch(e){throw Error(EN?'Could not reach the server. Check your internet and try again':'সার্ভারের সাথে যোগাযোগ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন')}
 const j=await r.json().catch(()=>({}));
 if(r.ok)return j;
 if(r.status===401||r.status===419){ss.set('ll-toast',EN?'Your session expired, please try again':'লগইনের সময় শেষ হয়েছে, আবার চেষ্টা করুন');location.reload()}
 const m=j.errors?Object.values(j.errors)[0][0]:j.message||'';
 if(EN)throw Error(m||{404:'Not found. Refresh the page and try again',413:'The file is too large',429:'Too many attempts. Please wait a moment and try again'}[r.status]||'Something went wrong, please try again');
 throw Error(/[\u0980-\u09ff]/.test(m)?m:{404:'তথ্যটা পাওয়া যায়নি, পেজ রিফ্রেশ করে দেখুন',413:'ফাইলটা অনেক বড়',429:'অনেকবার চেষ্টা হয়েছে। একটু পর আবার চেষ্টা করুন'}[r.status]||'কাজটা হয়নি, আবার চেষ্টা করুন');
}
/* An object with files goes up as a form; arrays and empty values are written the way Laravel reads them. */
function formOf(o){const f=new FormData();Object.entries(o).forEach(([k,v])=>{if(v instanceof Blob)f.append(k,v,v.name||k+'.jpg');else if(v!=null&&v!=='')f.append(k,v)});return f}

/* ---------- helpers ---------- */
/* Sweet-alert style confirm box. ask('text',{title,ok,danger}) resolves true on OK, false on cancel/Esc/backdrop. */
function ask(text,o={}){return new Promise(res=>{
 const prev=document.activeElement,w=document.createElement('div');w.className='swa';
 const kind=o.danger?'danger':'warn';
 w.innerHTML=`<div class="swa-box ${kind}" role="alertdialog" aria-modal="true" aria-labelledby="swa-t" aria-describedby="swa-x"><div class="swa-ic" aria-hidden="true">${o.danger?'<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>':'!'}</div><h2 id="swa-t">${esc(o.title||(EN?'Are you sure?':'আপনি কি নিশ্চিত?'))}</h2><p id="swa-x">${esc(text)}</p><div class="swa-b"><button type="button" class="swa-no">${esc(o.no||(EN?'Cancel':'বাতিল'))}</button><button type="button" class="swa-ok">${esc(o.ok||(o.danger?(EN?'Yes, delete':'হ্যাঁ, মুছুন'):(EN?'Yes, continue':'হ্যাঁ, করুন')))}</button></div></div>`;
 const done=v=>{document.removeEventListener('keydown',key,true);w.classList.add('out');setTimeout(()=>w.remove(),160);prev?.focus?.();res(v)};
 const key=e=>{if(e.key==='Escape'){e.preventDefault();done(false)}else if(e.key==='Tab'){e.preventDefault();const b=[...w.querySelectorAll('button')],i=b.indexOf(document.activeElement);b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}};
 w.onclick=e=>{if(e.target===w)done(false)};w.querySelector('.swa-no').onclick=()=>done(false);w.querySelector('.swa-ok').onclick=()=>done(true);
 document.addEventListener('keydown',key,true);document.body.append(w);(o.danger?w.querySelector('.swa-no'):w.querySelector('.swa-ok')).focus();
})}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',2600)}
const dayStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x.getTime()};
const MON=EN?['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']:['জানু','ফেব্রু','মার্চ','এপ্রি','মে','জুন','জুলা','আগ','সেপ্টে','অক্টো','নভে','ডিসে'];
function fdate(t,withTime=true){const d=new Date(t);let s=bn(d.getDate())+' '+MON[d.getMonth()];if(withTime){let h=d.getHours(),m=d.getMinutes();const ap=h<12?'AM':'PM';h=h%12||12;s+=', '+bn(h)+':'+bn(String(m).padStart(2,'0'))+' '+ap}return s}
function ago(t){const m=Math.round((Date.now()-t)/60000);if(m<60)return bn(Math.max(m,1))+(EN?' min ago':' মিনিট আগে');const h=Math.round(m/60);if(h<24)return bn(h)+(EN?' h ago':' ঘণ্টা আগে');return fdate(t,false)}

/* ---------- page navigation ---------- */
/* one-tab memory that has to survive a page load */
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}},take(k){const v=this.get(k);this.del(k);return v}};
function go(p){location.href=URLS[p]}
{const m=ss.take('ll-toast');if(m)toast(m)}
/* Remember which link brought the visitor, also when they look at the main site before the form. */
{const v=new URLSearchParams(location.search).get('src');if(v)ss.set('ll-src',v)}
document.addEventListener('click',e=>{if(!e.target.closest('[data-wa]'))return;const n=(S.company||{}).whatsapp;if(n)window.open('https://wa.me/88'+n,'_blank','noopener');else toast(EN?'WhatsApp number coming soon':'WhatsApp নম্বর শিগগিরই যোগ হবে')});
