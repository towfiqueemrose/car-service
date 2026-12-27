<?php

use App\Models\Booking;
use App\Models\Brand;
use App\Models\ContactMessage;
use App\Models\Permission;
use App\Models\Product;
use App\Models\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function rbacAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function rbacRole(string $slug): Role
{
    return Role::query()->where('slug', $slug)->firstOrFail();
}

function rbacStaff(string $roleSlug, array $attributes = []): User
{
    $user = User::factory()->create($attributes);
    $user->roles()->attach(rbacRole($roleSlug)->id);

    return $user;
}

test('seeded roles and permissions are configured correctly', function () {
    expect(Permission::query()->count())->toBe(33)
        ->and(Role::query()->pluck('slug')->all())
        ->toContain('super-admin', 'manager', 'catalog-manager', 'service-advisor', 'support');

    $admin = rbacAdmin();

    expect($admin->isSuperAdmin())->toBeTrue()
        ->and($admin->hasRole('super-admin'))->toBeTrue()
        ->and($admin->hasPermission('roles.delete'))->toBeTrue()
        ->and($admin->hasPermission('settings.update'))->toBeTrue()
        ->and($admin->permissionSlugs())->toHaveCount(33);

    expect(rbacRole('manager')->permissions()->count())->toBe(29)
        ->and(rbacRole('catalog-manager')->permissions()->count())->toBe(12)
        ->and(rbacRole('service-advisor')->permissions()->count())->toBe(11);
});

test('super admin can access every admin module while staff only get permitted modules', function () {
    $catalogManager = rbacStaff('catalog-manager', [
        'email' => 'catalog@example.com',
        'password' => 'Catalog@123',
    ]);

    $this->actingAs($catalogManager)
        ->get('/admin')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->where('auth.user.is_super_admin', false)
            ->where('auth.user.permissions', fn ($permissions) => collect($permissions)->contains('products.update')
                && collect($permissions)->contains('taxonomy.create')
                && ! collect($permissions)->contains('users.view')
                && ! collect($permissions)->contains('roles.view')));

    $this->actingAs(rbacAdmin())
        ->get('/admin/roles')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/roles/index')
            ->where('auth.user.is_super_admin', true)
            ->has('auth.user.permissions', 33));
});

test('role-bearing staff can sign in to the admin console without is_admin', function () {
    $staff = rbacStaff('catalog-manager', [
        'email' => 'login-staff@example.com',
        'password' => 'Staff@12345',
        'is_admin' => false,
    ]);

    $this->post('/admin/login', [
        'email' => 'login-staff@example.com',
        'password' => 'Staff@12345',
    ])->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticatedAs($staff);
});

test('catalog manager can manage catalog but is blocked from other sections', function () {
    $staff = rbacStaff('catalog-manager');

    $this->actingAs($staff)->get('/admin/products')->assertOk();
    $this->actingAs($staff)->get('/admin/services')->assertOk();
    $this->actingAs($staff)->get('/admin/taxonomy')->assertOk();
    $this->actingAs($staff)->get('/admin/products/create')->assertOk();

    $this->actingAs($staff)->get('/admin/bookings')->assertForbidden();
    $this->actingAs($staff)->get('/admin/messages')->assertForbidden();
    $this->actingAs($staff)->get('/admin/job-cards')->assertForbidden();
    $this->actingAs($staff)->get('/admin/users')->assertForbidden();
    $this->actingAs($staff)->get('/admin/roles')->assertForbidden();

    $booking = Booking::factory()->create();
    $this->actingAs($staff)->delete("/admin/bookings/{$booking->id}")->assertForbidden();
    expect(Booking::query()->find($booking->id))->not->toBeNull();

    // Allowed write: creating and deleting a brand.
    $this->actingAs($staff)
        ->post('/admin/brands', ['slug' => 'rbac-brand', 'name' => 'RBAC Brand'])
        ->assertRedirect(route('admin.taxonomy'));

    $brand = Brand::query()->where('slug', 'rbac-brand')->firstOrFail();
    $this->actingAs($staff)
        ->delete("/admin/brands/{$brand->id}")
        ->assertRedirect();

    expect(Brand::query()->find($brand->id))->toBeNull()
        ->and(Product::query()->count())->toBe(6);
});

