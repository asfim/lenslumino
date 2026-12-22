/* Landing page: logo flip, offer headline and the three-step lead form. */
/* ---------- landing static ---------- */
/* Partner brands by category, from the page. Each card flips through its brands. */
const LOGOS=$('#logorow')?JSON.parse($('#logorow').dataset.logos):[],fi=LOGOS.map(()=>0);
const face=b=>b[1]?`<img src="${esc(b[1])}" alt="${esc(b[0])}">`:esc(b[0]);
if(LOGOS.length){$('#logorow').innerHTML=LOGOS.map((c,i)=>`<div class="fc" id="fc${i}"><div class="cat">${esc(c[0])}</div><div class="in2"><div class="face a">${face(c[1][0])}</div><div class="face b">${face(c[1][1]||c[1][0])}</div></div></div>`).join('');
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)LOGOS.forEach((c,i)=>{if(c[1].length<2)return;setTimeout(()=>setInterval(()=>{const el=$('#fc'+i),f=el.classList.toggle('f');fi[i]=(fi[i]+1)%c[1].length;const nx=c[1][(fi[i]+1)%c[1].length];setTimeout(()=>{el.querySelector(f?'.a':'.b').innerHTML=face(nx)},700)},3000),i*600)})}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();$('#'+g.dataset.go).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
/* A campaign offer chosen by sales replaces the headline; the default keeps the text set in the CMS. */
function applyOffer(){const o=OFFERS.find(x=>x.k===S.offer);if(!o||o.k==='default')return;$('#h-tag').textContent=o.tag;$('#h-title').textContent=o.t;$('#h-sub').textContent=o.s;$('#h-btn').textContent=o.b;$('#f-title').textContent=o.f}
applyOffer();

