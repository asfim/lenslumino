<div id="login">
  <form class="card" id="loginform" method="post" action="{{ route('dashboard.login') }}">
    @csrf
    <div class="logo"><x-logo /></div>
    @include('login.tabs')
    <h2 style="font-size:24px">{{ $as === 'admin' ? 'অ্যাডমিন লগইন' : 'এমপ্লয়ি লগইন' }}</h2>
    <div class="q"><label for="lg-email">ইমেইল</label><input class="inp" id="lg-email" name="email" type="email" value="{{ old('email') }}" autocomplete="username" required autofocus></div>
    <div class="q"><label for="lg-pass">পাসওয়ার্ড</label><input class="inp" id="lg-pass" name="password" type="password" autocomplete="current-password" required></div>
    <div class="err" role="alert">{{ $errors->first() }}</div>
    <button class="btn" style="width:100%">লগইন</button>
    @if ($as === 'employee')
      <p class="small" style="margin-top:12px">পাসওয়ার্ড ভুলে গেলে অ্যাডমিনকে জানান, তিনি নতুন পাসওয়ার্ড দিয়ে দেবেন।</p>
    @endif
  </form>
</div>
