@php
  $sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site'];
  $siteImage = fn (string $target, string $file) => \App\Services\SiteContent::heroImageUrl($target) ?? asset("images/$file");
  $img1 = $siteImage('site1', 'site-card-1.jpg');
  $img2 = $siteImage('site2', 'site-card-2.jpg');
  $img3 = $siteImage('site3', 'site-card-3.jpg');
  $img4 = $siteImage('site4', 'site-card-4.jpg');
  $imgHero = $siteImage('landing', 'hero.jpg');
  $imgAbout = \App\Services\SiteContent::heroImageUrl('about') ?? $imgHero;
  $imgStats = \App\Services\SiteContent::heroImageUrl('stats') ?? $img4;
  $serviceImages = [$img1, $img3, $img2, $imgHero, $img4];
  $llServices = $sh['site_services'] ?? [];
@endphp
<section class="hero-three-panel-ba swiper" id="home">
  <div class="swiper-wrapper">
    <div class="swiper-slide">
      <div class="panel-layout">
        <div class="side-panel left" style="background-image: url('{{ $imgHero }}');"></div>
        <div class="center-panel-ba">
          <img class="slider-image" src="{{ $img1 }}" alt="LensLumino Content Production">
          <div class="hero-slider-overlay"></div>
        </div>
        <div class="side-panel right" style="background-image: url('{{ $img2 }}');"></div>
      </div>
    </div>
    <div class="swiper-slide">
      <div class="panel-layout">
        <div class="side-panel left" style="background-image: url('{{ $img3 }}');"></div>
        <div class="center-panel-ba">
          <img class="slider-image" src="{{ $imgHero }}" alt="LensLumino Creative Studio">
          <div class="hero-slider-overlay"></div>
        </div>
        <div class="side-panel right" style="background-image: url('{{ $img4 }}');"></div>
      </div>
    </div>
    <div class="swiper-slide">
      <div class="panel-layout">
        <div class="side-panel left" style="background-image: url('{{ $img2 }}');"></div>
        <div class="center-panel-ba">
          <img class="slider-image" src="{{ $img3 }}" alt="LensLumino Branding & Design">
          <div class="hero-slider-overlay"></div>
        </div>
        <div class="side-panel right" style="background-image: url('{{ $img1 }}');"></div>
      </div>
    </div>
  </div>

  <!-- Persistent Hero Text Overlay -->
  <div class="hero-center-text-fixed">
    @if (filled($sh['hero_eyebrow']))<span class="hero-eyebrow">{{ $sh['hero_eyebrow'] }}</span>@endif
    <h1 class="hero-title-main">{{ $sh['hero_line1'] }} <br>
      <span class="hero-title-sub">{{ $sh['hero_line2'] }}</span>
    </h1>
    @if (filled($sh['hero_subtitle']))<p class="hero-subtitle">{!! collect(explode('·', $sh['hero_subtitle']))->map(fn ($part) => e(trim($part)))->filter()->implode(' <i>·</i> ') !!}</p>@endif
    <div class="hero-btns-v4">
      <a href="#offer" class="btn-primary-v4">{{ $sh['hero_cta1'] }}</a>
      <a href="#s-ct" class="btn-dark-v4" data-wa>
        <i class="fa-brands fa-whatsapp"></i> {{ $sh['hero_cta2'] }}
      </a>
    </div>
  </div>

  <!-- Gradient Overlay -->
  <div class="hero-bottom-gradient"></div>
</section>

<section class="intro about-section" id="about">
  <div class="about-content">
    <span class="about-eyebrow">{{ $sh['about_eyebrow'] }}</span>
    <h1>{{ $sh['about_title'] }} @if (filled($sh['about_highlight']))<span>{{ $sh['about_highlight'] }}</span>@endif</h1>
    <p>{!! nl2br(e($sh['about_text'])) !!}</p>
    <a href="#s-ct" class="btn-mini" data-wa>{{ $sh['about_btn'] }} <i class="fa-solid fa-arrow-right-long"></i></a>
  </div>

  <div class="about-media">
    <div class="intro-frame">
      <div class="frame-corners top-left"></div>
      <div class="frame-corners top-right"></div>
      <div class="frame-corners bottom-left"></div>
      <div class="frame-corners bottom-right"></div>
      <div class="about-imgwrap" style="--media-bg: url('{{ $imgAbout }}')"><img src="{{ $imgAbout }}" alt="LensLumino Team"></div>
    </div>
  </div>
