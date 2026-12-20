<div id="papp">
  <div class="dtop">
    <div class="logo"><x-logo white style="height:24px" /></div>
    <nav id="pnav"><button data-pt="home" class="on">ওভারভিউ</button><button data-pt="work">সম্পন্ন কাজ</button><button data-pt="ads">অ্যাড রিপোর্ট</button><button data-pt="pay">পেমেন্ট</button></nav>
    <div class="me"><span id="pname"></span>@if ($staff)<a class="lnk" style="color:#fff" href="{{ $staff['back'] }}">ড্যাশবোর্ডে ফিরুন</a>@else<button id="plogout">লগআউট</button>@endif</div>
  </div>
  <div class="dwrap" id="pmain"></div>
</div>
