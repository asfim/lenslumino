<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Str;

/** Dynamic CMS content for the landing page (/) and main website (/site). */
class SiteContent
{
    public const SETTING_KEY = 'site_content';

    /** Before and after pictures of the case studies, under public/. */
    public const CASE_IMAGE_DIR = 'images/cases';

    public static function defaults(): array
    {
        return [
            'landing' => [
                'hero_tag' => 'For Growing Businesses',
                'hero_title' => 'Share a few basics about your business so we can build the right growth and content plan',
                'hero_sub' => 'A quick 2–3 minute form. Our team will review your business, challenges, and goals, then call you with tailored advice.',
                'hero_btn' => 'Submit Details Now',
                'hero_caption' => 'Script · Shoot · Edit · Design · Ads',
                'hero_points' => ['Fast callback & clear guidelines', 'Most answers take 1 click', 'Quick business audit'],
                'logos_title' => 'Brands We Have Worked With',
                'problems_title' => 'Do These Problems Sound Familiar?',
                'problems_sub' => 'Most businesses — whether online shops, consultancies, travel agencies, or real estate — get stuck in these exact areas. Strong content and a clear plan solve most of them.',
                'problems' => config('lenslumino.problems'),
                'why_title' => 'Why LensLumino',
                'why' => [
                    ['title' => 'Understanding Customers Before Content', 'text' => 'Before writing a single script, we study your comments, inbox, and reviews to learn why customers buy and what holds them back.'],
                    ['title' => 'Psychology-Driven Content', 'text' => 'Every piece has a strong hook, customer pain point, proof, and reason to buy. We match Sales, Review, Story-based, and OVC formats to your goal.'],
                    ['title' => 'One Team From Script to Ads', 'text' => 'Scripting, shooting, editing, design, and media buying live under one roof so your content and ad message always align.'],
                    ['title' => 'Tailored to Your Industry', 'text' => 'Online shop, student consultancy, visa & travel agency, or real estate — we create content around how your customers actually decide.'],
                ],
                'form_title' => 'Tell Us About Your Business',
                'form_sub' => '3 quick steps. Most questions are just one click.',
                'cases_title' => 'Case Studies: Before & After',
                'cases' => array_map(fn (array $c) => $c + ['result' => '', 'before' => '', 'after' => ''], config('lenslumino.cases')),
                'process_title' => 'How It Works',
                'process' => [
                    ['title' => 'Fill the Form', 'text' => 'Share the basics about your business in 2–3 minutes.'],
                    ['title' => 'Discovery Call', 'text' => 'Our team calls you promptly at your preferred time.'],
                    ['title' => 'Audit & Plan', 'text' => 'We review your page, content, and ads to deliver a clear roadmap.'],
                    ['title' => 'Get Started', 'text' => 'Once you approve the plan, we finalize the package and begin work.'],
                ],
                'services_title' => 'Our Services at a Glance',
                'reviews_title' => 'What Our Clients Say',
                'reviews' => [
                    ['author' => 'Client Review 1', 'text' => 'Real client feedback with their page name and photo.'],
                    ['author' => 'Client Review 2', 'text' => 'Facebook review screenshots can also be featured here.'],
                    ['author' => 'Client Review 3', 'text' => 'Video testimonials work best for building trust.'],
                ],
                'faq_title' => 'Frequently Asked Questions',
                'faq' => [
                    ['q' => 'Does it cost anything to fill out the form?', 'a' => 'No. Both the form and the initial consultation call are completely free.'],
                    ['q' => 'How long does the form take?', 'a' => 'Just 2–3 minutes. Most questions only require one click.'],
                    ['q' => 'When will you contact me?', 'a' => 'Promptly after submission, at the time slot you choose.'],
                    ['q' => 'Is my information safe?', 'a' => 'Only our sales team can view your details, and they are used solely to help your business.'],
                    ['q' => 'My business is brand new. Can I still apply?', 'a' => 'Absolutely. Starting with the right content plan from day one gives new businesses a huge head start.'],
                ],
                'cta_title' => 'Let’s Plan Your Next Growth Step Together',
                'cta_sub' => 'A 2–3 minute form, followed by a call from our team.',
                'cta_btn' => 'Go to Form',
            ],
            'site' => [
                'hero_eyebrow' => 'Creative Content Studio',
                'hero_line1' => 'We Build Brands',
                'hero_line2' => 'That Stand Out',
                'hero_subtitle' => 'Strategy · Content · Design · Meta Ads',
                'hero_cta1' => 'Get Started',
                'hero_cta2' => 'Free Audit',
                'about_eyebrow' => 'ABOUT LENSLUMINO',
                'about_title' => 'We Build Brands That',
                'about_highlight' => 'Stand Out',
                'about_text' => "LensLumino is a creative content marketing and business growth agency helping online brands, student consultancies, travel agencies, visa processing firms, and real estate businesses win attention and drive real sales.\n\nWe deliver scripting, video production, branding, graphic design, social media management, and Meta ads — all under one dedicated team. Simply share your goals and our experts handle the rest to make your brand stand out.",
                'about_btn' => 'Get Started Free',
                'services_title' => 'Our Awesome Creative Services',
                'site_services' => [
                    ['tab' => 'Content Marketing', 'h1' => 'Content', 'h2' => 'Marketing', 'desc' => 'Complete scripting, shooting, and editing. Sales, Review, Story-based, and OVC content, reels, and product photography built to convert viewers into buyers.'],
                    ['tab' => 'Branding & Graphic Design', 'h1' => 'Branding &', 'h2' => 'Graphic Design', 'desc' => 'Logos, brand colors and identity systems, social media posts, cover designs, and scroll-stopping ad creatives tailored for your audience.'],
                    ['tab' => 'Social Media Management', 'h1' => 'Social Media', 'h2' => 'Management', 'desc' => 'Strategic content calendars, consistent posting, persuasive captions, and complete page setup focused on growing reach and genuine engagement.'],
                    ['tab' => 'Business Growth Consultancy', 'h1' => 'Business Growth', 'h2' => 'Consultancy', 'desc' => 'In-depth business audits, content audits, growth roadmaps, and full-funnel marketing plans designed around your revenue targets.'],
                    ['tab' => 'Meta Ads Service', 'h1' => 'Meta Ads', 'h2' => 'Service', 'desc' => 'Facebook and Instagram ad setup, precision targeting, budget optimization, and transparent performance reporting that tracks every taka spent.'],
                ],
                'service_tags' => ['Quality Work', 'Professional', '24/7 Support'],
                'portfolio_title' => "Need Custom Content &\nGrowth Solutions?",
                'portfolio_btn' => 'Get Custom Quote',
                // Left picture, the four in the middle, right picture. An empty slot shows the site image it had before.
                'portfolio_images' => ['', '', '', '', '', ''],
                'stats' => [
                    ['number' => '5', 'label' => 'Core Creative Services'],
                    ['number' => '24h', 'label' => 'Average Turnaround'],
                    ['number' => '99.8%', 'label' => 'Client Satisfaction Rate'],
                ],
                'process_title' => 'How We Work',
                'process_sub' => 'Every business is unique, so we never push cookie-cutter packages. We analyze your brand first and craft a custom content plan and quotation built for your goals.',
                'process' => [
                    ['title' => 'Review Work & Reach Out', 'text' => 'Explore our portfolio and message us directly on WhatsApp for the service you need.'],
                    ['title' => 'Business Analysis', 'text' => 'We discuss your business, products, and audience to map out a tailored strategy.'],
                    ['title' => 'Content Plan & Quotation', 'text' => 'We deliver a clear content roadmap and custom quotation aligned with your goals.'],
                    ['title' => 'Advance Payment', 'text' => 'Once approved, confirm your booking with the advance payment to kick off production.'],
                    ['title' => 'Client Portal Access', 'text' => 'Your live client portal unlocks immediately so you can track every deliverable and milestone.'],
                ],
                'partners_title' => 'Marketing Partner of',
                'contact_title' => 'Get a Free Business Audit',
                'contact_text' => 'Tell us about your business on WhatsApp. Our team will reach out quickly with a free audit and clear roadmap.',
                'contact_btn' => 'Request Free Audit on WhatsApp',
                'contact_office' => 'Office: Shonir Akhra, Dhaka',
                'newsletter_title' => 'Join Our Newsletter',
                'newsletter_text' => 'Get fresh content ideas, marketing tips and LensLumino updates straight to your inbox.',
                'newsletter_placeholder' => 'Your email address',
                'newsletter_btn' => 'Subscribe',
                'footer_text' => 'LensLumino · We Build Brands That Stand Out · Sister Concern of Buzzblu Group · Shonir Akhra, Dhaka',
                'footer_tagline' => 'Sister Concern of Buzzblu Group',
                'footer_cta_label' => 'Chat on WhatsApp',
                'footer_links_title' => 'Quick Links',
                'footer_links' => [
                    ['label' => 'Home', 'url' => '#home'],
                    ['label' => 'About', 'url' => '#about'],
                    ['label' => 'Portfolio', 'url' => '#portfolio'],
                    ['label' => 'How We Work', 'url' => '#s-pk'],
                    ['label' => 'Contact', 'url' => '#s-ct'],
                ],
                'footer_services_title' => 'Services',
                'footer_contact_title' => 'Get in Touch',
                'footer_whatsapp_label' => 'WhatsApp Support',
                'footer_email' => 'hello@lenslumino.com',
                'footer_phone' => '',
                'footer_hours' => '24/7 Client Portal',
                'footer_socials' => [
                    ['label' => 'Facebook', 'icon' => 'fa-brands fa-facebook-f', 'url' => ''],
                    ['label' => 'Instagram', 'icon' => 'fa-brands fa-instagram', 'url' => ''],
                    ['label' => 'YouTube', 'icon' => 'fa-brands fa-youtube', 'url' => ''],
                    ['label' => 'LinkedIn', 'icon' => 'fa-brands fa-linkedin-in', 'url' => ''],
                ],
                'footer_copyright' => '© {year} LensLumino. All rights reserved.',
                'footer_login_label' => 'Login',
            ],
            'services' => config('lenslumino.services'),
        ];
    }

