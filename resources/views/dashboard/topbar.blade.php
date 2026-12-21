<div class="dtop">
  <div class="logo"><x-logo white style="height:24px" /></div>
  <button id="dmenu" class="dmenu" aria-label="Open menu" aria-controls="dside">☰</button>
  <div class="me"><span>{{ $user->name }}</span><button id="mypass">Change Password</button><form method="post" action="{{ route('dashboard.logout') }}">@csrf<button id="logout">Logout</button></form></div>
</div>
