/* ---------- Dynamic Website & Landing Page CMS ---------- */
let cmsTab='lhero';
const CMS_TABS=[
 ['lhero','ল্যান্ডিং হিরো ও ইমেজ'],
 ['shero','মেইন সাইট হিরো ও ইমেজ'],
 ['prob','সমস্যা সেকশন'],
 ['why','কেন LensLumino'],
 ['svc','সার্ভিসসমূহ'],
 ['cases','কেস স্টাডি'],
 ['rev','ক্লায়েন্ট রিভিউ'],
 ['faq','সাধারণ প্রশ্ন (FAQ)'],
 ['proc','কাজের ধাপ'],
 ['sproc','মেইন সাইট কাজের ধাপ'],
 ['cta','শেষ CTA'],
];
function cmsField(id,label,val,area=false,ph=''){
 return `<div class="q"><label for="${id}">${label}</label>${area?`<textarea class="inp" id="${id}" rows="2" placeholder="${esc(ph)}">${esc(val||'')}</textarea>`:`<input class="inp" id="${id}" value="${esc(val||'')}" placeholder="${esc(ph)}">`}</div>`;
}
function cmsListEditor(idPrefix,items,fields,addLabel){
 const rows=items.map((it,i)=>`<div class="cms-row" data-cmsrow>
  <div class="cms-rcols">${fields.map(f=>`<label class="cms-f"><span>${f.l}</span>${f.t?`<textarea class="inp" rows="2" data-k="${f.k}">${esc(it[f.k]||'')}</textarea>`:`<input class="inp" data-k="${f.k}" value="${esc(it[f.k]||'')}">`}</label>`).join('')}</div>
  <button type="button" class="ib mdel" data-cmsdel title="মুছুন">✕<span>মুছুন</span></button>
 </div>`).join('');
 return `<div class="cms-list" id="${idPrefix}">${rows}</div><button type="button" class="btn ghost sm" data-cmsadd="${idPrefix}" data-fields='${JSON.stringify(fields)}' style="margin-top:8px">${addLabel}</button>`;
}
function cmsCollect(listId){
 return $$(`#${listId} [data-cmsrow]`).map(r=>{const o={};r.querySelectorAll('[data-k]').forEach(el=>o[el.dataset.k]=el.value.trim());return o}).filter(o=>Object.values(o).some(Boolean));
}
function cmsImageBox(target,title,url){
 return `<div class="cms-imgbox">
  <div class="cms-imgprev">${url?`<img src="${esc(url)}" alt="${esc(title)}">`:'<span class="small">ইমেজ নেই (ডিফল্ট ডিজাইন দেখাচ্ছে)</span>'}</div>
  <div class="cms-imgctrl">
   <b>${title}</b>
   <p class="small" style="margin:4px 0 8px">JPG, PNG বা WEBP (সর্বোচ্চ 6MB)। আপলোড করলে সাথে সাথে লাইভ হবে।</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap">
    <label class="btn sm" style="cursor:pointer">ইমেজ আপলোড<input type="file" accept="image/jpeg,image/png,image/webp" data-cmsimg="${target}" hidden></label>
    ${url?`<button type="button" class="btn ghost sm rbac-del" data-cmsimgdel="${target}">ইমেজ মুছুন</button>`:''}
   </div>
  </div>
 </div>`;
}
function renderCms(){
 const box=$('#cms-panel');if(!box)return;
 const C=S.cms;if(!C){box.hidden=true;return}box.hidden=false;
 const L=C.landing,SI=C.site,IM=C.images||{};
 let body='';
 if(cmsTab==='lhero'){
  body=cmsImageBox('landing','ল্যান্ডিং পেজ হিরো ইমেজ (/)',IM.landing)
   +`<div class="cms-grid2">${cmsField('cm-htag','ট্যাগ লাইন',L.hero_tag)}${cmsField('cm-hbtn','বাটনের লেখা',L.hero_btn)}</div>`
   +cmsField('cm-htitle','মূল শিরোনাম (H1)',L.hero_title,true)
   +cmsField('cm-hsub','সাবটাইটেল',L.hero_sub,true)
   +cmsField('cm-hcap','ইমেজের নিচের ক্যাপশন',L.hero_caption)
   +`<button type="button" class="btn" data-cmssave="landing_hero">ল্যান্ডিং হিরো সেভ করুন</button>`;
 }else if(cmsTab==='shero'){
  body=cmsImageBox('site','মেইন ওয়েবসাইট হিরো ইমেজ (/site)',IM.site)
   +cmsField('cm-stag','ট্যাগ লাইন',SI.hero_tag)
   +cmsField('cm-stitle','মূল শিরোনাম (H1)',SI.hero_title)
   +cmsField('cm-ss1','সাবটাইটেল ১',SI.hero_sub1,true)
   +cmsField('cm-ss2','সাবটাইটেল ২',SI.hero_sub2,true)
   +`<div class="cms-grid2">${cmsField('cm-sb1','প্রথম বাটন',SI.hero_btn1)}${cmsField('cm-sb2','দ্বিতীয় বাটন',SI.hero_btn2)}</div>`
   +`<button type="button" class="btn" data-cmssave="site_hero">মেইন সাইট হিরো সেভ করুন</button>`;
 }else if(cmsTab==='prob'){
  body=cmsField('cm-pt','সেকশন শিরোনাম',L.problems_title)+cmsField('cm-ps','বর্ণনা',L.problems_sub,true)
   +cmsListEditor('cl-prob',L.problems,[{k:'title',l:'সমস্যা'},{k:'text',l:'বিস্তারিত',t:1}],'+ নতুন সমস্যা')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="problems">সমস্যা সেকশন সেভ করুন</button></div>`;
 }else if(cmsTab==='why'){
  body=cmsField('cm-wt','সেকশন শিরোনাম',L.why_title)
   +cmsListEditor('cl-why',L.why,[{k:'title',l:'শিরোনাম'},{k:'text',l:'বিস্তারিত',t:1}],'+ নতুন কারণ')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="why">সেভ করুন</button></div>`;
 }else if(cmsTab==='svc'){
  body=`<p class="small">এই সার্ভিস তালিকা ল্যান্ডিং পেজ (/) এবং মেইন ওয়েবসাইট (/site) দুই জায়গাতেই একসাথে দেখাবে।</p>`
   +cmsListEditor('cl-svc',C.services,[{k:'title',l:'সার্ভিসের নাম'},{k:'tagline',l:'ছোট লাইন (ঐচ্ছিক)'},{k:'text',l:'বর্ণনা',t:1}],'+ নতুন সার্ভিস')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="services">সার্ভিস সেভ করুন</button></div>`;
 }else if(cmsTab==='cases'){
  body=cmsField('cm-ct','সেকশন শিরোনাম',L.cases_title)
   +cmsListEditor('cl-cases',L.cases,[{k:'title',l:'ক্লায়েন্টের ধরন'},{k:'work',l:'কী কাজ হয়েছে'},{k:'result',l:'ফলাফল'}],'+ নতুন কেস স্টাডি')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="cases">কেস স্টাডি সেভ করুন</button></div>`;
 }else if(cmsTab==='rev'){
  body=cmsField('cm-rt','সেকশন শিরোনাম',L.reviews_title)
   +cmsListEditor('cl-rev',L.reviews,[{k:'author',l:'ক্লায়েন্ট / পেজের নাম'},{k:'text',l:'মতামত',t:1}],'+ নতুন রিভিউ')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="reviews">রিভিউ সেভ করুন</button></div>`;
 }else if(cmsTab==='faq'){
  body=cmsField('cm-ft','সেকশন শিরোনাম',L.faq_title)
   +cmsListEditor('cl-faq',L.faq,[{k:'q',l:'প্রশ্ন'},{k:'a',l:'উত্তর',t:1}],'+ নতুন প্রশ্ন')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="faq">FAQ সেভ করুন</button></div>`;
 }else if(cmsTab==='proc'){
  body=cmsField('cm-prt','সেকশন শিরোনাম',L.process_title)
   +cmsListEditor('cl-proc',L.process,[{k:'title',l:'ধাপ'},{k:'text',l:'বর্ণনা',t:1}],'+ নতুন ধাপ')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="process">কাজের ধাপ সেভ করুন</button></div>`;
 }else if(cmsTab==='sproc'){
  body=cmsField('cm-spt','সেকশন শিরোনাম',SI.process_title)+cmsField('cm-sps','সাবটাইটেল',SI.process_sub,true)
   +cmsListEditor('cl-sproc',SI.process,[{k:'title',l:'ধাপ'},{k:'text',l:'বর্ণনা',t:1}],'+ নতুন ধাপ')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="site_process">মেইন সাইটের ধাপ সেভ করুন</button></div>`;
 }else if(cmsTab==='cta'){
  body=cmsField('cm-ctat','শিরোনাম',L.cta_title)+cmsField('cm-ctas','সাবটাইটেল',L.cta_sub,true)+cmsField('cm-ctab','বাটনের লেখা',L.cta_btn)
   +`<button type="button" class="btn" data-cmssave="cta">CTA সেভ করুন</button>`;
 }
 box.innerHTML=`<div class="rbac-top"><div><h3 style="margin:0">ওয়েবসাইট ও ল্যান্ডিং পেজ কন্টেন্ট (Dynamic CMS)</h3><div class="small">এখানে যা বদলাবেন, ল্যান্ডিং পেজ (/) ও মেইন ওয়েবসাইটে (/site) সাথে সাথে বদলে যাবে</div></div>
  <div style="display:flex;gap:8px"><a class="btn ghost sm" href="${URLS.landing}" target="_blank" rel="noopener">ল্যান্ডিং দেখুন ↗</a><a class="btn ghost sm" href="${URLS.site}" target="_blank" rel="noopener">ওয়েবসাইট দেখুন ↗</a></div></div>
  <div class="tabs cms-tabs">${CMS_TABS.map(([k,n])=>`<button type="button" class="${cmsTab===k?'on':''}" data-cmstab="${k}">${n}</button>`).join('')}</div>
  <div class="cms-body">${body}</div>`;
}
$('#cms-panel')?.addEventListener('change',async e=>{
 const inp=e.target.closest('[data-cmsimg]');if(!inp||!inp.files[0])return;
 const f=await photo(inp.files[0]),j=await act('/cms/hero-image',formOf({target:inp.dataset.cmsimg,image:f}));
 if(j){renderCms();toast('হিরো ইমেজ আপলোড হয়েছে')}
});
$('#cms-panel')?.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.cmstab){cmsTab=d.cmstab;renderCms();return}
 if(d.cmsdel!=null){b.closest('[data-cmsrow]')?.remove();return}
 if(d.cmsadd){
  const list=$('#'+d.cmsadd),fields=JSON.parse(d.fields||'[]');if(!list)return;
  list.insertAdjacentHTML('beforeend',`<div class="cms-row" data-cmsrow><div class="cms-rcols">${fields.map(f=>`<label class="cms-f"><span>${f.l}</span>${f.t?`<textarea class="inp" rows="2" data-k="${f.k}"></textarea>`:`<input class="inp" data-k="${f.k}">`}</label>`).join('')}</div><button type="button" class="ib mdel" data-cmsdel title="মুছুন">✕<span>মুছুন</span></button></div>`);
  return;
 }
 if(d.cmsimgdel&&confirm('হিরো ইমেজ মুছে ফেলবেন?'))busy(b,async()=>{if(await act('/cms/hero-image/remove',{target:d.cmsimgdel})){renderCms();toast('ইমেজ মুছে ফেলা হয়েছে')}});
 if(d.cmssave){
  const sec=d.cmssave,v=id=>($('#'+id)?.value||'').trim();
  const payloads={
   landing_hero:()=>({hero_tag:v('cm-htag'),hero_title:v('cm-htitle'),hero_sub:v('cm-hsub'),hero_btn:v('cm-hbtn'),hero_caption:v('cm-hcap')}),
   site_hero:()=>({hero_tag:v('cm-stag'),hero_title:v('cm-stitle'),hero_sub1:v('cm-ss1'),hero_sub2:v('cm-ss2'),hero_btn1:v('cm-sb1'),hero_btn2:v('cm-sb2')}),
   problems:()=>({title:v('cm-pt'),sub:v('cm-ps'),items:cmsCollect('cl-prob')}),
   why:()=>({title:v('cm-wt'),items:cmsCollect('cl-why')}),
   services:()=>({items:cmsCollect('cl-svc')}),
   cases:()=>({title:v('cm-ct'),items:cmsCollect('cl-cases')}),
   reviews:()=>({title:v('cm-rt'),items:cmsCollect('cl-rev')}),
   faq:()=>({title:v('cm-ft'),items:cmsCollect('cl-faq')}),
   process:()=>({title:v('cm-prt'),items:cmsCollect('cl-proc')}),
   site_process:()=>({title:v('cm-spt'),sub:v('cm-sps'),items:cmsCollect('cl-sproc')}),
   cta:()=>({cta_title:v('cm-ctat'),cta_sub:v('cm-ctas'),cta_btn:v('cm-ctab')}),
  };
  busy(b,async()=>{if(await act('/cms',{section:sec,payload:payloads[sec]()})){renderCms();toast('ওয়েবসাইট কনটেন্ট সেভ হয়েছে')}});
 }
});
