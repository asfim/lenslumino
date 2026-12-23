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
                'hero_tag' => 'যেকোনো বিজনেসের গ্রোথের জন্য',
                'hero_title' => 'আপনার বিজনেসের গ্রোথ ও কনটেন্টের জন্য বেসিক তথ্য দিন, যাতে আমরা সঠিক সাপোর্ট দিতে পারি',
                'hero_sub' => '২-৩ মিনিটের একটা ছোট ফর্ম। আপনার বিজনেস, সমস্যা আর লক্ষ্য জেনে আমাদের টিম আপনার জন্য সঠিক পরামর্শ নিয়ে কল করবে।',
                'hero_btn' => 'এখনই তথ্য দিন',
                'hero_caption' => 'স্ক্রিপ্ট · শুটিং · এডিটিং · ডিজাইন · অ্যাড',
                'hero_points' => ['দ্রুত রেসপন্স কল ও সঠিক গাইডলাইন', 'বেশিরভাগ উত্তর ১ ক্লিকে', 'কম সময়ে আপনার বিজনেস অডিট'],
                'logos_title' => 'যাদের সাথে আমরা কাজ করেছি',
                'problems_title' => 'এই সমস্যাগুলো কি আপনার পরিচিত?',
                'problems_sub' => 'বেশিরভাগ বিজনেস, অনলাইন শপ হোক বা কনসালটেন্সি, ট্রাভেল কিংবা রিয়েল এস্টেট, এই জায়গাগুলোতেই আটকে যায়। ভালো কনটেন্ট আর সঠিক প্ল্যান থাকলে এর অনেকটাই ঠিক করা যায়।',
                'problems' => config('lenslumino.problems'),
                'why_title' => 'কেন LensLumino',
                'why' => [
                    ['title' => 'কনটেন্টের আগে কাস্টমারকে বোঝা', 'text' => 'স্ক্রিপ্ট লেখার আগে আপনার পেজের কমেন্ট, ইনবক্স আর রিভিউ দেখে বের করি কাস্টমার কোন কথায় কেনে আর কোন ভয়ে থেমে যায়।'],
                    ['title' => 'সাইকোলজি দিয়ে বানানো কনটেন্ট', 'text' => 'প্রতিটা কনটেন্টে থাকে মনোযোগ ধরার শুরু, কাস্টমারের সমস্যা, প্রমাণ আর কেনার কারণ। Sales, Review, Story-based আর OVC, কাজ বুঝে ধরন বাছাই।'],
                    ['title' => 'স্ক্রিপ্ট থেকে অ্যাড পর্যন্ত এক টিম', 'text' => 'স্ক্রিপ্ট, শুটিং, এডিটিং, ডিজাইন আর মিডিয়া বায়িং এক জায়গায়, তাই কনটেন্ট আর অ্যাডের মেসেজ এক থাকে।'],
                    ['title' => 'আপনার বিজনেস বুঝে কাজ', 'text' => 'অনলাইন শপ, স্টুডেন্ট কনসালটেশন, ভিসা ও ট্রাভেল এজেন্সি বা রিয়েল এস্টেট: আপনার কাস্টমার কীভাবে সিদ্ধান্ত নেয়, সেটা বুঝেই কনটেন্ট।'],
                ],
                'form_title' => 'আপনার বিজনেস সম্পর্কে বলুন',
                'form_sub' => '৩টা ছোট ধাপ। বেশিরভাগ প্রশ্নে শুধু ক্লিক করলেই হবে।',
                'cases_title' => 'কেস স্টাডি: আগে ও পরে',
                'cases' => array_map(fn (array $c) => $c + ['result' => '', 'before' => '', 'after' => ''], config('lenslumino.cases')),
                'process_title' => 'কীভাবে কাজ হয়',
                'process' => [
                    ['title' => 'ফর্ম পূরণ', 'text' => '২-৩ মিনিটে আপনার বিজনেসের বেসিক তথ্য দিন।'],
                    ['title' => 'কল', 'text' => 'আমাদের টিম দ্রুত, আপনার বেছে নেওয়া সময়ে কল করবে।'],
                    ['title' => 'অডিট ও প্ল্যান', 'text' => 'আপনার পেজ, কনটেন্ট আর অ্যাড দেখে একটা পরিষ্কার প্ল্যান দেওয়া হবে।'],
                    ['title' => 'কাজ শুরু', 'text' => 'প্ল্যান পছন্দ হলে প্যাকেজ ঠিক করে কাজ শুরু।'],
                ],
                'services_title' => 'আমাদের সার্ভিস এক নজরে',
                'reviews_title' => 'ক্লায়েন্টরা যা বলেন',
                'reviews' => [
                    ['author' => 'ক্লায়েন্টের রিভিউ ১', 'text' => 'ক্লায়েন্টের নিজের কথা, তার পেজের নাম আর ছবিসহ।'],
                    ['author' => 'ক্লায়েন্টের রিভিউ ২', 'text' => 'ফেসবুক রিভিউর স্ক্রিনশটও এখানে রাখা যায়।'],
                    ['author' => 'ক্লায়েন্টের রিভিউ ৩', 'text' => 'ভিডিও রিভিউ থাকলে সেটা সবচেয়ে বেশি কাজ করে।'],
                ],
                'faq_title' => 'সাধারণ প্রশ্ন',
                'faq' => [
                    ['q' => 'ফর্ম পূরণ করতে কি টাকা লাগবে?', 'a' => 'না। ফর্ম আর প্রথম কল দুটোই সম্পূর্ণ ফ্রি।'],
                    ['q' => 'ফর্ম পূরণে কতক্ষণ লাগে?', 'a' => '২-৩ মিনিট। বেশিরভাগ প্রশ্নে শুধু একটা অপশন ক্লিক করতে হয়।'],
                    ['q' => 'কখন যোগাযোগ করা হবে?', 'a' => 'ফর্ম জমা দেওয়ার পর দ্রুত, আপনি যে সময়টা বেছে নেবেন সেই সময়ে।'],
                    ['q' => 'আমার তথ্য কি নিরাপদ?', 'a' => 'আপনার তথ্য শুধু আমাদের সেলস টিম দেখতে পায় এবং শুধু আপনাকে সাহায্য করার জন্য ব্যবহার হয়।'],
                    ['q' => 'আমার বিজনেস একদম নতুন, তাও কি ফর্ম দিতে পারব?', 'a' => 'অবশ্যই। নতুন বিজনেসের জন্য শুরু থেকেই সঠিক কনটেন্ট প্ল্যান সবচেয়ে বেশি কাজে দেয়।'],
                ],
                'cta_title' => 'আপনার বিজনেসের পরের ধাপটা একসাথে ঠিক করি',
                'cta_sub' => '২-৩ মিনিটের ফর্ম, তারপর আমাদের টিম আপনাকে কল করবে।',
                'cta_btn' => 'ফর্মে যান',
            ],
            'site' => [
                'hero_tag' => 'Creative Content Marketing ও Business Growth Agency',
                'hero_title' => 'We Build Brands That Stand Out',
                'hero_sub1' => 'আপনার বিজনেস বুঝে, গল্প দিয়ে কাস্টমারের মনে জায়গা করি আর সাইকোলজি দিয়ে সেল আনি।',
                'hero_sub2' => 'কনটেন্ট, ডিজাইন, সোশ্যাল মিডিয়া আর মেটা অ্যাডস, সব এক টিমে।',
                'hero_btn1' => 'আমাদের কাজ দেখুন',
                'hero_btn2' => 'WhatsApp-এ যোগাযোগ করুন',
                'hero_cards' => ['রিলস', 'প্রোডাক্ট ফটো', 'ডিজাইন', 'অ্যাড'],
                'services_title' => 'আমাদের সার্ভিস',
                'work_title' => 'আমাদের কাজের নমুনা',
                'work_note' => 'মাউস রাখলেই (মোবাইলে ট্যাপ করলে) ভিডিও চলবে',
                'partners_title' => 'Marketing Partner of',
                'contact_title' => 'ফ্রি বিজনেস অডিট নিন',
                'contact_text' => 'আপনার বিজনেসের কথা WhatsApp-এ জানান। আমাদের টিম দ্রুত যোগাযোগ করে ফ্রি অডিট আর সঠিক গাইডলাইন দেবে।',
                'contact_btn' => 'WhatsApp-এ ফ্রি অডিট চান',
                'contact_card_title' => 'সরাসরি কথা বলতে চান?',
                'contact_card_text' => 'ফর্ম ছাড়াই সরাসরি আমাদের টিমের সাথে WhatsApp-এ কথা বলুন।',
                'contact_wa_btn' => 'WhatsApp-এ কথা বলুন',
                'contact_office' => 'অফিস: শনির আখড়া, ঢাকা',
                'footer_text' => 'LensLumino · We Build Brands That Stand Out · Sister Concern of Buzzblu Group · শনির আখড়া, ঢাকা',
                'process_title' => 'আমরা কীভাবে কাজ করি',
                'process_sub' => 'প্রতিটা বিজনেসের প্রয়োজন আলাদা, তাই আমরা রেডিমেড প্যাকেজ চাপিয়ে দিই না। আপনার বিজনেস বুঝে আপনার জন্য আলাদা প্ল্যান আর কোটেশন তৈরি করি।',
                'process' => [
                    ['title' => 'ডেমো দেখুন, যোগাযোগ করুন', 'text' => 'আমাদের কাজের ডেমো দেখে ভালো লাগলে যে সার্ভিসটি নিতে চান, WhatsApp বাটনে ক্লিক করে সরাসরি যোগাযোগ করুন।'],
                    ['title' => 'বিজনেস অ্যানালাইসিস', 'text' => 'প্রথমে আপনার বিজনেস, প্রোডাক্ট আর কাস্টমার নিয়ে কথা বলে আমরা বিজনেস অনুযায়ী অ্যানালাইসিস করি।'],
                    ['title' => 'কনটেন্ট প্ল্যান ও কোটেশন', 'text' => 'আপনার যেভাবে প্রয়োজন, সেভাবে কনটেন্ট প্ল্যান সাজিয়ে একটা কোটেশন দিই।'],
                    ['title' => 'অ্যাডভান্স পেমেন্ট', 'text' => 'কোটেশন পছন্দ হলে, সেই অনুযায়ী অ্যাডভান্স পেমেন্ট করে কাজ শুরু।'],
                    ['title' => 'ক্লায়েন্ট পোর্টাল আনলক', 'text' => 'পেমেন্টের পর আপনার জন্য ক্লায়েন্ট পোর্টাল খুলে দিই। কোড দিয়ে লগইন করে কোন কাজ কোথায় আছে, সব দেখতে পারবেন।'],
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
