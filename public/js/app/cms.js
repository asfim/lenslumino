/* ---------- Dynamic Website & Landing Page CMS ---------- */
let cmsTab='lhero';
const CMS_TABS=[
 ['lhero','Landing Hero & Image'],
 ['shero','Main Site Hero & Cards'],
 ['prob','Problems Section'],
 ['why','Why LensLumino'],
 ['svc','Services'],
 ['cases','Case Studies'],
 ['rev','Client Reviews'],
 ['faq','FAQ'],
 ['proc','Landing Process'],
 ['sproc','Main Site Process'],
 ['cta','Final CTA'],
 ['port','Portfolio (কাজের নমুনা)'],
 ['partners','Marketing Partners'],
];
function cmsField(id,label,val,area=false,ph=''){
 return `<div class="q"><label for="${id}">${label}</label>${area?`<textarea class="inp" id="${id}" rows="2" placeholder="${esc(ph)}">${esc(val||'')}</textarea>`:`<input class="inp" id="${id}" value="${esc(val||'')}" placeholder="${esc(ph)}">`}</div>`;
}
function cmsListEditor(idPrefix,items,fields,addLabel){
 const rows=items.map((it)=>`<div class="cms-row" data-cmsrow>
  <div class="cms-rcols">${fields.map(f=>`<label class="cms-f"><span>${f.l}</span>${f.t?`<textarea class="inp" rows="2" data-k="${f.k}">${esc(it[f.k]||'')}</textarea>`:`<input class="inp" data-k="${f.k}" value="${esc(it[f.k]||'')}">`}</label>`).join('')}</div>
  <button type="button" class="ib mdel" data-cmsdel title="Delete">✕<span>Delete</span></button>
 </div>`).join('');
 return `<div class="cms-list" id="${idPrefix}">${rows}</div><button type="button" class="btn ghost sm" data-cmsadd="${idPrefix}" data-fields='${JSON.stringify(fields)}' style="margin-top:8px">${addLabel}</button>`;
}
function cmsCollect(listId){
 return $$(`#${listId} [data-cmsrow]`).map(r=>{const o={};r.querySelectorAll('[data-k]').forEach(el=>o[el.dataset.k]=el.value.trim());return o}).filter(o=>Object.values(o).some(Boolean));
}
function cmsImageBox(target,title,url){
 return `<div class="cms-imgbox">
  <div class="cms-imgprev">${url?`<img src="${esc(url)}" alt="${esc(title)}">`:'<span class="small">No image uploaded (showing default)</span>'}</div>
  <div class="cms-imgctrl">
   <b>${title}</b>
   <p class="small" style="margin:4px 0 8px">JPG, PNG, or WEBP (max 6MB). Changes go live immediately.</p>
   <div style="display:flex;gap:8px;flex-wrap:wrap">
    <label class="btn sm" style="cursor:pointer">Upload Image<input type="file" accept="image/jpeg,image/png,image/webp" data-cmsimg="${target}" hidden></label>
    ${url?`<button type="button" class="btn ghost sm rbac-del" data-cmsimgdel="${target}">Remove Image</button>`:''}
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
  body=cmsImageBox('landing','Landing Page Hero Image (/)',IM.landing)
   +`<div class="cms-grid2">${cmsField('cm-htag','Badge / Tagline',L.hero_tag)}${cmsField('cm-hbtn','Button Label',L.hero_btn)}</div>`
   +cmsField('cm-htitle','Main Headline (H1)',L.hero_title,true)
   +cmsField('cm-hsub','Subtitle',L.hero_sub,true)
   +cmsField('cm-hcap','Image Caption',L.hero_caption)
   +`<button type="button" class="btn" data-cmssave="landing_hero">Save Landing Hero</button>`;
 }else if(cmsTab==='shero'){
  const cards=SI.hero_cards||['রিলস','প্রোডাক্ট ফটো','ডিজাইন','অ্যাড'],cImgs=IM.site_cards||[null,null,null,null];
  const dirs=['Bottom to Top ↑','Top to Bottom ↓','Bottom to Top ↑','Top to Bottom ↓'];
  body=`<p class="small">These 4 cards appear in the /site hero live carousel. Upload an image and edit the label for each card.</p>`
   +`<div class="cms-cardgrid">${[0,1,2,3].map(i=>`<div class="cms-card">
    <div class="cms-imgprev">${cImgs[i]?`<img src="${esc(cImgs[i])}" alt="${esc(cards[i]||'')}">`:`<span class="small">Card ${i+1} · No image</span>`}</div>
    <div class="small" style="margin:8px 0 4px"><b>Card ${i+1}</b> · ${dirs[i]}</div>
    <input class="inp" id="cm-sc${i}" value="${esc(cards[i]||'')}" placeholder="Card label">
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
     <label class="btn sm" style="cursor:pointer;flex:1">Upload<input type="file" accept="image/jpeg,image/png,image/webp" data-cmsimg="site${i+1}" hidden></label>
     ${cImgs[i]?`<button type="button" class="btn ghost sm rbac-del" data-cmsimgdel="site${i+1}">Remove</button>`:''}
    </div>
   </div>`).join('')}</div>`
   +cmsField('cm-stag','Badge / Tagline',SI.hero_tag)
   +cmsField('cm-stitle','Main Headline (H1)',SI.hero_title)
   +cmsField('cm-ss1','Subtitle Line 1',SI.hero_sub1,true)
   +cmsField('cm-ss2','Subtitle Line 2',SI.hero_sub2,true)
   +`<div class="cms-grid2">${cmsField('cm-sb1','Primary Button',SI.hero_btn1)}${cmsField('cm-sb2','Secondary Button',SI.hero_btn2)}</div>`
   +`<button type="button" class="btn" data-cmssave="site_hero">Save Main Site Hero</button>`;
 }else if(cmsTab==='prob'){
  body=cmsField('cm-pt','Section Title',L.problems_title)+cmsField('cm-ps','Description',L.problems_sub,true)
   +cmsListEditor('cl-prob',L.problems,[{k:'title',l:'Problem'},{k:'text',l:'Details',t:1}],'+ Add Problem')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="problems">Save Problems</button></div>`;
 }else if(cmsTab==='why'){
  body=cmsField('cm-wt','Section Title',L.why_title)
   +cmsListEditor('cl-why',L.why,[{k:'title',l:'Title'},{k:'text',l:'Details',t:1}],'+ Add Item')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="why">Save Section</button></div>`;
 }else if(cmsTab==='svc'){
  body=`<p class="small">This services list is shared across both Landing Page (/) and Main Website (/site).</p>`
   +cmsListEditor('cl-svc',C.services,[{k:'title',l:'Service Name'},{k:'tagline',l:'Short Tagline (optional)'},{k:'text',l:'Description',t:1}],'+ Add Service')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="services">Save Services</button></div>`;
 }else if(cmsTab==='cases'){
  body=cmsField('cm-ct','Section Title',L.cases_title)
   +cmsListEditor('cl-cases',L.cases,[{k:'title',l:'Client Type'},{k:'work',l:'Work Done'},{k:'result',l:'Result'}],'+ Add Case Study')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="cases">Save Case Studies</button></div>`;
 }else if(cmsTab==='rev'){
  body=cmsField('cm-rt','Section Title',L.reviews_title)
   +cmsListEditor('cl-rev',L.reviews,[{k:'author',l:'Client / Page Name'},{k:'text',l:'Review Text',t:1}],'+ Add Review')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="reviews">Save Reviews</button></div>`;
 }else if(cmsTab==='faq'){
  body=cmsField('cm-ft','Section Title',L.faq_title)
   +cmsListEditor('cl-faq',L.faq,[{k:'q',l:'Question'},{k:'a',l:'Answer',t:1}],'+ Add Question')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="faq">Save FAQ</button></div>`;
 }else if(cmsTab==='proc'){
  body=cmsField('cm-prt','Section Title',L.process_title)
   +cmsListEditor('cl-proc',L.process,[{k:'title',l:'Step'},{k:'text',l:'Description',t:1}],'+ Add Step')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="process">Save Landing Process</button></div>`;
 }else if(cmsTab==='sproc'){
  body=cmsField('cm-spt','Section Title',SI.process_title)+cmsField('cm-sps','Subtitle',SI.process_sub,true)
   +cmsListEditor('cl-sproc',SI.process,[{k:'title',l:'Step'},{k:'text',l:'Description',t:1}],'+ Add Step')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="site_process">Save Site Process</button></div>`;
 }else if(cmsTab==='cta'){
  body=cmsField('cm-ctat','Headline',L.cta_title)+cmsField('cm-ctas','Subtitle',L.cta_sub,true)+cmsField('cm-ctab','Button Label',L.cta_btn)
   +`<button type="button" class="btn" data-cmssave="cta">Save CTA</button>`;
 }else if(cmsTab==='port'){
  body='<div id="port-panel"></div>';
 }else if(cmsTab==='partners'){
  body='<div id="partners-panel"></div>';
 }
 box.innerHTML=`<div class="rbac-top"><div><h3 style="margin:0">Website &amp; Landing Page Content (Dynamic CMS)</h3><div class="small">Changes saved here go live immediately on Landing Page (/) and Main Website (/site)</div></div>
  <div style="display:flex;gap:8px"><a class="btn ghost sm" href="${URLS.landing}" target="_blank" rel="noopener">View Landing ↗</a><a class="btn ghost sm" href="${URLS.site}" target="_blank" rel="noopener">View Site ↗</a></div></div>
  <div class="tabs cms-tabs">${CMS_TABS.map(([k,n])=>`<button type="button" class="${cmsTab===k?'on':''}" data-cmstab="${k}">${n}</button>`).join('')}</div>
  <div class="cms-body">${body}</div>`;
 if(cmsTab==='port'&&typeof renderPort==='function')renderPort();
 if(cmsTab==='partners'&&typeof renderPartners==='function')renderPartners();
}
$('#cms-panel')?.addEventListener('change',async e=>{
 const inp=e.target.closest('[data-cmsimg]');if(!inp||!inp.files[0])return;
 const f=await photo(inp.files[0]),j=await act('/cms/hero-image',formOf({target:inp.dataset.cmsimg,image:f}));
 if(j){renderCms();toast('Hero image uploaded')}
});
$('#cms-panel')?.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.cmstab){cmsTab=d.cmstab;renderCms();return}
 if(d.cmsdel!=null){b.closest('[data-cmsrow]')?.remove();return}
 if(d.cmsadd){
  const list=$('#'+d.cmsadd),fields=JSON.parse(d.fields||'[]');if(!list)return;
  list.insertAdjacentHTML('beforeend',`<div class="cms-row" data-cmsrow><div class="cms-rcols">${fields.map(f=>`<label class="cms-f"><span>${f.l}</span>${f.t?`<textarea class="inp" rows="2" data-k="${f.k}"></textarea>`:`<input class="inp" data-k="${f.k}">`}</label>`).join('')}</div><button type="button" class="ib mdel" data-cmsdel title="Delete">✕<span>Delete</span></button></div>`);
  return;
 }
 if(d.cmsimgdel&&confirm('Remove this hero image?'))busy(b,async()=>{if(await act('/cms/hero-image/remove',{target:d.cmsimgdel})){renderCms();toast('Hero image removed')}});
 if(d.cmssave){
  const sec=d.cmssave,v=id=>($('#'+id)?.value||'').trim();
  const payloads={
   landing_hero:()=>({hero_tag:v('cm-htag'),hero_title:v('cm-htitle'),hero_sub:v('cm-hsub'),hero_btn:v('cm-hbtn'),hero_caption:v('cm-hcap')}),
   site_hero:()=>({hero_tag:v('cm-stag'),hero_title:v('cm-stitle'),hero_sub1:v('cm-ss1'),hero_sub2:v('cm-ss2'),hero_btn1:v('cm-sb1'),hero_btn2:v('cm-sb2'),hero_cards:[v('cm-sc0'),v('cm-sc1'),v('cm-sc2'),v('cm-sc3')]}),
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
  busy(b,async()=>{if(await act('/cms',{section:sec,payload:payloads[sec]()})){renderCms();toast('Website content saved')}});
 }
});
