<?php

use App\Models\Booking;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function pricingAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

function pricingServicePayload(Service $service, array $rows): array
{
    $payload = $service->toAdminArray();
    unset($payload['id']);
    $payload['pricingByVehicle'] = $rows;

    return $payload;
}

test('admin can add and remove vehicle pricing tiers and the site uses them', function () {
    $service = Service::query()->where('slug', 'full-synthetic-engine-oil-change')->firstOrFail();
    $rows = $service->pricing_by_vehicle;

    // Remove microbus and add a custom pickup tier with a blank key (auto-generated).
    $rows = array_values(array_filter($rows, fn (array $row): bool => $row['id'] !== 'microbus'));
    $rows[] = [
        'id' => '',
        'label' => ['bn' => 'পিকআপ', 'en' => 'Pickup'],
        'examples' => ['bn' => 'Hilux, Ranger', 'en' => 'Hilux, Ranger'],
        'price' => 6200,
    ];

    $this->actingAs(pricingAdmin())
        ->put("/admin/services/{$service->id}", pricingServicePayload($service, $rows))
        ->assertRedirect(route('admin.services.index'));

    $fresh = $service->fresh();
    expect(array_column($fresh->pricing_by_vehicle, 'id'))
        ->toBe(['sedan', 'suv', 'pickup'])
        ->and($fresh->pricing_by_vehicle[2]['price'])->toBe(6200);

    // Public service detail exposes the new tiers.
    $this->get("/services/{$service->slug}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('services/show')
            ->has('service.pricingByVehicle', 3)
            ->where('service.pricingByVehicle.2.id', 'pickup')
            ->where('service.pricingByVehicle.2.label.en', 'Pickup'));

    // Booking pre-selects the custom vehicle tier from the query string.
    $this->get("/book-appointment?service={$service->slug}&vehicle_type=pickup")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('booking')
            ->where('selectedVehicle', 'pickup'));

    // Public booking stores the custom tier.
    $bookingPayload = [
        'name' => 'Pickup Owner',
        'phone' => '01712345678',
        'car' => 'Toyota Hilux 2020',
        'registration' => 'DHAKA METRO-GA 11-1111',
        'service' => $service->slug,
        'vehicleType' => 'pickup',
        'date' => now()->addDay()->format('Y-m-d'),
        'slot' => '10:00 AM – 12:00 PM',
    ];

    $this->from('/book-appointment')
        ->post('/book-appointment', $bookingPayload)
        ->assertRedirect('/book-appointment')
        ->assertSessionHas('booking');

    expect(Booking::query()->where('service_slug', $service->slug)->firstOrFail()->vehicle_type)
        ->toBe('pickup');

    // A removed tier is no longer bookable.
    $this->from('/book-appointment')
        ->post('/book-appointment', [...$bookingPayload, 'vehicleType' => 'microbus'])
        ->assertSessionHasErrors('vehicleType');

    // Removing all invalid tiers must keep at least one tier.
    $this->actingAs(pricingAdmin())
        ->put("/admin/services/{$service->id}", pricingServicePayload($fresh, []))
        ->assertSessionHasErrors('pricingByVehicle');

    // Admin booking form picks up the new vehicle tier option.
    $this->actingAs(pricingAdmin())
        ->get('/admin/bookings/create')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/bookings/create')
            ->where('vehicleTypes', fn ($types) => collect($types)->contains('id', 'pickup')));

    $this->actingAs(pricingAdmin())
        ->post('/admin/bookings', [
            'name' => 'Admin Pickup Booking',
            'phone' => '01712345678',
            'email' => null,
            'car' => 'Toyota Hilux 2020',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'vehicleType' => 'pickup',
            'serviceSlug' => $service->slug,
            'preferredDate' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
            'notes' => null,
            'status' => 'pending',
            'adminNotes' => null,
        ])->assertRedirect(route('admin.bookings.index'));

    expect(Booking::query()->where('name', 'Admin Pickup Booking')->firstOrFail()->vehicle_type)
        ->toBe('pickup');
});

test('duplicate or blank vehicle keys are normalized safely', function () {
    $service = Service::query()->where('slug', 'full-synthetic-engine-oil-change')->firstOrFail();

    $rows = [
        [
            'id' => '',
            'label' => ['bn' => 'পিকআপ', 'en' => 'Pickup'],
            'examples' => ['bn' => '', 'en' => ''],
            'price' => 6000,
        ],
        [
            'id' => '',
            'label' => ['bn' => 'মাইক্রোট্রাক', 'en' => 'Pickup'],
            'examples' => ['bn' => '', 'en' => ''],
            'price' => 6500,
        ],
        [
            'id' => 'van',
            'label' => ['bn' => 'ভ্যান', 'en' => 'Van'],
            'examples' => ['bn' => '', 'en' => ''],
            'price' => 7000,
        ],
    ];

    $this->actingAs(pricingAdmin())
        ->put("/admin/services/{$service->id}", pricingServicePayload($service, $rows))
        ->assertRedirect(route('admin.services.index'));

    expect(array_column($service->fresh()->pricing_by_vehicle, 'id'))
        ->toBe(['pickup', 'pickup-2', 'van']);
});
