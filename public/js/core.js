/* Shared by every page: options, lead scoring, demo state (localStorage) and helpers. */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bn=n=>String(n).replace(/\d/g,d=>'০১২৩৪৫৬৭৮৯'[d]);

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
const srcOf=l=>l.src==='manual'?'হাতে যোগ · '+(l.msrc||'অন্য'):SRC[l.src];
const MEM=['তানিয়া','ফাহিম'];
const LOSTR=['দাম বেশি মনে হয়েছে','অন্য এজেন্সি নিয়েছে','এখন বাজেট নেই','যোগাযোগ করা যায়নি','শুধু তথ্য জানতে চেয়েছিলেন','অন্যান্য'];
const OFFERS=[
 {k:'default',n:'ডিফল্ট: গ্রোথ ও কনটেন্টের জন্য তথ্য',tag:'যেকোনো বিজনেসের গ্রোথের জন্য',t:'আপনার বিজনেসের গ্রোথ ও কনটেন্টের জন্য বেসিক তথ্য দিন, যাতে আমরা সঠিক সাপোর্ট দিতে পারি',s:'২-৩ মিনিটের একটা ছোট ফর্ম। আপনার বিজনেস, সমস্যা আর লক্ষ্য জেনে আমাদের টিম আপনার জন্য সঠিক পরামর্শ নিয়ে কল করবে।',b:'এখনই তথ্য দিন',f:'আপনার বিজনেস সম্পর্কে বলুন'},
 {k:'audit',n:'ফ্রি বিজনেস অডিট',tag:'সীমিত সময়ের জন্য ফ্রি',t:'ফ্রি বিজনেস অডিট: আপনার বিজনেস কোথায় আটকে আছে, আমরা খুঁজে দেব',s:'ফর্মে বেসিক তথ্য দিন। আমাদের টিম আপনার পেজ, কনটেন্ট আর অ্যাড দেখে কলে একটা পরিষ্কার অডিট দেবে।',b:'ফ্রি অডিট নিন',f:'ফ্রি বিজনেস অডিটের জন্য তথ্য দিন'},
 {k:'content',n:'ফ্রি কনটেন্ট অডিট',tag:'সীমিত সময়ের জন্য ফ্রি',t:'ফ্রি কনটেন্ট অডিট: আপনার পেজের কনটেন্ট কেন সেল আনছে না, জেনে নিন',s:'আপনার পেজের পোস্ট, ভিডিও আর ডিজাইন দেখে আমরা বলব কোথায় বদলালে রেজাল্ট আসবে।',b:'ফ্রি কনটেন্ট অডিট নিন',f:'ফ্রি কনটেন্ট অডিটের জন্য তথ্য দিন'},
 {k:'call',n:'ফ্রি কনসালটেশন কল',tag:'২০ মিনিটের ফ্রি কল',t:'ফ্রি কনসালটেশন কল বুক করুন, আপনার বিজনেসের গ্রোথ প্ল্যান নিয়ে কথা বলি',s:'ফর্মে আপনার সুবিধামতো সময় বেছে নিন। সেই সময়ে আমাদের একজন কনসালট্যান্ট কল করবেন।',b:'ফ্রি কল বুক করুন',f:'ফ্রি কলের জন্য তথ্য দিন'}
];

/* ---------- scoring ---------- */
function score(l){
 const b=[0,1,2,3,0][l.adb]??0, a=[0,0,1,2,2,1][l.age]??0, s=[3,2,0][l.sp]??0, t=b+a+s;
 return {b,a,s,t,lv:t>=6?'Hot':t>=3?'Warm':'Cold'};
}

