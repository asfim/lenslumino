@props(['page', 'title', 'scripts' => [], 'styles' => [], 'noindex' => false, 'state' => null, 'bodyClass' => '', 'theme' => null, 'lang' => 'bn'])
@php
    $asset = fn (string $file) => asset($file).'?v='.filemtime(public_path($file));
    $urls = [
        'landing' => auth('web')->check() ? \App\Services\SiteContent::landingUrl() : null, 'site' => route('site'), 'login' => route('login'), 'portal' => route('portal'), 'dash' => route('dashboard'),
        'guide' => route('guide'), 'lead' => route('leads.submit'), 'logo' => asset('img/logo.png'),
    ];
@endphp
<!DOCTYPE html>
<html lang="{{ $lang }}"{!! $theme ? ' data-theme="'.e($theme).'"' : '' !!}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">
<title>{{ $title }}</title>
@if ($noindex)
<meta name="robots" content="noindex">
@endif
<link rel="icon" href="{{ asset('img/favicon.png') }}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Bengali:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{{ $asset('css/lenslumino.css') }}">
@foreach ($styles as $style)
<link rel="stylesheet" href="{{ str_starts_with($style, 'http') ? $style : $asset($style) }}">
@endforeach
</head>
<body{!! $bodyClass ? ' class="'.e($bodyClass).'"' : '' !!} data-page="{{ $page }}" data-urls="{{ json_encode($urls) }}">

{{ $slot }}

<div id="toast" role="status"></div>

<script>window.STATE = {{ Illuminate\Support\Js::from($state) }};</script>
@foreach (['js/core.js', ...$scripts] as $script)
<script src="{{ str_starts_with($script, 'http') ? $script : $asset($script) }}"></script>
@endforeach
</body>
</html>
