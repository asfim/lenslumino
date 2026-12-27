<x-layouts.app page="login" title="Login | LensLumino" noindex :state="[]" :scripts="$as === 'client' ? ['js/app/shared.js', 'js/app/portal.js'] : []">
@include($as === 'client' ? 'login.client' : 'login.team')
</x-layouts.app>
