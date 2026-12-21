@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band why" id="why"><div class="in">
  <h2>{{ $ld['why_title'] }}</h2>
  <div class="grid" style="margin-top:20px">
    @foreach ($ld['why'] as $i => $item)
      <div class="card"><h3><span class="num">{{ \App\Support\Bangla::digits($i + 1) }}</span>{{ $item['title'] }}</h3><p>{{ $item['text'] }}</p></div>
    @endforeach
  </div>
</div></section>
