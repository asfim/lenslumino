<?php

namespace App\Support;

use Carbon\CarbonInterface;

class Bangla
{
    private const MONTHS = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রি', 'মে', 'জুন', 'জুলা', 'আগ', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];

    /** Bengali digits, or the value as it is when the app runs in English (the team dashboard). */
    public static function digits(int|string $value): string
    {
        if (app()->getLocale() === 'en') {
            return (string) $value;
        }

        return strtr((string) $value, config('lenslumino.digits'));
    }

    /** 120000 → ৳১,২০,০০০ (lakh grouping). */
    public static function money(int|float $amount): string
    {
        $number = (string) abs((int) round($amount));
        $tail = substr($number, -3);
        $head = substr($number, 0, -3);
        $head = $head === '' ? '' : preg_replace('/\B(?=(\d{2})+$)/', ',', $head).',';

        return ($amount < 0 ? '-' : '').'৳'.self::digits($head.$tail);
    }

    public static function date(CarbonInterface $date): string
    {
        if (app()->getLocale() === 'en') {
            return $date->format('j M');
        }

        return self::digits($date->day).' '.self::MONTHS[$date->month - 1];
    }
}
