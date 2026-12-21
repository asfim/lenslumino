@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band" id="process" style="background:var(--soft)"><div class="in">
  <h2>{{ $ld['process_title'] }}</h2>
  <div class="steps" style="margin-top:20px">
    @foreach ($ld['process'] as $step)
      <div class="card"><h3>{{ $step['title'] }}</h3><p>{{ $step['text'] }}</p></div>
    @endforeach
  </div>
</div></section>
