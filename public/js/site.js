/* Main site: work samples and section links. */
const GR=['#ffd7c2,#ff8a65','#d4f1e8,#62c3a4','#fff1b8,#ffc93c','#dfe6ff,#7b96ff','#f6d6ff,#c07be8','#ffe0e6,#ff8fa8'];
const WORK={
 'কনটেন্ট':[['শীতের অফার রিল','স্কিনকেয়ার · Sales content'],['কাস্টমার রিভিউ ভিডিও','ফ্যাশন · Review content'],['ব্র্যান্ড স্টোরি','খাবার · Story-based'],['প্রোডাক্ট আনবক্সিং','গ্যাজেট · OVC'],['ঈদ কালেকশন রিল','ক্লোদিং · Sales content'],['বিহাইন্ড দ্য সিন','হোম ডেকর · Story-based']],
 'গ্রাফিক ডিজাইন':[['অফার পোস্ট সেট','স্কিনকেয়ার'],['পেজ কভার','ফ্যাশন'],['ক্যারোসেল পোস্ট','গ্যাজেট'],['লোগো ও ব্র্যান্ড কিট','খাবার'],['প্যাকেজিং লেবেল','হোম ও লাইফস্টাইল'],['স্টোরি টেমপ্লেট','ক্লোদিং']],
 'অ্যাড সার্ভিস':[['মেসেজ ক্যাম্পেইন','Facebook · স্কিনকেয়ার'],['নতুন কালেকশন লঞ্চ','Instagram · ক্লোদিং'],['রিটার্গেটিং ক্যাম্পেইন','Facebook · গ্যাজেট']]};
let wtab='কনটেন্ট';
function renderWork(){
 $('#worktabs').innerHTML=Object.keys(WORK).map(k=>`<button class="${k===wtab?'on':''}" data-wt="${k}" role="tab" aria-selected="${k===wtab}">${k}</button>`).join('');
 $('#workgrid').innerHTML=WORK[wtab].map((w,i)=>wtab==='অ্যাড সার্ভিস'
  ?`<div class="wt"><div class="th" style="--ar:16/9;background:linear-gradient(160deg,${GR[(i+3)%6]})">অ্যাডের স্ক্রিনশট</div><div class="bd"><b>${w[0]}</b><span class="small">${w[1]}</span><p class="small" style="margin:6px 0 0">ফলাফল: আসল সংখ্যা এখানে বসবে</p></div></div>`
  :`<div class="wt"><div class="th ${wtab==='কনটেন্ট'?'v':''}" style="--ar:${wtab==='কনটেন্ট'?'4/5':'1/1'};background:linear-gradient(160deg,${GR[i%6]},${GR[(i+1)%6]})">${wtab==='কনটেন্ট'?'<span class="lv">▶ চলছে</span>':''}</div><div class="bd"><b>${w[0]}</b><span class="small">${w[1]}</span></div></div>`).join('');
}
$('#workgrid').addEventListener('click',e=>{const t=e.target.closest('.wt');if(t){$$('.wt.playing').forEach(x=>{if(x!==t)x.classList.remove('playing')});t.classList.toggle('playing')}});
$('#worktabs').addEventListener('click',e=>{const b=e.target.closest('[data-wt]');if(b){wtab=b.dataset.wt;renderWork()}});
renderWork();
document.addEventListener('click',e=>{const g=e.target.closest('[data-sgo]');if(g){e.preventDefault();$('#'+g.dataset.sgo).scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}});
$('#tologin').onclick=()=>go('portal');
$('#tolanding').onclick=$('#tolanding2').onclick=()=>go('landing');
