<div id="login">
  <form class="card" id="loginform" method="post" action="{{ route('dashboard.login') }}">
    @csrf
    <div class="logo"><x-logo /></div>
    @include('login.tabs')
    <h2 style="font-size:24px">{{ $as === 'admin' ? 'Admin Login' : 'Employee Login' }}</h2>
    <div class="q"><label for="lg-email">Email</label><input class="inp" id="lg-email" name="email" type="email" value="{{ old('email') }}" autocomplete="username" required autofocus></div>
    <div class="q"><label for="lg-pass">Password</label><input class="inp" id="lg-pass" name="password" type="password" autocomplete="current-password" required></div>
    <div class="err" role="alert">{{ $errors->first() }}</div>
    <button class="btn" style="width:100%">Login</button>
    @if ($as === 'employee')
      <p class="small" style="margin-top:12px">If you forgot your password, contact your admin to get a new one.</p>
    @endif
  </form>
</div>