    public static function all(): array
    {
        $saved = Setting::read(self::SETTING_KEY);
        $defaults = self::defaults();
        if (! is_array($saved)) {
            return $defaults;
        }

        return [
            'landing' => array_replace($defaults['landing'], is_array($saved['landing'] ?? null) ? $saved['landing'] : []),
            'site' => array_replace($defaults['site'], is_array($saved['site'] ?? null) ? $saved['site'] : []),
            'services' => is_array($saved['services'] ?? null) && $saved['services'] !== [] ? array_values($saved['services']) : $defaults['services'],
        ];
    }

    /** The secret part of the landing page's address. Made on first use; a new one shuts the old link. */
    public static function landingToken(): string
    {
        $token = Setting::read('landing_token');
        if (! is_string($token) || strlen($token) < 20) {
            $token = self::newLandingToken();
        }

        return $token;
    }

    public static function newLandingToken(): string
    {
        $token = Str::random(32);
        Setting::write('landing_token', $token);

        return $token;
    }

    public static function landingUrl(): string
    {
        return route('landing', ['token' => self::landingToken()]);
    }

    public static function heroImage(string $target = 'landing'): ?string
    {
        $prefix = match ($target) {
            'site' => 'site-hero',
            'site1', 'site2', 'site3', 'site4' => 'site-card-'.substr($target, 4),
            'about' => 'about',
            'stats' => 'stats-bg',
            default => 'hero',
        };
        foreach (['webp', 'png', 'jpg', 'jpeg'] as $ext) {
            $rel = "images/$prefix.$ext";
            if (file_exists(public_path($rel))) {
                return $rel;
            }
        }

        return null;
    }

