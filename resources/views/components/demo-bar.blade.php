@props(['page'])
<div id="demobar">
  <b>ডেমো মোড</b>
  <div class="seg" role="tablist">
    <button id="v-landing" @class(['on' => $page === 'landing'])>ল্যান্ডিং পেজ ও ফর্ম</button>
    <button id="v-site" @class(['on' => $page === 'site'])>LensLumino মেইন পেজ</button>
    <button id="v-portal" @class(['on' => $page === 'portal'])>ক্লায়েন্ট পোর্টাল</button>
    <button id="v-dash" @class(['on' => $page === 'dash'])>টিম ড্যাশবোর্ড</button>
  </div>
  <label>লিংকের সোর্স
    <select id="srcsel">
      <option value="youtube">?src=youtube</option>
      <option value="fb-ad">?src=fb-ad</option>
      <option value="direct">কোনো ট্যাগ নেই (direct)</option>
    </select>
  </label>
  <button id="reset" style="background:none;border:1px solid #33363d;color:#e8e9ec;border-radius:8px;padding:4px 12px;min-height:36px;font-size:14px">ডেমো ডেটা রিসেট</button>
</div>
