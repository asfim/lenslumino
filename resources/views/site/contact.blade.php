<!-- Contact -->
@php($sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site'])
<section class="band" id="s-ct"><div class="in ctrow">
  <div><h2>{{ $sh['contact_title'] }}</h2><p>{{ $sh['contact_text'] }}</p><button class="btn" data-wa>{{ $sh['contact_btn'] }}</button></div>
  <div class="card"><h3>{{ $sh['contact_card_title'] }}</h3><p>{{ $sh['contact_card_text'] }}</p><x-whatsapp-button style="width:100%">{{ $sh['contact_wa_btn'] }}</x-whatsapp-button><p class="small" style="margin-top:12px">{{ $sh['contact_office'] }}</p></div>
</div></section>
