<header class="top snav">
  <a href="{{ route('site') }}" title="LensLumino" style="text-decoration:none"><div class="logo"><x-logo white /><span class="sis">Sister Concern of Buzzblu Group</span></div></a>
  <nav class="mnav" id="site-nav">
    <a href="#home">Home</a>
    <a href="#about">About</a>
    <a href="#offer">Services</a>
    <a href="#portfolio">Portfolio</a>
    <a href="#s-cl">Clients</a>
    <a href="#s-pk">Process</a>
    <a href="#s-ct">Contact</a>
  </nav>
  <div style="display:flex;gap:8px;align-items:center">
    @auth('web')
    <a href="{{ route('dashboard') }}" class="btn sm">Dashboard</a>
    @elseauth('client')
    <a href="{{ route('portal') }}" class="btn sm">Client Portal</a>
    @else
    <a href="{{ route('login') }}" class="btn sm">Login</a>
    @endauth
    <button type="button" class="snav-toggle" id="site-nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Open menu"><span></span><span></span><span></span></button>
  </div>
</header>
