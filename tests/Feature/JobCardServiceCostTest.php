<?php

use App\Models\Booking;
use App\Models\Category;
use App\Models\JobCard;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function jobCardCostAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

test('booking creates a job card with the linked service and vehicle price', function () {
    $payload = [
        'name' => 'Tanvir Ahmed',
        'phone' => '01712345678',
        'car' => 'Toyota Corolla 2018',
        'service' => 'full-synthetic-engine-oil-change',
        'vehicleType' => 'sedan',
        'date' => now()->addDay()->format('Y-m-d'),
        'slot' => '10:00 AM – 12:00 PM',
        'notes' => 'First visit',
    ];

    $this->from('/book-appointment')
        ->post('/book-appointment', $payload)
        ->assertRedirect('/book-appointment');

    $booking = Booking::query()->firstOrFail();
    $jobCard = JobCard::query()
        ->with('services')
        ->where('booking_id', $booking->id)
        ->firstOrFail();
    $service = Service::query()->where('slug', 'full-synthetic-engine-oil-change')->firstOrFail();

    expect($jobCard->services)->toHaveCount(1);

    $line = $jobCard->services->first();

    expect($line->service_id)->toBe($service->id)
        ->and($line->price)->toBe(3900)
        ->and($line->vehicle_type)->toBe('sedan')
        ->and($line->name['en'])->toBe('Full Synthetic Engine Oil Change');
});

test('job card service price falls back to price from when no vehicle pricing row exists', function () {
    $booking = Booking::factory()->create([
        'service_slug' => 'full-synthetic-engine-oil-change',
        'vehicle_type' => 'hatchback',
    ]);

    $jobCard = JobCard::createForBooking($booking);
    $line = $jobCard->services()->firstOrFail();

    expect($line->price)->toBe(3900)
        ->and($line->vehicle_type)->toBe('hatchback');
});

test('admin job card pages expose services and total cost', function () {
    $booking = Booking::factory()->create([
        'service_slug' => 'ac-repair',
        'vehicle_type' => 'suv',
    ]);
    $jobCard = JobCard::createForBooking($booking);
    $admin = jobCardCostAdmin();

    $this->actingAs($admin)
        ->get("/admin/job-cards/{$jobCard->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/job-cards/show')
            ->where('jobCard.totalCost', 2400)
            ->has('jobCard.services', 1)
            ->where('jobCard.services.0.name.en', 'Car AC Repair & Gas Refill')
            ->where('jobCard.services.0.price', 2400)
            ->where('jobCard.services.0.vehicleType', 'suv'));

    $this->actingAs($admin)
        ->get("/admin/job-cards/{$jobCard->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/job-cards/edit')
            ->where('bookingVehicleType', 'suv')
            ->where('jobCard.totalCost', 2400)
            ->has('jobCard.services', 1)
            ->has('serviceOptions', 8)
            ->has('serviceCategories'));
});

test('administrator can add edit and remove services on a job card', function () {
    $booking = Booking::factory()->create([
        'service_slug' => 'full-synthetic-engine-oil-change',
        'vehicle_type' => 'sedan',
    ]);
    $jobCard = JobCard::createForBooking($booking);
    $admin = jobCardCostAdmin();
    $extraService = Service::query()->where('slug', 'ac-repair')->firstOrFail();

    $payload = $jobCard->fresh()->load('services')->toAdminArray();
    unset($payload['id']);
    $payload['registration'] = 'DHAKA METRO-GA-11-2345';
    $payload['services'] = [
        [
            'serviceId' => $extraService->id,
            'name' => $extraService->title,
            'price' => 2500,
            'vehicleType' => 'sedan',
        ],
        [
            'serviceId' => null,
            'name' => ['bn' => 'কাস্টম কাজ', 'en' => 'Custom work'],
            'price' => 500,
            'vehicleType' => 'sedan',
        ],
    ];

    $this->actingAs($admin)
        ->put("/admin/job-cards/{$jobCard->id}", $payload)
        ->assertRedirect(route('admin.job-cards.index'));

    $jobCard->refresh()->load('services');

    expect($jobCard->services)->toHaveCount(2)
        ->and($jobCard->services->sum('price'))->toBe(3000)
        ->and($jobCard->toAdminArray()['totalCost'])->toBe(3000);

    $removePayload = $jobCard->fresh()->load('services')->toAdminArray();
    unset($removePayload['id']);
    $removePayload['registration'] = 'DHAKA METRO-GA-11-2345';
    $removePayload['services'] = [];

    $this->actingAs($admin)
        ->put("/admin/job-cards/{$jobCard->id}", $removePayload)
        ->assertRedirect(route('admin.job-cards.index'));

    expect($jobCard->fresh()->services()->count())->toBe(0);
});

test('administrator can quickly create a service from the job card flow', function () {
    $admin = jobCardCostAdmin();
    $category = Category::query()->where('type', 'service')->firstOrFail();

    $this->actingAs($admin)
        ->postJson('/admin/services/quick', [
            'title' => ['bn' => 'নতুন টেস্ট সার্ভিস', 'en' => 'Quick Test Service'],
            'categoryId' => $category->id,
            'price' => 2750,
            'vehicleType' => 'suv',
        ])
        ->assertCreated()
        ->assertJsonPath('service.title.en', 'Quick Test Service')
        ->assertJsonPath('service.priceFrom', 2750)
        ->assertJsonPath('service.prices.suv', 2750);

    $service = Service::query()->where('slug', 'quick-test-service')->firstOrFail();

    expect($service->category_id)->toBe($category->id)
        ->and($service->price_from)->toBe(2750)
        ->and($service->pricing_by_vehicle[0]['id'])->toBe('suv')
        ->and($service->pricing_by_vehicle[0]['price'])->toBe(2750)
        ->and($service->is_active)->toBeTrue();

    $this->actingAs($admin)
        ->postJson('/admin/services/quick', [
            'title' => ['bn' => '', 'en' => ''],
            'categoryId' => $category->id,
            'price' => -100,
        ])
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['title', 'price']);
});
