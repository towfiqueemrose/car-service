<?php

use App\Models\JobCard;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('track service page renders', function () {
    $this->get('/track-service')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('track-service'));
});

test('legacy track service links redirect to query parameters', function () {
    $this->get('/track-service?job=JC-2026-1042')
        ->assertRedirect('/track-service?jc=JC-2026-1042');

    $this->get('/track-service/JC-2026-1042')
        ->assertRedirect('/track-service?jc=JC-2026-1042');

    $this->get('/track-service/JC-2026-1042/01712345678')
        ->assertRedirect('/track-service?jc=JC-2026-1042&c=01712345678');
});

test('track service page prefills job card from the jc query parameter', function () {
    JobCard::query()->create([
        'job_card_id' => 'JC-2026-1042',
        'customer_name' => 'Test Driver',
        'phone' => '01712345678',
        'registration' => 'DHAKA METRO-GA-11-2345',
        'vehicle_brand' => 'Toyota',
        'vehicle_model' => 'Corolla 2018',
        'vehicle_year' => 2018,
        'status' => 'waiting_approval',
        'stage_timestamps' => [
            'checked_in' => now()->subHour()->toIso8601String(),
        ],
        'check_in_at' => now()->subHour(),
        'eta' => now()->addHours(2),
        'status_updated_at' => now()->subMinutes(30),
        'advisor_name' => ['bn' => 'অ্যাডভাইজার', 'en' => 'Advisor'],
        'advisor_role' => ['bn' => 'সার্ভিস', 'en' => 'Service'],
        'tasks' => [],
    ]);

    $this->get('/track-service?jc=JC-2026-1042')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('track-service')
            ->where('initialJobCardId', 'JC-2026-1042'));
});

test('dedicated job tracking page renders from jc and c query parameters', function () {
    JobCard::query()->create([
        'job_card_id' => 'JC-2026-1042',
        'customer_name' => 'Test Driver',
        'phone' => '01712345678',
        'registration' => 'DHAKA METRO-GA-11-2345',
        'vehicle_brand' => 'Toyota',
        'vehicle_model' => 'Corolla 2018',
        'vehicle_year' => 2018,
        'status' => 'waiting_approval',
        'stage_timestamps' => [
            'checked_in' => now()->subHour()->toIso8601String(),
            'inspection' => now()->subMinutes(45)->toIso8601String(),
            'waiting_approval' => now()->subMinutes(30)->toIso8601String(),
        ],
        'check_in_at' => now()->subHour(),
        'eta' => now()->addHours(2),
        'status_updated_at' => now()->subMinutes(30),
        'advisor_name' => ['bn' => 'অ্যাডভাইজার', 'en' => 'Advisor'],
        'advisor_role' => ['bn' => 'সার্ভিস', 'en' => 'Service'],
        'tasks' => [],
    ]);

    $this->get('/track-service?jc=JC-2026-1042&c=01712345678')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('track-service-job')
            ->where('jobCardId', 'JC-2026-1042')
            ->where('verification', '01712345678')
            ->where('job.jobCardId', 'JC-2026-1042')
            ->where('job.status', 'waiting_approval'));

    $this->get('/track-service?jc=JC-2026-1042&c=DHAKA-METRO-GA-11-2345')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('track-service-job')
            ->where('verification', 'DHAKA-METRO-GA-11-2345'));

    $this->get('/track-service?jc=JC-2026-1042&c=01999999999')->assertNotFound();
});

test('dedicated job tracking page rejects invalid and unknown ids', function () {
    $this->get('/track-service?jc=not-a-job&c=01712345678')->assertNotFound();
    $this->get('/track-service?jc=JC-2026-9999&c=01712345678')->assertNotFound();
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
