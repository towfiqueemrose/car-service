<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class PageSettingsController extends Controller
{
    public const TRUST_ICONS = [
        'shield',
        'check',
        'clock',
        'wrench',
        'car',
        'sparkle',
        'award',
        'oil',
        'diagnostics',
        'gear',
        'brake',
        'tire',
        'bolt',
        'star',
        'heart',
        'truck',
        'credit-card',
        'phone',
        'chat',
        'user',
        'file-text',
        'pin',
        'rotate-ccw',
    ];

    public function editContact(): Response
    {
        return Inertia::render('admin/page-settings/contact', [
            'settings' => Setting::contactPage(),
        ]);
    }

    public function updateContact(Request $request): RedirectResponse
    {
        $data = $request->validate($this->contactRules());

        Setting::setJson(
            Setting::CONTACT_PAGE_KEY,
            $this->normalizeContactSettings($data),
        );

        return redirect()
            ->route('admin.page-settings.contact.edit')
            ->with('success', 'Contact page settings saved.');
    }

    public function editServiceDetail(): Response
    {
        return Inertia::render('admin/page-settings/service-detail', [
            'saved' => Setting::json(Setting::SERVICE_PAGE_KEY),
        ]);
    }

    public function updateServiceDetail(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());
        $stored = [
            'sidebar' => [
                'eyebrow' => Localized::raw($data['sidebar']['eyebrow']),
                'startingFrom' => Localized::raw($data['sidebar']['startingFrom']),
                'warranty' => Localized::raw($data['sidebar']['warranty']),
                'vehicleLabel' => Localized::raw($data['sidebar']['vehicleLabel']),
                'cta' => Localized::raw($data['sidebar']['cta']),
                'note' => Localized::raw($data['sidebar']['note']),
                'trust' => array_values(array_map(fn (array $item): array => [
                    'icon' => $item['icon'],
                    'text' => Localized::raw($item['text']),
                ], $data['sidebar']['trust'])),
            ],
            'pricing' => [
                'disclaimer' => Localized::raw($data['pricing']['disclaimer']),
            ],
            'brands' => [
                'warrantyNote' => Localized::raw($data['brands']['warrantyNote']),
            ],
            'reviews' => [
                'verified' => Localized::raw($data['reviews']['verified']),
            ],
        ];

        Setting::setJson(Setting::SERVICE_PAGE_KEY, $stored);

        return redirect()
            ->route('admin.page-settings.service-detail.edit')
            ->with('success', 'Service detail page settings saved.');
    }

    public function editProductDetail(): Response
    {
        return Inertia::render('admin/page-settings/product-detail', [
            'saved' => Setting::json(Setting::PRODUCT_PAGE_KEY),
        ]);
    }

    public function updateProductDetail(Request $request): RedirectResponse
    {
        $data = $request->validate($this->productRules());
        Setting::setJson(
            Setting::PRODUCT_PAGE_KEY,
            $this->normalizeProductSettings($data),
        );

        return redirect()
            ->route('admin.page-settings.product-detail.edit')
            ->with('success', 'Product detail page settings saved.');
    }

    /**
     * @return array<string, int>
     */
    private function contactLocalizedFields(): array
    {
        return [
            'details.location' => 150,
            'details.address' => 300,
            'details.hours' => 250,
            'details.hoursFull' => 600,
            'content.metaTitle' => 150,
            'content.metaDescription' => 600,
            'content.heroEyebrow' => 120,
            'content.heroTitle' => 200,
            'content.heroText' => 1000,
            'content.callTitle' => 100,
            'content.emailTitle' => 100,
            'content.addressTitle' => 100,
            'content.hoursTitle' => 100,
            'content.mapPin' => 150,
            'content.mapNote' => 300,
            'content.directions' => 100,
            'content.formTitle' => 150,
            'content.formText' => 800,
            'content.fields.name.label' => 120,
            'content.fields.name.placeholder' => 200,
            'content.fields.phone.label' => 120,
            'content.fields.phone.placeholder' => 200,
            'content.fields.email.label' => 120,
            'content.fields.email.placeholder' => 200,
            'content.fields.email.optional' => 80,
            'content.fields.car.label' => 120,
            'content.fields.car.placeholder' => 200,
            'content.fields.car.optional' => 80,
            'content.fields.message.label' => 120,
            'content.fields.message.placeholder' => 300,
            'content.submit' => 120,
            'content.privacy' => 400,
            'content.errors.name' => 300,
            'content.errors.phone' => 300,
            'content.errors.email' => 300,
            'content.errors.message' => 300,
            'content.successTitle' => 150,
            'content.successText' => 500,
            'content.successRef' => 100,
            'content.successName' => 80,
            'content.successPhone' => 80,
            'content.successEmail' => 80,
            'content.another' => 120,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function contactRules(): array
    {
        $rules = [
            'details' => ['required', 'array'],
            'details.phone' => ['required', 'string', 'max:40'],
            'details.email' => ['required', 'email', 'max:190'],
            'details.mapUrl' => ['nullable', 'url', 'max:500'],
            'details.mapEmbedUrl' => ['nullable', 'url', 'max:1000'],
            'details.facebook' => ['nullable', 'url', 'max:500'],
            'details.instagram' => ['nullable', 'url', 'max:500'],
            'details.youtube' => ['nullable', 'url', 'max:500'],
            'content' => ['required', 'array'],
        ];

        foreach ($this->contactLocalizedFields() as $path => $max) {
            $label = str_replace('.', ' ', $path);

            $rules[$path] = [
                'required',
                'array',
                Localized::atLeastOne("Enter the {$label} in Bangla or English."),
            ];
            $rules[$path.'.bn'] = ['nullable', 'string', 'max:'.$max];
            $rules[$path.'.en'] = ['nullable', 'string', 'max:'.$max];
        }

        return $rules;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeContactSettings(array $data): array
    {
        $stored = [];

        foreach (array_keys($this->contactLocalizedFields()) as $path) {
            data_set($stored, $path, Localized::raw(data_get($data, $path)));
        }

        $stored['details']['phone'] = trim($data['details']['phone']);
        $stored['details']['email'] = trim($data['details']['email']);
        $stored['details']['mapUrl'] = trim((string) ($data['details']['mapUrl'] ?? ''));
        $stored['details']['mapEmbedUrl'] = trim((string) ($data['details']['mapEmbedUrl'] ?? ''));
        $stored['details']['facebook'] = trim((string) ($data['details']['facebook'] ?? ''));
        $stored['details']['instagram'] = trim((string) ($data['details']['instagram'] ?? ''));
        $stored['details']['youtube'] = trim((string) ($data['details']['youtube'] ?? ''));

        return $stored;
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'sidebar' => ['required', 'array'],
            'sidebar.eyebrow' => ['required', 'array', Localized::atLeastOne('Enter the sidebar eyebrow in Bangla or English.')],
            'sidebar.eyebrow.bn' => ['nullable', 'string', 'max:150'],
            'sidebar.eyebrow.en' => ['nullable', 'string', 'max:150'],
            'sidebar.startingFrom' => ['required', 'array', Localized::atLeastOne('Enter the starting price label in Bangla or English.')],
            'sidebar.startingFrom.bn' => ['nullable', 'string', 'max:150'],
            'sidebar.startingFrom.en' => ['nullable', 'string', 'max:150'],
            'sidebar.warranty' => ['required', 'array', Localized::atLeastOne('Enter the sidebar warranty label in Bangla or English.')],
            'sidebar.warranty.bn' => ['nullable', 'string', 'max:150'],
            'sidebar.warranty.en' => ['nullable', 'string', 'max:150'],
            'sidebar.vehicleLabel' => ['required', 'array', Localized::atLeastOne('Enter the vehicle type label in Bangla or English.')],
            'sidebar.vehicleLabel.bn' => ['nullable', 'string', 'max:150'],
            'sidebar.vehicleLabel.en' => ['nullable', 'string', 'max:150'],
            'sidebar.cta' => ['required', 'array', Localized::atLeastOne('Enter the booking button text in Bangla or English.')],
            'sidebar.cta.bn' => ['nullable', 'string', 'max:150'],
            'sidebar.cta.en' => ['nullable', 'string', 'max:150'],
            'sidebar.note' => ['required', 'array', Localized::atLeastOne('Enter the booking note in Bangla or English.')],
            'sidebar.note.bn' => ['nullable', 'string', 'max:300'],
            'sidebar.note.en' => ['nullable', 'string', 'max:300'],
            'sidebar.trust' => ['required', 'array', 'min:1', 'max:6'],
            'sidebar.trust.*.icon' => ['required', 'string', Rule::in(self::TRUST_ICONS)],
            'sidebar.trust.*.text' => ['required', 'array', Localized::atLeastOne('Enter each trust point in Bangla or English.')],
            'sidebar.trust.*.text.bn' => ['nullable', 'string', 'max:120'],
            'sidebar.trust.*.text.en' => ['nullable', 'string', 'max:120'],
            'pricing' => ['required', 'array'],
            'pricing.disclaimer' => ['required', 'array', Localized::atLeastOne('Enter the pricing disclaimer in Bangla or English.')],
            'pricing.disclaimer.bn' => ['nullable', 'string', 'max:500'],
            'pricing.disclaimer.en' => ['nullable', 'string', 'max:500'],
            'brands' => ['required', 'array'],
            'brands.warrantyNote' => ['required', 'array', Localized::atLeastOne('Enter the warranty policy note in Bangla or English.')],
            'brands.warrantyNote.bn' => ['nullable', 'string', 'max:500'],
            'brands.warrantyNote.en' => ['nullable', 'string', 'max:500'],
            'reviews' => ['required', 'array'],
            'reviews.verified' => ['required', 'array', Localized::atLeastOne('Enter the review verified badge text in Bangla or English.')],
            'reviews.verified.bn' => ['nullable', 'string', 'max:120'],
            'reviews.verified.en' => ['nullable', 'string', 'max:120'],
        ];
    }

    /**
     * @return array<string, int>
     */
    private function productLocalizedFields(): array
    {
        return [
            'summary.skuLabel' => 120,
            'summary.stock.in_stock' => 80,
            'summary.stock.low_stock' => 80,
            'summary.stock.out_of_stock' => 80,
            'summary.notifyTitle' => 120,
            'summary.notifyPlaceholder' => 120,
            'summary.notifyButton' => 120,
            'summary.notifySuccess' => 250,            'summary.saveTemplate' => 80,
            'summary.quantity' => 80,
            'summary.decreaseQty' => 80,
            'summary.increaseQty' => 80,
            'summary.addToCart' => 120,
            'summary.buyNow' => 120,
            'summary.wishlistAdd' => 120,
            'summary.wishlistAdded' => 120,
            'summary.addedToCart' => 120,
            'summary.outOfStockNote' => 500,
            'summary.fulfillmentTitle' => 150,
            'summary.delivery' => 120,
            'summary.fitting' => 120,
            'summary.chargeFree' => 80,
            'summary.chargeLabel' => 80,
            'summary.etaLabel' => 80,
            'summary.timeLabel' => 80,
            'summary.fittingLink' => 120,
            'fitment.eyebrow' => 150,
            'fitment.title' => 200,
            'fitment.text' => 500,
            'fitment.contact' => 80,
            'fitment.call' => 80,
            'fitment.whatsapp' => 80,
            'fitment.whatsappText' => 600,
            'tabs.description' => 100,
            'tabs.specs' => 100,
            'tabs.warranty' => 100,
            'tabs.highlights' => 100,
            'tabs.specCaption' => 150,
            'reviews.eyebrow' => 150,
            'reviews.title' => 150,
            'reviews.subtitle' => 200,
            'reviews.outOf' => 80,
            'reviews.verified' => 80,
            'reviews.basedOn' => 150,
            'reviews.starsLabel' => 150,
            'reviews.empty' => 150,
            'fbt.eyebrow' => 150,
            'fbt.title' => 150,
            'fbt.subtitle' => 200,
            'fbt.totalLabel' => 120,
            'fbt.saveTemplate' => 120,
            'fbt.addBundle' => 120,
            'fbt.added' => 120,
            'related.eyebrow' => 150,
            'related.title' => 150,
            'related.subtitle' => 200,
            'related.from' => 80,
            'related.view' => 80,
            'related.empty' => 150,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function productRules(): array
    {
        $rules = [];

        foreach ($this->productLocalizedFields() as $path => $max) {
            $label = str_replace('.', ' ', $path);

            $rules[$path] = [
                'required',
                'array',
                Localized::atLeastOne("Enter the {$label} in Bangla or English."),
            ];
            $rules[$path.'.bn'] = ['nullable', 'string', 'max:'.$max];
            $rules[$path.'.en'] = ['nullable', 'string', 'max:'.$max];
        }

        $rules['trust'] = ['required', 'array'];
        $rules['trust.items'] = ['required', 'array', 'min:1', 'max:6'];
        $rules['trust.items.*.icon'] = ['required', 'string', Rule::in(self::TRUST_ICONS)];
        $rules['trust.items.*.title'] = ['required', 'array', Localized::atLeastOne('Enter each trust item title in Bangla or English.')];
        $rules['trust.items.*.title.bn'] = ['nullable', 'string', 'max:150'];
        $rules['trust.items.*.title.en'] = ['nullable', 'string', 'max:150'];
        $rules['trust.items.*.text'] = ['required', 'array', Localized::atLeastOne('Enter each trust item text in Bangla or English.')];
        $rules['trust.items.*.text.bn'] = ['nullable', 'string', 'max:300'];
        $rules['trust.items.*.text.en'] = ['nullable', 'string', 'max:300'];

        return $rules;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function normalizeProductSettings(array $data): array
    {
        $stored = [];

        foreach (array_keys($this->productLocalizedFields()) as $path) {
            data_set($stored, $path, Localized::raw(data_get($data, $path)));
        }

        $stored['trust']['items'] = array_values(array_map(fn (array $item): array => [
            'icon' => $item['icon'],
            'title' => Localized::raw($item['title']),
            'text' => Localized::raw($item['text']),
        ], $data['trust']['items']));

        return $stored;
    }
}
