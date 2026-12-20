/* ---- payment modal (demo) ---- */
let pm=0,payFor=null;
function openPay(label,amt,inv){
 payFor=inv;pm=0;
 const draw=(done)=>{$('#mbox').innerHTML=done?`<div class="thanks" style="padding:10px"><div class="ok">✓</div><h2 style="font-size:24px">${inv!=null?'পেমেন্ট সম্পন্ন':'স্বাগতম LensLumino-তে!'}</h2>
   <p>${inv!=null?'আপনার ইনভয়েস পরিশোধিত হিসেবে দেখাচ্ছে।':'আপনার ক্লায়েন্ট কোড <b>LL-1024</b>। লগইনের পাসওয়ার্ড WhatsApp-এ পাঠানো হবে।'}</p>
   <p class="small">ডেমো: কোনো আসল টাকা কাটা হয়নি।</p><div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap"><button class="btn" id="mgo">${inv!=null?'ঠিক আছে':'ক্লায়েন্ট পোর্টাল দেখুন'}</button></div></div>`
  :`<div class="hd" style="display:flex;justify-content:space-between;gap:10px"><div><div class="small">পেমেন্ট</div><h2 style="font-size:24px;margin:2px 0">${label}</h2><div style="font:800 30px 'Anek Bangla';color:var(--acc)">৳${amt.toLocaleString('bn-BD')}</div></div><button class="x" id="mx" aria-label="বন্ধ করুন" style="background:var(--soft);border:0;border-radius:50%;width:44px;height:44px;font-size:22px">×</button></div>
   <div class="q" style="margin-top:14px"><div class="ql">পেমেন্ট মাধ্যম</div><div class="pm">${['বিকাশ','নগদ','কার্ড'].map((m,i)=>`<button type="button" data-pm="${i}" class="${i===pm?'on':''}">${m}</button>`).join('')}</div></div>
   ${inv==null?`<div class="q"><label for="m-name">বিজনেস / পেজের নাম</label><input class="inp" id="m-name"></div><div class="q"><label for="m-ph">WhatsApp নম্বর</label><input class="inp" id="m-ph" inputmode="tel" placeholder="01XXXXXXXXX"></div>`:''}
   <div class="err" id="m-err"></div>
   <button class="btn" style="width:100%" id="mpay">৳${amt.toLocaleString('bn-BD')} পেমেন্ট করুন</button>
   <p class="small" style="margin-top:10px">ডেমো: আসল সাইটে এখানে বিকাশ, নগদ বা কার্ডের পেমেন্ট পেজ খুলবে।</p>`;
  const x=$('#mx');if(x)x.onclick=closePay;
  $$('[data-pm]').forEach(b=>b.onclick=()=>{pm=+b.dataset.pm;$$('[data-pm]').forEach(c=>c.classList.toggle('on',c===b))});
  const p=$('#mpay');if(p)p.onclick=()=>{if(inv==null){if(!$('#m-name').value.trim()){$('#m-err').textContent='বিজনেসের নাম লিখুন';return}if(!/^01\d{9}$/.test($('#m-ph').value.replace(/[\s-]/g,''))){$('#m-err').textContent='সঠিক ১১ সংখ্যার নম্বর দিন';return}}
   if(inv!=null){S.portal.inv[inv].st=1;S.portal.inv[inv].paid=Date.now();save();renderPortal()}draw(true)};
  const g=$('#mgo');if(g)g.onclick=()=>{closePay();if(inv==null)go('portal')};
 };
 draw(false);$('#modal').classList.add('open');
}
function closePay(){$('#modal').classList.remove('open');$('#mbox').classList.remove('wide','invm','rbox');QD=null;PIX=null;LN=null}
$('#modal')?.addEventListener('click',e=>{if(e.target.id==='modal')closePay()});
