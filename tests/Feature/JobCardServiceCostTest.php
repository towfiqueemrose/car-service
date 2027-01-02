<?php

use App\Models\Booking;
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
        'registration' => 'DHAKA METRO-GA 11-1111',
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
            ->has('serviceOptions', 8));
});

test('administrator can add edit and remove services on a job card', function () {
    $booking = Booking::factory()->create([
        'service_slug' => 'full-synthetic-engine-oil-change',
        'vehicle_type' => 'sedan',
    ]);
    $jobCard = JobCard::createForBooking($booking);
    $admin = jobCardCostAdmin();
    $extraService = Service::query()->where('slug', 'ac-repair')->firstOrFail();
    $serviceCount = Service::query()->count();

    $payload = $jobCard->fresh()->load('services')->toAdminArray();
    unset($payload['id']);
    $payload['registration'] = 'DHAKA METRO-GA-11-2345';
    $payload['checkInAt'] = now()->format('Y-m-d\\TH:i');
    $payload['eta'] = now()->addHours(2)->format('Y-m-d\\TH:i');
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
        ->and($jobCard->services->last()->service_id)->toBeNull()
        ->and(Service::query()->count())->toBe($serviceCount)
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

test('administrator can create a job card with a job-card-only service', function () {
    $admin = jobCardCostAdmin();
    $serviceCount = Service::query()->count();

    $this->actingAs($admin)
        ->post('/admin/job-cards', [
            'jobCardId' => 'JC-2026-9101',
            'customerName' => 'Custom Service Driver',
            'phone' => '01712345678',
            'registration' => 'DHAKA METRO-GA-99-0101',
            'vehicleBrand' => 'Toyota',
            'vehicleModel' => 'Corolla 2018',
            'vehicleYear' => 2018,
            'status' => 'checked_in',
            'checkInAt' => now()->format('Y-m-d\TH:i'),
            'eta' => now()->addHours(2)->format('Y-m-d\TH:i'),
            'advisorName' => ['bn' => 'সার্ভিস অ্যাডভাইজার', 'en' => 'Service Advisor'],
            'advisorRole' => ['bn' => 'সার্ভিস টিম', 'en' => 'Service Team'],
            'advisorPhone' => '01712345678',
            'estimateId' => null,
            'tasks' => [
                [
                    'id' => 'custom-task',
                    'name' => ['bn' => 'কাস্টম কাজ', 'en' => 'Custom task'],
                ],
            ],
            'services' => [
                [
                    'serviceId' => null,
                    'name' => ['bn' => 'জব কার্ড কাস্টম সার্ভিস', 'en' => 'Job-card-only service'],
                    'price' => 1750,
                    'vehicleType' => 'sedan',
                ],
            ],
            'notes' => 'This service must stay local to the job card.',
        ])
        ->assertRedirect(route('admin.job-cards.index'))
        ->assertSessionHasNoErrors();

    $jobCard = JobCard::query()
        ->where('job_card_id', 'JC-2026-9101')
        ->firstOrFail()
        ->load('services');

    expect($jobCard->services)->toHaveCount(1)
        ->and($jobCard->services->first()->service_id)->toBeNull()
        ->and($jobCard->services->first()->name['en'])->toBe('Job-card-only service')
        ->and($jobCard->services->first()->price)->toBe(1750)
        ->and($jobCard->services->first()->vehicle_type)->toBe('sedan')
        ->and(Service::query()->count())->toBe($serviceCount);
});
