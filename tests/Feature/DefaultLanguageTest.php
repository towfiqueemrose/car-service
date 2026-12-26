<?php

use App\Models\Category;
use App\Models\JobCard;
use App\Models\Permission;
use App\Models\Product;
use App\Models\Role;
use App\Models\Service;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function localeTestAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function localeTestUserWithRole(string $roleSlug): User
{
    $user = User::factory()->create();
    $user->roles()->attach(Role::query()->where('slug', $roleSlug)->firstOrFail()->id);

    return $user;
}

/**
 * Recursively blank one side of every {bn, en} pair in a payload.
 */
function stripLocaleLanguage(mixed $value, string $drop): mixed
{
    if (! is_array($value)) {
        return $value;
    }

    $keys = array_keys($value);
    sort($keys);

    if ($keys === ['bn', 'en']) {
        return [
            'bn' => $drop === 'bn' ? '' : (string) ($value['bn'] ?? ''),
            'en' => $drop === 'en' ? '' : (string) ($value['en'] ?? ''),
        ];
    }

    $result = [];

    foreach ($value as $key => $item) {
        $result[$key] = stripLocaleLanguage($item, $drop);
    }

    return $result;
}

/**
 * @return array<string, mixed>
 */
function localeProductPayload(Product $product, string $slug, string $sku): array
{
    $payload = $product->toAdminArray();
    unset($payload['id']);
    $payload['slug'] = $slug;
    $payload['sku'] = $sku;

    return $payload;
}

test('site locale follows the saved default until a visitor overrides it with a cookie', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('home')
            ->where('locale', 'bn')
            ->where('defaultLocale', 'bn'));

    Setting::setDefaultLocale('en');

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'en')
            ->where('defaultLocale', 'en'));

    $this->call('GET', '/', [], [], [], ['HTTP_COOKIE' => 'carvice_lang=bn'])
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'bn')
            ->where('defaultLocale', 'en'));

    $this->call('GET', '/', [], [], [], ['HTTP_COOKIE' => 'carvice_lang=fr'])
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'en')
            ->where('defaultLocale', 'en'));
});

test('admin can view and update the default language setting', function () {
    $admin = localeTestAdmin();

    expect(Setting::defaultLocale())->toBe('bn');

    $this->actingAs($admin)
        ->get('/admin/settings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/settings')
            ->where('defaultLocale', 'bn')
            ->where('coverage.products.total', 6)
            ->has('coverage.products.missingBn')
            ->has('coverage.products.missingEn')
            ->has('coverage.services.total'));

    $this->actingAs($admin)
        ->put('/admin/settings', ['default_locale' => 'en'])
        ->assertRedirect(route('admin.settings.edit'))
        ->assertCookieExpired('carvice_lang')
        ->assertSessionHas('success');

    expect(Setting::defaultLocale())->toBe('en');

    $this->actingAs($admin)
        ->put('/admin/settings', ['default_locale' => 'fr'])
        ->assertSessionHasErrors('default_locale');

    expect(Setting::defaultLocale())->toBe('en');
});

test('settings pages respect settings permissions', function () {
    $catalogManager = localeTestUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)->get('/admin/settings')->assertForbidden();
    $this->actingAs($catalogManager)
        ->put('/admin/settings', ['default_locale' => 'en'])
        ->assertForbidden();

    $viewerRole = Role::query()->create([
        'name' => 'Settings Viewer',
        'slug' => 'settings-viewer',
        'description' => null,
        'is_system' => false,
    ]);
    $viewerRole->permissions()->attach(
        Permission::query()->where('slug', 'settings.view')->firstOrFail()->id,
    );
    $viewer = User::factory()->create();
    $viewer->roles()->attach($viewerRole->id);

    $this->actingAs($viewer)->get('/admin/settings')->assertOk();
    $this->actingAs($viewer)
        ->put('/admin/settings', ['default_locale' => 'en'])
        ->assertForbidden();

    expect(Setting::defaultLocale())->toBe('bn');

    $manager = localeTestUserWithRole('manager');

    $this->actingAs($manager)
        ->put('/admin/settings', ['default_locale' => 'en'])
        ->assertRedirect(route('admin.settings.edit'));

    expect(Setting::defaultLocale())->toBe('en');
});

