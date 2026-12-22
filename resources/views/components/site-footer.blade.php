@props(['cms' => null])
<footer>{{ ($cms['site'] ?? \App\Services\SiteContent::defaults()['site'])['footer_text'] }} · <a href="{{ route('login') }}" style="color:inherit">লগইন</a></footer>
