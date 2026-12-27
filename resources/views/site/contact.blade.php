<!-- Contact -->
@php($sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site'])
<section class="band" id="s-ct"><div class="in ctrow">
  <div><h2>{{ $sh['contact_title'] }}</h2><p>{{ $sh['contact_text'] }}</p><button class="btn" data-wa>{{ $sh['contact_btn'] }}</button></div>
  <div class="card nl-card">
    <h3>{{ $sh['newsletter_title'] }}</h3>
    <p>{{ $sh['newsletter_text'] }}</p>
    <form class="nl-form" id="newsletter-form" action="{{ route('newsletter.subscribe') }}" method="post" novalidate>
      @csrf
      <input type="text" name="website" tabindex="-1" autocomplete="off" class="nl-hp" aria-hidden="true">
      <label class="nl-label" for="newsletter-email">{{ $sh['newsletter_placeholder'] }}</label>
      <div class="nl-row">
        <input type="email" id="newsletter-email" name="email" required maxlength="191" autocomplete="email" placeholder="{{ $sh['newsletter_placeholder'] }}">
        <button type="submit">{{ $sh['newsletter_btn'] }}</button>
      </div>
      <p class="nl-msg" role="status" aria-live="polite"></p>
    </form>
    @if (filled($sh['contact_office']))<p class="small nl-office">{{ $sh['contact_office'] }}</p>@endif
  </div>
</div></section>
