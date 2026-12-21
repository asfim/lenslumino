<section class="hero band">
  <div class="in">
    <div>
      <span class="tag" id="h-tag">যেকোনো বিজনেসের গ্রোথের জন্য</span>
      <h1 id="h-title">আপনার বিজনেসের গ্রোথ ও কনটেন্টের জন্য বেসিক তথ্য দিন, যাতে আমরা সঠিক সাপোর্ট দিতে পারি</h1>
      <p class="lead" id="h-sub">২-৩ মিনিটের একটা ছোট ফর্ম। আপনার বিজনেস, সমস্যা আর লক্ষ্য জেনে আমাদের টিম আপনার জন্য সঠিক পরামর্শ নিয়ে কল করবে।</p>
      <button class="btn" data-go="form" id="h-btn">এখনই তথ্য দিন</button>
      <div class="meta"><span>✓ দ্রুত রেসপন্স কল ও সঠিক গাইডলাইন</span><span>✓ বেশিরভাগ উত্তর ১ ক্লিকে</span><span>✓ কম সময়ে আপনার বিজনেস অডিট</span></div>
    </div>
    @php
      $heroImage = collect(['hero.webp', 'hero.png', 'hero.jpg', 'hero.jpeg'])
        ->map(fn ($file) => 'images/'.$file)
        ->first(fn ($path) => file_exists(public_path($path)));
    @endphp
    @if ($heroImage)
      <figure class="hero-media">
        <img src="{{ asset($heroImage) }}?v={{ filemtime(public_path($heroImage)) }}" alt="LensLumino ক্রিয়েটিভ প্রোডাকশন ও কনটেন্ট মার্কেটিং" loading="eager">
        <figcaption>স্ক্রিপ্ট · শুটিং · এডিটিং · ডিজাইন · অ্যাড</figcaption>
      </figure>
    @else
      <svg class="art" viewBox="0 0 400 360" role="img" aria-label="ক্যামেরা লেন্স ও আলোর ইলাস্ট্রেশন">
        <defs>
          <radialGradient id="gl" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#3b6cf0"/><stop offset="1" stop-color="#0b0d5c"/></radialGradient>
          <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4b63d8"/><stop offset="1" stop-color="#0e1078"/></linearGradient>
        </defs>
        <ellipse cx="205" cy="330" rx="150" ry="16" fill="#0f1170" opacity=".6"/>
        <circle cx="200" cy="180" r="150" fill="url(#rim)"/>
        <circle cx="200" cy="180" r="128" fill="#0e1078" stroke="#3b52c9" stroke-width="2"/>
        <g stroke="#3b52c9" stroke-width="2" fill="none">
          <circle cx="200" cy="180" r="112"/><circle cx="200" cy="180" r="96"/>
        </g>
        <circle cx="200" cy="180" r="84" fill="url(#gl)"/>
        <g fill="#1b2a9e" stroke="#0b0d5c" stroke-width="1.5">
          <path d="M200 96 L240 150 L200 160Z"/><path d="M284 180 L230 220 L220 180Z"/><path d="M200 264 L160 210 L200 200Z"/><path d="M116 180 L170 140 L180 180Z"/>
        </g>
        <circle cx="200" cy="180" r="34" fill="#fff"/>
        <path d="M200 150 C203 172 208 177 230 180 C208 183 203 188 200 210 C197 188 192 183 170 180 C192 177 197 172 200 150Z" fill="#15179e"/>
        <path d="M150 120 A90 90 0 0 1 250 105" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none" stroke-linecap="round"/>
        <g fill="#ffffff"><path d="M340 40c1 10 4 13 14 14-10 1-13 4-14 14-1-10-4-13-14-14 10-1 13-4 14-14z"/><path d="M50 270c.7 7 3 9 10 10-7 1-9.3 3-10 10-.7-7-3-9-10-10 7-1 9.3-3 10-10z" opacity=".8"/><path d="M372 250c.5 5 2 6.5 7 7-5 .5-6.5 2-7 7-.5-5-2-6.5-7-7 5-.5 6.5-2 7-7z" opacity=".6"/></g>
        <circle cx="200" cy="180" r="175" fill="none" stroke="#fff" stroke-opacity=".08" stroke-width="30"/>
        <text x="200" y="352" fill="#c9d5ff" font-size="14" text-anchor="middle" style="font-family:var(--f)">স্ক্রিপ্ট · শুটিং · এডিটিং · ডিজাইন · অ্যাড</text>
      </svg>
    @endif
  </div>
</section>
