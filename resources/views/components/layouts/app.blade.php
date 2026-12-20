@props(['page', 'title', 'scripts' => [], 'noindex' => false])
@php
    $asset = fn (string $file) => asset($file).'?v='.filemtime(public_path($file));
    $urls = ['landing' => route('landing'), 'site' => route('site'), 'portal' => route('portal'), 'dash' => route('dashboard'), 'guide' => route('guide')];
@endphp
<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{{ $title }}</title>
@if ($noindex)
<meta name="robots" content="noindex">
@endif
<link rel="icon" href="{{ asset('img/favicon.png') }}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@500;600;700;800&family=Hind+Siliguri:wght@400;500;600;700&family=Inter+Tight:wght@600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{{ $asset('css/lenslumino.css') }}">
</head>
<body data-page="{{ $page }}" data-urls="{{ json_encode($urls) }}">

<x-demo-bar :page="$page" />

{{ $slot }}

<div id="toast"></div>

@foreach (['js/core.js', ...$scripts] as $script)
<script src="{{ $asset($script) }}"></script>
@endforeach
</body>
</html>
