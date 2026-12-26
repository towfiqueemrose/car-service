<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    public const DEFAULT_LOCALE_KEY = 'default_locale';

    public const SERVICE_PAGE_KEY = 'page.service_detail';

    public const PRODUCT_PAGE_KEY = 'page.product_detail';

    public const SITE_NAME_KEY = 'site_name';

    public const SITE_LOGO_KEY = 'site_logo';

    public const SITE_FAVICON_KEY = 'site_favicon';

    protected $fillable = ['key', 'value'];

    public static function defaultLocale(): string
    {
        $value = static::query()
            ->where('key', self::DEFAULT_LOCALE_KEY)
            ->value('value');

        return in_array($value, ['bn', 'en'], true) ? $value : 'bn';
    }

    public static function setDefaultLocale(string $locale): void
    {
        static::query()->updateOrCreate(
            ['key' => self::DEFAULT_LOCALE_KEY],
            ['value' => $locale],
        );
    }

    /**
     * @return array<string, mixed>
     */
    public static function json(string $key, array $default = []): array
    {
        $value = static::query()->where('key', $key)->value('value');

        if (! is_string($value) || trim($value) === '') {
            return $default;
        }

        $decoded = json_decode($value, true);

        return is_array($decoded) ? $decoded : $default;
    }

    /**
     * @param  array<string, mixed>  $value
     */
    public static function setJson(string $key, array $value): void
    {
        static::query()->updateOrCreate(
            ['key' => $key],
            ['value' => json_encode($value, JSON_UNESCAPED_UNICODE)],
        );
    }

    public static function get(string $key, ?string $default = null): ?string
    {
        $value = static::query()->where('key', $key)->value('value');

        return is_string($value) && trim($value) !== '' ? $value : $default;
    }

    public static function setValue(string $key, ?string $value): void
    {
        $normalized = $value !== null ? trim($value) : null;

        static::query()->updateOrCreate(
            ['key' => $key],
            ['value' => $normalized === '' ? null : $normalized],
        );
    }

    public static function siteName(): string
    {
        return static::get(self::SITE_NAME_KEY)
            ?? (string) config('app.name', 'Carvice');
    }

    public static function siteLogo(): ?string
    {
        return static::get(self::SITE_LOGO_KEY);
    }

    public static function siteFavicon(): ?string
    {
        return static::get(self::SITE_FAVICON_KEY);
    }

    /**
     * @return array{name: string, logo: string|null, favicon: string|null}
     */
    public static function branding(): array
    {
        return [
            'name' => static::siteName(),
            'logo' => static::siteLogo(),
            'favicon' => static::siteFavicon(),
        ];
    }
}
