<div class="dtop">
  <div class="logo"><x-logo white style="height:24px" /></div>
  <button id="dmenu" class="dmenu" aria-label="মেনু খুলুন" aria-controls="dside">☰</button>
  <div class="me"><span>{{ $user->name }}</span><button id="mypass">পাসওয়ার্ড বদলান</button><form method="post" action="{{ route('dashboard.logout') }}">@csrf<button id="logout">লগআউট</button></form></div>
</div>
