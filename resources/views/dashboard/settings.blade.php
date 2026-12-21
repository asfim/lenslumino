<div class="dwrap hidden" id="t-set">
  <div class="dh"><div><div class="small">সেলস ও কাস্টমার রিলেশনশিপ</div><h1>ল্যান্ডিং পেজ ও লিড সেটিংস</h1></div></div>
  <div class="set">
    <div class="panel"><h3>ল্যান্ডিং পেজের হেডলাইন ও অফার</h3>
      <p class="small">যেটা বেছে নেবেন, ল্যান্ডিং পেজের হেডলাইন, বাটন আর ফর্মের টাইটেল সেটা অনুযায়ী বদলে যাবে।</p>
      <div id="offers"></div></div>
    <div class="panel"><h3>ট্যাগ করা লিংক</h3>
      <p class="small">যে লিংক থেকে লিড আসবে, ড্যাশবোর্ডে সেই সোর্স দেখাবে।</p>
      <div id="links"></div>
      <h3 style="margin-top:22px">নোটিফিকেশন</h3>
      <p class="small">নতুন লিড এলে ড্যাশবোর্ড খোলা থাকলে এখানেই জানানো হয়। Telegram বট যুক্ত হলে ফোনেও মেসেজ যাবে।</p>
    </div>
    <div class="panel" id="set-srv" hidden></div>
    <div class="panel" id="set-co" hidden></div>
    <div class="panel cms-panel" id="cms-panel" style="grid-column:1/-1"></div>
    <div class="panel"><h3>অ্যাকাউন্ট সেটিংস</h3>
      <p class="small">আপনার বর্তমান ইমেইল: <b id="myemail-lbl">{{ auth()->user()->email ?? '' }}</b></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
        <button class="btn sm" type="button" id="myemail">ইমেইল বদলান</button>
        <button class="btn sm ghost" type="button" onclick="document.getElementById('mypass')?.click()">পাসওয়ার্ড বদলান</button>
      </div>
    </div>
  </div>
</div>
