<!-- How We Work -->
@php($sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site'])
<section class="band pk2" id="s-pk"><div class="in">
  <h2 style="color:#fff">{{ $sh['process_title'] }}</h2>
  @if (filled($sh['process_sub']))<p style="color:#c9d5ff;max-width:62ch">{{ $sh['process_sub'] }}</p>@endif
  <div class="pkwrap">
    <div class="pkside" style="grid-column:1/-1">
      <ol class="flow flow5">
        @foreach ($sh['process'] as $step)
          <li><b>{{ $step['title'] }}</b><span>{{ $step['text'] }}</span></li>
        @endforeach
      </ol>
    </div>
  </div>
</div></section>
