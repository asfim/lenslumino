<section class="band" id="s-cl"><div class="in">
  <h2>{{ ($cms['site'] ?? \App\Services\SiteContent::defaults()['site'])['partners_title'] }}</h2>
  @php($plist = collect($partners ?? config('lenslumino.partners'))->map(fn($p) => [$p[0], $p[1] ?? '', $p[2] ?? ''])->values())
  @php($row1 = $plist->take(8))
  @php($row2 = $plist->count() > 8 ? $plist->slice(8, 8) : $plist->take(8)->reverse())
  <div class="pmarq">
    <div class="prow rtl">
      @foreach ([$row1, $row1] as $dup)
        @foreach ($dup as [$name, $cat, $logo])
          <div class="pitem">@if($logo)<img src="{{ $logo }}" alt="{{ $name }}">@else<i>{{ mb_substr($name, 0, 1) }}</i>@endif<span>{{ $name }}</span></div>
        @endforeach
      @endforeach
    </div>
    <div class="prow ltr">
      @foreach ([$row2, $row2] as $dup)
        @foreach ($dup as [$name, $cat, $logo])
          <div class="pitem">@if($logo)<img src="{{ $logo }}" alt="{{ $name }}">@else<i>{{ mb_substr($name, 0, 1) }}</i>@endif<span>{{ $name }}</span></div>
        @endforeach
      @endforeach
    </div>
  </div>
</div></section>
