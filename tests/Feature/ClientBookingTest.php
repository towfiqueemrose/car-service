<?php

use App\Models\Booking;
use App\Models\Client;
use App\Models\JobCard;
use App\Models\Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('guests cannot open or submit the client booking page', function () {
    $this->get('/client/bookings/create')->assertRedirect('/login');
    $this->post('/client/bookings', [])->assertRedirect('/login');
});

test('the client booking page prefills account and rebook details', function () {
    $user = Client::factory()->create([
        'name' => 'Tanvir Ahmed',
        'email' => 'tanvir@example.com',
        'phone' => '01712345678',
    ]);

    Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'is_active' => true,
    ]);

    $this->actingAs($user, 'client')
        ->get('/client/bookings/create?service=full-synthetic-engine-oil-change&vehicle_type=suv&car=Toyota%20Harrier%202020')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/create')
            ->where('selectedService', 'full-synthetic-engine-oil-change')
            ->where('selectedVehicle', 'suv')
            ->where('prefill.name', 'Tanvir Ahmed')
            ->where('prefill.phone', '01712345678')
            ->where('prefill.email', 'tanvir@example.com')
            ->where('prefill.car', 'Toyota Harrier 2020')
            ->has('services', 1));

    $this->actingAs($user, 'client')
        ->get('/client/bookings/create?service=unknown&vehicle_type=truck')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/create')
            ->where('selectedService', '')
            ->where('selectedVehicle', 'sedan'));
});

test('a client can create a booking from the client panel', function () {
    $client = Client::factory()->create([
        'email' => 'driver@example.com',
        'phone' => '01712345678',
    ]);
    $other = Client::factory()->create();

    Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'is_active' => true,
    ]);

    $response = $this->actingAs($client, 'client')->post('/client/bookings', [
        'name' => '  Account Driver  ',
        'phone' => '+880 1812-345678',
        'car' => '  Toyota Corolla 2018  ',
        'service' => 'full-synthetic-engine-oil-change',
        'vehicleType' => 'sedan',
        'date' => now()->addDay()->format('Y-m-d'),
        'slot' => '10:00 AM – 12:00 PM',
        'notes' => '  Please check the brakes too.  ',
        'client_id' => $other->id,
        'email' => 'spoofed@example.com',
    ]);

    $booking = Booking::query()->where('client_id', $client->id)->firstOrFail();

    $response
        ->assertRedirect(route('client.bookings.show', $booking))
        ->assertSessionHas('status', 'booking-created');

    expect($booking->name)->toBe('Account Driver')
        ->and($booking->phone)->toBe('01812345678')
        ->and($booking->email)->toBe('driver@example.com')
        ->and($booking->car)->toBe('Toyota Corolla 2018')
        ->and($booking->service_slug)->toBe('full-synthetic-engine-oil-change')
        ->and($booking->vehicle_type)->toBe('sedan')
        ->and($booking->notes)->toBe('Please check the brakes too.')
        ->and($booking->status)->toBe('pending')
        ->and($booking->reference)->toStartWith('CV-')
        ->and($booking->jobCard)->not->toBeNull()
        ->and(JobCard::query()->where('booking_id', $booking->id)->count())->toBe(1);

    $this->actingAs($client, 'client')
        ->get(route('client.bookings.show', $booking))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/show')
            ->where('booking.id', $booking->id)
            ->where('booking.reference', $booking->reference)
            ->where('booking.phone', '01812345678'));
});

test('the client booking form validates its input', function () {
    $client = Client::factory()->create();
    Client::factory()->create();

    Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'is_active' => true,
    ]);

    $this->actingAs($client, 'client')
        ->from('/client/bookings/create')
        ->post('/client/bookings', [
            'name' => 'A',
            'phone' => '12345',
            'car' => '',
            'service' => 'does-not-exist',
            'vehicleType' => 'truck',
            'date' => now()->subDay()->format('Y-m-d'),
            'slot' => '',
            'notes' => str_repeat('a', 1501),
        ])
        ->assertRedirect('/client/bookings/create')
        ->assertSessionHasErrors(['name', 'phone', 'car', 'service', 'vehicleType', 'date', 'slot', 'notes']);

    expect(Booking::query()->count())->toBe(0);
});

