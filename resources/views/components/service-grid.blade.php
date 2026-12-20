<div class="grid" style="margin-top:20px;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr))">
  @foreach (config('lenslumino.services') as $service)
    <div class="card"><div class="si"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{!! $service['icon'] !!}</svg></div><h3>{{ $service['title'] }}</h3>@if ($service['tagline'])<p class="ssub">{{ $service['tagline'] }}</p>@endif<p>{{ $service['text'] }}</p></div>
  @endforeach
</div>
