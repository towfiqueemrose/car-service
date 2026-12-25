<?php

use Inertia\Testing\AssertableInertia as Assert;

test('track service page renders', function () {
    $this->get('/track-service')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('track-service'));
});

test('track service page accepts a job query parameter', function () {
    $this->get('/track-service?job=JC-2026-1042')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('track-service'));
});

test('client portal placeholder page renders', function () {
    $this->get('/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('login'));
});

test('estimate placeholder page receives the estimate id', function () {
    $this->get('/client/estimates/EST-8841')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/estimate')
            ->where('estimateId', 'EST-8841'));
});
