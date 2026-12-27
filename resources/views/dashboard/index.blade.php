<x-layouts.app page="dash" title="Team Dashboard | LensLumino" noindex :state="$state" :scripts="config('lenslumino.app_scripts')">
<section id="dash">
  <div id="app">
    @include('dashboard.topbar')
    <div class="dlay">
      <aside class="dside" id="dside" aria-label="Department Menu"></aside><div class="dscrim" id="dscrim"></div>
      <div class="dmain">
        @include('dashboard.overview')
        <div class="dwrap hidden" id="t-leads"></div>
        @include('dashboard.settings')
        {{-- Filled by public/js/app: quotations, invoices, clients, design, content, finance/admin, guide --}}
        @foreach (['quo', 'inv', 'cli', 'gd', 'cd', 'fd', 'ph', 'port', 'lp', 'nl'] as $tab)
          <div class="dwrap hidden" id="t-{{ $tab }}"></div>
        @endforeach
      </div>
    </div>
  </div>
</section>
@include('partials.modal')
<div id="drawer" role="dialog" aria-modal="true" aria-label="Lead Profile"><div class="dp" id="dp"></div></div>
</x-layouts.app>
