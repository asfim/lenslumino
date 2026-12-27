<section class="hero-three-panel-ba swiper" id="home">
  <div class="swiper-wrapper">
    <div class="swiper-slide">
      <div class="panel-layout">
        <div class="side-panel left" style="background-image: url('{{ asset('images/hero.jpg') }}');"></div>
        <div class="center-panel-ba">
          <img class="slider-image" src="{{ asset('images/site-card-1.jpg') }}" alt="LensLumino Content Production">
          <div class="hero-slider-overlay"></div>
        </div>
        <div class="side-panel right" style="background-image: url('{{ asset('images/site-card-2.jpg') }}');"></div>
      </div>
    </div>
    <div class="swiper-slide">
      <div class="panel-layout">
        <div class="side-panel left" style="background-image: url('{{ asset('images/site-card-3.jpg') }}');"></div>
        <div class="center-panel-ba">
          <img class="slider-image" src="{{ asset('images/hero.jpg') }}" alt="LensLumino Creative Studio">
          <div class="hero-slider-overlay"></div>
        </div>
        <div class="side-panel right" style="background-image: url('{{ asset('images/site-card-4.jpg') }}');"></div>
      </div>
    </div>
    <div class="swiper-slide">
      <div class="panel-layout">
        <div class="side-panel left" style="background-image: url('{{ asset('images/site-card-2.jpg') }}');"></div>
        <div class="center-panel-ba">
          <img class="slider-image" src="{{ asset('images/site-card-3.jpg') }}" alt="LensLumino Branding & Design">
          <div class="hero-slider-overlay"></div>
        </div>
        <div class="side-panel right" style="background-image: url('{{ asset('images/site-card-1.jpg') }}');"></div>
      </div>
    </div>
  </div>

  <!-- Persistent Hero Text Overlay -->
  <div class="hero-center-text-fixed">
    <h1 class="hero-title-main">Creative Content Studio <br>
      <span class="hero-title-sub">For Growing Businesses</span>
    </h1>
    <p class="hero-subtitle">We build brands that stand out with strategy, content, design, and Meta ads. Fast turnaround and 24/7 client portal support.</p>
    <div class="hero-btns-v4">
      <a href="#portfolio" class="btn-primary-v4">Get Started</a>
      <a href="#s-ct" class="btn-dark-v4" data-wa>
        <i class="fa-brands fa-whatsapp"></i> Free Audit
      </a>
    </div>
  </div>

  <!-- Gradient Overlay -->
  <div class="hero-bottom-gradient"></div>
</section>

<section class="intro about-section" id="about">
  <div class="about-content">
    <span class="about-eyebrow">ABOUT LENSLUMINO</span>
    <h1>Creative Content &amp; Growth Studio for Brands &amp; Businesses</h1>
    <p>LensLumino is a creative content marketing and business growth agency helping online brands, student consultancies, travel agencies, visa processing firms, and real estate businesses win attention and drive real sales.<br /><br />
    We deliver scripting, video production, branding, graphic design, social media management, and Meta ads — all under one dedicated team. Simply share your goals and our experts handle the rest to make your brand stand out.</p>
    <a href="#s-ct" class="btn-mini" data-wa>Get Started Free <i class="fa-solid fa-arrow-right-long"></i></a>
  </div>

  <div class="about-media">
    <div class="intro-frame">
      <div class="frame-corners top-left"></div>
      <div class="frame-corners top-right"></div>
      <div class="frame-corners bottom-left"></div>
      <div class="frame-corners bottom-right"></div>
      <img src="{{ asset('images/hero.jpg') }}" alt="LensLumino Team">
    </div>
  </div>
</section>