/* ---------- state ---------- */
const KEY='ll-demo-v4';
let S;
function rng(seed){return()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seed(){
 const r=rng(7),pick=a=>a[Math.floor(r()*a.length)],idx=n=>Math.floor(r()*n);
 const names=['আরিফ হোসেন','সুমাইয়া আক্তার','তানভীর রহমান','নাদিয়া ইসলাম','মেহেদী হাসান','ফারহানা ইয়াসমিন','রাশেদ খান','জান্নাতুল ফেরদৌস','ইমরান কবির','মিথিলা সরকার','শারমিন সুলতানা','সাব্বির আহমেদ','রুবিনা খাতুন','নাঈম চৌধুরী','তাসনিম জাহান','শাহরিয়ার আলম','লামিয়া হক','জুবায়ের হোসেন','সাদিয়া রহমান','মাহফুজ করিম'];
 const biz=[['রঙধনু ফ্যাশন','শাড়িঘর বিডি','ঢাকা থ্রেডস','কুর্তি কর্নার'],['স্কিন কেয়ার হাউস','নূর কসমেটিকস','হারবাল কেয়ার'],['গ্যাজেট হাট','টেক কর্নার বিডি','স্মার্ট এক্সেসরিজ'],['ঘরের রান্না','পিঠাঘর','অর্গানিক মধু হাউস'],['সাজঘর হোম ডেকর','লাইফস্টাইল বাজার','কিচেন কুইন'],['এডুপাথ কনসালট্যান্ট','গ্লোবাল স্টাডি বিডি'],['স্কাই ট্রাভেলস','হলিডে ট্রিপ বিডি'],['ভিসা পয়েন্ট','ইজি ভিসা সার্ভিস'],['গ্রিন হোমস প্রপার্টিজ','ড্রিম ল্যান্ড রিয়েল এস্টেট'],['বইপোকা শপ','খেলনা বাড়ি']];
 const prod=[['শাড়ি ও থ্রিপিস','ছেলেদের পাঞ্জাবি','কুর্তি'],['স্কিনকেয়ার সেট','হারবাল ফেসপ্যাক','লিপস্টিক'],['ইয়ারবাড','স্মার্টওয়াচ','ফোন কভার'],['হোমমেড আচার','খাঁটি মধু','ফ্রোজেন স্ন্যাকস'],['ওয়াল ডেকর','কিচেন আইটেম','বেডশিট'],['বিদেশে উচ্চশিক্ষা','স্টুডেন্ট ভিসা'],['ট্যুর প্যাকেজ','এয়ার টিকেট'],['ভিজিট ভিসা','ওয়ার্ক পারমিট'],['ফ্ল্যাট','প্লট'],['বই','বাচ্চাদের খেলনা']];
 const leads=[],now=new Date();
 const per=[2,3,1,4,2,3,5,2,4,3,6,4,5,3];
 let id=1,turn=0;
 per.forEach((n,i)=>{const dayAgo=13-i;for(let k=0;k<n;k++){
  const d=new Date(now);d.setDate(d.getDate()-dayAgo);d.setHours(9+idx(12),idx(60),0,0);
  if(d>now)d.setTime(now.getTime()-(k+1)*25*60000);
  const c=r()<.25?0:r()<.35?1:idx(10);const sv=[];[0,1,2].forEach(x=>{if(r()<.45)sv.push(x)});if(!sv.length)sv.push(idx(3));
  const pr=[];[0,1,2,3,4].forEach(x=>{if(r()<.3)pr.push(x)});if(!pr.length)pr.push(idx(5));
  const L={id:id++,ts:d.getTime(),name:pick(names),phone:'017'+String(10000000+idx(89999999)).slice(0,8),biz:pick(biz[c]),link:'facebook.com/demo-page-'+id,cat:c,prod:pick(prod[c]),age:1+idx(4),ageO:'',ch:[0,...(r()<.3?[1]:[]),...(r()<.25?[2]:[])],adb:idx(5),mk:idx(5),pr,prO:'',goal:idx(4),sv,
   cq:sv.includes(0)?idx(4):null,ct:sv.includes(0)?[idx(4)]:[],kt:sv.includes(1)?idx(3):null,kd:sv.includes(1)?idx(3):null,
   ap:sv.includes(2)?[0,...(r()<.5?[1]:[])]:[],ab:sv.includes(2)?idx(4):null,ag:sv.includes(2)?idx(4):null,
   sp:idx(3),tm:idx(4),src:r()<.5?'youtube':r()<.75?'fb-ad':'direct',owner:turn++%2,notes:[],tl:[]};
  L.tl.push({t:L.ts,x:'ফর্ম জমা দিয়েছে ('+SRC[L.src]+')'});
  L.tl.push({t:L.ts+60000,x:MEM[L.owner]+'-কে অটো অ্যাসাইন করা হয়েছে'});
  const maxSt=dayAgo===0?1:dayAgo<3?3:6; L.st=idx(maxSt);
  (L.st===5?[1,5]:Array.from({length:L.st},(_,j)=>j+1)).forEach((s,j)=>L.tl.push({t:L.ts+(j+1)*7*3600000,x:'স্ট্যাটাস: '+ST[s]}));
  if(L.st>=1)L.notes.push({t:L.ts+7*3600000,by:MEM[L.owner],x:pick(['কলে কথা হয়েছে, পেজের লিংক দেখে প্রপোজাল চাইছে','বাজেট নিয়ে ভাবছে, ২ দিন পর আবার কল','রিলস নিয়ে খুব আগ্রহী','অফিসে এসে মিটিং করতে চায়','ফোন ধরেনি, হোয়াটসঅ্যাপে মেসেজ দিয়েছি'])});
  leads.push(L)}});
 return {leads,offer:'default',split:true,tg:false,turn,nextId:id};
}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.leads)return s}catch(e){}return seed()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
S=load();

