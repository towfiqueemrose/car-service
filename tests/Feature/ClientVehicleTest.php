<?php

use App\Models\Client;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('guests cannot manage client vehicles', function () {
    $this->get('/client/vehicles')->assertRedirect('/login');
    $this->post('/client/vehicles', [
        'registration' => 'DHAKA METRO-GA-11-2345',
        'car' => 'Toyota Corolla 2018',
        'vehicle_type' => 'sedan',
    ])->assertRedirect('/login');
});

test('a client can add a vehicle and see it in their garage', function () {
    $user = Client::factory()->create();

    $this->actingAs($user, 'client')
        ->post('/client/vehicles', [
            'registration' => '  dhaka metro-ga 11 2345  ',
            'car' => '  Toyota Corolla 2018  ',
            'vehicle_type' => 'sedan',
        ])
        ->assertRedirect(route('client.vehicles.index'))
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'vehicle-created');

    $vehicle = Vehicle::query()->firstOrFail();

    expect($vehicle->client_id)->toBe($user->id)
        ->and($vehicle->registration)->toBe('DHAKA METRO-GA 11 2345')
        ->and($vehicle->registration_key)->toBe('DHAKAMETROGA112345')
        ->and($vehicle->car)->toBe('Toyota Corolla 2018')
        ->and($vehicle->vehicle_type)->toBe('sedan');

    $this->actingAs($user, 'client')
        ->get('/client/vehicles')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/vehicles/index')
            ->has('vehicles', 1)
            ->where('vehicles.0.id', $vehicle->id)
            ->where('vehicles.0.registration', 'DHAKA METRO-GA 11 2345')
            ->where('vehicles.0.car', 'Toyota Corolla 2018')
            ->where('vehicles.0.vehicleType', 'sedan'));
});

test('the same registration cannot be added twice by one client but can be used by another client', function () {
    $user = Client::factory()->create();
    $other = Client::factory()->create();

    $this->actingAs($user, 'client')->post('/client/vehicles', [
        'registration' => 'DHAKA METRO-GA-11-2345',
        'car' => 'Toyota Corolla 2018',
        'vehicle_type' => 'sedan',
    ])->assertRedirect(route('client.vehicles.index'));

    $this->actingAs($user, 'client')
        ->from('/client/vehicles')
        ->post('/client/vehicles', [
            'registration' => 'dhaka metro ga 11 2345',
            'car' => 'Toyota Corolla 2018',
            'vehicle_type' => 'sedan',
        ])
        ->assertRedirect('/client/vehicles')
        ->assertSessionHasErrors('registration_key');

    expect(Vehicle::query()->where('client_id', $user->id)->count())->toBe(1);

    $this->actingAs($other, 'client')
        ->post('/client/vehicles', [
            'registration' => 'DHAKA METRO-GA-11-2345',
            'car' => 'Toyota Corolla 2018',
            'vehicle_type' => 'sedan',
        ])
        ->assertRedirect(route('client.vehicles.index'))
        ->assertSessionHasNoErrors();

    expect(Vehicle::query()->count())->toBe(2);
});

test('vehicle validation rejects incomplete or invalid details', function () {
    $user = Client::factory()->create();

    $this->actingAs($user, 'client')
        ->from('/client/vehicles')
        ->post('/client/vehicles', [
            'registration' => 'AB',
            'car' => 'A',
            'vehicle_type' => 'truck',
        ])
        ->assertRedirect('/client/vehicles')
        ->assertSessionHasErrors(['registration', 'car', 'vehicle_type']);

    $this->actingAs($user, 'client')
        ->from('/client/vehicles')
        ->post('/client/vehicles', [
            'registration' => '----',
            'car' => 'Toyota Corolla 2018',
            'vehicle_type' => 'sedan',
        ])
        ->assertRedirect('/client/vehicles')
        ->assertSessionHasErrors(['registration', 'registration_key']);

    expect(Vehicle::query()->count())->toBe(0);
});

test('a client can update and delete only their own vehicles', function () {
    $user = Client::factory()->create();
    $other = Client::factory()->create();

    $vehicle = $user->vehicles()->create([
        'registration' => 'DHAKA METRO-GA-11-2345',
        'registration_key' => 'DHAKAMETROGA112345',
        'car' => 'Toyota Corolla 2018',
        'vehicle_type' => 'sedan',
    ]);
    $secondVehicle = $user->vehicles()->create([
        'registration' => 'DHAKA METRO-GA-11-9999',
        'registration_key' => 'DHAKAMETROGA119999',
        'car' => 'Honda Civic 2020',
        'vehicle_type' => 'sedan',
    ]);
    $otherVehicle = $other->vehicles()->create([
        'registration' => 'DHAKA METRO-GA-11-0000',
        'registration_key' => 'DHAKAMETROGA110000',
        'car' => 'Toyota Axio 2017',
        'vehicle_type' => 'sedan',
    ]);

    $this->actingAs($user, 'client')
        ->put("/client/vehicles/{$vehicle->id}", [
            'registration' => 'DHAKA METRO-GA-11-2345',
            'car' => 'Toyota Corolla 2019',
            'vehicle_type' => 'suv',
        ])
        ->assertRedirect(route('client.vehicles.index'))
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'vehicle-updated');

    expect($vehicle->fresh()->car)->toBe('Toyota Corolla 2019')
        ->and($vehicle->fresh()->vehicle_type)->toBe('suv');

    $this->actingAs($user, 'client')
        ->from('/client/vehicles')
        ->put("/client/vehicles/{$vehicle->id}", [
            'registration' => 'DHAKA METRO-GA-11-9999',
            'car' => 'Toyota Corolla 2019',
            'vehicle_type' => 'suv',
        ])
        ->assertRedirect('/client/vehicles')
        ->assertSessionHasErrors('registration_key');

    expect($vehicle->fresh()->registration)->toBe('DHAKA METRO-GA-11-2345');

    $this->actingAs($user, 'client')
        ->get('/client/vehicles')
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/vehicles/index')
            ->has('vehicles', 2)
            ->where('vehicles.0.id', $secondVehicle->id)
            ->where('vehicles.1.id', $vehicle->id));

    $this->actingAs($user, 'client')
        ->put("/client/vehicles/{$otherVehicle->id}", [
            'registration' => 'DHAKA METRO-GA-11-0000',
            'car' => 'Hacked',
            'vehicle_type' => 'sedan',
        ])
        ->assertNotFound();

    $this->actingAs($user, 'client')
        ->delete("/client/vehicles/{$otherVehicle->id}")
        ->assertNotFound();

    expect($otherVehicle->fresh())->not->toBeNull();

    $this->actingAs($user, 'client')
        ->delete("/client/vehicles/{$vehicle->id}")
        ->assertRedirect(route('client.vehicles.index'))
        ->assertSessionHas('status', 'vehicle-deleted');

    expect($vehicle->fresh())->toBeNull()
        ->and($secondVehicle->fresh())->not->toBeNull();
});