</section>


<section class="scroll-services-section" id="offer" style="--service-count: {{ count($llServices) }}">
  <div class="service-header" style="margin-left: 20px; margin-bottom: 20px; text-align: center;">
    <h1 style="color:blue">{{ $sh['services_title'] }}</h1>
  </div>
  <div class="scroll-services-sticky">
    <!-- Tab Bar -->
    <div class="services-scroll-tabs">
      @foreach ($llServices as $i => $svc)
        <button class="scroll-tab-btn {{ $i === 0 ? 'active' : '' }}" data-service="{{ $i }}">
          {{ $svc['tab'] }}
        </button>
      @endforeach
    </div>

    <!-- Content container split: left media, right details -->
    <div class="services-scroll-content">
      <div class="services-scroll-media-container">
        @foreach ($llServices as $i => $svc)
          <div class="services-media-slide {{ $i === 0 ? 'active' : '' }}" data-service="{{ $i }}">
            @php $svcImg = \App\Services\SiteContent::caseImageUrl($svc['img'] ?? null) ?? $serviceImages[$i % count($serviceImages)]; @endphp
            <div class="media-frame" style="--media-bg: url('{{ $svcImg }}')">
              <div class="frame-corners top-left"></div>
              <div class="frame-corners top-right"></div>
              <div class="frame-corners bottom-left"></div>
              <div class="frame-corners bottom-right"></div>
              <img src="{{ $svcImg }}" alt="{{ $svc['tab'] }}">
            </div>
          </div>
        @endforeach
      </div>

      <div class="services-scroll-details-container">
        @foreach ($llServices as $i => $svc)
          <div class="services-details-slide {{ $i === 0 ? 'active' : '' }}" data-service="{{ $i }}">
            <div class="details-slide-content">
              <h2>{{ $svc['h1'] }} <span class="highlight">{{ $svc['h2'] }}</span></h2>
              <p>{{ $svc['desc'] }}</p>
              @if (! empty($sh['service_tags']))
                <div class="service-tags">
                  @foreach ($sh['service_tags'] as $tag)
                    <span>{{ $tag }}</span>
                  @endforeach
                </div>
              @endif
            </div>
          </div>
        @endforeach
      </div>
    </div>
  </div>
</section>

@php
  $portfolioDefaults = [$img1, $img2, $img3, $imgHero, $img4, $img3];
  $portfolioAlts = ['Reels & Video Production', 'Product Photography', 'Branding & Graphic Design', 'Studio Production', 'Meta Ads Creatives', 'Creative Brand Design'];
  $portfolio = collect(range(0, 5))->map(fn (int $n) => \App\Services\SiteContent::caseImageUrl($sh['portfolio_images'][$n] ?? null) ?? $portfolioDefaults[$n]);
@endphp
<section class="portfolio-section" id="portfolio">
  <div class="portfolio-container">
    <div class="portfolio-left">
      <div class="portfolio-item side-item reveal">
        <img src="{{ $portfolio[0] }}" alt="{{ $portfolioAlts[0] }}">
      </div>
    </div>

    <div class="portfolio-main">
      <div class="portfolio-grid-inner">
        @foreach (range(1, 4) as $n)
          <div class="portfolio-item reveal"><img src="{{ $portfolio[$n] }}" alt="{{ $portfolioAlts[$n] }}"></div>
        @endforeach
      </div>

      <div class="portfolio-cta-box">
        <h2>{!! nl2br(e($sh['portfolio_title'])) !!}</h2>
        <a href="#s-ct" class="btn-dark" data-wa>{{ $sh['portfolio_btn'] }} <i class="fa-solid fa-arrow-right-long"></i></a>
      </div>
    </div>

    <div class="portfolio-right">
      <div class="portfolio-item side-item reveal">
        <img src="{{ $portfolio[5] }}" alt="{{ $portfolioAlts[5] }}">
      </div>
    </div>
  </div>
</section>

<section class="parallax-band" id="stats" style="background-image: url('{{ $imgStats }}');">
  <div class="parallax-stats">
    @foreach ($sh['stats'] ?? [] as $stat)
      <div class="stat-item">
        <div class="stat-number">{{ $stat['number'] }}</div>
        <div class="stat-label">{{ $stat['label'] }}</div>
      </div>
    @endforeach
  </div>
</section>
