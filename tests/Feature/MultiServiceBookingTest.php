<?php

use App\Models\Booking;
use App\Models\Client;
use App\Models\JobCard;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: Service, 1: Service}
 */
function multiServiceBookingServices(): array
{
    $localized = fn (string $value): array => ['bn' => $value, 'en' => $value];

    $oil = Service::factory()->create([
        'slug' => 'oil-change',
        'title' => $localized('Oil Change'),
        'price_from' => 3000,
        'pricing_by_vehicle' => [
            ['id' => 'sedan', 'label' => $localized('Sedan'), 'examples' => $localized('Corolla'), 'price' => 3000],
            ['id' => 'suv', 'label' => $localized('SUV'), 'examples' => $localized('Harrier'), 'price' => 4000],
        ],
    ]);

    $brake = Service::factory()->create([
        'slug' => 'brake-service',
        'title' => $localized('Brake Service'),
        'price_from' => 2000,
        'pricing_by_vehicle' => [
            ['id' => 'sedan', 'label' => $localized('Sedan'), 'examples' => $localized('Corolla'), 'price' => 2000],
            ['id' => 'suv', 'label' => $localized('SUV'), 'examples' => $localized('Harrier'), 'price' => 2500],
        ],
    ]);

    return [$oil, $brake];
}

test('public booking can include multiple services and creates matching job card lines', function () {
    [$oil, $brake] = multiServiceBookingServices();

    $this->from('/book-appointment')
        ->post('/book-appointment', [
            'name' => 'Multi Service Driver',
            'phone' => '01712345678',
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'services' => [$oil->slug, $brake->slug],
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
            'notes' => 'Book both services together.',
        ])
        ->assertRedirect('/book-appointment')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('booking');

    $booking = Booking::query()->with(['serviceItems', 'jobCard.services'])->firstOrFail();
    $jobCard = $booking->jobCard;

    expect($booking->service_slug)->toBe($oil->slug)
        ->and($booking->serviceItems)->toHaveCount(2)
        ->and($booking->serviceItems->pluck('service_slug')->all())->toBe([$oil->slug, $brake->slug])
        ->and($booking->serviceItems->pluck('price')->all())->toBe([3000, 2000])
        ->and($jobCard)->not->toBeNull()
        ->and($jobCard->services)->toHaveCount(2)
        ->and($jobCard->services->pluck('price')->all())->toBe([3000, 2000])
        ->and($jobCard->tasks)->toHaveCount(2)
        ->and($jobCard->tasks[0]['name']['en'])->toBe('Oil Change')
        ->and($jobCard->tasks[1]['name']['en'])->toBe('Brake Service')
        ->and($jobCard->toAdminArray()['totalCost'])->toBe(5000)
        ->and(session('booking')['services'])->toHaveCount(2);
});

test('client booking can include multiple services and exposes totals and rebook selection', function () {
    [$oil, $brake] = multiServiceBookingServices();
    $client = Client::factory()->create();

    $this->actingAs($client, 'client')
        ->post('/client/bookings', [
            'name' => 'Account Driver',
            'phone' => '01712345678',
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'services' => [$oil->slug, $brake->slug],
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
        ])
        ->assertStatus(302)
        ->assertSessionHasNoErrors();

    $booking = Booking::query()->where('client_id', $client->id)->firstOrFail();
    $jobCard = JobCard::query()->where('booking_id', $booking->id)->firstOrFail();

    expect($booking->serviceItems()->count())->toBe(2)
        ->and($jobCard->services()->count())->toBe(2);

    $this->actingAs($client, 'client')
        ->get('/client/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/index')
            ->has('bookings.data.0.services', 2)
            ->where('bookings.data.0.serviceSlugs', [$oil->slug, $brake->slug])
            ->where('bookings.data.0.totalPrice', 5000));

    $this->actingAs($client, 'client')
        ->get("/client/bookings/{$booking->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/show')
            ->has('booking.services', 2)
            ->where('booking.services.0.slug', $oil->slug)
            ->where('booking.services.1.slug', $brake->slug)
            ->where('booking.totalPrice', 5000));

    $this->actingAs($client, 'client')
        ->get('/client/services')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/services/index')
            ->has('jobs.data.0.services', 2)
            ->where('jobs.data.0.totalCost', 5000));

    $this->actingAs($client, 'client')
        ->get("/client/services/{$jobCard->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/services/show')
            ->has('job.services', 2)
            ->where('job.serviceSlugs', [$oil->slug, $brake->slug])
            ->where('job.totalCost', 5000));

    $this->actingAs($client, 'client')
        ->get('/client/bookings/create?services[]='.$oil->slug.'&services[]='.$brake->slug.'&vehicle_type=sedan')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/create')
            ->where('selectedService', $oil->slug)
            ->has('selectedServices', 2)
            ->where('selectedServices.0', $oil->slug)
            ->where('selectedServices.1', $brake->slug)
            ->where('selectedVehicle', 'sedan'));
});

