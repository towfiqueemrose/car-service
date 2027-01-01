<?php

use App\Models\Permission;
use App\Models\Role;
use App\Models\Setting;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function brandingAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function brandingUserWithRole(string $roleSlug): User
{
    $user = User::factory()->create();
    $user->roles()->attach(Role::query()->where('slug', $roleSlug)->firstOrFail()->id);

    return $user;
}

test('admin can view and update brand identity settings', function () {
    $admin = brandingAdmin();

    $this->actingAs($admin)
        ->get('/admin/settings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/settings')
            ->where('branding', [
                'name' => 'Carvice',
                'logo' => null,
                'favicon' => null,
            ]));

    $this->actingAs($admin)
        ->put('/admin/settings/branding', [
            'name' => 'Carvice Pro',
            'logo' => '/uploads/images/branding/logo.png',
            'favicon' => '/uploads/images/branding/favicon.png',
        ])
        ->assertRedirect(route('admin.settings.edit'))
        ->assertSessionHas('success');

    expect(Setting::siteName())->toBe('Carvice Pro')
        ->and(Setting::siteLogo())->toBe('/uploads/images/branding/logo.png')
        ->and(Setting::siteFavicon())->toBe('/uploads/images/branding/favicon.png');

    $this->actingAs($admin)
        ->get('/admin/settings')
        ->assertInertia(fn (Assert $page) => $page
            ->where('branding.name', 'Carvice Pro')
            ->where('branding.logo', '/uploads/images/branding/logo.png')
            ->where('branding.favicon', '/uploads/images/branding/favicon.png'));

    $this->get('/')
        ->assertOk()
        ->assertSee('/uploads/images/branding/favicon.png', false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('name', 'Carvice Pro')
            ->where('branding.name', 'Carvice Pro')
            ->where('branding.logo', '/uploads/images/branding/logo.png')
            ->where('branding.favicon', '/uploads/images/branding/favicon.png'));

    // Clearing logo and favicon falls back to the defaults.
    $this->actingAs($admin)
        ->put('/admin/settings/branding', [
            'name' => 'Carvice',
            'logo' => '',
            'favicon' => '',
        ])
        ->assertRedirect(route('admin.settings.edit'));

    expect(Setting::siteLogo())->toBeNull()
        ->and(Setting::siteFavicon())->toBeNull();

    $this->get('/')
        ->assertOk()
        ->assertSee('/favicon.svg', false)
        ->assertInertia(fn (Assert $page) => $page
            ->where('branding', [
                'name' => 'Carvice',
                'logo' => null,
                'favicon' => null,
            ]));
});

test('brand identity settings validate required name and field lengths', function () {
    $admin = brandingAdmin();

    $this->actingAs($admin)
        ->put('/admin/settings/branding', [
            'name' => '',
            'logo' => '/uploads/logo.png',
            'favicon' => '/uploads/favicon.png',
        ])
        ->assertSessionHasErrors('name');

    $this->actingAs($admin)
        ->put('/admin/settings/branding', [
            'name' => str_repeat('A', 81),
            'logo' => str_repeat('a', 501),
            'favicon' => str_repeat('b', 501),
        ])
        ->assertSessionHasErrors(['name', 'logo', 'favicon']);

    expect(Setting::siteName())->toBe('Carvice');
});

test('brand identity updates respect settings permissions', function () {
    $catalogManager = brandingUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)->get('/admin/settings')->assertForbidden();
    $this->actingAs($catalogManager)
        ->put('/admin/settings/branding', [
            'name' => 'Blocked Name',
            'logo' => null,
            'favicon' => null,
        ])
        ->assertForbidden();

    $viewerRole = Role::query()->create([
        'name' => 'Branding Viewer',
        'slug' => 'branding-viewer',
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
        ->put('/admin/settings/branding', [
            'name' => 'Blocked Name',
            'logo' => null,
            'favicon' => null,
        ])
        ->assertForbidden();

    expect(Setting::siteName())->toBe('Carvice');

    $manager = brandingUserWithRole('manager');

    $this->actingAs($manager)
        ->put('/admin/settings/branding', [
            'name' => 'Managed Brand',
            'logo' => null,
            'favicon' => null,
        ])
        ->assertRedirect(route('admin.settings.edit'));

    expect(Setting::siteName())->toBe('Managed Brand');
});

test('branding uploads accept svg, ico, and avif formats', function (string $extension, string $content) {
    Storage::fake('uploads');

    $response = $this->actingAs(brandingAdmin())
        ->post('/admin/uploads/branding', [
            'image' => UploadedFile::fake()->createWithContent('brand.'.$extension, $content),
        ])
        ->assertOk()
        ->assertJsonStructure(['url']);

    $storedPath = str_replace('/uploads/', '', $response->json('url'));

    expect($storedPath)->toEndWith('.'.$extension);
    Storage::disk('uploads')->assertExists($storedPath);
})->with([
    'svg' => ['svg', '<?xml version="1.0" encoding="UTF-8"?><svg xmlns="http://www.w3.org/2000/svg" width="10" height="10"></svg>'],
    'ico' => ['ico', "\x00\x00\x01\x00\x01\x00\x10\x10\x00\x00\x01\x00\x20\x00\x68\x04\x00\x00\x16\x00\x00\x00\x28\x00\x00\x00"],
    'avif' => ['avif', "\x00\x00\x00\x18ftypavif\x00\x00\x00\x00mif1ma1a"],
]);

test('admin can upload branding logo and favicon files', function () {
    Storage::fake('uploads');
    $admin = brandingAdmin();

    $response = $this->actingAs($admin)
        ->post('/admin/uploads/branding', [
            'image' => UploadedFile::fake()->image('logo.png', 200, 200),
        ])
        ->assertOk()
        ->assertJsonStructure(['url']);

    $url = $response->json('url');
    expect($url)->toStartWith('/uploads/images/branding/');

    $storedPath = str_replace('/uploads/', '', $url);
    Storage::disk('uploads')->assertExists($storedPath);

    $this->actingAs($admin)
        ->post('/admin/uploads/branding', [
            'image' => UploadedFile::fake()->image('favicon.png', 64, 64),
        ])
        ->assertOk()
        ->assertJsonStructure(['url']);

    $this->actingAs($admin)
        ->post('/admin/uploads/branding', [
            'image' => UploadedFile::fake()->create('notes.txt', 5, 'text/plain'),
        ])
        ->assertSessionHasErrors('image');

    $catalogManager = brandingUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)
        ->post('/admin/uploads/branding', [
            'image' => UploadedFile::fake()->image('blocked.png', 64, 64),
        ])
        ->assertForbidden();
});
