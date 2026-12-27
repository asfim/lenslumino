<x-layouts.app page="portal" title="Client Portal | LensLumino" noindex :state="['portal' => $state, 'first' => $firstLogin, 'staff' => $staff]" :scripts="['js/app/shared.js', 'js/app/portal.js']">
<section id="portal">
  @include($state ? 'portal.app' : 'login.client')
</section>
@include('partials.modal')
</x-layouts.app>
