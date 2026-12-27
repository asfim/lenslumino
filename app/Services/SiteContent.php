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
                'hero_tag' => 'Creative Content Marketing & Business Growth Agency',
                'hero_title' => 'We Build Brands That Stand Out',
                'hero_sub1' => 'We understand your business, earn customer trust through storytelling, and drive sales with psychology.',
                'hero_sub2' => 'Content, design, social media, and Meta ads — all in one team.',
                'hero_btn1' => 'View Our Work',
                'hero_btn2' => 'Chat on WhatsApp',
                'hero_cards' => ['Reels', 'Product Photo', 'Design', 'Meta Ads'],
                'services_title' => 'Our Services',
                'work_title' => 'Our Work Samples',
                'work_note' => 'Hover (or tap on mobile) to preview video',
                'partners_title' => 'Marketing Partner of',
                'contact_title' => 'Get a Free Business Audit',
                'contact_text' => 'Tell us about your business on WhatsApp. Our team will reach out quickly with a free audit and clear roadmap.',
                'contact_btn' => 'Request Free Audit on WhatsApp',
                'contact_card_title' => 'Want to Talk Directly?',
                'contact_card_text' => 'Skip the form and chat directly with our team on WhatsApp.',
                'contact_wa_btn' => 'Chat on WhatsApp',
                'contact_office' => 'Office: Shonir Akhra, Dhaka',
                'newsletter_title' => 'Join Our Newsletter',
                'newsletter_text' => 'Get fresh content ideas, marketing tips and LensLumino updates straight to your inbox.',
                'newsletter_placeholder' => 'Your email address',
                'newsletter_btn' => 'Subscribe',
                'footer_text' => 'LensLumino · We Build Brands That Stand Out · Sister Concern of Buzzblu Group · Shonir Akhra, Dhaka',
                'process_title' => 'How We Work',
                'process_sub' => 'Every business is different, so we never push ready-made packages. We get to know your business and build a plan and quotation made just for you.',
                'process' => [
                    ['title' => 'See Our Work & Reach Out', 'text' => 'Browse our work samples. If you like what you see, tap the WhatsApp button and tell us which service you need.'],
                    ['title' => 'Business Analysis', 'text' => 'We talk through your business, products and customers, then analyse what will work best for you.'],
                    ['title' => 'Content Plan & Quotation', 'text' => 'We shape a content plan around your needs and send you a clear quotation.'],
                    ['title' => 'Advance Payment', 'text' => 'Happy with the quotation? Make the advance payment and we start right away.'],
                    ['title' => 'Client Portal Access', 'text' => 'After payment we open your client portal. Log in with your code and track every piece of work in one place.'],
                ],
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

        return $content + [
            'images' => [
                'landing' => self::heroImageUrl('landing'),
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
