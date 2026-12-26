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

function servicePageAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function servicePageUserWithRole(string $roleSlug): User
{
    $user = User::factory()->create();
    $user->roles()->attach(Role::query()->where('slug', $roleSlug)->firstOrFail()->id);

    return $user;
}

/**
 * @return array<string, mixed>
 */
function servicePagePayload(): array
{
    return [
        'sidebar' => [
            'eyebrow' => ['bn' => 'বুকিং সারসংক্ষেপ', 'en' => 'Booking summary'],
            'startingFrom' => ['bn' => 'শুরুর মূল্য', 'en' => 'Starting from'],
            'warranty' => ['bn' => 'ওয়ারেন্টি', 'en' => 'Warranty'],
            'vehicleLabel' => ['bn' => 'গাড়ির ধরন', 'en' => 'Vehicle type'],
            'cta' => ['bn' => 'এই সার্ভিস বুক করুন', 'en' => 'Book This Service'],
            'note' => ['bn' => 'অনলাইন বুকিংয়ে অগ্রাধিকার স্লট।', 'en' => 'Priority slot with online booking.'],
            'trust' => [
                ['icon' => 'shield', 'text' => ['bn' => '১০০% জেনুইন পার্টস', 'en' => '100% genuine parts']],
                ['icon' => 'check', 'text' => ['bn' => 'স্বচ্ছ ডিজিটাল এস্টিমেট', 'en' => 'Transparent digital estimate']],
                ['icon' => 'clock', 'text' => ['bn' => 'লাইভ জব ট্র্যাকিং', 'en' => 'Live job tracking']],
            ],
        ],
        'pricing' => [
            'disclaimer' => ['bn' => 'চূড়ান্ত মূল্য পরিবর্তিত হতে পারে।', 'en' => 'Final price may vary.'],
        ],
        'brands' => [
            'warrantyNote' => ['bn' => 'ওয়ারেন্টির জন্য ইনভয়েস দেখান।', 'en' => 'Show your invoice to claim warranty.'],
        ],
        'reviews' => [
            'verified' => ['bn' => 'যাচাইকৃত', 'en' => 'Verified'],
        ],
    ];
}

test('admin can view and save service detail page settings', function () {
    $admin = servicePageAdmin();

    $this->actingAs($admin)
        ->get('/admin/page-settings/service-detail')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/page-settings/service-detail')
            ->has('saved'));

    $payload = servicePagePayload();
    $payload['sidebar']['eyebrow']['en'] = 'Booking summary updated';
    $payload['sidebar']['trust'][0]['icon'] = 'award';
    $payload['sidebar']['trust'][0]['text']['en'] = 'Award-winning service';

    $this->actingAs($admin)
        ->put('/admin/page-settings/service-detail', $payload)
        ->assertRedirect(route('admin.page-settings.service-detail.edit'))
        ->assertSessionHas('success');

    $stored = Setting::json(Setting::SERVICE_PAGE_KEY);

    expect($stored['sidebar']['eyebrow']['en'])->toBe('Booking summary updated')
        ->and($stored['sidebar']['trust'][0]['icon'])->toBe('award')
        ->and($stored['sidebar']['trust'][0]['text']['en'])->toBe('Award-winning service');

    $this->actingAs($admin)
        ->get('/admin/page-settings/service-detail')
        ->assertInertia(fn (Assert $page) => $page
            ->where('saved.sidebar.eyebrow.en', 'Booking summary updated')
            ->where('saved.sidebar.trust.0.icon', 'award')
            ->where('saved.sidebar.trust.0.text.en', 'Award-winning service'));
});

test('public service detail page receives saved page settings', function () {
    $this->get('/services/full-synthetic-engine-oil-change')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('services/show')
            ->where('pageSettings', []));

    Setting::setJson(Setting::SERVICE_PAGE_KEY, servicePagePayload());

    $this->get('/services/full-synthetic-engine-oil-change')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('services/show')
            ->where('pageSettings.sidebar.trust.0.icon', 'shield')
            ->where('pageSettings.sidebar.trust.0.text.en', '100% genuine parts')
            ->where('pageSettings.sidebar.cta.en', 'Book This Service')
            ->where('pageSettings.pricing.disclaimer.en', 'Final price may vary.')
            ->where('pageSettings.brands.warrantyNote.en', 'Show your invoice to claim warranty.')
            ->where('pageSettings.reviews.verified.en', 'Verified'));
});

test('service page settings validate bilingual groups and trust points', function () {
    $admin = servicePageAdmin();

    $payload = servicePagePayload();
    $payload['sidebar']['eyebrow'] = ['bn' => '', 'en' => '   '];
    $payload['sidebar']['trust'][0]['icon'] = 'not-an-icon';
    $payload['sidebar']['trust'][1]['text'] = ['bn' => '', 'en' => ''];
    $payload['reviews']['verified'] = ['bn' => '', 'en' => ''];

    $this->actingAs($admin)
        ->put('/admin/page-settings/service-detail', $payload)
        ->assertSessionHasErrors([
            'sidebar.eyebrow',
            'sidebar.trust.0.icon',
            'sidebar.trust.1.text',
            'reviews.verified',
        ]);

    expect(Setting::json(Setting::SERVICE_PAGE_KEY))->toBe([]);

    $emptyTrust = servicePagePayload();
    $emptyTrust['sidebar']['trust'] = [];

    $this->actingAs($admin)
        ->put('/admin/page-settings/service-detail', $emptyTrust)
        ->assertSessionHasErrors('sidebar.trust');

    $singleLanguage = servicePagePayload();
    $singleLanguage['sidebar']['eyebrow'] = ['bn' => 'শুধু বাংলা', 'en' => ''];
    $singleLanguage['sidebar']['trust'][0]['icon'] = 'credit-card';
    $singleLanguage['sidebar']['trust'][0]['text'] = ['bn' => '', 'en' => 'English only trust'];

    $this->actingAs($admin)
        ->put('/admin/page-settings/service-detail', $singleLanguage)
        ->assertRedirect(route('admin.page-settings.service-detail.edit'));

    $stored = Setting::json(Setting::SERVICE_PAGE_KEY);

    expect($stored['sidebar']['eyebrow'])->toBe(['bn' => 'শুধু বাংলা', 'en' => ''])
        ->and($stored['sidebar']['trust'][0]['icon'])->toBe('credit-card')
        ->and($stored['sidebar']['trust'][0]['text'])->toBe(['bn' => '', 'en' => 'English only trust']);
});

test('service page settings respect settings permissions', function () {
    $catalogManager = servicePageUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)->get('/admin/page-settings/service-detail')->assertForbidden();
    $this->actingAs($catalogManager)
        ->put('/admin/page-settings/service-detail', servicePagePayload())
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

    $this->actingAs($viewer)->get('/admin/page-settings/service-detail')->assertOk();
    $this->actingAs($viewer)
        ->put('/admin/page-settings/service-detail', servicePagePayload())
        ->assertForbidden();

    expect(Setting::json(Setting::SERVICE_PAGE_KEY))->toBe([]);

    $manager = servicePageUserWithRole('manager');

    $this->actingAs($manager)
        ->put('/admin/page-settings/service-detail', servicePagePayload())
        ->assertRedirect(route('admin.page-settings.service-detail.edit'));

    expect(Setting::json(Setting::SERVICE_PAGE_KEY))->not->toBe([]);
});
