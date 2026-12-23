<x-layouts.app page="landing" noindex :state="$state" title="LensLumino | ফ্রি বিজনেস অডিট" :scripts="['js/landing.js']">
<main id="landing">
  @include('landing.header')
  @include('landing.hero')
  @include('landing.logos')
  @include('landing.problems')
  @include('landing.why')
  @include('landing.form')
  @include('landing.cases')
  @include('landing.process')
  @include('landing.services')
  @include('landing.reviews')
  @include('landing.faq')
  @include('landing.cta')
  <x-site-footer :cms="$cms" />
</main>
</x-layouts.app>
