<?php

use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Password;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('forgot password and reset password pages render', function () {
    $this->get('/forgot-password')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('auth/forgot-password'));

    $this->get('/reset-password/fake-token?email=driver%40example.com')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('auth/reset-password')
            ->where('token', 'fake-token')
            ->where('email', 'driver@example.com'));
});

test('a password reset link is sent for a registered email', function () {
    Notification::fake();

    $user = User::factory()->create(['email' => 'driver@example.com']);

    $this->from('/forgot-password')
        ->post('/forgot-password', ['email' => 'DRIVER@example.com'])
        ->assertRedirect('/forgot-password')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'password-reset-link-sent');

    Notification::assertSentTo($user, ResetPassword::class);
});

test('an unknown email receives the same response without sending a notification', function () {
    Notification::fake();

    $this->from('/forgot-password')
        ->post('/forgot-password', ['email' => 'missing@example.com'])
        ->assertRedirect('/forgot-password')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'password-reset-link-sent');

    Notification::assertNothingSent();
});

test('a valid token resets the password', function () {
    Event::fake([PasswordReset::class]);

    $user = User::factory()->create([
        'email' => 'driver@example.com',
        'password' => 'OldPassword123',
    ]);
    $token = Password::broker()->createToken($user);

    $this->post('/reset-password', [
        'token' => $token,
        'email' => 'DRIVER@example.com',
        'password' => 'NewPassword123',
        'password_confirmation' => 'NewPassword123',
    ])->assertRedirect(route('login'))
        ->assertSessionHas('status', 'password-reset');

    $user->refresh();

    expect(Hash::check('NewPassword123', $user->password))->toBeTrue()
        ->and(Hash::check('OldPassword123', $user->password))->toBeFalse();

    Event::assertDispatched(PasswordReset::class);
});

test('an invalid token does not change the password', function () {
    $user = User::factory()->create([
        'email' => 'driver@example.com',
        'password' => 'OldPassword123',
    ]);

    $this->from('/reset-password/invalid-token')
        ->post('/reset-password', [
            'token' => 'invalid-token',
            'email' => 'driver@example.com',
            'password' => 'NewPassword123',
            'password_confirmation' => 'NewPassword123',
        ])
        ->assertRedirect('/reset-password/invalid-token')
        ->assertSessionHasErrors('email');

    expect(Hash::check('OldPassword123', $user->fresh()->password))->toBeTrue();
});

test('reset password validation rejects weak and mismatched passwords', function () {
    $user = User::factory()->create([
        'email' => 'driver@example.com',
        'password' => 'OldPassword123',
    ]);
    $token = Password::broker()->createToken($user);

    $this->from('/reset-password/'.$token)
        ->post('/reset-password', [
            'token' => $token,
            'email' => 'driver@example.com',
            'password' => 'short',
            'password_confirmation' => 'different',
        ])
        ->assertRedirect('/reset-password/'.$token)
        ->assertSessionHasErrors('password');

    expect(Hash::check('OldPassword123', $user->fresh()->password))->toBeTrue();
});
