<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    public const DEFAULT_LOCALE_KEY = 'default_locale';

    public const PRODUCTS_ENABLED_KEY = 'products_enabled';

    public const SERVICE_PAGE_KEY = 'page.service_detail';

    public const PRODUCT_PAGE_KEY = 'page.product_detail';

    public const CONTACT_PAGE_KEY = 'page.contact';

    public const CONTACT_DETAILS_KEY = 'contact_details';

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

    public static function productsEnabled(): bool
    {
        return static::get(self::PRODUCTS_ENABLED_KEY, '1') !== '0';
    }

    public static function setProductsEnabled(bool $enabled): void
    {
        static::setValue(self::PRODUCTS_ENABLED_KEY, $enabled ? '1' : '0');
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

    /**
     * Default contact details shown across the website. Terms are kept as
     * {bn, en} pairs so the admin form can edit each language separately.
     *
     * @return array<string, mixed>
     */
    public static function contactDetailsDefaults(): array
    {
        return [
            'phone' => '+880 1712-345678',
            'email' => 'hello@carvice.com.bd',
            'location' => [
                'bn' => 'ধানমন্ডি, ঢাকা',
                'en' => 'Dhanmondi, Dhaka',
            ],
            'address' => [
                'bn' => 'বাড়ি ২৭, রোড ১১, ধানমন্ডি, ঢাকা ১২০৯',
                'en' => 'House 27, Road 11, Dhanmondi, Dhaka 1209',
            ],
            'hours' => [
                'bn' => 'শনি–বৃহস্পতি · সকাল ৯টা – রাত ৮টা',
                'en' => 'Sat–Thu · 9:00 AM – 8:00 PM',
            ],
            'hoursFull' => [
                'bn' => "শনি–বৃহস্পতি: সকাল ৯টা – রাত ৮টা\nশুক্রবার: বন্ধ",
                'en' => "Sat–Thu: 9:00 AM – 8:00 PM\nFriday: Closed",
            ],
            'mapUrl' => 'https://www.google.com/maps/search/?api=1&query=Dhanmondi+27+Dhaka',
            'mapEmbedUrl' => '',
            'facebook' => 'https://www.facebook.com/',
            'instagram' => 'https://www.instagram.com/',
            'youtube' => 'https://www.youtube.com/',
        ];
    }

    /**
     * Default copy for the contact page. Kept separate from contact details
     * because these labels are edited far less often.
     *
     * @return array<string, mixed>
     */
    public static function contactPageContentDefaults(): array
    {
        return [
            'metaTitle' => [
                'bn' => 'যোগাযোগ',
                'en' => 'Contact',
            ],
            'metaDescription' => [
                'bn' => 'ফর্ম পূরণ করুন, কল করুন বা সরাসরি ওয়ার্কশপে চলে আসুন—আমরা প্রতিটি বার্তার উত্তর একই কর্মদিবসে দিই।',
                'en' => 'Fill in the form, give us a call or drop by the workshop — we reply to every message the same working day.',
            ],
            'heroEyebrow' => [
                'bn' => 'যোগাযোগ',
                'en' => 'Contact',
            ],
            'heroTitle' => [
                'bn' => 'আপনার গাড়ির খবর বলুন, বাকিটা আমরা দেখব',
                'en' => 'Tell us about your car, we’ll take it from there',
            ],
            'heroText' => [
                'bn' => 'ফর্ম পূরণ করুন, কল করুন বা সরাসরি ওয়ার্কশপে চলে আসুন—আমরা প্রতিটি বার্তার উত্তর একই কর্মদিবসে দিই।',
                'en' => 'Fill in the form, give us a call or drop by the workshop — we reply to every message the same working day.',
            ],
            'callTitle' => [
                'bn' => 'কল করুন',
                'en' => 'Call us',
            ],
            'emailTitle' => [
                'bn' => 'ইমেইল',
                'en' => 'Email us',
            ],
            'addressTitle' => [
                'bn' => 'ওয়ার্কশপ',
                'en' => 'Workshop',
            ],
            'hoursTitle' => [
                'bn' => 'খোলা থাকে',
                'en' => 'Opening hours',
            ],
            'mapPin' => [
                'bn' => 'কারভাইস ওয়ার্কশপ',
                'en' => 'Carvice Workshop',
            ],
            'mapNote' => [
                'bn' => 'ধানমন্ডি ২৭ মোড় থেকে ২ মিনিট হাঁটা দূরত্বে',
                'en' => 'A 2-minute walk from Dhanmondi 27 intersection',
            ],
            'directions' => [
                'bn' => 'দিকনির্দেশনা দেখুন',
                'en' => 'Get directions',
            ],
            'formTitle' => [
                'bn' => 'আমাদের বার্তা পাঠান',
                'en' => 'Send us a message',
            ],
            'formText' => [
                'bn' => 'প্রশ্ন বা পরামর্শ থাকলে নিচের ফর্মটি পূরণ করুন—আমরা একই কর্মদিবসে উত্তর দেওয়ার চেষ্টা করি।',
                'en' => 'Have a question or feedback? Fill in the form below and we’ll get back to you the same working day.',
            ],
            'fields' => [
                'name' => [
                    'label' => ['bn' => 'আপনার নাম', 'en' => 'Your name'],
                    'placeholder' => ['bn' => 'যেমন: রাহিম আহমেদ', 'en' => 'e.g. Rahim Ahmed'],
                ],
                'phone' => [
                    'label' => ['bn' => 'মোবাইল নম্বর', 'en' => 'Mobile number'],
                    'placeholder' => ['bn' => '০১৭XX-XXXXXX', 'en' => '01XXX-XXXXXX'],
                ],
                'email' => [
                    'label' => ['bn' => 'ইমেইল', 'en' => 'Email'],
                    'placeholder' => ['bn' => 'you@example.com', 'en' => 'you@example.com'],
                    'optional' => ['bn' => 'ঐচ্ছিক', 'en' => 'Optional'],
                ],
                'car' => [
                    'label' => ['bn' => 'গাড়ির মডেল', 'en' => 'Car model'],
                    'placeholder' => ['bn' => 'যেমন: Toyota Corolla 2018', 'en' => 'e.g. Toyota Corolla 2018'],
                    'optional' => ['bn' => 'ঐচ্ছিক', 'en' => 'Optional'],
                ],
                'message' => [
                    'label' => ['bn' => 'আপনার বার্তা', 'en' => 'Your message'],
                    'placeholder' => ['bn' => 'আপনার প্রশ্ন বা প্রয়োজন লিখুন…', 'en' => 'Tell us how we can help…'],
                ],
            ],
            'submit' => [
                'bn' => 'বার্তা পাঠান',
                'en' => 'Send message',
            ],
            'privacy' => [
                'bn' => 'আপনার তথ্য শুধু এই বার্তার উত্তর দিতেই ব্যবহার করা হবে।',
                'en' => 'We only use your details to respond to this message.',
            ],
            'errors' => [
                'name' => [
                    'bn' => 'অনুগ্রহ করে আপনার নাম লিখুন।',
                    'en' => 'Please enter your name.',
                ],
                'phone' => [
                    'bn' => 'সঠিক মোবাইল নম্বর দিন (যেমন ০১৭XXXXXXXX)।',
                    'en' => 'Enter a valid mobile number (e.g. 017XXXXXXXX).',
                ],
                'email' => [
                    'bn' => 'সঠিক ইমেইল ঠিকানা লিখুন।',
                    'en' => 'Enter a valid email address.',
                ],
                'message' => [
                    'bn' => 'অনুগ্রহ করে অন্তত কয়েক শব্দের একটি বার্তা লিখুন।',
                    'en' => 'Please write a short message.',
                ],
            ],
            'successTitle' => [
                'bn' => 'বার্তা পেয়েছি!',
                'en' => 'Message received!',
            ],
            'successText' => [
                'bn' => 'ধন্যবাদ, {name}! আমাদের টিম শীঘ্রই {phone} নম্বরে যোগাযোগ করে আপনার বার্তার উত্তর দেবে।',
                'en' => 'Thanks, {name}! Our team will get back to you at {phone} shortly.',
            ],
            'successRef' => [
                'bn' => 'রেফারেন্স নম্বর',
                'en' => 'Reference',
            ],
            'successName' => [
                'bn' => 'নাম',
                'en' => 'Name',
            ],
            'successPhone' => [
                'bn' => 'মোবাইল',
                'en' => 'Mobile',
            ],
            'successEmail' => [
                'bn' => 'ইমেইল',
                'en' => 'Email',
            ],
            'another' => [
                'bn' => 'আরেকটি বার্তা পাঠান',
                'en' => 'Send another message',
            ],
        ];
    }

    /**
     * Saved contact details merged over defaults, with legacy support for
     * details previously stored inside the page.contact payload.
     *
     * @return array<string, mixed>
     */
    public static function contactDetails(): array
    {
        $defaults = static::contactDetailsDefaults();
        $legacy = static::json(self::CONTACT_PAGE_KEY);
        $legacyDetails = is_array($legacy['details'] ?? null) ? $legacy['details'] : [];

        return static::mergeSettings(
            static::mergeSettings($defaults, $legacyDetails),
            static::json(self::CONTACT_DETAILS_KEY),
        );
    }

    /**
     * Saved contact page copy merged over defaults.
     *
     * @return array<string, mixed>
     */
    public static function contactPageContent(): array
    {
        $saved = static::json(self::CONTACT_PAGE_KEY);

        if (is_array($saved['content'] ?? null)) {
            $saved = $saved['content'];
        }

        return static::mergeSettings(static::contactPageContentDefaults(), $saved);
    }

    /**
     * Default contact page settings (details + content) for reference.
     *
     * @return array<string, mixed>
     */
    public static function contactPageDefaults(): array
    {
        return [
            'details' => static::contactDetailsDefaults(),
            'content' => static::contactPageContentDefaults(),
        ];
    }

    /**
     * Full contact page settings, merging saved overrides over defaults.
     *
     * @return array<string, mixed>
     */
    public static function contactPage(): array
    {
        return [
            'details' => static::contactDetails(),
            'content' => static::contactPageContent(),
        ];
    }

    /**
     * @param  array<string, mixed>  $defaults
     * @param  array<string, mixed>  $saved
     * @return array<string, mixed>
     */
    private static function mergeSettings(array $defaults, array $saved): array
    {
        $result = $defaults;

        foreach ($saved as $key => $value) {
            if (! array_key_exists($key, $defaults)) {
                continue;
            }

            if (is_array($defaults[$key]) && is_array($value)) {
                $result[$key] = static::mergeSettings($defaults[$key], $value);
            } elseif (is_string($value) || $value === null) {
                $result[$key] = $value ?? '';
            }
        }

        return $result;
    }
}