test('service advisor can work bookings messages and job cards but cannot delete', function () {
    $staff = rbacStaff('service-advisor');
    $booking = Booking::factory()->create();
    $message = ContactMessage::factory()->create();

    $this->actingAs($staff)->get('/admin/bookings')->assertOk();
    $this->actingAs($staff)->get("/admin/bookings/{$booking->id}")->assertOk();
    $this->actingAs($staff)->get('/admin/bookings/create')->assertOk();
    $this->actingAs($staff)->get('/admin/job-cards')->assertOk();
    $this->actingAs($staff)->get('/admin/messages')->assertOk();
    $this->actingAs($staff)->get("/admin/messages/{$message->id}/edit")->assertOk();
    $this->actingAs($staff)->get('/admin/products')->assertOk();

    $this->actingAs($staff)->delete("/admin/bookings/{$booking->id}")->assertForbidden();
    $this->actingAs($staff)->delete("/admin/messages/{$message->id}")->assertForbidden();
    $this->actingAs($staff)->get('/admin/users')->assertForbidden();
    $this->actingAs($staff)->get('/admin/roles')->assertForbidden();
    $this->actingAs($staff)->post('/admin/brands', ['slug' => 'x-brand', 'name' => 'X'])->assertForbidden();
});

test('support role can answer messages but cannot create job cards or products', function () {
    $staff = rbacStaff('support');
    $message = ContactMessage::factory()->create();

    $this->actingAs($staff)->get('/admin/messages')->assertOk();
    $this->actingAs($staff)->get('/admin/job-cards')->assertOk();
    $this->actingAs($staff)->get('/admin/products')->assertOk();

    $this->actingAs($staff)->get('/admin/job-cards/create')->assertForbidden();
    $this->actingAs($staff)->get('/admin/products/create')->assertForbidden();

    $this->actingAs($staff)->delete("/admin/messages/{$message->id}")->assertRedirect();
    expect(ContactMessage::query()->find($message->id))->toBeNull();

    $product = Product::query()->firstOrFail();
    $this->actingAs($staff)->delete("/admin/products/{$product->id}")->assertForbidden();
});

