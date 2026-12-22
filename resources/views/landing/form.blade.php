@php $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing']; @endphp
<section class="band formband" id="form"><div class="formwrap">
  <h2 id="f-title">{{ $ld['form_title'] }}</h2>
  <p style="color:var(--sunink)">{{ $ld['form_sub'] }}</p>
  <div class="fcard" id="fcard"></div>
</div></section>
