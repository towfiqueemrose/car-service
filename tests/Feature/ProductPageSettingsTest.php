<?php

use App\Models\Permission;
use App\Models\Role;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function productPageTestAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function productPageTestUserWithRole(string $roleSlug): User
{
    $user = User::factory()->create();
    $user->roles()->attach(Role::query()->where('slug', $roleSlug)->firstOrFail()->id);

    return $user;
}

/**
 * @return list<string>
 */
function productPageTestPaths(): array
{
    return [
        'summary.skuLabel',
        'summary.stock.in_stock',
        'summary.stock.low_stock',
        'summary.stock.out_of_stock',
        'summary.notifyTitle',
        'summary.notifyPlaceholder',
        'summary.notifyButton',
        'summary.notifySuccess',
        'summary.saveTemplate',
        'summary.quantity',
        'summary.decreaseQty',
        'summary.increaseQty',
        'summary.addToCart',
        'summary.buyNow',
        'summary.wishlistAdd',
        'summary.wishlistAdded',
        'summary.addedToCart',
        'summary.outOfStockNote',
        'summary.fulfillmentTitle',
        'summary.delivery',
        'summary.fitting',
        'summary.chargeFree',
        'summary.chargeLabel',
        'summary.etaLabel',
        'summary.timeLabel',
        'summary.fittingLink',
        'fitment.eyebrow',
        'fitment.title',
        'fitment.text',
        'fitment.contact',
        'fitment.call',
        'fitment.whatsapp',
        'fitment.whatsappText',
        'tabs.description',
        'tabs.specs',
        'tabs.warranty',
        'tabs.highlights',
        'tabs.specCaption',
        'reviews.eyebrow',
        'reviews.title',
        'reviews.subtitle',
        'reviews.outOf',
        'reviews.verified',
        'reviews.basedOn',
        'reviews.starsLabel',
        'reviews.empty',
        'fbt.eyebrow',
        'fbt.title',
        'fbt.subtitle',
        'fbt.totalLabel',
        'fbt.saveTemplate',
        'fbt.addBundle',
        'fbt.added',
        'related.eyebrow',
        'related.title',
        'related.subtitle',
        'related.from',
        'related.view',
        'related.empty',
    ];
}

/**
 * @return array<string, mixed>
 */
function productPageTestPayload(): array
{
    $payload = [];

    foreach (productPageTestPaths() as $path) {
        data_set($payload, $path, [
            'bn' => 'বাংলা '.$path,
            'en' => 'English '.$path,
        ]);
    }

    $payload['trust'] = [
        'items' => [
            [
                'icon' => 'shield',
                'title' => ['bn' => 'জেনুইন পার্ট', 'en' => 'Genuine part'],
                'text' => ['bn' => 'অরিজিনাল পার্টস।', 'en' => 'Original parts.'],
            ],
            [
                'icon' => 'rotate-ccw',
                'title' => ['bn' => 'সহজ রিটার্ন', 'en' => 'Easy returns'],
                'text' => ['bn' => '৭ দিনের রিটার্ন।', 'en' => '7-day returns.'],
            ],
        ],
    ];

    return $payload;
}

test('admin can view and save product detail page settings', function () {
    $admin = productPageTestAdmin();

    $this->actingAs($admin)
        ->get('/admin/page-settings/product-detail')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/page-settings/product-detail')
            ->has('saved'));

    $payload = productPageTestPayload();
    $payload['summary']['skuLabel']['en'] = 'SKU / Part Number Updated';
    $payload['fitment']['title']['en'] = 'Will this fit my car?';
    $payload['trust']['items'][0]['icon'] = 'award';
    $payload['trust']['items'][1]['icon'] = 'rotate-ccw';

    $this->actingAs($admin)
        ->put('/admin/page-settings/product-detail', $payload)
        ->assertRedirect(route('admin.page-settings.product-detail.edit'))
        ->assertSessionHas('success');

    $stored = Setting::json(Setting::PRODUCT_PAGE_KEY);

    expect($stored['summary']['skuLabel']['en'])->toBe('SKU / Part Number Updated')
        ->and($stored['fitment']['title']['en'])->toBe('Will this fit my car?')
        ->and($stored['trust']['items'][0]['icon'])->toBe('award')
        ->and($stored['trust']['items'][1]['icon'])->toBe('rotate-ccw');

    $this->actingAs($admin)
        ->get('/admin/page-settings/product-detail')
        ->assertInertia(fn (Assert $page) => $page
            ->where('saved.summary.skuLabel.en', 'SKU / Part Number Updated')
            ->where('saved.trust.items.1.icon', 'rotate-ccw'));
});