/* ---------- form ---------- */
const blank=()=>({name:'',phone:'',biz:'',link:'',cat:null,prod:'',age:null,ageO:'',ch:[],adb:null,mk:null,pr:[],prO:'',goal:null,sv:[],cq:null,ct:[],kt:null,kd:null,ap:[],ab:null,ag:null,sp:null,tm:null,sq:[],vol:null,lsr:[]});
let F=blank(),step=0,done=false;
const WHY=['এই তথ্যগুলো দিয়ে আমরা বুঝব আপনার বিজনেস কী নিয়ে আর কোন পর্যায়ে আছে।','আপনি কোথায় বিক্রি করছেন আর কোথায় আটকে আছেন, সেটা জানলে আপনার ব্যবসা সম্পর্কে আমরা আরও ভালো ধারণা পাব, আর কলে আপনার সময় নষ্ট না করে সঠিক পরামর্শ দিতে পারব।','আপনার লক্ষ্য আর কোন সার্ভিস দরকার জানলে আমরা কলে ঠিক সেই প্ল্যানটাই নিয়ে আসব।'];
const STEPN=['বিজনেসের পরিচয়','বিজনেসের অবস্থা','লক্ষ্য ও সার্ভিস'];
const chips=(k,multi)=>`<div class="chips" role="group">${O[k==='prO'?'pr':k].map((o,i)=>{const on=multi?F[k].includes(i):F[k]===i;return`<button type="button" class="chip${on?' on':''}" data-k="${k}" data-i="${i}" data-m="${multi?1:0}" aria-pressed="${on}">${o}</button>`}).join('')}</div>`;
const q=(lbl,body,hint='')=>`<div class="q"><div class="ql">${lbl}${hint?` <span class="hint">${hint}</span>`:''}</div>${body}</div>`;
function stepHTML(){
 if(step===0)return `
  <div class="two">
   <div class="q"><label for="f-name">আপনার নাম</label><input class="inp" id="f-name" data-f="name" value="${esc(F.name)}" autocomplete="name"></div>
   <div class="q"><label for="f-phone">WhatsApp নম্বর</label><input class="inp" id="f-phone" data-f="phone" inputmode="tel" placeholder="01XXXXXXXXX" value="${esc(F.phone)}" autocomplete="tel"></div>
   <div class="q"><label for="f-biz">বিজনেস / পেজের নাম</label><input class="inp" id="f-biz" data-f="biz" value="${esc(F.biz)}"></div>
   <div class="q"><label for="f-link">পেজ বা ওয়েবসাইটের লিংক <span class="hint">(ঐচ্ছিক)</span></label><input class="inp" id="f-link" data-f="link" value="${esc(F.link)}" placeholder="facebook.com/..."></div>
  </div>
  ${q('আপনার বিজনেসের ধরন কী?',chips('cat'))}
  ${SQO[F.cat]?(O.sq=SQO[F.cat],`<div class="sub"><h4>${O.cat[F.cat]}: আরও একটু জানতে চাই</h4>${q(SQL[F.cat],chips('sq',1),'(একাধিক বাছতে পারেন)')}${q('মাসে কতজন নতুন গ্রাহক খোঁজ নেন?',chips('vol'))}${q('গ্রাহক সাধারণত কোথা থেকে আসেন?',chips('lsr',1),'(একাধিক বাছতে পারেন)')}</div>`):''}
  <div class="q"><label for="f-prod">আপনার মূল প্রোডাক্ট বা সার্ভিস কী? <span class="hint">(যেমন: শাড়ি, স্টুডেন্ট ভিসা, ট্যুর প্যাকেজ, ফ্ল্যাট)</span></label><input class="inp" id="f-prod" data-f="prod" value="${esc(F.prod)}"></div>
  ${q('কত দিন ধরে বিজনেস করছেন?',chips('age'))}
  ${F.age===5?`<div class="q"><label for="f-ageO">কত দিন ধরে, নিজে লিখুন</label><input class="inp" id="f-ageO" data-f="ageO" value="${esc(F.ageO)}" placeholder="যেমন: ৫ বছর, বা গত ঈদ থেকে"></div>`:''}`;
 if(step===1)return `
  ${q('কোথায় কোথায় বিক্রি করেন?',chips('ch',1),'(একাধিক বাছতে পারেন)')}
  ${q('মাসে অ্যাডে কত খরচ করেন?',chips('adb'))}
  ${q('আপনার কনটেন্ট এখন কে বানায়?',chips('mk'))}
  ${q('আপনার বিজনেসের সবচেয়ে বড় সমস্যা এখন কী?',chips('pr',1),'(একাধিক বাছতে পারেন)')}
  <div class="q"><label for="f-prO">অন্য কোনো সমস্যা থাকলে লিখুন <span class="hint">(ঐচ্ছিক)</span></label><textarea class="inp" id="f-prO" data-f="prO">${esc(F.prO)}</textarea></div>`;
 const s=F.sv;
 return `
  ${q('আগামী ৩ মাসে কী অর্জন করতে চান?',chips('goal'))}
  ${q('কোন সার্ভিস নিতে আগ্রহী?',chips('sv',1),'(একাধিক বাছতে পারেন, বাছলে নিচে কিছু ছোট প্রশ্ন আসবে)')}
  ${s.includes(0)?`<div class="sub"><h4>কনটেন্ট সার্ভিস</h4>${q('মাসে কতগুলো কনটেন্ট দরকার?',chips('cq'))}${q('কী ধরনের কনটেন্ট?',chips('ct',1))}</div>`:''}
  ${s.includes(1)?`<div class="sub"><h4>কনসালটেশন</h4>${q('কোন ধরনের কনসালটেশন চান?',chips('kt'))}${q('কবে কল চান?',chips('kd'))}</div>`:''}
  ${s.includes(2)?`<div class="sub"><h4>অ্যাড সার্ভিস</h4>${q('কোন প্ল্যাটফর্মে অ্যাড চালাতে চান?',chips('ap',1))}${q('মাসে অ্যাড বাজেট কত রাখতে চান?',chips('ab'))}${q('অ্যাডের মূল লক্ষ্য কী?',chips('ag'))}</div>`:''}
  ${q('কত দ্রুত কাজ শুরু করতে চান?',chips('sp'))}
  ${q('কল করার জন্য কোন সময়টা ভালো?',chips('tm'))}`;
}
function renderForm(err=''){
 const c=$('#fcard');
 if(done){c.innerHTML=`<div class="thanks"><div class="ok">✓</div><h2 style="font-size:26px">ধন্যবাদ! আমাদের টিম ২৪ ঘণ্টার মধ্যে আপনার সাথে যোগাযোগ করবে।</h2><p class="small">আপনার বেছে নেওয়া সময়ে কল আসবে।</p></div>`;return}
 c.innerHTML=`<div class="prog">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div>
  <div class="steplbl"><span>ধাপ ${bn(step+1)} / ৩ · ${STEPN[step]}</span><span>${bn([0,40,75][step])}% সম্পন্ন</span></div>
  <div class="why-ask"><b>কেন জিজ্ঞেস করছি:</b> ${WHY[step]}</div>
  ${stepHTML()}
  <input id="f-web" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">
  <div class="err" role="alert">${esc(err)}</div>
  <div class="fnav">${step>0?'<button type="button" class="btn ghost" id="back">আগের ধাপ</button>':'<span></span>'}<button type="button" class="btn" id="next">${step<2?'পরের ধাপ':'জমা দিন'}</button></div>`;
 const b=$('#back');if(b)b.onclick=()=>{step--;renderForm();$('#form').scrollIntoView()};
 $('#next').onclick=next;
}
$('#fcard').addEventListener('input',e=>{const f=e.target.dataset.f;if(f)F[f]=e.target.value});
$('#fcard').addEventListener('click',e=>{const b=e.target.closest('.chip');if(!b)return;const k=b.dataset.k,i=+b.dataset.i;
 if(b.dataset.m==='1'){F[k]=F[k].includes(i)?F[k].filter(x=>x!==i):[...F[k],i]}else F[k]=F[k]===i?null:i;
 if(k==='cat'){F.sq=[]}if(k==='sv'||k==='age'||k==='cat'){const y=window.scrollY;renderForm();window.scrollTo(0,y)}else{$$(`.chip[data-k="${k}"]`).forEach(x=>{const on=b.dataset.m==='1'?F[k].includes(+x.dataset.i):F[k]===+x.dataset.i;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on)})}});
