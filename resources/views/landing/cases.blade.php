@php
    $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing'];
    $picture = fn (array $case, string $side) => \App\Services\SiteContent::caseImageUrl($case[$side] ?? null);
@endphp
@if ($ld['cases'])
<section class="band case" id="cases"><div class="in">
  <h2>{{ $ld['cases_title'] }}</h2>
  <div class="grid" id="casegrid">
    @foreach ($ld['cases'] as $case)
      @php($before = $picture($case, 'before'))
      @php($after = $picture($case, 'after'))
      <div class="card">
        <h3>{{ $case['title'] }}</h3>
        @if (filled($case['work'] ?? ''))
          <p class="small" style="margin:0">Work: {{ $case['work'] }}</p>
        @endif
        @if ($before || $after)
          <div class="ba">
            @foreach (['bf' => ['Before', $before], 'af' => ['After', $after]] as $class => [$label, $url])
              <div class="{{ $class }}"><span>{{ $label }}</span>@if ($url)<img src="{{ $url }}" alt="{{ $case['title'] }}: {{ $label }}" loading="lazy">@endif</div>
            @endforeach
          </div>
        @endif
        @if (filled($case['result'] ?? ''))
          <p style="margin:0"><b>Result:</b> <span class="small">{{ $case['result'] }}</span></p>
        @endif
      </div>
    @endforeach
  </div>
</div></section>
@endif
