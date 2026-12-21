@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band" id="faq"><div class="in" style="max-width:820px">
  <h2>{{ $ld['faq_title'] }}</h2>
  @foreach ($ld['faq'] as $item)
    <details class="faq"><summary>{{ $item['q'] }}</summary><p>{{ $item['a'] }}</p></details>
  @endforeach
</div></section>
