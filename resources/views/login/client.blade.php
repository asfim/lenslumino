<div id="plogin" class="loginbg">
  <form class="card" id="ploginform">
    <div class="logo"><x-logo /></div>
    @includeWhen(isset($as), 'login.tabs')
    <h2 style="font-size:24px">Client Login</h2>
    <p class="small">Log in using the client code and password you received after activating your package.</p>
    <div class="q"><label for="pl-code">Client Code</label><input class="inp" id="pl-code" placeholder="LL-0000" autocomplete="username" autocapitalize="characters"></div>
    <div class="q"><label for="pl-phone">Phone Number</label><input class="inp" id="pl-phone" placeholder="01XXXXXXXXX" inputmode="tel" autocomplete="tel"></div>
    <div class="q"><label for="pl-pass">Password</label><input class="inp" id="pl-pass" type="password" autocomplete="current-password"></div>
    <div class="err" id="pl-err" role="alert"></div>
    <button class="btn" style="width:100%">Login</button>
    <button type="button" class="lnk" id="pl-fg" style="margin-top:12px;background:none;border:0;color:var(--acc,#2955d7);cursor:pointer;font:inherit;text-decoration:underline">Forgot password?</button>
  </form>
</div>
