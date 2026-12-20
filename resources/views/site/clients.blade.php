<section class="band" id="s-cl"><div class="in">
  <h2>Marketing Partner of</h2>
  <div class="clgrid" id="clgrid">
      @foreach (config('lenslumino.partners') as [$name, $category])
        <div><i>{{ strtr($loop->iteration, config('lenslumino.digits')) }}</i><b>{{ $name }}</b><span>{{ $category }}</span></div>
      @endforeach
    </div>
  <p class="small">ডেমো: মার্কেটিং পার্টনারদের আসল নাম আর লোগো বসবে</p>
</div></section>
