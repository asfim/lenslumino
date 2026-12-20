<x-layouts.app page="portal" title="ক্লায়েন্ট পোর্টাল | LensLumino" noindex :scripts="config('lenslumino.app_scripts')">
<section id="portal">
  @include('portal.login')
  @include('portal.app')
</section>
@include('partials.modal')
</x-layouts.app>