/* ---------- helpers ---------- */
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',2600)}
const dayStart=d=>{const x=new Date(d);x.setHours(0,0,0,0);return x.getTime()};
const MON=['জানু','ফেব্রু','মার্চ','এপ্রি','মে','জুন','জুলা','আগ','সেপ্টে','অক্টো','নভে','ডিসে'];
function fdate(t,withTime=true){const d=new Date(t);let s=bn(d.getDate())+' '+MON[d.getMonth()];if(withTime){let h=d.getHours(),m=d.getMinutes();const ap=h<12?'AM':'PM';h=h%12||12;s+=', '+bn(h)+':'+bn(String(m).padStart(2,'0'))+' '+ap}return s}
function ago(t){const m=Math.round((Date.now()-t)/60000);if(m<60)return bn(Math.max(m,1))+' মিনিট আগে';const h=Math.round(m/60);if(h<24)return bn(h)+' ঘণ্টা আগে';return fdate(t,false)}


/* ---------- page navigation ---------- */
const PAGE=document.body.dataset.page,URLS=JSON.parse(document.body.dataset.urls);
/* one-tab memory that has to survive a page load */
const ss={get(k){try{return sessionStorage.getItem(k)}catch(e){return null}},set(k,v){try{sessionStorage.setItem(k,v)}catch(e){}},del(k){try{sessionStorage.removeItem(k)}catch(e){}},take(k){const v=this.get(k);this.del(k);return v}};
function go(p){if(p!==PAGE)location.href=URLS[p]}
$('#v-landing').onclick=()=>go('landing');
$('#v-dash').onclick=()=>go('dash');
$('#v-site').onclick=()=>go('site');
$('#v-portal').onclick=()=>{const was=ss.take('ll-staff');if(PAGE==='portal'&&was)location.reload();else go('portal')};
{const q=new URLSearchParams(location.search).get('src'),v=q&&SRC[q]?q:ss.get('ll-src');if(v&&[...$('#srcsel').options].some(o=>o.value===v)){$('#srcsel').value=v;ss.set('ll-src',v)}}
$('#srcsel').onchange=e=>ss.set('ll-src',e.target.value);
$('#reset').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}ss.set('ll-toast','ডেমো ডেটা আগের অবস্থায় ফিরেছে');location.reload()};
{const m=ss.take('ll-toast');if(m)toast(m)}
document.addEventListener('click',e=>{if(e.target.closest('[data-wa]'))toast('ডেমো: আসল সাইটে আপনাদের WhatsApp নম্বরে চ্যাট খুলবে')});
