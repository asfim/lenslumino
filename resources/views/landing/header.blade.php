@php($menu = ['problems' => 'Problems', 'why' => 'Why Us', 'cases' => 'Case Studies', 'process' => 'Process', 'services' => 'Services', 'reviews' => 'Reviews', 'faq' => 'FAQ'])
<header class="top lhd">
  <a href="{{ route('site') }}" title="LensLumino Main Website" aria-label="LensLumino Main Website" style="text-decoration:none"><div class="logo"><x-logo white /></div></a>
  <nav class="lnav" id="lnav" aria-label="Page navigation">
    @foreach ($menu as $id => $label)
      <a href="#{{ $id }}">{{ $label }}</a>
    @endforeach
    <a href="{{ route('site') }}" class="btn sm ghost2">Our Portfolio</a>
  </nav>
  <div class="lact">
    <a href="{{ route('site') }}" class="btn sm ghost2">Our Portfolio</a>
    <button class="btn sm" data-go="form">Submit Details</button>
    <button class="lmb" id="lmb" type="button" aria-label="Menu" aria-controls="lnav" aria-expanded="false"><i></i><i></i><i></i></button>
  </div>
</header>
