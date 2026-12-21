<div class="dwrap hidden" id="t-set">
  <div class="dh"><div><div class="small">Sales &amp; Customer Relationship</div><h1>Landing Page &amp; Lead Settings</h1></div></div>
  <div class="set">
    <div class="panel"><h3>Landing Page Headline &amp; Offer</h3>
      <p class="small">Selecting an option updates the landing page headline, button, and form title automatically.</p>
      <div id="offers"></div></div>
    <div class="panel"><h3>Tagged Links</h3>
      <p class="small">Leads submitted from these links will be tracked under the matching source in the dashboard.</p>
      <div id="links"></div>
      <h3 style="margin-top:22px">Notifications</h3>
      <p class="small">New leads appear directly inside the dashboard. Once connected, Telegram Bot alerts will also notify your phone.</p>
    </div>
    <div class="panel" id="set-srv" hidden></div>
    <div class="panel" id="set-co" hidden></div>
    <div class="panel cms-panel" id="cms-panel" style="grid-column:1/-1"></div>
    <div class="panel"><h3>Account Settings</h3>
      <p class="small">Your current email: <b id="myemail-lbl">{{ auth()->user()->email ?? '' }}</b></p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">
        <button class="btn sm" type="button" id="myemail">Change Email</button>
        <button class="btn sm ghost" type="button" onclick="document.getElementById('mypass')?.click()">Change Password</button>
      </div>
    </div>
  </div>
</div>