    /**
     * The saved Marketing Partners, or the sample brands until someone saves the list.
     *
     * @return list<array{0: string, 1: string, 2: string}>
     */
    public static function partners(): array
    {
        return Setting::read('partners') ?? array_map(fn ($p) => [$p[0], $p[1], ''], config('lenslumino.partners'));
    }

    /** The address of an uploaded case picture, or null when the path is not one that exists. */
    public static function caseImageUrl(?string $path): ?string
    {
        if (! is_string($path) || ! preg_match('#^'.self::CASE_IMAGE_DIR.'/[A-Za-z0-9]{24}\.(jpg|png|webp)$#', $path) || ! is_file(public_path($path))) {
            return null;
        }

        return asset($path);
    }

    public static function heroImageUrl(string $target = 'landing'): ?string
    {
        $rel = self::heroImage($target);

        return $rel ? asset($rel).'?v='.filemtime(public_path($rel)) : null;
    }

    public static function forDashboard(): array
    {
        $content = self::all();
        $content['landing']['cases'] = array_map(fn (array $case) => $case + [
            'before_url' => self::caseImageUrl($case['before'] ?? null),
            'after_url' => self::caseImageUrl($case['after'] ?? null),
        ], $content['landing']['cases']);
        $content['site']['site_services'] = array_map(fn (array $service) => $service + [
            'img_url' => self::caseImageUrl($service['img'] ?? null),
        ], $content['site']['site_services'] ?? []);
        $content['site']['portfolio_image_urls'] = array_map(
            fn ($path) => self::caseImageUrl($path),
            array_pad(array_slice($content['site']['portfolio_images'] ?? [], 0, 6), 6, ''),
        );

        return $content + [
            'images' => [
                'landing' => self::heroImageUrl('landing'),
                'about' => self::heroImageUrl('about'),
                'stats' => self::heroImageUrl('stats'),
                'site_cards' => [
                    self::heroImageUrl('site1'),
                    self::heroImageUrl('site2'),
                    self::heroImageUrl('site3'),
                    self::heroImageUrl('site4'),
                ],
            ],
        ];
    }
}