test('product localized groups need at least one language and fall back publicly', function () {
    $admin = localeTestAdmin();
    $source = Product::query()->where('slug', 'mobil-1-5w30-engine-oil-4l')->firstOrFail();
    $slug = 'bangla-only-product';
    $payload = stripLocaleLanguage(
        localeProductPayload($source, $slug, 'BN-ONLY-001'),
        'en',
    );
    $payload['name']['bn'] = 'শুধু বাংলা পণ্য';

    $this->actingAs($admin)
        ->post('/admin/products', $payload)
        ->assertRedirect(route('admin.products.index'));

    $product = Product::query()->with(['category', 'brand'])->where('slug', $slug)->firstOrFail();

    expect($product->name['bn'])->toBe('শুধু বাংলা পণ্য')
        ->and($product->name['en'])->toBe('');

    $this->actingAs($admin)
        ->get("/admin/products/{$product->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/edit')
            ->where('product.name.bn', 'শুধু বাংলা পণ্য')
            ->where('product.name.en', ''));

    $this->actingAs($admin)
        ->get('/admin/settings')
        ->assertInertia(fn (Assert $page) => $page
            ->where('coverage.products.missingEn', 1));

    $reviewName = $product->reviews[0]['name']['bn'] ?? null;

    $this->get("/shop/{$slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/show')
            ->where('product.name.en', 'শুধু বাংলা পণ্য')
            ->where('product.vatNote.en', $product->vat_note['bn'])
            ->where('product.shortDescription.en', $product->short_description['bn'])
            ->where('product.highlights.0.en', $product->highlights[0]['bn'])
            ->where('product.description.0.en', $product->description[0]['bn'])
            ->where('product.specs.0.label.en', $product->specs[0]['label']['bn'])
            ->where('product.specs.0.value.en', $product->specs[0]['value']['bn'])
            ->where('product.warranty.points.0.en', $product->warranty['points'][0]['bn'])
            ->where('product.returns.title.en', $product->returns['title']['bn'])
            ->where('product.fulfillment.delivery.eta.en', $product->fulfillment['delivery']['eta']['bn'])
            ->where('product.metaDescription.en', $product->meta_description['bn'])
            ->has('product.images.0.alt.en')
            ->loadDeferredProps(function (Assert $deferred) use ($reviewName): void {
                if ($reviewName !== null) {
                    $deferred->where('reviews.0.name.en', $reviewName);
                }
            }));

    // English-only content also saves and mirrors into Bangla publicly.
    $englishPayload = stripLocaleLanguage(
        localeProductPayload($source, 'english-only-product', 'EN-ONLY-001'),
        'bn',
    );
    $englishPayload['name']['en'] = 'English Only Product';

    $this->actingAs($admin)
        ->post('/admin/products', $englishPayload)
        ->assertRedirect(route('admin.products.index'));

    $englishProduct = Product::query()->with(['category', 'brand'])
        ->where('slug', 'english-only-product')
        ->firstOrFail();

    expect($englishProduct->name['bn'])->toBe('')
        ->and($englishProduct->name['en'])->toBe('English Only Product');

    $englishDetail = $englishProduct->toDetail();
    expect($englishDetail['name']['bn'])->toBe('English Only Product')
        ->and($englishDetail['highlights'][0]['bn'])->toBe($englishProduct->highlights[0]['en'])
        ->and($englishDetail['shortDescription']['bn'])->toBe($englishProduct->short_description['en']);
});

