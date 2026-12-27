<?php

namespace App\Http\Controllers\Dashboard;

use App\Models\NewsletterSubscriber;
use App\Models\Setting;
use App\Services\SiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/** Manages dynamic content & hero images for the landing page (/) and main website (/site). */
class CmsController extends DashboardController
{
    public function save(Request $request): JsonResponse
    {
        $data = $request->validate([
            'section' => 'required|in:landing_hero,site_hero,site_about,site_services,site_portfolio,site_stats,logos,problems,why,form,services,cases,process,site_process,reviews,faq,cta,site_partners,contact,newsletter,footer',
            'payload' => 'required|array',
        ]);

        $content = SiteContent::all();
        $p = $data['payload'];
        if ($data['section'] === 'services') {
            $content['landing']['services_title'] = $this->str($p, 'landing_title', 160);
        }

        match ($data['section']) {
            'landing_hero' => $content['landing'] = array_replace($content['landing'], [
                'hero_tag' => $this->str($p, 'hero_tag', 160),
                'hero_title' => $this->str($p, 'hero_title', 300),
                'hero_sub' => $this->str($p, 'hero_sub', 500),
                'hero_btn' => $this->str($p, 'hero_btn', 80),
                'hero_caption' => $this->str($p, 'hero_caption', 160),
                'hero_points' => array_values(array_filter(array_map(
                    fn ($point) => mb_substr(trim((string) $point), 0, 120),
                    array_slice(is_array($p['hero_points'] ?? null) ? $p['hero_points'] : [], 0, 3),
                ))),
            ]),
            'logos' => $content['landing'] = array_replace($content['landing'], ['logos_title' => $this->str($p, 'title', 160)]),
            'form' => $content['landing'] = array_replace($content['landing'], [
                'form_title' => $this->str($p, 'title', 160),
                'form_sub' => $this->str($p, 'sub', 300),
            ]),
            'site_partners' => $content['site'] = array_replace($content['site'], ['partners_title' => $this->str($p, 'title', 160)]),
            'contact' => $content['site'] = array_replace($content['site'], [
                'contact_title' => $this->str($p, 'title', 160),
                'contact_text' => $this->str($p, 'text', 500),
                'contact_btn' => $this->str($p, 'btn', 80),
                'contact_office' => $this->str($p, 'office', 200),
            ]),
            'newsletter' => $content['site'] = array_replace($content['site'], [
                'newsletter_title' => $this->str($p, 'title', 160),
                'newsletter_text' => $this->str($p, 'text', 400),
                'newsletter_placeholder' => $this->str($p, 'placeholder', 80),
                'newsletter_btn' => $this->str($p, 'btn', 60),
            ]),
            'footer' => $content['site'] = array_replace($content['site'], $this->footerPayload($p, $content['site'])),
            'site_hero' => $content['site'] = array_replace($content['site'], [
                'hero_eyebrow' => $this->str($p, 'eyebrow', 80),
                'hero_line1' => $this->str($p, 'line1', 80),
                'hero_line2' => $this->str($p, 'line2', 80),
                'hero_subtitle' => $this->str($p, 'subtitle', 200),
                'hero_cta1' => $this->str($p, 'cta1', 40),
                'hero_cta2' => $this->str($p, 'cta2', 40),
            ]),
            'site_about' => $content['site'] = array_replace($content['site'], [
                'about_eyebrow' => $this->str($p, 'eyebrow', 80),
                'about_title' => $this->str($p, 'title', 160),
                'about_highlight' => $this->str($p, 'highlight', 80),
                'about_text' => $this->str($p, 'text', 2000),
                'about_btn' => $this->str($p, 'btn', 60),
            ]),
            'site_services' => $content['site'] = array_replace($content['site'], [
                'services_title' => $this->str($p, 'title', 160),
                'site_services' => $this->siteServices($p['items'] ?? []),
                'service_tags' => array_values(array_filter(array_map(
                    fn ($tag) => mb_substr(trim((string) $tag), 0, 40),
                    array_slice(is_array($p['tags'] ?? null) ? $p['tags'] : [], 0, 3),
                ))),
            ]),
            'site_portfolio' => $content['site'] = array_replace($content['site'], [
                'portfolio_title' => $this->str($p, 'title', 200),
                'portfolio_btn' => $this->str($p, 'btn', 60),
                'portfolio_images' => array_map(
                    fn ($path) => SiteContent::caseImageUrl(is_string($path) ? $path : null) ? $path : '',
                    array_pad(array_slice(array_values(is_array($p['images'] ?? null) ? $p['images'] : []), 0, 6), 6, ''),
                ),
            ]),
            'site_stats' => $content['site'] = array_replace($content['site'], [
                'stats' => array_slice($this->rows($p['items'] ?? [], ['number' => 20, 'label' => 80]), 0, 4),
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
                'cases' => $this->cases($p['items'] ?? []),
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
        if (in_array($data['section'], ['cases', 'site_services', 'site_portfolio'], true)) {
            $this->removeUnusedListImages($content);
        }
        $this->log('ওয়েবসাইট কনটেন্ট আপডেট: '.$data['section']);

        return $this->state(['settings']);
    }

    public function removeSubscriber(NewsletterSubscriber $subscriber): JsonResponse
    {
        $subscriber->delete();
        $this->log('নিউজলেটার থেকে ইমেইল সরানো: '.$subscriber->email);

        return $this->state(['settings']);
    }

    /**
     * Stores a before or after picture and returns its path. The picture belongs to a case only once
     * the case studies are saved with that path; the dashboard saves them right after the upload.
     */
    public function uploadCaseImage(Request $request): JsonResponse
    {
        $file = $request->validate(['image' => 'required|image|mimes:jpg,jpeg,png,webp|max:6144'])['image'];
        $ext = strtolower($file->extension() ?: 'jpg');
        $name = Str::random(24).'.'.($ext === 'jpeg' ? 'jpg' : $ext);
        $file->move(public_path(SiteContent::CASE_IMAGE_DIR), $name);
        $path = SiteContent::CASE_IMAGE_DIR.'/'.$name;

        return response()->json(['path' => $path, 'url' => SiteContent::caseImageUrl($path)]);
    }

    public function uploadHeroImage(Request $request): JsonResponse
    {
        $data = $request->validate([
            'target' => 'required|in:landing,site,site1,site2,site3,site4,about,stats',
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
        $target = $request->validate(['target' => 'required|in:landing,site,site1,site2,site3,site4,about,stats'])['target'];
        $this->removeFiles($target);
        $this->log('হিরো ইমেজ মুছে ফেলা হয়েছে: '.$target);

        return $this->state(['settings']);
    }

    private function prefixFor(string $target): string
    {
        return match ($target) {
            'site' => 'site-hero',
            'site1', 'site2', 'site3', 'site4' => 'site-card-'.substr($target, 4),
            'about' => 'about',
            'stats' => 'stats-bg',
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

    private function safeUrl(string $url): string
    {
        $url = trim($url);
        if ($url === '') {
            return '';
        }
        if (str_starts_with($url, '#') || str_starts_with($url, '/')) {
            return $url;
        }
        if (preg_match('#^(https?|mailto|tel):#i', $url)) {
            return $url;
        }

        return '';
    }

    private function footerPayload(array $p, array $current): array
    {
        $out = ['footer_text' => $this->str($p, 'text', 300)];
        $textFields = [
            'tagline' => ['footer_tagline', 120],
            'cta_label' => ['footer_cta_label', 60],
            'links_title' => ['footer_links_title', 60],
            'services_title' => ['footer_services_title', 60],
            'contact_title' => ['footer_contact_title', 60],
            'whatsapp_label' => ['footer_whatsapp_label', 80],
            'email' => ['footer_email', 120],
            'phone' => ['footer_phone', 40],
            'hours' => ['footer_hours', 80],
            'copyright' => ['footer_copyright', 160],
            'login_label' => ['footer_login_label', 40],
        ];
        foreach ($textFields as $in => [$outKey, $max]) {
            if (array_key_exists($in, $p)) {
                $out[$outKey] = $this->str($p, $in, $max);
            }
        }
        if (array_key_exists('links', $p)) {
            $links = [];
            foreach ($this->rows($p['links'], ['label' => 60, 'url' => 240]) as $row) {
                $url = $this->safeUrl($row['url']);
                if ($row['label'] !== '' && $url !== '') {
                    $links[] = ['label' => $row['label'], 'url' => $url];
                }
            }
            $out['footer_links'] = array_slice($links, 0, 12);
        }
        if (array_key_exists('socials', $p)) {
            $socials = [];
            foreach ($this->rows($p['socials'], ['label' => 40, 'icon' => 60, 'url' => 240]) as $row) {
                $icon = preg_replace('/[^a-zA-Z0-9\-\s]/', '', $row['icon']);
                $socials[] = [
                    'label' => $row['label'],
                    'icon' => $icon ?: 'fa-solid fa-link',
                    'url' => $this->safeUrl($row['url']),
                ];
            }
            $out['footer_socials'] = array_slice($socials, 0, 8);
        }

        return $out;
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

    /**
     * Case rows keep a picture only when it is one this page uploaded, so a typed path cannot point elsewhere.
     *
     * @return list<array{title: string, work: string, result: string, before: string, after: string}>
     */
    private function cases(mixed $items): array
    {
        return array_map(function (array $row): array {
            foreach (['before', 'after'] as $side) {
                $row[$side] = SiteContent::caseImageUrl($row[$side]) ? $row[$side] : '';
            }

            return $row;
        }, $this->rows($items, ['title' => 160, 'work' => 240, 'result' => 240, 'before' => 80, 'after' => 80]));
    }

    /** A service keeps an uploaded picture only when it is one of ours; anything else falls back to the site images. */
    private function siteServices(mixed $items): array
    {
        return array_map(function (array $row): array {
            $row['img'] = SiteContent::caseImageUrl($row['img']) ? $row['img'] : '';

            return $row;
        }, $this->rows($items, ['tab' => 80, 'h1' => 80, 'h2' => 80, 'desc' => 600, 'img' => 80]));
    }

    /**
     * Deletes uploaded pictures that no case study and no service uses any more.
     *
     * @param  array{landing: array, site: array}  $content
     */
    private function removeUnusedListImages(array $content): void
    {
        $cases = $content['landing']['cases'] ?? [];
        $used = array_filter(array_merge(
            array_column($cases, 'before'),
            array_column($cases, 'after'),
            array_column($content['site']['site_services'] ?? [], 'img'),
            $content['site']['portfolio_images'] ?? [],
        ));
        foreach (glob(public_path(SiteContent::CASE_IMAGE_DIR.'/*')) ?: [] as $file) {
            if (! in_array(SiteContent::CASE_IMAGE_DIR.'/'.basename($file), $used, true)) {
                @unlink($file);
            }
        }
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
