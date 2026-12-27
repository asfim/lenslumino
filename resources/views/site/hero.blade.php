@php
  $sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site'];
  $labels = $sh['hero_cards'] ?? ['Reels', 'Product Photo', 'Design', 'Meta Ads'];
  $cards = collect([1, 2, 3, 4])->map(fn (int $n) => [
    'cls' => "p$n",
    'label' => $labels[$n - 1] ?? '',
    'img' => \App\Services\SiteContent::heroImageUrl("site$n"),
  ]);
@endphp
<section class="hero band"><div class="hero-tag-mob"><span class="tag">{{ $sh['hero_tag'] }}</span></div><div class="in">
  <div>
    <span class="tag">{{ $sh['hero_tag'] }}</span>
    <h1>{{ $sh['hero_title'] }}</h1>
    <p class="lead" style="margin-bottom:6px">{{ $sh['hero_sub1'] }}</p>
    <p class="lead" style="margin-bottom:22px">{{ $sh['hero_sub2'] }}</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn" data-sgo="s-work">{{ $sh['hero_btn1'] }}</button><button class="btn ghost2" data-wa>{{ $sh['hero_btn2'] }}</button></div>
  </div>
  <div class="reel reel-live" aria-hidden="true">
    <div class="reel-col up">
      <div class="reel-track">
        @foreach ([$cards[0], $cards[2], $cards[0], $cards[2]] as $card)
          <div class="ph {{ $card['cls'] }}">
            @if ($card['img'])<img src="{{ $card['img'] }}" alt="{{ $card['label'] }}">@endif
            @if ($card['label'])<span>{{ $card['label'] }}</span>@endif
          </div>
        @endforeach
      </div>
    </div>
    <div class="reel-col down">
      <div class="reel-track">
        @foreach ([$cards[1], $cards[3], $cards[1], $cards[3]] as $card)
          <div class="ph {{ $card['cls'] }}">
            @if ($card['img'])<img src="{{ $card['img'] }}" alt="{{ $card['label'] }}">@endif
            @if ($card['label'])<span>{{ $card['label'] }}</span>@endif
          </div>
        @endforeach
      </div>
    </div>
  </div>
</div></section>
