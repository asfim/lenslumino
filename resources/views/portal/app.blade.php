<div id="papp">
  <div class="dtop">
    <div class="logo"><x-logo white style="height:24px" /></div>
    <nav id="pnav"><button data-pt="home" class="on">Overview</button><button data-pt="work">Completed Work</button><button data-pt="ads">Ad Reports</button><button data-pt="pay">Payments</button></nav>
    <div class="me"><span id="pname"></span>@if ($staff)<a class="lnk" style="color:#fff" href="{{ $staff['back'] }}">Back to Dashboard</a>@else<button id="plogout">Logout</button>@endif</div>
  </div>
  <div class="dwrap" id="pmain"></div>
</div>
