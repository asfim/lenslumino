<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\Setting;
use App\Services\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/** Manages dynamic content & hero images for the landing page (/) and main website (/site). */
class CmsController extends DashboardController
{
    public function save(Request $request): JsonResponse
    {
        $data = $request->validate([
            'section' => 'required|in:landing_hero,site_hero,problems,why,services,cases,process,site_process,reviews,faq,cta',
            'payload' => 'required|array',
        ]);

        $content = SiteContent::all();
        $p = $data['payload'];

        match ($data['section']) {
            'landing_hero' => $content['landing'] = array_replace($content['landing'], [
                'hero_tag' => $this->str($p, 'hero_tag', 160),
                'hero_title' => $this->str($p, 'hero_title', 300),
                'hero_sub' => $this->str($p, 'hero_sub', 500),
                'hero_btn' => $this->str($p, 'hero_btn', 80),
                'hero_caption' => $this->str($p, 'hero_caption', 160),
            ]),
            'site_hero' => $content['site'] = array_replace($content['site'], [
                'hero_tag' => $this->str($p, 'hero_tag', 160),
                'hero_title' => $this->str($p, 'hero_title', 200),
                'hero_sub1' => $this->str($p, 'hero_sub1', 400),
                'hero_sub2' => $this->str($p, 'hero_sub2', 400),
                'hero_btn1' => $this->str($p, 'hero_btn1', 80),
                'hero_btn2' => $this->str($p, 'hero_btn2', 80),
                'hero_cards' => is_array($p['hero_cards'] ?? null)
                    ? array_map(fn ($v) => mb_substr(trim((string) $v), 0, 40), array_slice(array_values($p['hero_cards']), 0, 4))
                    : ($content['site']['hero_cards'] ?? ['রিলস', 'প্রোডাক্ট ফটো', 'ডিজাইন', 'অ্যাড']),
            ]),
            'problems' => $content['landing'] = array_replace($content['landing'], [
                'problems_title' => $this->str($p, 'title', 160),
                'problems_sub' => $this->str($p, 'sub', 500),
                'problems' => $this->rows($p['items'] ?? [], ['title' => 160, 'text' => 500]),
            ]),
            'why' => $content['landing'] = array_replace($content['landing'], [
                'why_title' => $this->str($p, 'title', 160),
                'why' => $this->rows($p['items'] ?? [], ['title' => 160, 'text' => 600]),
            ]),
            'services' => $content['services'] = $this->services($p['items'] ?? []),
            'cases' => $content['landing'] = array_replace($content['landing'], [
                'cases_title' => $this->str($p, 'title', 160),
                'cases' => $this->rows($p['items'] ?? [], ['title' => 160, 'work' => 240, 'result' => 240]),
            ]),
            'process' => $content['landing'] = array_replace($content['landing'], [
                'process_title' => $this->str($p, 'title', 160),
                'process' => $this->rows($p['items'] ?? [], ['title' => 120, 'text' => 400]),
            ]),
            'site_process' => $content['site'] = array_replace($content['site'], [
                'process_title' => $this->str($p, 'title', 160),
                'process_sub' => $this->str($p, 'sub', 500),
                'process' => $this->rows($p['items'] ?? [], ['title' => 160, 'text' => 500]),
            ]),
            'reviews' => $content['landing'] = array_replace($content['landing'], [
                'reviews_title' => $this->str($p, 'title', 160),
                'reviews' => $this->rows($p['items'] ?? [], ['author' => 160, 'text' => 600]),
            ]),
            'faq' => $content['landing'] = array_replace($content['landing'], [
                'faq_title' => $this->str($p, 'title', 160),
                'faq' => $this->rows($p['items'] ?? [], ['q' => 260, 'a' => 800]),
            ]),
            'cta' => $content['landing'] = array_replace($content['landing'], [
                'cta_title' => $this->str($p, 'cta_title', 200),
                'cta_sub' => $this->str($p, 'cta_sub', 400),
                'cta_btn' => $this->str($p, 'cta_btn', 80),
            ]),
        };

        Setting::write(SiteContent::SETTING_KEY, $content);
        $this->log('ওয়েবসাইট কনটেন্ট আপডেট: '.$data['section']);

        return $this->state(['settings']);
    }

    public function uploadHeroImage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'target' => 'required|in:landing,site,site1,site2,site3,site4',
            'image' => 'required|image|mimes:jpg,jpeg,png,webp|max:6144',
        ]);

        $this->removeFiles($data['target']);
        $dir = public_path('images');
        if (! is_dir($dir)) {
            mkdir($dir, 0755, true);
        }
        $ext = strtolower($request->file('image')->extension() ?: 'jpg');
        if ($ext === 'jpeg') {
            $ext = 'jpg';
        }
        $prefix = $this->prefixFor($data['target']);
        $request->file('image')->move($dir, "$prefix.$ext");
        $this->log('হিরো ইমেজ আপলোড: '.$data['target']);

        return $this->state(['settings']);
    }

    public function removeHeroImage(Request $request): JsonResponse
    {
        $target = $request->validate(['target' => 'required|in:landing,site,site1,site2,site3,site4'])['target'];
        $this->removeFiles($target);
        $this->log('হিরো ইমেজ মুছে ফেলা হয়েছে: '.$target);

        return $this->state(['settings']);
    }

    private function prefixFor(string $target): string
    {
        return match ($target) {
            'site' => 'site-hero',
            'site1', 'site2', 'site3', 'site4' => 'site-card-'.substr($target, 4),
            default => 'hero',
        };
    }

    private function removeFiles(string $target): void
    {
        $prefix = $this->prefixFor($target);
        foreach (['webp', 'png', 'jpg', 'jpeg'] as $ext) {
            $path = public_path("images/$prefix.$ext");
            if (file_exists($path)) {
                @unlink($path);
            }
        }
    }

    private function str(array $source, string $key, int $max): string
    {
        return mb_substr(trim((string) ($source[$key] ?? '')), 0, $max);
    }

    private function rows(mixed $items, array $fields): array
    {
        if (! is_array($items)) {
            return [];
        }
        $out = [];
        foreach (array_slice($items, 0, 20) as $row) {
            if (! is_array($row)) {
                continue;
            }
            $clean = [];
            $hasAny = false;
            foreach ($fields as $key => $max) {
                $clean[$key] = mb_substr(trim((string) ($row[$key] ?? '')), 0, $max);
                if ($clean[$key] !== '') {
                    $hasAny = true;
                }
            }
            if ($hasAny) {
                $out[] = $clean;
            }
        }

        return $out;
    }

    private function services(mixed $items): array
    {
        $defaultIcons = array_column(config('lenslumino.services'), 'icon');
        $fallbackIcon = $defaultIcons[0] ?? '<circle cx="12" cy="12" r="8"/>';
        $rows = $this->rows($items, ['title' => 160, 'tagline' => 240, 'text' => 600]);
        foreach ($rows as $i => &$row) {
            $row['icon'] = $defaultIcons[$i % max(1, count($defaultIcons))] ?? $fallbackIcon;
        }

        return $rows ?: SiteContent::defaults()['services'];
    }
}
