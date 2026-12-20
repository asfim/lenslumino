<x-layouts.app page="portal" title="ক্লায়েন্ট পোর্টাল | LensLumino" noindex :state="['portal' => $state, 'first' => $firstLogin, 'staff' => $staff]" :scripts="['js/app/shared.js', 'js/app/portal.js']">
<section id="portal">
  @include($state ? 'portal.app' : 'portal.login')
</section>
@include('partials.modal')
</x-layouts.app>
