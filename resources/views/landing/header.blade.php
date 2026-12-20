@php($menu = ['problems' => 'সমস্যা', 'why' => 'কেন আমরা', 'cases' => 'কেস স্টাডি', 'process' => 'কাজের ধাপ', 'services' => 'সার্ভিস', 'reviews' => 'রিভিউ', 'faq' => 'প্রশ্ন'])
<header class="top lhd">
  <a href="{{ route('site') }}" title="LensLumino মূল ওয়েবসাইট" aria-label="LensLumino মূল ওয়েবসাইট" style="text-decoration:none"><div class="logo"><x-logo white /></div></a>
  <nav class="lnav" id="lnav" aria-label="পেজের মেনু">
    @foreach ($menu as $id => $label)
      <a href="#{{ $id }}">{{ $label }}</a>
    @endforeach
    <a href="{{ route('site') }}" class="btn sm ghost2">Our Portfolio</a>
  </nav>
  <div class="lact">
    <a href="{{ route('site') }}" class="btn sm ghost2">Our Portfolio</a>
    <button class="btn sm" data-go="form">এখনই তথ্য দিন</button>
    <button class="lmb" id="lmb" type="button" aria-label="মেনু" aria-controls="lnav" aria-expanded="false"><i></i><i></i><i></i></button>
  </div>
</header>
