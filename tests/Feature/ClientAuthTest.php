<?php

use App\Models\Client;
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

    $this->assertAuthenticated('client');

    $client = Client::query()->where('email', 'new.client@example.com')->firstOrFail();

    expect($client->name)->toBe('Nusrat Jahan')
        ->and($client->phone)->toBe('01712345678')
        ->and($client->terms_accepted_at)->not->toBeNull()
        ->and(Hash::check('Secret123', $client->password))->toBeTrue();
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

    expect(Client::query()->count())->toBe(0);
    $this->assertGuest('client');
});

test('registration rejects an email that is already in use regardless of case', function () {
    Client::factory()->create(['email' => 'taken@example.com']);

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

    expect(Client::query()->count())->toBe(1);
    $this->assertGuest('client');
});

test('a client can sign in and reach the dashboard', function () {
    $user = Client::factory()->create([
        'email' => 'driver@example.com',
        'password' => 'Customer@123',
    ]);

    $this->post('/login', [
        'email' => 'DRIVER@example.com',
        'password' => 'Customer@123',
    ])->assertRedirect(route('client.dashboard'));

    $this->assertAuthenticatedAs($user, 'client');

    $this->get('/client')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('client/dashboard'));
});

test('invalid credentials are rejected', function () {
    Client::factory()->create([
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

    $this->assertGuest('client');
});

test('login redirects back to the intended client page', function () {
    $user = Client::factory()->create(['password' => 'Customer@123']);

    $this->get('/client/bookings')->assertRedirect('/login');

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'Customer@123',
    ])->assertRedirect('/client/bookings');

    $this->assertAuthenticatedAs($user, 'client');
});

test('guests are redirected from client pages and signed in users are redirected away from auth pages', function () {
    foreach (['/client', '/client/bookings', '/client/services', '/client/profile'] as $path) {
        $this->get($path)->assertRedirect('/login');
    }

    $user = Client::factory()->create();

    foreach (['/login', '/register', '/forgot-password', '/reset-password/fake-token'] as $path) {
        $this->actingAs($user, 'client')->get($path)->assertRedirect(route('client.dashboard'));
    }
});

test('a client can sign out', function () {
    $user = Client::factory()->create();

    $this->actingAs($user, 'client')
        ->post('/logout')
        ->assertRedirect(route('home'));

    $this->assertGuest('client');
});

test('a client cannot access the admin panel', function () {
    $user = Client::factory()->create();

    $this->actingAs($user, 'client')->get('/admin')->assertForbidden();
});

test('repeated failed login attempts are throttled', function () {
    $user = Client::factory()->create(['password' => 'Customer@123']);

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

    $this->assertGuest('client');
});
