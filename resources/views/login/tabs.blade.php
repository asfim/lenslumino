<nav class="ltabs" aria-label="কে লগইন করছেন">
  @foreach (['client' => 'ক্লায়েন্ট', 'employee' => 'এমপ্লয়ি', 'admin' => 'অ্যাডমিন'] as $key => $label)
    <a href="{{ route('login', ['as' => $key]) }}" @class(['on' => $as === $key]) @if ($as === $key) aria-current="page" @endif>{{ $label }}</a>
  @endforeach
</nav>
