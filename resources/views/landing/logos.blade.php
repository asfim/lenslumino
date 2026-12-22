@php
    $ld = $cms['landing'] ?? \App\Services\SiteContent::defaults()['landing'];
    // The brands from Marketing Partners, one flipping card per category.
    $logoGroups = collect($partners ?? [])
        ->groupBy(fn (array $partner) => trim((string) ($partner[1] ?? '')) ?: 'অন্যান্য')
        ->map(fn ($brands, $category) => [$category, $brands->map(fn (array $brand) => [$brand[0], $brand[2] ?? ''])->values()])
        ->values()->take(6);
@endphp
@if ($logoGroups->isNotEmpty())
<div class="logos">
  <p>{{ $ld['logos_title'] }}</p>
  <div class="flip" id="logorow" data-logos="{{ $logoGroups->toJson(JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) }}"></div>
</div>
@endif