test('admin can create and view a booking with multiple services', function () {
    [$oil, $brake] = multiServiceBookingServices();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post('/admin/bookings', [
            'name' => 'Admin Multi Booking',
            'phone' => '01712345678',
            'email' => null,
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'vehicleType' => 'sedan',
            'services' => [$oil->slug, $brake->slug],
            'preferredDate' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
            'notes' => null,
            'status' => 'pending',
            'adminNotes' => null,
        ])
        ->assertRedirect(route('admin.bookings.index'))
        ->assertSessionHasNoErrors();

    $booking = Booking::query()->where('name', 'Admin Multi Booking')->firstOrFail();

    expect($booking->service_slug)->toBe($oil->slug)
        ->and($booking->serviceItems()->count())->toBe(2)
        ->and(JobCard::query()->where('booking_id', $booking->id)->firstOrFail()->services()->count())->toBe(2);

    $this->actingAs($admin)
        ->get('/admin/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/bookings/index')
            ->has('bookings.data', 1)
            ->has('bookings.data.0.services', 2)
            ->where('bookings.data.0.totalPrice', 5000));

    $this->actingAs($admin)
        ->get("/admin/bookings/{$booking->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/bookings/show')
            ->has('booking.services', 2)
            ->where('booking.services.0.slug', $oil->slug)
            ->where('booking.services.1.slug', $brake->slug)
            ->where('booking.totalPrice', 5000)
            ->where('booking.servicePrice', 5000));
});

test('services with different vehicle types can be combined using price fallback', function () {
    $localized = fn (string $value): array => ['bn' => $value, 'en' => $value];

    $sedanOnly = Service::factory()->create([
        'slug' => 'sedan-only-service',
        'is_active' => true,
        'price_from' => 3000,
        'pricing_by_vehicle' => [
            ['id' => 'sedan', 'label' => $localized('Sedan'), 'examples' => $localized('Corolla'), 'price' => 3000],
        ],
    ]);

    $suvOnly = Service::factory()->create([
        'slug' => 'suv-only-service',
        'is_active' => true,
        'price_from' => 4000,
        'pricing_by_vehicle' => [
            ['id' => 'suv', 'label' => $localized('SUV'), 'examples' => $localized('Harrier'), 'price' => 4000],
        ],
    ]);

    $client = Client::factory()->create();

    $this->actingAs($client, 'client')
        ->post('/client/bookings', [
            'name' => 'Account Driver',
            'phone' => '01712345678',
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'services' => [$sedanOnly->slug, $suvOnly->slug],
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
        ])
        ->assertStatus(302)
        ->assertSessionHasNoErrors();

    $booking = Booking::query()->with(['serviceItems', 'jobCard.services'])->firstOrFail();

    expect($booking->serviceItems)->toHaveCount(2)
        ->and($booking->serviceItems->pluck('price')->all())->toBe([3000, 4000])
        ->and($booking->jobCard?->services)->toHaveCount(2)
        ->and($booking->jobCard?->services->pluck('price')->all())->toBe([3000, 4000])
        ->and($booking->toAdminArray()['totalPrice'])->toBe(7000);
});

test('duplicate and inactive services are rejected for multi-service bookings', function () {
    [$oil] = multiServiceBookingServices();
    $inactive = Service::factory()->create([
        'slug' => 'inactive-service',
        'is_active' => false,
    ]);
    $client = Client::factory()->create();

    $this->actingAs($client, 'client')
        ->from('/client/bookings/create')
        ->post('/client/bookings', [
            'name' => 'Account Driver',
            'phone' => '01712345678',
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'services' => [$oil->slug, $oil->slug],
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
        ])
        ->assertRedirect('/client/bookings/create')
        ->assertSessionHasErrors('services.1');

    $this->actingAs($client, 'client')
        ->from('/client/bookings/create')
        ->post('/client/bookings', [
            'name' => 'Account Driver',
            'phone' => '01712345678',
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'services' => [$oil->slug, $inactive->slug],
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
        ])
        ->assertRedirect('/client/bookings/create')
        ->assertSessionHasErrors('services.1');

    expect(Booking::query()->count())->toBe(0);
});

test('legacy single service bookings still create a service item', function () {
    [$oil] = multiServiceBookingServices();

    $this->from('/book-appointment')
        ->post('/book-appointment', [
            'name' => 'Legacy Driver',
            'phone' => '01712345678',
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA 11-1111',
            'service' => $oil->slug,
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
        ])
        ->assertRedirect('/book-appointment')
        ->assertSessionHasNoErrors();

    $booking = Booking::query()->with('serviceItems')->firstOrFail();

    expect($booking->service_slug)->toBe($oil->slug)
        ->and($booking->serviceItems)->toHaveCount(1)
        ->and($booking->serviceItems->first()->price)->toBe(3000);
});