function check(){
 if(step===0){if(!F.name.trim())return'আপনার নাম লিখুন';if(!/^01\d{9}$/.test(F.phone.replace(/[\s-]/g,'')))return'সঠিক ১১ সংখ্যার WhatsApp নম্বর দিন (01 দিয়ে শুরু)';if(!F.biz.trim())return'বিজনেস বা পেজের নাম লিখুন';if(F.cat==null)return'বিজনেসের ধরন বাছুন';if(F.age==null)return'কত দিন ধরে বিজনেস করছেন বাছুন';if(F.age===5&&!F.ageO.trim())return'কত দিন ধরে বিজনেস করছেন, নিজে লিখুন'}
 if(step===1){if(!F.ch.length)return'কোথায় বিক্রি করেন বাছুন';if(F.adb==null)return'মাসিক অ্যাড খরচ বাছুন';if(F.mk==null)return'কনটেন্ট কে বানায় বাছুন';if(!F.pr.length&&!F.prO.trim())return'অন্তত একটা সমস্যা বাছুন বা লিখুন'}
 if(step===2){if(F.goal==null)return'৩ মাসের লক্ষ্য বাছুন';if(!F.sv.length)return'অন্তত একটা সার্ভিস বাছুন';if(F.sv.includes(0)&&F.cq==null)return'মাসে কতগুলো কনটেন্ট দরকার বাছুন';if(F.sv.includes(1)&&F.kt==null)return'কনসালটেশনের ধরন বাছুন';if(F.sv.includes(2)&&!F.ap.length)return'অ্যাডের প্ল্যাটফর্ম বাছুন';if(F.sp==null)return'কত দ্রুত শুরু করতে চান বাছুন';if(F.tm==null)return'কল করার সময় বাছুন'}
 return'';
}
async function next(){
 const e=check();if(e){renderForm(e);$('.err').scrollIntoView({block:'center'});return}
 if(step<2){step++;renderForm();$('#form').scrollIntoView();return}
 const b=$('#next'),back=$('#back');b.disabled=back.disabled=true;b.textContent='জমা হচ্ছে...';
 try{await post(URLS.lead,{...F,src:ss.get('ll-src')||'',website:$('#f-web').value});done=true;renderForm()}catch(er){renderForm(er.message)}
 $('#form').scrollIntoView();
}
renderForm();

/* ---------- section menu ---------- */
const lnav=$('#lnav'),lmb=$('#lmb'),menuOpen=on=>{lnav.classList.toggle('open',on);lmb.setAttribute('aria-expanded',on)};
lmb.onclick=()=>menuOpen(!lnav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('.lhd')||e.target.closest('#lnav a,.lact .btn'))menuOpen(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lnav.classList.contains('open')){menuOpen(false);lmb.focus()}});
/* Highlight the section now crossing the upper part of the screen. */
const spy=new IntersectionObserver(es=>es.forEach(e=>lnav.querySelector(`a[href="#${e.target.id}"]`).classList.toggle('on',e.isIntersecting)),{rootMargin:'-30% 0px -69% 0px'});
lnav.querySelectorAll('a[href^="#"]').forEach(a=>spy.observe(document.querySelector(a.getAttribute('href'))));
