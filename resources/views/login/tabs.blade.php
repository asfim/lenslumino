<nav class="ltabs" aria-label="Select login role">
  @foreach (['client' => 'Client', 'employee' => 'Employee', 'admin' => 'Admin'] as $key => $label)
    <a href="{{ route('login', ['as' => $key]) }}" @class(['on' => $as === $key]) @if ($as === $key) aria-current="page" @endif>{{ $label }}</a>
  @endforeach
</nav>
