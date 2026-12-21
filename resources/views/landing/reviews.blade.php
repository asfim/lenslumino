@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band" id="reviews" style="background:var(--soft)"><div class="in">
  <h2>{{ $ld['reviews_title'] }}</h2>
  <div class="grid">
    @foreach ($ld['reviews'] as $review)
      <div class="card rv"><div class="qm">“</div><p class="small">{{ $review['author'] }}</p><p>{{ $review['text'] }}</p></div>
    @endforeach
  </div>
</div></section>
