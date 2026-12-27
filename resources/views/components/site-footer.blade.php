@props(['cms' => null, 'full' => false])
@php
  $site = $cms['site'] ?? \App\Services\SiteContent::defaults()['site'];
  $defaults = \App\Services\SiteContent::defaults()['site'];
  $tagline = $site['footer_tagline'] ?? $defaults['footer_tagline'];
  $ctaLabel = $site['footer_cta_label'] ?? $defaults['footer_cta_label'];
  $linksTitle = $site['footer_links_title'] ?? $defaults['footer_links_title'];
  $links = $site['footer_links'] ?? $defaults['footer_links'];
  $servicesTitle = $site['footer_services_title'] ?? $defaults['footer_services_title'];
  $contactTitle = $site['footer_contact_title'] ?? $defaults['footer_contact_title'];
  $waLabel = $site['footer_whatsapp_label'] ?? $defaults['footer_whatsapp_label'];
  $email = trim((string) ($site['footer_email'] ?? ''));
  $phone = trim((string) ($site['footer_phone'] ?? ''));
  $hours = trim((string) ($site['footer_hours'] ?? ''));
  $socials = collect($site['footer_socials'] ?? [])->filter(fn ($s) => filled($s['url'] ?? ''));
  $copyright = str_replace('{year}', date('Y'), $site['footer_copyright'] ?? $defaults['footer_copyright']);
  $loginLabel = $site['footer_login_label'] ?? $defaults['footer_login_label'];
@endphp
@if ($full)
<footer class="llf">
  <div class="llf-in">
    <div class="llf-grid">
      <div class="llf-brand">
        <a href="{{ route('site') }}" class="llf-logo" title="LensLumino"><x-logo white /></a>
        @if (filled($tagline))
          <p class="llf-sis">{{ $tagline }}</p>
        @endif
        @if (filled($site['footer_text'] ?? ''))
          <p class="llf-text">{{ $site['footer_text'] }}</p>
        @endif
        @if (filled($ctaLabel))
          <button type="button" class="llf-wa" data-wa><i class="fa-brands fa-whatsapp"></i> {{ $ctaLabel }}</button>
        @endif
        @if ($socials->isNotEmpty())
          <div class="llf-social">
            @foreach ($socials as $social)
              <a href="{{ $social['url'] }}" target="_blank" rel="noopener noreferrer" aria-label="{{ $social['label'] }}" title="{{ $social['label'] }}"><i class="{{ $social['icon'] ?: 'fa-solid fa-link' }}"></i></a>
            @endforeach
          </div>
        @endif
      </div>
      <div>
        <h4 class="llf-title">{{ $linksTitle }}</h4>
        <ul class="llf-links">
          @foreach ($links as $link)
            <li><a href="{{ $link['url'] }}">{{ $link['label'] }}</a></li>
          @endforeach
        </ul>
      </div>
      <div>
        <h4 class="llf-title">{{ $servicesTitle }}</h4>
        <ul class="llf-links">
          @foreach ($site['site_services'] ?? [] as $service)
            <li><a href="#offer">{{ $service['tab'] }}</a></li>
          @endforeach
        </ul>
      </div>
      <div>
        <h4 class="llf-title">{{ $contactTitle }}</h4>
        <ul class="llf-links llf-contact">
          @if (filled($site['contact_office'] ?? null))
            <li><i class="fa-solid fa-location-dot"></i><span>{{ $site['contact_office'] }}</span></li>
          @endif
          @if (filled($phone))
            <li><i class="fa-solid fa-phone"></i><a href="tel:{{ preg_replace('/[^0-9+]/', '', $phone) }}">{{ $phone }}</a></li>
          @endif
          @if (filled($email))
            <li><i class="fa-solid fa-envelope"></i><a href="mailto:{{ $email }}">{{ $email }}</a></li>
          @endif
          @if (filled($waLabel))
            <li><i class="fa-brands fa-whatsapp"></i><a href="#" data-wa>{{ $waLabel }}</a></li>
          @endif
          @if (filled($hours))
            <li><i class="fa-solid fa-clock"></i><span>{{ $hours }}</span></li>
          @endif
        </ul>
      </div>
    </div>
    <div class="llf-bottom">
      <span>{{ $copyright }}</span>
      <a href="{{ route('login') }}">{{ $loginLabel }}</a>
    </div>
  </div>
</footer>
@else
<footer>{{ $site['footer_text'] }} · <a href="{{ route('login') }}" style="color:inherit">{{ $loginLabel }}</a></footer>
@endif
