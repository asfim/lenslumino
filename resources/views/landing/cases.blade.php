@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band case" id="cases"><div class="in">
  <h2>{{ $ld['cases_title'] }}</h2>
  <div class="grid" id="casegrid">
      @foreach ($ld['cases'] as $case)
        <div class="card"><h3>{{ $case['title'] }}</h3><p class="small" style="margin:0">কাজ: {{ $case['work'] }}</p><div class="ba"><div class="bf"><span>আগে</span>ছবি বসবে</div><div class="af"><span>পরে</span>ছবি বসবে</div></div><p style="margin:0"><b>ফলাফল:</b> <span class="small">{{ $case['result'] ?? 'আসল সংখ্যা এখানে বসবে' }}</span></p></div>
      @endforeach
    </div>
</div></section>
