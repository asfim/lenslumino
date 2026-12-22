<section class="band svc" id="services"><div class="in">
  <h2>{{ ($cms['landing'] ?? \App\Services\SiteContent::defaults()['landing'])['services_title'] }}</h2>
  <x-service-grid :cms="$cms ?? null" />
</div></section>
