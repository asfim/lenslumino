/* ---------- Dynamic Website & Landing Page CMS ---------- */
let cmsTab='lhero';
/* In the order the sections appear on each page. Services is shared by both pages, so it is in both rows. */
const CMS_GROUPS=[
 ['Landing Page (/)',[['lhero','Hero & Image'],['logos','Logo Strip'],['prob','Problems Section'],['why','Why LensLumino'],['form','Form'],['cases','Case Studies'],['proc','Process'],['svc','Services'],['rev','Client Reviews'],['faq','FAQ'],['cta','Final CTA'],['foot','Footer']]],
 ['Main Site (/)',[['shero','Hero'],['sabout','About'],['ssvc','Services'],['sport','Portfolio'],['sstats','Stats'],['partners','Marketing Partners'],['sproc','How We Work'],['contact','Contact'],['news','Newsletter'],['foot','Footer']]],
];
function cmsField(id,label,val,area=false,ph=''){
 return `<div class="q"><label for="${id}">${label}</label>${area?`<textarea class="inp" id="${id}" rows="2" placeholder="${esc(ph)}">${esc(val||'')}</textarea>`:`<input class="inp" id="${id}" value="${esc(val||'')}" placeholder="${esc(ph)}">`}</div>`;
}
/* One row's inputs. A field with img:1 is a picture: its path sits in a hidden input, next to a preview. */
function cmsRowFields(fields,it={}){
 const pics=fields.filter(f=>f.img),plain=fields.filter(f=>!f.img);
 return plain.map(f=>`<label class="cms-f"><span>${f.l}</span>${f.t?`<textarea class="inp" rows="2" data-k="${f.k}">${esc(it[f.k]||'')}</textarea>`:`<input class="inp" data-k="${f.k}" value="${esc(it[f.k]||'')}">`}</label>`).join('')
  +(pics.length?`<div class="cms-ba">${pics.map(f=>{const url=it[f.k+'_url'];return `<div class="cms-f" data-pic><span>${f.l}</span>
   <div class="cms-imgprev">${url?`<img src="${esc(url)}" alt="${f.l}">`:'<span class="small">No image</span>'}</div>
   <input type="hidden" data-k="${f.k}" value="${esc(url?it[f.k]:'')}">
   <div class="btns"><label class="btn sm" style="cursor:pointer">${url?'Change Image':'Add Image'}<input type="file" accept="image/jpeg,image/png,image/webp" data-casepic hidden></label>${url?'<button type="button" class="btn ghost sm rbac-del" data-casepicdel>Remove</button>':''}</div></div>`}).join('')}</div>`:'');
}
/* Main site service card: picture on the left, words on the right, a live preview of the heading on top.
   Shares the list plumbing (data-cmsrow, data-k) with the other list editors. */
