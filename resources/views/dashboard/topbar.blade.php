<div class="dtop">
  <div class="logo"><x-logo white style="height:24px" /></div>
  <button id="dmenu" class="dmenu" aria-label="Open menu" aria-controls="dside">☰</button>
  <div class="me">
    <div class="who">
      <span class="av" aria-hidden="true">{{ mb_substr($user->name, 0, 1) }}</span>
      <span class="wnm"><b>{{ $user->name }}</b><small>{{ $user->role === 'admin' ? 'Admin' : 'Team Member' }}</small></span>
    </div>
    <button id="mypass" title="Change Password"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="M10.8 12.2 20 3M16 7l3 3M14 9l2 2"/></svg><span class="t">Change Password</span></button>
    <form method="post" action="{{ route('dashboard.logout') }}">@csrf<button id="logout" title="Logout"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg><span class="t">Logout</span></button></form>
  </div>
</div>