test('product validation fails only when both languages of a group are blank', function () {
    $admin = localeTestAdmin();
    $source = Product::query()->where('slug', 'mobil-1-5w30-engine-oil-4l')->firstOrFail();
    $payload = localeProductPayload($source, 'invalid-both-empty', 'INVALID-001');
    $payload['name'] = ['bn' => '   ', 'en' => ''];
    $payload['highlights'][0] = ['bn' => '', 'en' => ''];
    $payload['specs'][0]['value'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->post('/admin/products', $payload)
        ->assertSessionHasErrors(['name', 'highlights.0', 'specs.0.value']);

    expect(Product::query()->where('slug', 'invalid-both-empty')->exists())->toBeFalse();
});

test('service localized groups need at least one language, keep optional groups optional, and fall back publicly', function () {
    $admin = localeTestAdmin();
    $source = Service::query()
        ->get()
        ->first(fn (Service $service): bool => ! empty($service->reviews))
        ?? Service::query()->firstOrFail();

    $payload = stripLocaleLanguage($source->toAdminArray(), 'en');
    unset($payload['id']);
    $payload['slug'] = 'bangla-only-service';
    $payload['title']['bn'] = 'শুধু বাংলা সার্ভিস';
    $payload['warranty'] = ['bn' => '', 'en' => ''];
    $payload['pricingByVehicle'][0]['examples'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->post('/admin/services', $payload)
        ->assertRedirect(route('admin.services.index'));

    $service = Service::query()->with('category')->where('slug', 'bangla-only-service')->firstOrFail();

    expect($service->title['bn'])->toBe('শুধু বাংলা সার্ভিস')
        ->and($service->title['en'])->toBe('')
        ->and($service->pricing_by_vehicle[0]['examples']['bn'])->toBe('');

    $this->actingAs($admin)
        ->get("/admin/services/{$service->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/services/edit')
            ->where('service.title.bn', 'শুধু বাংলা সার্ভিস')
            ->where('service.title.en', ''));

    $reviewName = $service->reviews[0]['name']['bn'] ?? null;

    $this->get("/services/{$service->slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('services/show')
            ->where('service.title.en', 'শুধু বাংলা সার্ভিস')
            ->where('service.shortDescription.en', $service->short_description['bn'])
            ->where('service.includedItems.0.title.en', $service->included_items[0]['title']['bn'])
            ->where('service.pricingByVehicle.0.label.en', $service->pricing_by_vehicle[0]['label']['bn'])
            ->where('service.metaDescription.en', $service->meta_description['bn'])
            ->loadDeferredProps(function (Assert $deferred) use ($reviewName): void {
                if ($reviewName !== null) {
                    $deferred->where('reviews.0.name.en', $reviewName);
                }
            }));

    $listing = $service->toListing();
    expect($listing['title']['en'])->toBe('শুধু বাংলা সার্ভিস')
        ->and($listing['features'][0]['en'])->toBe($service->included_items[0]['title']['bn']);

    // English-only content saves and falls back to English in Bangla mode.
    $englishPayload = stripLocaleLanguage($source->toAdminArray(), 'bn');
    unset($englishPayload['id']);
    $englishPayload['slug'] = 'english-only-service';
    $englishPayload['title']['en'] = 'English Only Service';

    $this->actingAs($admin)
        ->post('/admin/services', $englishPayload)
        ->assertRedirect(route('admin.services.index'));

    $englishService = Service::query()->where('slug', 'english-only-service')->firstOrFail();
    $englishDetail = $englishService->toDetail();

    expect($englishService->title['bn'])->toBe('')
        ->and($englishDetail['title']['bn'])->toBe('English Only Service')
        ->and($englishDetail['includedItems'][0]['title']['bn'])
        ->toBe($englishService->included_items[0]['title']['en']);
});

test('service validation fails only when both languages of a group are blank', function () {
    $admin = localeTestAdmin();
    $source = Service::query()->firstOrFail();
    $payload = $source->toAdminArray();
    unset($payload['id']);
    $payload['slug'] = 'invalid-service';
    $payload['title'] = ['bn' => '', 'en' => '   '];
    $payload['includedItems'][0]['title'] = ['bn' => '', 'en' => ''];
    $payload['pricingByVehicle'][0]['label'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->post('/admin/services', $payload)
        ->assertSessionHasErrors(['title', 'includedItems.0.title', 'pricingByVehicle.0.label']);

    expect(Service::query()->where('slug', 'invalid-service')->exists())->toBeFalse();
});

test('job card and category localized groups accept one language and fall back publicly', function () {
    $admin = localeTestAdmin();
    $cardPayload = JobCard::query()->firstOrFail()->toAdminArray();
    unset($cardPayload['id']);
    $cardPayload = stripLocaleLanguage($cardPayload, 'en');
    $cardPayload['jobCardId'] = 'JC-LOCALE-001';
    $cardPayload['customerName'] = 'Locale Test Owner';
    $cardPayload['estimateId'] = null;
    $cardPayload['advisorName']['bn'] = 'শুধু বাংলা উপদেষ্টা';

    $this->actingAs($admin)
        ->post('/admin/job-cards', $cardPayload)
        ->assertRedirect(route('admin.job-cards.index'));

    $card = JobCard::query()->where('job_card_id', 'JC-LOCALE-001')->firstOrFail();

    expect($card->advisor_name['bn'])->toBe('শুধু বাংলা উপদেষ্টা')
        ->and($card->advisor_name['en'])->toBe('');

    $publicCard = $card->toPublicArray();

    expect($publicCard['advisor']['name']['en'])->toBe('শুধু বাংলা উপদেষ্টা')
        ->and($publicCard['advisor']['role']['en'])->not->toBe('')
        ->and($publicCard['tasks'][0]['name']['en'])->not->toBe('');

    $invalidCard = JobCard::query()->firstOrFail()->toAdminArray();
    unset($invalidCard['id']);
    $invalidCard['jobCardId'] = 'JC-LOCALE-002';
    $invalidCard['estimateId'] = null;
    $invalidCard['advisorRole'] = ['bn' => '', 'en' => ''];
    $invalidCard['tasks'][0]['name'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->post('/admin/job-cards', $invalidCard)
        ->assertSessionHasErrors(['advisorRole', 'tasks.0.name']);

    $this->actingAs($admin)
        ->post('/admin/categories', [
            'type' => 'product',
            'slug' => 'bangla-only-category',
            'name' => ['bn' => 'শুধু বাংলা ক্যাটাগরি', 'en' => ''],
            'sortOrder' => 1,
        ])->assertRedirect(route('admin.taxonomy'));

    $category = Category::query()->where('slug', 'bangla-only-category')->firstOrFail();

    expect($category->localizedName())->toBe([
        'bn' => 'শুধু বাংলা ক্যাটাগরি',
        'en' => 'শুধু বাংলা ক্যাটাগরি',
    ])->and($category->rawName()['en'])->toBe('');

    $this->actingAs($admin)
        ->post('/admin/categories', [
            'type' => 'product',
            'slug' => 'blank-category',
            'name' => ['bn' => '', 'en' => ''],
            'sortOrder' => 2,
        ])->assertSessionHasErrors('name');

    expect(Category::query()->where('slug', 'blank-category')->exists())->toBeFalse();
});
