@php
  $sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site'];
  $siteHeroUrl = \App\Services\SiteContent::heroImageUrl('site');
@endphp
<section class="hero band"><div class="in">
  <div>
    <span class="tag">{{ $sh['hero_tag'] }}</span>
    <h1>{{ $sh['hero_title'] }}</h1>
    <p class="lead" style="margin-bottom:6px">{{ $sh['hero_sub1'] }}</p>
    <p class="lead" style="margin-bottom:22px">{{ $sh['hero_sub2'] }}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-sgo="s-work">{{ $sh['hero_btn1'] }}</button><button class="btn ghost2" id="tolanding">{{ $sh['hero_btn2'] }}</button></div>
  </div>
  @if ($siteHeroUrl)
    <figure class="hero-media">
      <img src="{{ $siteHeroUrl }}" alt="{{ $sh['hero_title'] }}" loading="eager">
    </figure>
  @else
    <div class="reel reel-live" aria-hidden="true">
      <div class="reel-col up">
        <div class="reel-track">
          <div class="ph p1"><span>রিলস</span></div>
          <div class="ph p3"><span>ডিজাইন</span></div>
          <div class="ph p1"><span>রিলস</span></div>
          <div class="ph p3"><span>ডিজাইন</span></div>
        </div>
      </div>
      <div class="reel-col down">
        <div class="reel-track">
          <div class="ph p2"><span>প্রোডাক্ট ফটো</span></div>
          <div class="ph p4"><span>অ্যাড</span></div>
          <div class="ph p2"><span>প্রোডাক্ট ফটো</span></div>
          <div class="ph p4"><span>অ্যাড</span></div>
        </div>
      </div>
    </div>
  @endif
</div></section>
