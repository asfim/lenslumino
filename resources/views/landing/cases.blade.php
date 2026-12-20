<section class="band case" id="cases"><div class="in">
  <h2>কেস স্টাডি: আগে ও পরে</h2>
  <span class="demo-note">ডেমো: এখানে আসল ক্লায়েন্টের কাজ, ছবি আর সংখ্যা বসবে</span>
  <div class="grid" id="casegrid">
      @foreach (config('lenslumino.cases') as $case)
        <div class="card"><h3>{{ $case['title'] }}</h3><p class="small" style="margin:0">কাজ: {{ $case['work'] }}</p><div class="ba"><div class="bf"><span>আগে</span>ছবি বসবে</div><div class="af"><span>পরে</span>ছবি বসবে</div></div><p style="margin:0"><b>ফলাফল:</b> <span class="small">আসল সংখ্যা এখানে বসবে</span></p></div>
      @endforeach
    </div>
</div></section>
