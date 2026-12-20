<x-layouts.app page="site" title="LensLumino | We Build Brands That Stand Out" :scripts="['js/site.js']">
<main id="site">
  @include('site.header')
  @include('site.hero')
  @include('site.services')
  @include('site.work')
  @include('site.clients')
  @include('site.process')
  @include('site.contact')
  <x-site-footer />
</main>
</x-layouts.app>
