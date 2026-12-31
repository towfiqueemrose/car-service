<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('a new client can register and is signed in', function () {
    $this->post('/register', [
        'name' => '  Nusrat Jahan  ',
        'phone' => '+880 1712-345678',
        'email' => ' New.Client@Example.com ',
        'password' => 'Secret123',
        'password_confirmation' => 'Secret123',
        'consent' => true,
        'is_admin' => true,
        'roles' => [1],
    ])->assertRedirect(route('client.dashboard'));

    $this->assertAuthenticated();

    $user = User::query()->where('email', 'new.client@example.com')->firstOrFail();

    expect($user->name)->toBe('Nusrat Jahan')
        ->and($user->phone)->toBe('01712345678')
        ->and($user->is_admin)->toBeFalse()
        ->and($user->terms_accepted_at)->not->toBeNull()
        ->and(Hash::check('Secret123', $user->password))->toBeTrue()
        ->and($user->roles()->count())->toBe(0);
});

test('registration validation rejects invalid details', function () {
    $this->from('/register')
        ->post('/register', [
            'name' => 'A',
            'phone' => '12345',
            'email' => 'not-an-email',
            'password' => 'short',
            'password_confirmation' => 'different',
            'consent' => false,
        ])
        ->assertRedirect('/register')
        ->assertSessionHasErrors(['name', 'phone', 'email', 'password', 'consent']);

    expect(User::query()->count())->toBe(0);
    $this->assertGuest();
});

test('registration rejects an email that is already in use regardless of case', function () {
    User::factory()->create(['email' => 'taken@example.com']);

    $this->from('/register')
        ->post('/register', [
            'name' => 'Another Driver',
            'phone' => '01712345678',
            'email' => 'TAKEN@example.com',
            'password' => 'Secret123',
            'password_confirmation' => 'Secret123',
            'consent' => true,
        ])
        ->assertRedirect('/register')
        ->assertSessionHasErrors('email');

    expect(User::query()->count())->toBe(1);
    $this->assertGuest();
});

test('a client can sign in and reach the dashboard', function () {
    $user = User::factory()->create([
        'email' => 'driver@example.com',
        'password' => 'Customer@123',
    ]);

    $this->post('/login', [
        'email' => 'DRIVER@example.com',
        'password' => 'Customer@123',
    ])->assertRedirect(route('client.dashboard'));

    $this->assertAuthenticatedAs($user);

    $this->get('/client')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('client/dashboard'));
});

test('invalid credentials are rejected', function () {
    User::factory()->create([
        'email' => 'driver@example.com',
        'password' => 'Customer@123',
    ]);

    $this->from('/login')
        ->post('/login', [
            'email' => 'driver@example.com',
            'password' => 'wrong-password',
        ])
        ->assertRedirect('/login')
        ->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('login redirects back to the intended client page', function () {
    $user = User::factory()->create(['password' => 'Customer@123']);

    $this->get('/client/bookings')->assertRedirect('/login');

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'Customer@123',
    ])->assertRedirect('/client/bookings');

    $this->assertAuthenticatedAs($user);
});

test('guests are redirected from client pages and signed in users are redirected away from auth pages', function () {
    foreach (['/client', '/client/bookings', '/client/services', '/client/profile'] as $path) {
        $this->get($path)->assertRedirect('/login');
    }

    $user = User::factory()->create();

    foreach (['/login', '/register', '/forgot-password', '/reset-password/fake-token'] as $path) {
        $this->actingAs($user)->get($path)->assertRedirect(route('client.dashboard'));
    }
});

test('a client can sign out', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->post('/logout')
        ->assertRedirect(route('home'));

    $this->assertGuest();
});

test('a client cannot access the admin panel', function () {
    $user = User::factory()->create();

    $this->actingAs($user)->get('/admin')->assertForbidden();
});

test('repeated failed login attempts are throttled', function () {
    $user = User::factory()->create(['password' => 'Customer@123']);

    for ($attempt = 0; $attempt < 5; $attempt++) {
        $this->post('/login', [
            'email' => $user->email,
            'password' => 'wrong-password',
        ])->assertSessionHasErrors('email');
    }

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'wrong-password',
    ])->assertStatus(429);

    $this->assertGuest();
});
