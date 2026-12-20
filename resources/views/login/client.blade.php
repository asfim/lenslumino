<div id="plogin" class="loginbg">
  <form class="card" id="ploginform">
    <div class="logo"><x-logo /></div>
    @includeWhen(isset($as), 'login.tabs')
    <h2 style="font-size:24px">ক্লায়েন্ট লগইন</h2>
    <p class="small">প্যাকেজ নেওয়ার পর যে ক্লায়েন্ট কোড আর পাসওয়ার্ড পেয়েছেন, সেটা দিয়ে লগইন করুন।</p>
    <div class="q"><label for="pl-code">ক্লায়েন্ট কোড</label><input class="inp" id="pl-code" placeholder="LL-0000" autocomplete="username" autocapitalize="characters"></div>
    <div class="q"><label for="pl-phone">ফোন নম্বর</label><input class="inp" id="pl-phone" placeholder="01XXXXXXXXX" inputmode="tel" autocomplete="tel"></div>
    <div class="q"><label for="pl-pass">পাসওয়ার্ড</label><input class="inp" id="pl-pass" type="password" autocomplete="current-password"></div>
    <div class="err" id="pl-err" role="alert"></div>
    <button class="btn" style="width:100%">লগইন</button>
    <button type="button" class="lnk" id="pl-fg" style="margin-top:12px;background:none;border:0;color:var(--acc,#2955d7);cursor:pointer;font:inherit;text-decoration:underline">পাসওয়ার্ড ভুলে গেছেন?</button>
  </form>
</div>
