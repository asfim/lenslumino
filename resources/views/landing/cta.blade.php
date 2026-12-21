@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band final"><div class="in">
  <h2>{{ $ld['cta_title'] }}</h2>
  <p style="color:#c9ccd3">{{ $ld['cta_sub'] }}</p>
  <button class="btn" data-go="form">{{ $ld['cta_btn'] }}</button>
</div></section>
