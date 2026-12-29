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

function productsToggleAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function productsToggleUserWithRole(string $roleSlug): User
{
    $user = User::factory()->create();
    $user->roles()->attach(Role::query()->where('slug', $roleSlug)->firstOrFail()->id);

    return $user;
}

test('products section is enabled by default and shop routes are public', function () {
    expect(Setting::productsEnabled())->toBeTrue();

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('productsEnabled', true));

    $this->get('/shop')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('shop/index'));

    $this->get('/shop/mobil-1-5w30-engine-oil-4l')->assertOk();
});

test('disabling products section disables public shop routes', function () {
    Setting::setProductsEnabled(false);

    $this->get('/shop')->assertNotFound();
    $this->get('/shop/mobil-1-5w30-engine-oil-4l')->assertNotFound();
    $this->post('/shop/mobil-1-5w30-engine-oil-4l/notify', [
        'email' => 'buyer@example.com',
    ])->assertNotFound();

    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('productsEnabled', false));
});

test('admin can toggle products section visibility', function () {
    $admin = productsToggleAdmin();

    $this->actingAs($admin)
        ->get('/admin/settings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/settings')
            ->where('productsEnabled', true));

    $this->actingAs($admin)
        ->put('/admin/settings/products', ['enabled' => false])
        ->assertRedirect(route('admin.settings.edit'))
        ->assertSessionHas('success');

    expect(Setting::productsEnabled())->toBeFalse();

    $this->actingAs($admin)
        ->get('/admin/settings')
        ->assertInertia(fn (Assert $page) => $page->where('productsEnabled', false));

    $this->actingAs($admin)
        ->put('/admin/settings/products', ['enabled' => true])
        ->assertRedirect(route('admin.settings.edit'));

    expect(Setting::productsEnabled())->toBeTrue();
});

test('products section toggle validates input and respects permissions', function () {
    $catalogManager = productsToggleUserWithRole('catalog-manager');

    $this->actingAs($catalogManager)
        ->put('/admin/settings/products', ['enabled' => false])
        ->assertForbidden();

    $viewerRole = Role::query()->create([
        'name' => 'Products Viewer',
        'slug' => 'products-viewer',
        'description' => null,
        'is_system' => false,
    ]);
    $viewerRole->permissions()->attach(
        Permission::query()->where('slug', 'settings.view')->firstOrFail()->id,
    );
    $viewer = User::factory()->create();
    $viewer->roles()->attach($viewerRole->id);

    $this->actingAs($viewer)
        ->put('/admin/settings/products', ['enabled' => false])
        ->assertForbidden();

    $admin = productsToggleAdmin();

    $this->actingAs($admin)
        ->put('/admin/settings/products', [])
        ->assertSessionHasErrors('enabled');

    expect(Setting::productsEnabled())->toBeTrue();
});

test('admin products management stays available when products section is disabled', function () {
    Setting::setProductsEnabled(false);
    $admin = productsToggleAdmin();

    $this->actingAs($admin)->get('/admin/products')->assertOk();
});