test('public product detail page receives saved page settings', function () {
    $slug = 'mobil-1-5w30-engine-oil-4l';

    $this->get("/shop/{$slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/show')
            ->where('pageSettings', []));

    Setting::setJson(Setting::PRODUCT_PAGE_KEY, productPageTestPayload());

    $this->get("/shop/{$slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/show')
            ->where('pageSettings.summary.skuLabel.en', 'English summary.skuLabel')
            ->where('pageSettings.summary.notifyButton.en', 'English summary.notifyButton')
            ->where('pageSettings.fitment.title.en', 'English fitment.title')
            ->where('pageSettings.tabs.highlights.en', 'English tabs.highlights')
            ->where('pageSettings.reviews.verified.en', 'English reviews.verified')
            ->where('pageSettings.fbt.addBundle.en', 'English fbt.addBundle')
            ->where('pageSettings.related.from.en', 'English related.from')
            ->where('pageSettings.trust.items.1.icon', 'rotate-ccw'));
});

test('product page settings validate bilingual groups and trust items', function () {
    $admin = productPageTestAdmin();

    $payload = productPageTestPayload();
    $payload['summary']['skuLabel'] = ['bn' => '', 'en' => '   '];
    $payload['fitment']['title'] = ['bn' => '', 'en' => ''];
    $payload['trust']['items'][0]['icon'] = 'not-an-icon';
    $payload['trust']['items'][1]['title'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->put('/admin/page-settings/product-detail', $payload)
        ->assertSessionHasErrors([
            'summary.skuLabel',
            'fitment.title',
            'trust.items.0.icon',
            'trust.items.1.title',
        ]);

    expect(Setting::json(Setting::PRODUCT_PAGE_KEY))->toBe([]);

    $emptyTrust = productPageTestPayload();
    $emptyTrust['trust']['items'] = [];

    $this->actingAs($admin)
        ->put('/admin/page-settings/product-detail', $emptyTrust)
        ->assertSessionHasErrors('trust.items');

    $singleLanguage = productPageTestPayload();
    $singleLanguage['summary']['skuLabel'] = ['bn' => 'শুধু বাংলা', 'en' => ''];
    $singleLanguage['trust']['items'][0]['title'] = ['bn' => '', 'en' => 'English only title'];

    $this->actingAs($admin)
        ->put('/admin/page-settings/product-detail', $singleLanguage)
        ->assertRedirect(route('admin.page-settings.product-detail.edit'));

    $stored = Setting::json(Setting::PRODUCT_PAGE_KEY);

    expect($stored['summary']['skuLabel'])->toBe(['bn' => 'শুধু বাংলা', 'en' => ''])
        ->and($stored['trust']['items'][0]['title'])->toBe(['bn' => '', 'en' => 'English only title']);
});

test('product page settings respect settings permissions', function () {
    $catalogManager = productPageTestUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)->get('/admin/page-settings/product-detail')->assertForbidden();
    $this->actingAs($catalogManager)
        ->put('/admin/page-settings/product-detail', productPageTestPayload())
        ->assertForbidden();

    $viewerRole = Role::query()->create([
        'name' => 'Page Settings Viewer',
        'slug' => 'page-settings-viewer',
        'description' => null,
        'is_system' => false,
    ]);
    $viewerRole->permissions()->attach(
        Permission::query()->where('slug', 'settings.view')->firstOrFail()->id,
    );
    $viewer = User::factory()->create();
    $viewer->roles()->attach($viewerRole->id);

    $this->actingAs($viewer)->get('/admin/page-settings/product-detail')->assertOk();
    $this->actingAs($viewer)
        ->put('/admin/page-settings/product-detail', productPageTestPayload())
        ->assertForbidden();

    expect(Setting::json(Setting::PRODUCT_PAGE_KEY))->toBe([]);

    $manager = productPageTestUserWithRole('manager');

    $this->actingAs($manager)
        ->put('/admin/page-settings/product-detail', productPageTestPayload())
        ->assertRedirect(route('admin.page-settings.product-detail.edit'));

    expect(Setting::json(Setting::PRODUCT_PAGE_KEY))->not->toBe([]);
});
