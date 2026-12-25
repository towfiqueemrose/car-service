<?php

use Inertia\Testing\AssertableInertia as Assert;

test('login page renders with the client portal auth experience', function () {
    $this->get('/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('login'));
});

test('register page renders with the client portal auth experience', function () {
    $this->get('/register')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('register'));
});
