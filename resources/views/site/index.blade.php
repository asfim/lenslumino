<x-layouts.app
  page="site"
  lang="en"
  theme="light"
  bodyClass="page-home"
  :state="$state"
  title="LensLumino | We Build Brands That Stand Out"
  :styles="[
    'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;700&family=Teko:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600;700;800&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css',
    'https://cdn.jsdelivr.net/npm/remixicon@4.3.0/fonts/remixicon.css',
    'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css',
    'css/homepage.css',
  ]"
  :scripts="[
    'https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js',
    'js/homepage.js',
    'js/site.js',
  ]"
>
<main id="site">
  @include('site.header')
  @include('frontend.partials.homepage-sections')
  @include('site.clients')
  @include('site.process')
  @include('site.contact')
  <x-site-footer :cms="$cms" />
</main>
</x-layouts.app>
