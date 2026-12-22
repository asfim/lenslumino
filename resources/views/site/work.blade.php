@php $sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site']; @endphp
<section class="band" id="s-work" style="background:var(--soft2)"><div class="in">
  <h2>{{ $sh['work_title'] }}</h2>
  @if (filled($sh['work_note']))<span class="demo-note">{{ $sh['work_note'] }}</span>@endif
  <div class="tabs" role="tablist" id="worktabs"></div>
  <div id="workgrid" class="wgrid"></div>
</div></section>
<script>window.__WORK=@json($state['work'] ?? null);</script>