@php
  $llServices = [
    [
      'tab' => 'Content Marketing',
      'h1' => 'Content',
      'h2' => 'Marketing',
      'desc' => 'Complete scripting, shooting, and editing. Sales, Review, Story-based, and OVC content, reels, and product photography built to convert viewers into buyers.',
      'img' => 'images/site-card-1.jpg',
    ],
    [
      'tab' => 'Branding & Graphic Design',
      'h1' => 'Branding &',
      'h2' => 'Graphic Design',
      'desc' => 'Logos, brand colors and identity systems, social media posts, cover designs, and scroll-stopping ad creatives tailored for your audience.',
      'img' => 'images/site-card-3.jpg',
    ],
    [
      'tab' => 'Social Media Management',
      'h1' => 'Social Media',
      'h2' => 'Management',
      'desc' => 'Strategic content calendars, consistent posting, persuasive captions, and complete page setup focused on growing reach and genuine engagement.',
      'img' => 'images/site-card-2.jpg',
    ],
    [
      'tab' => 'Business Growth Consultancy',
      'h1' => 'Business Growth',
      'h2' => 'Consultancy',
      'desc' => 'In-depth business audits, content audits, growth roadmaps, and full-funnel marketing plans designed around your revenue targets.',
      'img' => 'images/hero.jpg',
    ],
    [
      'tab' => 'Meta Ads Service',
      'h1' => 'Meta Ads',
      'h2' => 'Service',
      'desc' => 'Facebook and Instagram ad setup, precision targeting, budget optimization, and transparent performance reporting that tracks every taka spent.',
      'img' => 'images/site-card-4.jpg',
    ],
  ];
@endphp

<section class="scroll-services-section" id="offer" style="--service-count: {{ count($llServices) }}">
  <div class="service-header" style="margin-left: 20px; margin-bottom: 20px; text-align: center;">
    <h1 style="color:blue">Our Awesome Creative Services</h1>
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
            <div class="media-frame">
              <div class="frame-corners top-left"></div>
              <div class="frame-corners top-right"></div>
              <div class="frame-corners bottom-left"></div>
              <div class="frame-corners bottom-right"></div>
              <img src="{{ asset($svc['img']) }}" alt="{{ $svc['tab'] }}">
            </div>
          </div>
        @endforeach
      </div>

      <div class="services-scroll-details-container">
        @foreach ($llServices as $i => $svc)
          <div class="services-details-slide {{ $i === 0 ? 'active' : '' }}" data-service="{{ $i }}">
            <div class="details-slide-content">
              <h2>{{ $svc['h1'] }} <br><span class="highlight">{{ $svc['h2'] }}</span></h2>
              <p>{{ $svc['desc'] }}</p>
              <div class="service-tags">
                <span>Quality Work</span>
                <span>Professional</span>
                <span>24/7 Support</span>
              </div>
              <a href="#s-ct" class="btn-primary-v4" data-wa>EXPLORE MORE <i class="fa-solid fa-arrow-right-long"></i></a>
            </div>
          </div>
        @endforeach
      </div>
    </div>
  </div>
</section>

<section class="portfolio-section" id="portfolio">
  <div class="portfolio-container">
    <div class="portfolio-left">
      <div class="portfolio-item side-item reveal">
        <img src="{{ asset('images/site-card-1.jpg') }}" alt="Reels & Video Production">
      </div>
    </div>

    <div class="portfolio-main">
      <div class="portfolio-grid-inner">
        <div class="portfolio-item reveal"><img src="{{ asset('images/site-card-2.jpg') }}" alt="Product Photography"></div>
        <div class="portfolio-item reveal"><img src="{{ asset('images/site-card-3.jpg') }}" alt="Branding & Graphic Design"></div>
        <div class="portfolio-item reveal"><img src="{{ asset('images/hero.jpg') }}" alt="Studio Production"></div>
        <div class="portfolio-item reveal"><img src="{{ asset('images/site-card-4.jpg') }}" alt="Meta Ads Creatives"></div>
      </div>

      <div class="portfolio-cta-box">
        <h2>Need Custom Content &amp;<br>Growth Solutions?</h2>
        <a href="#s-ct" class="btn-dark" data-wa>Get Custom Quote <i class="fa-solid fa-arrow-right-long"></i></a>
      </div>
    </div>

    <div class="portfolio-right">
      <div class="portfolio-item side-item reveal">
        <img src="{{ asset('images/site-card-3.jpg') }}" alt="Creative Brand Design">
      </div>
    </div>
  </div>
</section>

<section class="stats" id="stats">
  <div class="stat-item">
    <div class="stat-number">5</div>
    <div class="stat-label">Core Creative Services</div>
  </div>
  <div class="stat-item">
    <div class="stat-number">24h</div>
    <div class="stat-label">Average Turnaround</div>
  </div>
  <div class="stat-item">
    <div class="stat-number">99.8%</div>
    <div class="stat-label">Client Satisfaction Rate</div>
  </div>
</section>
