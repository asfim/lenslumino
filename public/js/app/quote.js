/* The page behind the private WhatsApp link: quotation → confirm → advance → receipt. */
const base=location.pathname.replace(/\/$/,'');
function renderQuote(){
 const q=S,T=q.items.reduce((a,x)=>a+x.q*x.p,0)-q.disc,a=Math.round(T/2),wa=`<button class="btn ghost" style="width:100%;margin-top:8px" data-wa="1">প্রশ্ন আছে? WhatsApp-এ জানান</button>`;
 const shell=(sub,body)=>`<div class="qp" style="min-height:100vh"><div class="qph"><b>LensLumino</b><span>${sub}</span></div><div class="qpb">${body}</div></div>`;
 if(q.off){$('#quote').innerHTML=shell('কোটেশন '+q.no,`<h1 style="font-size:24px">এই কোটেশন আর চালু নেই</h1><p class="small">প্যাকেজটা বাতিল হয়েছে। নতুন কোটেশন চাইলে আমাদের জানান।</p>${wa}`);return}
 if(q.st!==2){
  $('#quote').innerHTML=shell('কোটেশন '+q.no,`${q.st===0?'<div class="staffbar">টিমের ভিউ: কোটেশনটা এখনো ড্রাফট, ক্লায়েন্ট এই লিংক খুলতে পারবেন না।</div>':''}<div class="small">প্রাপক</div><b>${esc(q.biz)}</b><div class="small">${esc(q.name)} · ${fdate(q.ts,false)} · ${esc(q.by)}</div>
   <div class="qpi">${q.items.map(x=>`<div><span>${esc(x.n)}<small>${bn(x.q)}টি × ${tk(x.p)}</small></span><b>${tk(x.q*x.p)}</b></div>`).join('')}${q.disc?`<div><span>ডিসকাউন্ট</span><b>-${tk(q.disc)}</b></div>`:''}</div>
   <div class="qpt"><span>মোট</span><b>${tk(T)}</b></div>
   <div class="qpk"><div><span>১ম কিস্তি · এখন অ্যাডভান্স</span><b>${tk(a)}</b></div><div><span>২য় কিস্তি · কাজ ৫০% হলে</span><b>${tk(T-a)}</b></div></div>
   <p class="small">কাজ শেষ: অ্যাডভান্স পেমেন্টের ${bn(q.dl)} দিনের মধ্যে।</p>
   <p class="small">কনফার্ম করার পর আপনার ক্লায়েন্ট কোড তৈরি হবে। অ্যাডভান্স পরিশোধ হলে ক্লায়েন্ট পোর্টাল চালু হবে, সেখানে কাজের অগ্রগতি দেখতে পারবেন।</p>
   ${q.st===1?'<button class="btn" style="width:100%" id="q-ok">কোটেশন কনফার্ম করুন</button>':''}${wa}`);
  if($('#q-ok'))$('#q-ok').onclick=e=>busy(e.target,async()=>{S=(await post(base+'/confirm')).state;renderQuote();scrollTo(0,0);toast('কোটেশন কনফার্ম হয়েছে')});
  return}
 // Show what needs attention first: an open invoice, then one being checked, then the latest receipt.
 const V=q.inv,v=V.find(x=>x.st>=0&&x.st<2)||V.find(x=>x.st===2)||[...V].reverse().find(x=>x.st===3)||V[0],paid=V.some(x=>x.k===1&&x.st===3);
 const top=v.st===2?'<div class="qpdone">✓ পেমেন্টের তথ্য জমা হয়েছে। টিম মিলিয়ে কনফার্ম করলে WhatsApp-এ রিসিট আর পোর্টালের লগইন পাবেন।</div>':`<div class="qpdone">✓ ${v.st===3?'পেমেন্ট পরিশোধিত':'কোটেশন কনফার্ম হয়েছে'} · ক্লায়েন্ট কোড ${q.code}</div>`;
 const other=V.filter(x=>x.id!==v.id&&x.st===3);
 $('#quote').innerHTML=shell('ইনভয়েস '+v.no,top+invHTML(invObj(q.doc,V,v,true))
  +`<div class="noprint" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="btn ghost" data-qprint>PDF ডাউনলোড / প্রিন্ট</button>${paid?`<a class="btn" href="${URLS.portal}">ক্লায়েন্ট পোর্টালে যান</a>`:''}</div>`
  +(other.length?`<p class="small" style="margin-top:12px">আগের রিসিট: ${other.map(x=>`<button class="lnk" data-qrc="${x.id}">${x.no} · ${tk(x.amt)}</button>`).join(' ')}</p>`:'')+wa);
}
function openDoc(v){qModal(`<div class="noprint" style="display:flex;justify-content:space-between;gap:10px;align-items:center;margin-bottom:12px"><h2 style="font-size:20px;margin:2px 0">${v.no}</h2>${MX}</div>${invHTML(invObj(S.doc,S.inv,v))}<button class="btn ghost noprint" data-iprint style="margin-top:14px">PDF ডাউনলোড / প্রিন্ট</button>`);$('#mbox').classList.add('invm')}
IVPAY.send=async(id,form)=>{form.append('invoice',id);S=(await post(base+'/pay',form)).state;renderQuote();scrollTo(0,0)};
$('#quote').addEventListener('click',e=>{const b=e.target.closest('[data-qprint],[data-qrc]');if(!b)return;
 if(b.dataset.qrc)openDoc(S.inv.find(x=>x.id===+b.dataset.qrc));else window.print()});
renderQuote();
