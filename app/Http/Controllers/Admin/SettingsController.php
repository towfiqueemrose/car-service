<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Product;
use App\Models\Service;
use App\Models\Setting;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('admin/settings', [
            'defaultLocale' => Setting::defaultLocale(),
            'branding' => Setting::branding(),
            'productsEnabled' => Setting::productsEnabled(),
            'coverage' => $this->translationCoverage(),
        ]);
    }

    public function updateBranding(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'logo' => ['nullable', 'string', 'max:500'],
            'favicon' => ['nullable', 'string', 'max:500'],
        ]);

        Setting::setValue(Setting::SITE_NAME_KEY, trim($data['name']));
        Setting::setValue(Setting::SITE_LOGO_KEY, $data['logo'] ?? null);
        Setting::setValue(Setting::SITE_FAVICON_KEY, $data['favicon'] ?? null);

        return redirect()
            ->route('admin.settings.edit')
            ->with('success', 'Brand identity saved.');
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'default_locale' => ['required', 'string', Rule::in(['bn', 'en'])],
        ]);

        Setting::setDefaultLocale($data['default_locale']);

        $label = $data['default_locale'] === 'en' ? 'English' : 'Bangla';

        // Let the admin see the new default immediately on the public site;
        // visitors with a manually chosen language keep their own cookie.
        return redirect()
            ->route('admin.settings.edit')
            ->withCookie(cookie()->forget('carvice_lang'))
            ->with('success', "Default website language saved as {$label}.");
    }

    public function updateProducts(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        $enabled = (bool) $data['enabled'];
        Setting::setProductsEnabled($enabled);

        return redirect()
            ->route('admin.settings.edit')
            ->with(
                'success',
                $enabled
                    ? 'Products section enabled on the public site.'
                    : 'Products section disabled. Shop routes are now hidden publicly.',
            );
    }

    /**
     * Count products and services that are still missing Bangla or English
     * content, so admins can see what will be rendered via fallback.
     *
     * @return array<string, mixed>
     */
    private function translationCoverage(): array
    {
        $summarize = function (iterable $items, callable $extract): array {
            $stats = ['total' => 0, 'missingBn' => 0, 'missingEn' => 0, 'both' => 0];

            foreach ($items as $item) {
                $stats['total']++;
                $raw = Localized::raw($extract($item));
                $hasBn = trim($raw['bn']) !== '';
                $hasEn = trim($raw['en']) !== '';

                if (! $hasBn) {
                    $stats['missingBn']++;
                }

                if (! $hasEn) {
                    $stats['missingEn']++;
                }

                if ($hasBn && $hasEn) {
                    $stats['both']++;
                }
            }

            return $stats;
        };

        return [
            'products' => $summarize(Product::query()->get(), fn (Product $product) => $product->name),
            'services' => $summarize(Service::query()->get(), fn (Service $service) => $service->title),
        ];
    }
}
