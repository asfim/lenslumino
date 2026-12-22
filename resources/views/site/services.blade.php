<section class="band svc" id="s-svc"><div class="in">
  <h2>{{ ($cms['site'] ?? \App\Services\SiteContent::defaults()['site'])['services_title'] }}</h2>
  <x-service-grid :cms="$cms ?? null" />
</div></section>
