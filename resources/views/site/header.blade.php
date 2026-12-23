<header class="top snav">
  <a href="{{ route('site') }}" title="LensLumino" style="text-decoration:none"><div class="logo"><x-logo white /><span class="sis">Sister Concern of Buzzblu Group</span></div></a>
  <nav class="mnav"><a href="#" data-sgo="s-svc">সার্ভিস</a><a href="#" data-sgo="s-work">আমাদের কাজ</a><a href="#" data-sgo="s-cl">ক্লায়েন্ট</a><a href="#" data-sgo="s-pk">কীভাবে কাজ করি</a><a href="#" data-sgo="s-ct">যোগাযোগ</a></nav>
  <div style="display:flex;gap:8px;align-items:center">
    @auth('web')
    <a href="{{ route('dashboard') }}" class="btn sm">ড্যাশবোর্ড</a>
    @elseauth('client')
    <a href="{{ route('portal') }}" class="btn sm">আমার পোর্টাল</a>
    @else
    <a href="{{ route('login') }}" class="btn sm">লগইন</a>
    @endauth
  </div>
</header>
