/* Main site: work samples and section links. */
const GR=['#ffd7c2,#ff8a65','#d4f1e8,#62c3a4','#fff1b8,#ffc93c','#dfe6ff,#7b96ff','#f6d6ff,#c07be8','#ffe0e6,#ff8fa8'];
const WORK=(window.__WORK&&typeof window.__WORK==='object'&&Object.keys(window.__WORK).length)?window.__WORK:{
 'কনটেন্ট':[['শীতের অফার রিল','স্কিনকেয়ার · Sales content'],['কাস্টমার রিভিউ ভিডিও','ফ্যাশন · Review content'],['ব্র্যান্ড স্টোরি','খাবার · Story-based'],['প্রোডাক্ট আনবক্সিং','গ্যাজেট · OVC'],['ঈদ কালেকশন রিল','ক্লোদিং · Sales content'],['বিহাইন্ড দ্য সিন','হোম ডেকর · Story-based']],
 'গ্রাফিক ডিজাইন':[['অফার পোস্ট সেট','স্কিনকেয়ার'],['পেজ কভার','ফ্যাশন'],['ক্যারোসেল পোস্ট','গ্যাজেট'],['লোগো ও ব্র্যান্ড কিট','খাবার'],['প্যাকেজিং লেবেল','হোম ও লাইফস্টাইল'],['স্টোরি টেমপ্লেট','ক্লোদিং']],
 'অ্যাড সার্ভিস':[['মেসেজ ক্যাম্পেইন','Facebook · স্কিনকেয়ার'],['নতুন কালেকশন লঞ্চ','Instagram · ক্লোদিং'],['রিটার্গেটিং ক্যাম্পেইন','Facebook · গ্যাজেট']]};
let wtab='কনটেন্ট';
function renderWork(){
 $('#worktabs').innerHTML=Object.keys(WORK).map(k=>`<button class="${k===wtab?'on':''}" data-wt="${k}" role="tab" aria-selected="${k===wtab}">${k}</button>`).join('');
 $('#workgrid').innerHTML=WORK[wtab].map((w,i)=>{
  const m=w[2]||'';
  const yt=m.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  const isV=wtab==='কনটেন্ট'||!!yt||/\.(mp4|webm|mov)(\?|$)/i.test(m);
  const media=m?(yt?`<img src="https://img.youtube.com/vi/${yt[1]}/hqdefault.jpg" onerror="this.onerror=null;this.src='https://img.youtube.com/vi/${yt[1]}/1.jpg'" alt="${w[0]}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`:(/\.(mp4|webm|mov)(\?|$)/i.test(m)||isV?`<video src="${m}#t=0.1" preload="metadata" muted loop playsinline style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover" onmouseenter="this.play()" onmouseleave="this.pause()"></video>`:`<img src="${m}" alt="${w[0]}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`)):'';
  const playBtn=isV?`<span style="position:relative;z-index:2;width:54px;height:54px;border-radius:50%;background:rgba(255,255,255,.92);display:grid;place-items:center;box-shadow:0 8px 20px rgba(0,0,0,.35)"><svg width="22" height="22" viewBox="0 0 24 24" fill="#15179e"><path d="M8 5v14l11-7z"/></svg></span>`:'';
  return wtab==='অ্যাড সার্ভিস'
   ?`<div class="wt"><div class="th" style="--ar:16/9;background:linear-gradient(160deg,${GR[(i+3)%6]})">${media||'অ্যাডের স্ক্রিনশট'}${playBtn}</div><div class="bd"><b>${w[0]}</b><span class="small">${w[1]}</span><p class="small" style="margin:6px 0 0">ফলাফল: আসল সংখ্যা এখানে বসবে</p></div></div>`
   :`<div class="wt"><div class="th" style="--ar:${isV?'4/5':'1/1'};background:linear-gradient(160deg,${GR[i%6]},${GR[(i+1)%6]})">${media}${playBtn}</div><div class="bd"><b>${w[0]}</b><span class="small">${w[1]}</span></div></div>`;
 }).join('');
}
$('#workgrid').addEventListener('click',e=>{
 const t=e.target.closest('.wt');if(!t)return;
 const idx=[...$('#workgrid').children].indexOf(t),w=WORK[wtab]?.[idx],m=w?.[2]||'';
 if(m){
  let lb=$('#w-lb');
  if(!lb){lb=document.createElement('div');lb.id='w-lb';lb.style.cssText='position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.85);display:grid;place-items:center;padding:20px';document.body.appendChild(lb);lb.onclick=ev=>{if(ev.target===lb||ev.target.id==='w-lb-x')lb.remove()}}
  const yt=m.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  const inner=yt?`<iframe src="https://www.youtube.com/embed/${yt[1]}?autoplay=1" allow="autoplay;encrypted-media;picture-in-picture" allowfullscreen style="width:min(900px,92vw);aspect-ratio:16/9;border:0;border-radius:14px"></iframe>`:(/\.(mp4|webm|mov)(\?|$)/i.test(m)||wtab==='কনটেন্ট'?`<video src="${m}" controls autoplay style="max-width:92vw;max-height:85vh;border-radius:14px"></video>`:`<img src="${m}" alt="${w[0]}" style="max-width:92vw;max-height:85vh;border-radius:14px">`);
  lb.innerHTML=`<div style="position:relative;display:grid;place-items:center"><button id="w-lb-x" aria-label="Close" style="position:absolute;top:-16px;right:-16px;width:38px;height:38px;border-radius:50%;border:0;background:#fff;color:#111;font-size:20px;cursor:pointer;z-index:2">✕</button>${inner}</div>`;
  return;
 }
 $$('.wt.playing').forEach(x=>{if(x!==t)x.classList.remove('playing')});t.classList.toggle('playing');
});
$('#worktabs').addEventListener('click',e=>{const b=e.target.closest('[data-wt]');if(b){wtab=b.dataset.wt;renderWork()}});
renderWork();
document.addEventListener('click',e=>{const g=e.target.closest('[data-sgo]');if(g){e.preventDefault();$('#'+g.dataset.sgo).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
$('#tologin').onclick=()=>go('login');
$('#tolanding').onclick=$('#tolanding2').onclick=()=>go('landing');
