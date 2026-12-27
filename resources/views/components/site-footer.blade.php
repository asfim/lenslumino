@props(['cms' => null, 'full' => false])
@php($site = ($cms['site'] ?? \App\Services\SiteContent::defaults()['site']))
@if ($full)
<footer class="llf">
  <div class="llf-in">
    <div class="llf-grid">
      <div class="llf-brand">
        <a href="{{ route('site') }}" class="llf-logo" title="LensLumino"><x-logo white /></a>
        <p class="llf-sis">Sister Concern of Buzzblu Group</p>
        <p class="llf-text">{{ $site['footer_text'] }}</p>
        <button type="button" class="llf-wa" data-wa><i class="fa-brands fa-whatsapp"></i> Chat on WhatsApp</button>
      </div>
      <div>
        <h4 class="llf-title">Quick Links</h4>
        <ul class="llf-links">
          <li><a href="#home">Home</a></li>
          <li><a href="#about">About</a></li>
          <li><a href="#portfolio">Portfolio</a></li>
          <li><a href="#s-pk">How We Work</a></li>
          <li><a href="#s-ct">Contact</a></li>
        </ul>
      </div>
      <div>
        <h4 class="llf-title">Services</h4>
        <ul class="llf-links">
          <li><a href="#offer">Content Marketing</a></li>
          <li><a href="#offer">Branding &amp; Graphic Design</a></li>
          <li><a href="#offer">Social Media Management</a></li>
          <li><a href="#offer">Business Growth Consultancy</a></li>
          <li><a href="#offer">Meta Ads Service</a></li>
        </ul>
      </div>
      <div>
        <h4 class="llf-title">Get in Touch</h4>
        <ul class="llf-links llf-contact">
          @if (filled($site['contact_office'] ?? null))
            <li><i class="fa-solid fa-location-dot"></i><span>{{ $site['contact_office'] }}</span></li>
          @endif
          <li><i class="fa-brands fa-whatsapp"></i><a href="#" data-wa>WhatsApp Support</a></li>
          <li><i class="fa-solid fa-clock"></i><span>24/7 Client Portal</span></li>
        </ul>
      </div>
    </div>
    <div class="llf-bottom">
      <span>&copy; {{ date('Y') }} LensLumino. All rights reserved.</span>
      <a href="{{ route('login') }}">Login</a>
    </div>
  </div>
</footer>
@else
<footer>{{ $site['footer_text'] }} · <a href="{{ route('login') }}" style="color:inherit">Login</a></footer>
@endif
