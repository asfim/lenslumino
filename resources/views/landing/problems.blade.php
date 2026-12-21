@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band prob" id="problems"><div class="in">
  <h2>{{ $ld['problems_title'] }}</h2>
  <p class="small" style="margin-bottom:22px">{{ $ld['problems_sub'] }}</p>
  <div class="grid" id="probgrid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr))">
      @foreach ($ld['problems'] as $problem)
        <div class="card"><div class="ic"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M12 2c.6 5.6 2.4 7.4 10 10-7.6 2.6-9.4 4.4-10 10-.6-5.6-2.4-7.4-10-10 7.6-2.6 9.4-4.4 10-10z" fill="currentColor"/></svg></div><div><h3>{{ $problem['title'] }}</h3><p class="small" style="margin:0">{{ $problem['text'] }}</p></div></div>
      @endforeach
    </div>
</div></section>
