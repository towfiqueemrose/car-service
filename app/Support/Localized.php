<?php

namespace App\Support;

use Closure;

final class Localized
{
    /**
     * Normalize a localized value to a {bn, en} pair without filling gaps.
     * Useful for admin forms so missing translations stay visibly empty.
     *
     * @return array{bn: string, en: string}
     */
    public static function raw(mixed $value): array
    {
        if (is_array($value)) {
            return [
                'bn' => (string) ($value['bn'] ?? ''),
                'en' => (string) ($value['en'] ?? ''),
            ];
        }

        if (is_string($value)) {
            return ['bn' => $value, 'en' => $value];
        }

        return ['bn' => '', 'en' => ''];
    }

    /**
     * Normalize a localized value for public rendering: if only one language
     * exists, mirror it into the other so either UI language always renders it.
     *
     * @return array{bn: string, en: string}
     */
    public static function pair(mixed $value): array
    {
        $pair = self::raw($value);

        if (trim($pair['en']) === '') {
            $pair['en'] = $pair['bn'];
        }

        if (trim($pair['bn']) === '') {
            $pair['bn'] = $pair['en'];
        }

        return $pair;
    }

    /**
     * @return list<array{bn: string, en: string}>
     */
    public static function pairs(mixed $values): array
    {
        if (! is_array($values)) {
            return [];
        }

        return array_values(array_map(
            fn (mixed $item): array => self::pair($item),
            $values,
        ));
    }

    /**
     * @return list<array{bn: string, en: string}>
     */
    public static function raws(mixed $values): array
    {
        if (! is_array($values)) {
            return [];
        }

        return array_values(array_map(
            fn (mixed $item): array => self::raw($item),
            $values,
        ));
    }

    public static function isEmpty(mixed $value): bool
    {
        $pair = self::raw($value);

        return trim($pair['bn']) === '' && trim($pair['en']) === '';
    }

    public static function atLeastOne(string $message): Closure
    {
        return function (string $attribute, mixed $value, Closure $fail) use ($message): void {
            if (is_array($value) && self::isEmpty($value)) {
                $fail($message);
            }
        };
    }
}