test('the vehicle type must belong to the selected service', function () {
    $client = Client::factory()->create();

    Service::factory()->create([
        'slug' => 'oil-change-sedan-only',
        'is_active' => true,
        'pricing_by_vehicle' => [
            [
                'id' => 'sedan',
                'label' => ['bn' => 'সেডান', 'en' => 'Sedan'],
                'examples' => ['bn' => 'করোলা', 'en' => 'Corolla'],
                'price' => 3500,
            ],
        ],
    ]);

    $this->actingAs($client, 'client')
        ->from('/client/bookings/create')
        ->post('/client/bookings', [
            'name' => 'Account Driver',
            'phone' => '01712345678',
            'car' => 'Toyota Corolla 2018',
            'service' => 'oil-change-sedan-only',
            'vehicleType' => 'suv',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
        ])
        ->assertRedirect('/client/bookings/create')
        ->assertSessionHasErrors('vehicleType');

    expect(Booking::query()->count())->toBe(0);
});

test('a client can select a saved vehicle when creating a booking', function () {
    $client = Client::factory()->create([
        'phone' => '01712345678',
    ]);

    Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'is_active' => true,
    ]);

    $vehicle = $client->vehicles()->create([
        'registration' => 'DHAKA METRO-GA-11-2345',
        'registration_key' => 'DHAKAMETROGA112345',
        'car' => 'Toyota Corolla 2018',
        'vehicle_type' => 'sedan',
    ]);

    $this->actingAs($client, 'client')
        ->get('/client/bookings/create')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/create')
            ->has('vehicles', 1)
            ->where('vehicles.0.id', $vehicle->id)
            ->where('vehicles.0.registration', 'DHAKA METRO-GA-11-2345')
            ->where('vehicles.0.car', 'Toyota Corolla 2018')
            ->where('vehicles.0.vehicleType', 'sedan'));

    $this->actingAs($client, 'client')
        ->post('/client/bookings', [
            'name' => 'Account Driver',
            'phone' => '01712345678',
            'vehicleId' => $vehicle->id,
            'car' => 'Toyota Corolla 2018',
            'service' => 'full-synthetic-engine-oil-change',
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
            'notes' => 'Booking from saved vehicle.',
        ])
        ->assertStatus(302)
        ->assertSessionHasNoErrors();

    $booking = Booking::query()->with('jobCard')->firstOrFail();

    expect($booking->vehicle_id)->toBe($vehicle->id)
        ->and($booking->client_id)->toBe($client->id)
        ->and($booking->car)->toBe('Toyota Corolla 2018')
        ->and($booking->jobCard?->registration)->toBe('DHAKA METRO-GA-11-2345');
});

test('a client cannot book using another clients saved vehicle', function () {
    $client = Client::factory()->create();
    $other = Client::factory()->create();

    Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'is_active' => true,
    ]);

    $otherVehicle = $other->vehicles()->create([
        'registration' => 'DHAKA METRO-GA-11-0000',
        'registration_key' => 'DHAKAMETROGA110000',
        'car' => 'Toyota Axio 2017',
        'vehicle_type' => 'sedan',
    ]);

    $this->actingAs($client, 'client')
        ->from('/client/bookings/create')
        ->post('/client/bookings', [
            'name' => 'Account Driver',
            'phone' => '01712345678',
            'vehicleId' => $otherVehicle->id,
            'car' => 'Toyota Axio 2017',
            'service' => 'full-synthetic-engine-oil-change',
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
        ])
        ->assertRedirect('/client/bookings/create')
        ->assertSessionHasErrors('vehicleId');

    expect(Booking::query()->count())->toBe(0);
});