test('administrator can create update assign and delete custom roles', function () {
    $message = ContactMessage::factory()->create();
    $viewPermission = Permission::query()->where('slug', 'bookings.view')->firstOrFail();
    $updatePermission = Permission::query()->where('slug', 'bookings.update')->firstOrFail();

    $this->actingAs(rbacAdmin())
        ->post('/admin/roles', [
            'name' => 'Booking Viewer',
            'slug' => 'booking-viewer',
            'description' => 'Can only view and update bookings.',
            'permissions' => [$viewPermission->id],
        ])->assertRedirect(route('admin.roles.index'));

    $role = Role::query()->where('slug', 'booking-viewer')->firstOrFail();
    expect($role->permissions()->pluck('slug')->all())->toBe(['bookings.view']);

    $this->actingAs(rbacAdmin())
        ->get("/admin/roles/{$role->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/roles/edit')
            ->where('role.slug', 'booking-viewer')
            ->has('permissionGroups'));

    $this->actingAs(rbacAdmin())
        ->put("/admin/roles/{$role->id}", [
            'name' => 'Booking Coordinator',
            'slug' => 'booking-viewer',
            'description' => 'Can view and update bookings.',
            'permissions' => [$viewPermission->id, $updatePermission->id],
        ])->assertRedirect(route('admin.roles.index'));

    expect($role->fresh()->name)->toBe('Booking Coordinator')
        ->and($role->fresh()->permissions()->pluck('slug')->sort()->values()->all())
        ->toBe(['bookings.update', 'bookings.view']);

    // Assign the custom role to a new customer account.
    $this->actingAs(rbacAdmin())
        ->post('/admin/users', [
            'name' => 'Custom Staff',
            'email' => 'custom-staff@example.com',
            'phone' => '01912345678',
            'password' => 'Custom@12345',
            'password_confirmation' => 'Custom@12345',
            'roles' => [$role->id],
        ])->assertRedirect(route('admin.users.index'));

    $staff = User::query()->where('email', 'custom-staff@example.com')->firstOrFail();
    expect($staff->hasRole('booking-viewer'))->toBeTrue();

    $this->actingAs($staff)->get('/admin/bookings')->assertOk();
    $this->actingAs($staff)->put("/admin/messages/{$message->id}", [
        'name' => $message->name,
        'phone' => $message->phone,
        'car' => $message->car,
        'service' => $message->service,
        'status' => 'read',
    ])->assertForbidden();
    $this->actingAs($staff)->get('/admin/messages')->assertForbidden();

    // A role that is assigned to users cannot be deleted.
    $this->actingAs(rbacAdmin())
        ->delete("/admin/roles/{$role->id}")
        ->assertSessionHas('error');
    expect(Role::query()->find($role->id))->not->toBeNull();

    // Removing the role from the user immediately removes admin access.
    $this->actingAs(rbacAdmin())
        ->put("/admin/users/{$staff->id}", [
            'name' => $staff->name,
            'email' => $staff->email,
            'phone' => $staff->phone,
            'password' => '',
            'password_confirmation' => '',
            'roles' => [],
        ])->assertRedirect(route('admin.users.index'));

    $this->actingAs($staff->fresh())->get('/admin/bookings')->assertForbidden();

    $this->actingAs(rbacAdmin())
        ->delete("/admin/roles/{$role->id}")
        ->assertRedirect();

    expect(Role::query()->find($role->id))->toBeNull();
});

test('system and super admin roles are protected', function () {
    $superAdmin = rbacRole('super-admin');
    $firstPermission = Permission::query()->firstOrFail();

    $this->actingAs(rbacAdmin())
        ->post('/admin/roles', [
            'name' => 'Fake Super',
            'slug' => 'super-admin',
            'description' => null,
            'permissions' => [$firstPermission->id],
        ])->assertSessionHasErrors('slug');

    // Updating super admin keeps every permission even if fewer are submitted.
    $this->actingAs(rbacAdmin())
        ->put("/admin/roles/{$superAdmin->id}", [
            'name' => 'Super Admin',
            'slug' => 'changed-slug',
            'description' => 'Owners with unrestricted access.',
            'permissions' => [$firstPermission->id],
        ])->assertRedirect(route('admin.roles.index'));

    expect($superAdmin->fresh()->slug)->toBe('super-admin')
        ->and($superAdmin->fresh()->permissions()->count())->toBe(33);

    $this->actingAs(rbacAdmin())
        ->delete("/admin/roles/{$superAdmin->id}")
        ->assertSessionHas('error');

    expect(Role::query()->find($superAdmin->id))->not->toBeNull();
});

test('role changes immediately change what a user can access', function () {
    $customer = User::factory()->create([
        'email' => 'upgraded@example.com',
        'password' => 'Upgrade@12345',
    ]);

    $this->post('/admin/login', [
        'email' => 'upgraded@example.com',
        'password' => 'Upgrade@12345',
    ])->assertSessionHasErrors('email');
    $this->assertGuest();

    $this->actingAs($customer)->get('/admin/products')->assertForbidden();

    // Promote to catalog manager through the users module.
    $this->actingAs(rbacAdmin())
        ->put("/admin/users/{$customer->id}", [
            'name' => $customer->name,
            'email' => $customer->email,
            'phone' => $customer->phone,
            'password' => '',
            'password_confirmation' => '',
            'roles' => [rbacRole('catalog-manager')->id],
        ])->assertRedirect(route('admin.users.index'));

    $this->actingAs($customer->fresh())->get('/admin/products')->assertOk();
    $this->actingAs($customer->fresh())->get('/admin/roles')->assertForbidden();
});
