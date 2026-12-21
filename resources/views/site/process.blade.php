@php $sh = $cms['site'] ?? \App\Services\SiteContent::defaults()['site']; @endphp
<section class="band pk2" id="s-pk"><div class="in">
  <h2 style="color:#fff">{{ $sh['process_title'] }}</h2>
  <p style="color:#c9d5ff;max-width:62ch">{{ $sh['process_sub'] }}</p>
  <div class="pkwrap">
    <div class="pkside" style="grid-column:1/-1">
      <ol class="flow flow5">
        @foreach ($sh['process'] as $step)
          <li><b>{{ $step['title'] }}</b><span>{{ $step['text'] }}</span></li>
        @endforeach
      </ol>
      <x-whatsapp-button>WhatsApp-এ যোগাযোগ করুন</x-whatsapp-button>
    </div>
  </div>
</div></section>
