<?php

use Inertia\Testing\AssertableInertia as Assert;

test('privacy policy page renders', function () {
    $this->get('/privacy-policy')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('privacy-policy'));
});

test('terms and conditions page renders', function () {
    $this->get('/terms-and-conditions')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('terms-and-conditions'));
});

test('legal routes resolve from their names', function () {
    expect(route('privacy', absolute: false))->toBe('/privacy-policy');
    expect(route('terms', absolute: false))->toBe('/terms-and-conditions');
});
