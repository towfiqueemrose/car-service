<?php

namespace App\Support;

final class BdPhone
{
    public static function normalize(string $value): string
    {
        $bangla = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
        $ascii = array_map('strval', range(0, 9));
        $digits = preg_replace('/\D+/', '', str_replace($bangla, $ascii, $value)) ?? '';

        return str_starts_with($digits, '880') ? '0'.substr($digits, 3) : $digits;
    }

    public static function isValid(string $value): bool
    {
        return preg_match('/^01[3-9]\d{8}$/', self::normalize($value)) === 1;
    }
}