function cmsSvcCard(it={},n=1){
 const url=it.img_url,desc=it.desc||'';
 return `<div class="cms-row cms-svc" data-cmsrow>
  <div class="cms-svc-head">
   <span class="cms-svc-no">${String(n).padStart(2,'0')}</span>
   <div class="cms-svc-preview"><small data-pv="tab">${esc(it.tab||'New Service')}</small><b><span data-pv="h1">${esc(it.h1||'Heading')}</span> <em data-pv="h2">${esc(it.h2||'')}</em></b></div>
   <button type="button" class="cms-svc-del" data-cmsdel title="Delete service" aria-label="Delete service">✕</button>
  </div>
  <div class="cms-svc-body">
   <div class="cms-svc-pic" data-pic>
    <div class="cms-svc-img${url?' has-img':''}">
     ${url?`<img src="${esc(url)}" alt="${esc(it.tab||'')}">`:'<div class="cms-svc-empty"><i>🖼</i><span>No image</span><small>The site default image will be shown</small></div>'}
     <label class="cms-svc-up">${url?'Change Image':'Add Image'}<input type="file" accept="image/jpeg,image/png,image/webp" data-casepic hidden></label>
     ${url?'<button type="button" class="cms-svc-rm" data-casepicdel title="Remove picture" aria-label="Remove picture">✕</button>':''}
    </div>
    <input type="hidden" data-k="img" value="${esc(url?it.img:'')}">
    <p class="cms-svc-hint">JPG, PNG or WEBP · Max 6MB · Saves on upload</p>
   </div>
   <div class="cms-svc-fields">
    <label class="cms-svc-f"><span>Tab Name</span><input class="inp" data-k="tab" maxlength="80" value="${esc(it.tab||'')}" placeholder="e.g. Content Marketing"></label>
    <div class="cms-svc-2">
     <label class="cms-svc-f"><span>Heading · white part</span><input class="inp" data-k="h1" maxlength="80" value="${esc(it.h1||'')}" placeholder="Content"></label>
     <label class="cms-svc-f"><span>Heading · blue part</span><input class="inp cms-svc-blue" data-k="h2" maxlength="80" value="${esc(it.h2||'')}" placeholder="Marketing"></label>
    </div>
    <label class="cms-svc-f"><span>Description <i class="cms-svc-count">${desc.length}/600</i></span><textarea class="inp" rows="4" maxlength="600" data-k="desc" placeholder="Describe what this service includes in 2-3 lines">${esc(desc)}</textarea></label>
   </div>
  </div>
 </div>`;
}
function cmsListEditor(idPrefix,items,fields,addLabel){
 const rows=items.map((it)=>`<div class="cms-row" data-cmsrow>
  <div class="cms-rcols">${cmsRowFields(fields,it)}</div>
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
   +`<div class="cms-grid2">${[0,1,2].map(i=>cmsField('cm-hp'+i,'✓ Point '+(i+1),(L.hero_points||[])[i])).join('')}</div>`
   +`<button type="button" class="btn" data-cmssave="landing_hero">Save Landing Hero</button>`;
 }else if(cmsTab==='shero'){
  const cImgs=IM.site_cards||[null,null,null,null];
  body=cmsField('cm-sey','Small Label (above the headline)',SI.hero_eyebrow)
   +`<div class="cms-grid2">${cmsField('cm-sl1','Headline Line 1 (white)',SI.hero_line1)+cmsField('cm-sl2','Headline Line 2 (blue)',SI.hero_line2)}</div>`
   +cmsField('cm-ssub','Subtitle (separate words with ·)',SI.hero_subtitle)
   +`<div class="cms-grid2">${cmsField('cm-sc1','Primary Button',SI.hero_cta1)+cmsField('cm-sc2','WhatsApp Button',SI.hero_cta2)}</div>`
   +`<h4 style="margin:24px 0 4px">Site Images</h4><p class="small">These 4 images are used in the hero slider, Services, Portfolio and Stats sections. The slider's other image comes from Landing Page → Hero &amp; Image.</p>`
   +`<div class="cms-cardgrid">${[0,1,2,3].map(i=>`<div class="cms-card">
    <div class="cms-imgprev">${cImgs[i]?`<img src="${esc(cImgs[i])}" alt="Image ${i+1}">`:`<span class="small">Image ${i+1} · No image</span>`}</div>
    <div class="small" style="margin:8px 0 4px"><b>Image ${i+1}</b></div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
     <label class="btn sm" style="cursor:pointer;flex:1">Upload<input type="file" accept="image/jpeg,image/png,image/webp" data-cmsimg="site${i+1}" hidden></label>
     ${cImgs[i]?`<button type="button" class="btn ghost sm rbac-del" data-cmsimgdel="site${i+1}">Remove</button>`:''}
    </div>
   </div>`).join('')}</div>`
   +`<button type="button" class="btn" style="margin-top:18px" data-cmssave="site_hero">Save Hero</button>`;
 }else if(cmsTab==='sabout'){
  body=`<div class="cms-grid2">${cmsField('cm-aey','Small Label',SI.about_eyebrow)+cmsField('cm-abt','Button',SI.about_btn)}</div>`
   +`<div class="cms-grid2">${cmsField('cm-ati','Headline',SI.about_title)+cmsField('cm-ahl','Highlighted Words (blue, after the headline)',SI.about_highlight)}</div>`
   +`<div class="q"><label for="cm-atx">Text (leave a blank line to start a new paragraph)</label><textarea class="inp" id="cm-atx" rows="6">${esc(SI.about_text||'')}</textarea></div>`
   +`<div style="margin:20px 0">${cmsImageBox('about','About Image (right side)',IM.about)}</div>`
   +`<button type="button" class="btn" data-cmssave="site_about">Save About</button>`;
 }else if(cmsTab==='ssvc'){
  const tags=SI.service_tags||[],list=SI.site_services||[];
  body=`<div class="cms-svc-top">
   <div class="cms-svc-topcard">${cmsField('cm-sst','Section Heading',SI.services_title)}</div>
   <div class="cms-svc-topcard"><div class="q"><label>Tags <span class="small">· Shown below each service</span></label><div class="cms-svc-tags">${[0,1,2].map(i=>`<input class="inp cms-svc-chip" id="cm-stg${i}" maxlength="40" value="${esc(tags[i]||'')}" placeholder="Tag ${i+1}">`).join('')}</div></div></div>
  </div>`
   +`<div class="cms-svc-bar"><b>Services (${list.length})</b><span class="small">Without an image, one from Hero → Site Images is shown</span></div>`
   +`<div class="cms-list cms-svc-list" id="cl-ssvc">${list.map((it,i)=>cmsSvcCard(it,i+1)).join('')}</div>`
   +`<div class="cms-svc-actions"><button type="button" class="btn ghost" data-svcadd>+ Add Service</button><button type="button" class="btn" data-cmssave="site_services">Save Services</button></div>`;
 }else if(cmsTab==='sport'){
  const urls=SI.portfolio_image_urls||[],paths=SI.portfolio_images||[],names=['Left (large)','Middle 1','Middle 2','Middle 3','Middle 4','Right (large)'];
  body=`<div class="q"><label for="cm-pft">Box Headline (press Enter for a new line)</label><textarea class="inp" id="cm-pft" rows="2">${esc(SI.portfolio_title||'')}</textarea></div>`
   +cmsField('cm-pfb','Button',SI.portfolio_btn)
   +`<div class="cms-svc-bar" style="margin-top:18px"><b>Portfolio Images (6)</b><span class="small">Images save on upload. Empty slots show the default image.</span></div>`
   +`<div class="cms-pf-grid" id="pf-imgs">${names.map((n,i)=>{const url=urls[i];return `<div class="cms-pf-slot cms-svc-pic" data-pic>
     <div class="cms-svc-img${url?' has-img':''}">${url?`<img src="${esc(url)}" alt="${n}">`:'<div class="cms-svc-empty"><i>🖼</i><span>Default image</span></div>'}
      <label class="cms-svc-up">${url?'Change Image':'Add Image'}<input type="file" accept="image/jpeg,image/png,image/webp" data-casepic hidden></label>
      ${url?'<button type="button" class="cms-svc-rm" data-casepicdel title="Remove picture" aria-label="Remove picture">✕</button>':''}</div>
     <input type="hidden" data-k="img" value="${esc(url?(paths[i]||''):'')}"><b class="cms-pf-name">${i+1}. ${n}</b></div>`}).join('')}</div>`
   +`<div class="cms-svc-actions"><span></span><button type="button" class="btn" data-cmssave="site_portfolio">Save Portfolio</button></div>`;
 }else if(cmsTab==='sstats'){
  body=`<div style="margin-bottom:20px">${cmsImageBox('stats','Stats Background Image',IM.stats)}</div><p class="small">Up to 4 stats. Without a background image, Hero → Site Images → Image 4 is shown.</p>`
   +cmsListEditor('cl-sstats',SI.stats,[{k:'number',l:'Number (e.g. 24h)'},{k:'label',l:'Label'}],'+ Add Stat')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="site_stats">Save Stats</button></div>`;
 }else if(cmsTab==='prob'){
  body=cmsField('cm-pt','Section Title',L.problems_title)+cmsField('cm-ps','Description',L.problems_sub,true)
   +cmsListEditor('cl-prob',L.problems,[{k:'title',l:'Problem'},{k:'text',l:'Details',t:1}],'+ Add Problem')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="problems">Save Problems</button></div>`;
 }else if(cmsTab==='why'){
  body=cmsField('cm-wt','Section Title',L.why_title)
   +cmsListEditor('cl-why',L.why,[{k:'title',l:'Title'},{k:'text',l:'Details',t:1}],'+ Add Item')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="why">Save Section</button></div>`;
 }else if(cmsTab==='logos'){
  body=cmsField('cm-lgt','Strip Title',L.logos_title)
   +`<p class="small">Brand names, categories and logos come from Main Site → Marketing Partners. Brands in the same category rotate within one card.</p>`
   +`<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-cmssave="logos">Save Logo Strip</button><button type="button" class="btn ghost" data-cmstab="partners">Edit Marketing Partners</button></div>`;
 }else if(cmsTab==='form'){
  body=cmsField('cm-fmt','Form Title',L.form_title)+cmsField('cm-fms','Subtitle',L.form_sub,true)
   +`<p class="small">The form questions are tied to lead scoring, so they cannot be changed here.</p><button type="button" class="btn" data-cmssave="form">Save Form</button>`;
 }else if(cmsTab==='contact'){
  body=cmsField('cm-cot','Headline',SI.contact_title)+cmsField('cm-cox','Text',SI.contact_text,true)+cmsField('cm-cob','WhatsApp Button',SI.contact_btn)
   +cmsField('cm-coo','Office Line (below the newsletter card)',SI.contact_office)
   +`<p class="small">The WhatsApp number comes from Admin → Business Numbers. The card on the right is edited from the Newsletter tab.</p><button type="button" class="btn" data-cmssave="contact">Save Contact</button>`;
 }else if(cmsTab==='news'){
  const subs=S.subscribers||[];
  body=`<div class="cms-grid2">${cmsField('cm-nlt','Title',SI.newsletter_title)+cmsField('cm-nlb','Button',SI.newsletter_btn)}</div>`
   +cmsField('cm-nlx','Text',SI.newsletter_text,true)+cmsField('cm-nlp','Email Box Placeholder',SI.newsletter_placeholder)
   +`<button type="button" class="btn" data-cmssave="newsletter">Save Newsletter</button>`
   +`<div class="rbac-top" style="margin-top:24px"><div><h4 style="margin:0">Subscribers (${subs.length})</h4><div class="small">Emails submitted through the newsletter form in the Contact section of the main website</div></div>${subs.length?'<button type="button" class="btn ghost sm" data-nlcsv>Download CSV</button>':''}</div>`
   +(subs.length?`<div class="tw"><table class="stack"><thead><tr><th>#</th><th>Email</th><th>Subscribed</th><th></th></tr></thead><tbody>${subs.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.email)}</td><td>${x.at?new Date(x.at).toLocaleDateString('en-GB'):''}</td><td><button type="button" class="ib mdel" data-nldel="${x.id}" title="Remove">✕<span>Remove</span></button></td></tr>`).join('')}</tbody></table></div>`:'<p class="small">No subscribers yet.</p>');
 }else if(cmsTab==='foot'){
  body=`<p class="small">Everything in the main site footer is controlled here. The Services column syncs automatically from Main Site → Services, and Office comes from Main Site → Contact.</p>`
   +`<h4 style="margin:14px 0 8px">Brand Column</h4>`
   +`<div class="cms-grid2">${cmsField('cm-fotag','Tagline (below logo)',SI.footer_tagline)+cmsField('cm-focta','WhatsApp Button Label',SI.footer_cta_label)}</div>`
   +cmsField('cm-fot','Footer Description / Text',SI.footer_text,true)
   +`<h4 style="margin:18px 0 8px">Column Headings</h4>`
   +`<div class="cms-grid2">${cmsField('cm-folt','Quick Links Heading',SI.footer_links_title)+cmsField('cm-fost','Services Heading',SI.footer_services_title)}</div>`
   +cmsField('cm-foct','Contact Heading',SI.footer_contact_title)
   +`<h4 style="margin:18px 0 8px">Quick Links</h4>`
   +cmsListEditor('cl-flinks',SI.footer_links||[],[{k:'label',l:'Label'},{k:'url',l:'URL (e.g. #about or https://...)'}],'+ Add Link')
   +`<h4 style="margin:18px 0 8px">Get in Touch Details</h4>`
   +`<div class="cms-grid2">${cmsField('cm-foem','Email',SI.footer_email)+cmsField('cm-foph','Phone',SI.footer_phone)}</div>`
   +`<div class="cms-grid2">${cmsField('cm-fowa','WhatsApp Link Label',SI.footer_whatsapp_label)+cmsField('cm-fohr','Support Hours / Portal Note',SI.footer_hours)}</div>`
   +`<h4 style="margin:18px 0 8px">Social Links</h4><p class="small">Leave URL blank to hide an icon. Font Awesome icon class e.g. <code>fa-brands fa-facebook-f</code>.</p>`
   +cmsListEditor('cl-fsocials',SI.footer_socials||[],[{k:'label',l:'Platform'},{k:'icon',l:'Icon Class'},{k:'url',l:'URL'}],'+ Add Social Link')
   +`<h4 style="margin:18px 0 8px">Bottom Bar</h4>`
   +`<div class="cms-grid2">${cmsField('cm-focp','Copyright Text ({year} = current year)',SI.footer_copyright)+cmsField('cm-folo','Login Link Label',SI.footer_login_label)}</div>`
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="footer">Save Footer</button></div>`;
 }else if(cmsTab==='svc'){
  body=`<p class="small">This service list is shown only on the landing page. Main site services are edited from Main Site → Services.</p>`
   +cmsField('cm-svl','Section Heading',L.services_title)
   +cmsListEditor('cl-svc',C.services,[{k:'title',l:'Service Name'},{k:'tagline',l:'Short Tagline (optional)'},{k:'text',l:'Description',t:1}],'+ Add Service')
   +`<div style="margin-top:12px"><button type="button" class="btn" data-cmssave="services">Save Services</button></div>`;
 }else if(cmsTab==='cases'){
  body=cmsField('cm-ct','Section Title',L.cases_title)
   +cmsListEditor('cl-cases',L.cases,[{k:'title',l:'Client Type'},{k:'work',l:'Work Done'},{k:'result',l:'Result'},{k:'before',l:'Before',img:1},{k:'after',l:'After',img:1}],'+ Add Case Study')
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
 }else if(cmsTab==='partners'){
  body=`${cmsField('cm-ptt','Section Title',SI.partners_title)}<button type="button" class="btn" data-cmssave="site_partners">Save Title</button><div id="partners-panel" style="margin-top:18px"></div>`;
 }
 box.innerHTML=`<div class="rbac-top"><div><h3 style="margin:0">Website &amp; Landing Page Content (Dynamic CMS)</h3><div class="small">Changes saved here go live immediately on Landing Page (/) and Main Website (/site)</div></div>
  <div style="display:flex;gap:8px"><a class="btn ghost sm" href="${URLS.landing}" target="_blank" rel="noopener">View Landing ↗</a><a class="btn ghost sm" href="${URLS.site}" target="_blank" rel="noopener">View Site ↗</a></div></div>
  ${CMS_GROUPS.map(([g,tabs])=>`<div class="cms-group"><div class="cms-glabel">${g}</div><div class="tabs cms-tabs">${tabs.map(([k,n],i)=>`<button type="button" class="${cmsTab===k?'on':''}" data-cmstab="${k}"><i>${i+1}</i>${n}${k==='news'&&(S.subscribers||[]).length?` (${S.subscribers.length})`:''}</button>`).join('')}</div></div>`).join('')}
  <div class="cms-body">${body}</div>`;
 if(cmsTab==='partners'&&typeof renderPartners==='function')renderPartners();
}
/* A before/after picture is saved together with all case studies as they stand in the editor. */
const saveCases=()=>act('/cms',{section:'cases',payload:{title:($('#cm-ct')?.value||'').trim(),items:cmsCollect('cl-cases')}});
const siteServicesPayload=()=>{const v=id=>($('#'+id)?.value||'').trim();return {title:v('cm-sst'),items:cmsCollect('cl-ssvc'),tags:[v('cm-stg0'),v('cm-stg1'),v('cm-stg2')]}};
const saveSiteServices=()=>act('/cms',{section:'site_services',payload:siteServicesPayload()});
/* A list picture is saved together with its whole list, as it stands in the editor. */
const portfolioPayload=()=>({title:($('#cm-pft')?.value||'').trim(),btn:($('#cm-pfb')?.value||'').trim(),images:$$('#pf-imgs [data-k="img"]').map(x=>x.value)});
const saveListOf=el=>el.closest('#cl-ssvc')?saveSiteServices().then(j=>{if(j)renderCms();return j})
 :el.closest('#pf-imgs')?act('/cms',{section:'site_portfolio',payload:portfolioPayload()}).then(j=>{if(j)renderCms();return j}):saveCases();
$('#cms-panel')?.addEventListener('change',async e=>{
 const pic=e.target.closest('[data-casepic]');
 if(pic){if(!pic.files[0])return;const box=pic.closest('[data-pic]'),lb=pic.parentElement;lb.style.opacity=.5;lb.style.pointerEvents='none';
  try{const j=await post(URLS.dash+'/cms/case-image',formOf({image:await photo(pic.files[0])}));box.querySelector('[data-k]').value=j.path;if(await saveListOf(box))toast('Image saved and now live on the landing page')}
  catch(x){toast(x.message);lb.style.opacity='';lb.style.pointerEvents=''}return}
 const inp=e.target.closest('[data-cmsimg]');if(!inp||!inp.files[0])return;
 const f=await photo(inp.files[0]),j=await act('/cms/hero-image',formOf({target:inp.dataset.cmsimg,image:f}));
 if(j){renderCms();toast('Hero image uploaded')}
});
$('#cms-panel')?.addEventListener('input',e=>{
 const row=e.target.closest('.cms-svc');if(!row)return;const k=e.target.dataset.k;
 if(k==='tab'||k==='h1'||k==='h2'){const pv=row.querySelector(`[data-pv="${k}"]`);if(pv)pv.textContent=e.target.value||(k==='tab'?'New Service':k==='h1'?'Heading':'')}
 if(k==='desc'){const c=row.querySelector('.cms-svc-count');if(c)c.textContent=e.target.value.length+'/600'}
});
$('#cms-panel')?.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.cmstab){cmsTab=d.cmstab;renderCms();return}
 if(d.nldel){ask('Remove this email from the subscriber list?',{danger:1,ok:'Yes, Remove'}).then(y=>y&&busy(b,async()=>{if(await act('/cms/subscribers/'+d.nldel+'/remove',{})){renderCms();toast('Subscriber removed')}}));return}
 if(d.nlcsv!=null){const rows=[['Email','Subscribed'],...(S.subscribers||[]).map(x=>[x.email,x.at?new Date(x.at).toISOString().slice(0,10):''])];
  const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='newsletter-subscribers.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return}
 if(d.cmsdel!=null){b.closest('[data-cmsrow]')?.remove();$$('#cl-ssvc .cms-svc-no').forEach((x,i)=>x.textContent=String(i+1).padStart(2,'0'));return}
 if(d.svcadd!=null){const list=$('#cl-ssvc');if(list){list.insertAdjacentHTML('beforeend',cmsSvcCard({},list.children.length+1));list.lastElementChild.querySelector('[data-k="tab"]')?.focus()}return}
 if(d.cmsadd){
  const list=$('#'+d.cmsadd),fields=JSON.parse(d.fields||'[]');if(!list)return;
  list.insertAdjacentHTML('beforeend',`<div class="cms-row" data-cmsrow><div class="cms-rcols">${cmsRowFields(fields)}</div><button type="button" class="ib mdel" data-cmsdel title="Delete">✕<span>Delete</span></button></div>`);
  return;
 }
 if(d.casepicdel!=null){ask('Remove this image?',{danger:1,ok:'Yes, remove'}).then(y=>{if(!y)return;b.closest('[data-pic]').querySelector('[data-k]').value='';busy(b,async()=>{if(await saveListOf(b))toast('Image removed')})});return}
 if(d.cmsimgdel)ask('Remove this hero image?',{danger:1,ok:'Yes, remove'}).then(y=>y&&busy(b,async()=>{if(await act('/cms/hero-image/remove',{target:d.cmsimgdel})){renderCms();toast('Hero image removed')}}));
 if(d.cmssave){
  const sec=d.cmssave,v=id=>($('#'+id)?.value||'').trim();
  const payloads={
   landing_hero:()=>({hero_tag:v('cm-htag'),hero_title:v('cm-htitle'),hero_sub:v('cm-hsub'),hero_btn:v('cm-hbtn'),hero_caption:v('cm-hcap'),hero_points:[v('cm-hp0'),v('cm-hp1'),v('cm-hp2')]}),
   site_hero:()=>({eyebrow:v('cm-sey'),line1:v('cm-sl1'),line2:v('cm-sl2'),subtitle:v('cm-ssub'),cta1:v('cm-sc1'),cta2:v('cm-sc2')}),
   site_about:()=>({eyebrow:v('cm-aey'),title:v('cm-ati'),highlight:v('cm-ahl'),text:v('cm-atx'),btn:v('cm-abt')}),
   site_services:siteServicesPayload,
   site_portfolio:portfolioPayload,
   site_stats:()=>({items:cmsCollect('cl-sstats')}),
   problems:()=>({title:v('cm-pt'),sub:v('cm-ps'),items:cmsCollect('cl-prob')}),
   why:()=>({title:v('cm-wt'),items:cmsCollect('cl-why')}),
   services:()=>({landing_title:v('cm-svl'),items:cmsCollect('cl-svc')}),
   logos:()=>({title:v('cm-lgt')}),
   form:()=>({title:v('cm-fmt'),sub:v('cm-fms')}),
   site_partners:()=>({title:v('cm-ptt')}),
   contact:()=>({title:v('cm-cot'),text:v('cm-cox'),btn:v('cm-cob'),office:v('cm-coo')}),
   newsletter:()=>({title:v('cm-nlt'),text:v('cm-nlx'),placeholder:v('cm-nlp'),btn:v('cm-nlb')}),
   footer:()=>({
    text:v('cm-fot'),
    tagline:v('cm-fotag'),
    cta_label:v('cm-focta'),
    links_title:v('cm-folt'),
    services_title:v('cm-fost'),
    contact_title:v('cm-foct'),
    whatsapp_label:v('cm-fowa'),
    email:v('cm-foem'),
    phone:v('cm-foph'),
    hours:v('cm-fohr'),
    copyright:v('cm-focp'),
    login_label:v('cm-folo'),
    links:cmsCollect('cl-flinks'),
    socials:cmsCollect('cl-fsocials'),
   }),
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

/* ---------- Dedicated Newsletter Subscribers Page (Admin -> Newsletter) ---------- */
let nlQuery='';
function downloadNlCsv(){
 const rows=[['Email','Subscribed'],...(S.subscribers||[]).map(x=>[x.email,x.at?new Date(x.at).toISOString().slice(0,10):''])];
 const csv=rows.map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n'),a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='newsletter-subscribers.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function renderNl(){
 const box=$('#t-nl');if(!box)return;
 const all=S.subscribers||[];
 const q=nlQuery.trim().toLowerCase();
 const list=q?all.filter(x=>(x.email||'').toLowerCase().includes(q)):all;
 const week=Date.now()-7*864e5,recent=all.filter(x=>x.at&&x.at>=week).length;
 box.innerHTML=`<div class="dh"><div><div class="small">Admin</div><h1>Newsletter Subscribers</h1><div class="small">Emails submitted through the newsletter form on the main website</div></div><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn ghost sm" data-nl-cms>Edit Newsletter Text</button>${all.length?'<button type="button" class="btn sm" data-nl-csv>Download CSV</button>':''}</div></div>
  <div class="kpis" style="margin-bottom:18px">
   <div class="kpi"><div class="l">Total Subscribers</div><div class="v">${all.length}</div></div>
   <div class="kpi"><div class="l">Last 7 Days</div><div class="v">${recent}</div></div>
  </div>
  <div class="panel">
   <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:14px">
    <h3 style="margin:0">Subscriber List (${list.length})</h3>
    <input class="inp" id="nl-search" type="search" placeholder="Search email..." value="${esc(nlQuery)}" style="max-width:280px">
   </div>
   ${list.length?`<div class="tw"><table class="stack"><thead><tr><th>#</th><th>Email</th><th>Subscribed</th><th></th></tr></thead><tbody>${list.map((x,i)=>`<tr><td>${i+1}</td><td><a href="mailto:${esc(x.email)}" style="color:inherit;text-decoration:none">${esc(x.email)}</a></td><td>${x.at?new Date(x.at).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'}):'—'}</td><td><button type="button" class="ib mdel" data-nl-del="${x.id}" title="Remove">✕<span>Remove</span></button></td></tr>`).join('')}</tbody></table></div>`:`<p class="small" style="margin:16px 0">${q?'No matching email found.':'No subscribers yet. When someone submits their email on the website, it will appear here.'}</p>`}
  </div>`;
}
$('#t-nl')?.addEventListener('input',e=>{if(e.target.id==='nl-search'){nlQuery=e.target.value;const pos=e.target.selectionStart;renderNl();const el=$('#nl-search');if(el){el.focus();try{el.setSelectionRange(pos,pos)}catch{}}}});
$('#t-nl')?.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.nlCsv!=null){downloadNlCsv();return}
 if(b.dataset.nlCms!=null){cmsTab='news';tab='set';renderDash();if(TAB_URL.set)history.pushState({tab:'set'},'',TAB_URL.set);return}
 if(b.dataset.nlDel){ask('Remove this email from the subscriber list?',{danger:1,ok:'Yes, Remove'}).then(y=>y&&busy(b,async()=>{if(await act('/cms/subscribers/'+b.dataset.nlDel+'/remove',{})){renderNl();toast('Subscriber removed')}}));}
});
