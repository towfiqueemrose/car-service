<?php

use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed(AdminUserSeeder::class);
});

function seededAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

test('guests are redirected to the admin login page', function () {
    $this->get('/admin')->assertRedirect('/admin/login');
    $this->get('/admin/products')->assertRedirect('/admin/login');
});

test('admin login page renders for guests', function () {
    $this->get('/admin/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/login'));
});

test('an administrator can sign in and reach the dashboard', function () {
    $this->post('/admin/login', [
        'email' => 'admin@gmail.com',
        'password' => 'password',
    ])->assertRedirect(route('admin.dashboard'));

    $this->assertAuthenticated();
    $this->get('/admin')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/dashboard'));
});

test('invalid admin credentials are rejected', function () {
    $this->post('/admin/login', [
        'email' => 'admin@gmail.com',
        'password' => 'wrong-password',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('regular customers cannot sign in to the admin area', function () {
    $customer = User::factory()->create(['password' => 'Customer@123']);

    $this->post('/admin/login', [
        'email' => $customer->email,
        'password' => 'Customer@123',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();

    $this->actingAs($customer)->get('/admin')->assertForbidden();
});

test('signed in administrators are redirected away from the login page', function () {
    $this->actingAs(seededAdmin())
        ->get('/admin/login')
        ->assertRedirect(route('admin.dashboard'));
});

test('an administrator can sign out', function () {
    $this->actingAs(seededAdmin())
        ->post('/admin/logout')
        ->assertRedirect(route('admin.login'));

    $this->assertGuest();
});
