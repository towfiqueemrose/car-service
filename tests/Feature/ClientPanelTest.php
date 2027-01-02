<?php

use App\Models\Booking;
use App\Models\Client;
use App\Models\JobCard;
use App\Models\JobCardService;
use App\Models\Service;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

test('guests are redirected from every client panel page', function () {
    foreach (['/client', '/client/bookings', '/client/services', '/client/profile'] as $path) {
        $this->get($path)->assertRedirect('/login');
    }
});

test('the dashboard shows only the signed in client data', function () {
    $client = Client::factory()->create(['name' => 'Rahim Uddin']);
    $other = Client::factory()->create();

    Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'title' => ['bn' => 'ইঞ্জিন অয়েল', 'en' => 'Engine Oil'],
    ]);

    $booking = Booking::factory()->for($client)->create([
        'preferred_date' => now()->addDays(2)->format('Y-m-d'),
        'status' => 'pending',
    ]);
    $jobCard = JobCard::factory()->for($booking)->create([
        'job_card_id' => 'JC-2026-1001',
        'status' => 'inspection',
        'check_in_at' => now()->subHour(),
        'eta' => now()->addHours(2),
        'status_updated_at' => now()->subMinutes(10),
    ]);
    JobCardService::factory()->for($jobCard)->create([
        'name' => ['bn' => 'ইঞ্জিন অয়েল', 'en' => 'Engine Oil'],
        'price' => 2500,
    ]);

    $otherBooking = Booking::factory()->for($other)->create([
        'preferred_date' => now()->addDay()->format('Y-m-d'),
    ]);
    JobCard::factory()->for($otherBooking)->create(['status' => 'work_in_progress']);

    $this->actingAs($client, 'client')
        ->get('/client')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/dashboard')
            ->where('stats.totalBookings', 1)
            ->where('stats.upcomingBookings', 1)
            ->where('stats.activeServices', 1)
            ->where('stats.completedServices', 0)
            ->where('upcomingBooking.id', $booking->id)
            ->where('upcomingBooking.reference', $booking->reference)
            ->where('activeJob.jobCardId', 'JC-2026-1001')
            ->where('activeJob.status', 'inspection')
            ->where('activeJob.totalCost', 2500)
            ->has('recentJobs', 1)
            ->where('recentJobs.0.jobCardId', 'JC-2026-1001')
            ->where('rebook.id', $booking->id));
});

test('bookings index only lists the clients own bookings and hides other records', function () {
    $client = Client::factory()->create();
    $other = Client::factory()->create();

    Service::factory()->create(['slug' => 'full-synthetic-engine-oil-change']);

    $ownBooking = Booking::factory()->for($client)->create();
    $ownJobCard = JobCard::factory()->for($ownBooking)->create([
        'job_card_id' => 'JC-2026-2001',
        'status' => 'checked_in',
    ]);
    $foreignBooking = Booking::factory()->for($other)->create();
    JobCard::factory()->for($foreignBooking)->create([
        'job_card_id' => 'JC-2026-2002',
    ]);
    Booking::factory()->create(); // guest booking without an owner

    $this->actingAs($client, 'client')
        ->get('/client/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/index')
            ->has('bookings.data', 1)
            ->where('bookings.data.0.id', $ownBooking->id)
            ->where('bookings.data.0.reference', $ownBooking->reference)
            ->where('bookings.data.0.jobCardId', 'JC-2026-2001'));

    $this->actingAs($client, 'client')
        ->get("/client/bookings/{$ownBooking->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/show')
            ->where('booking.id', $ownBooking->id)
            ->where('booking.reference', $ownBooking->reference)
            ->where('booking.jobCard.id', $ownJobCard->id)
            ->where('booking.jobCard.jobCardId', 'JC-2026-2001')
            ->missing('booking.adminNotes'));

    $this->actingAs($client, 'client')
        ->get("/client/bookings/{$foreignBooking->id}")
        ->assertNotFound();

    $this->actingAs($client, 'client')->get('/client/bookings/not-a-number')->assertNotFound();
});

test('service history only shows the clients own job cards with customer safe fields', function () {
    $client = Client::factory()->create();
    $other = Client::factory()->create();

    Service::factory()->create(['slug' => 'full-synthetic-engine-oil-change']);

    $ownBooking = Booking::factory()->for($client)->create();
    $ownJobCard = JobCard::factory()->for($ownBooking)->create([
        'job_card_id' => 'JC-2026-3001',
        'status' => 'work_in_progress',
        'notes' => 'Internal staff note',
    ]);
    JobCardService::factory()->for($ownJobCard)->create([
        'name' => ['bn' => 'ব্রেক সার্ভিস', 'en' => 'Brake service'],
        'price' => 3000,
    ]);

    $foreignBooking = Booking::factory()->for($other)->create();
    $foreignJobCard = JobCard::factory()->for($foreignBooking)->create([
        'job_card_id' => 'JC-2026-3002',
    ]);

    $this->actingAs($client, 'client')
        ->get('/client/services')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/services/index')
            ->has('jobs.data', 1)
            ->where('jobs.data.0.id', $ownJobCard->id)
            ->where('jobs.data.0.jobCardId', 'JC-2026-3001')
            ->where('jobs.data.0.totalCost', 3000));

    $this->actingAs($client, 'client')
        ->get("/client/services/{$ownJobCard->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/services/show')
            ->where('job.id', $ownJobCard->id)
            ->where('job.jobCardId', 'JC-2026-3001')
            ->where('job.bookingReference', $ownBooking->reference)
            ->where('job.services.0.price', 3000)
            ->where('job.totalCost', 3000)
            ->missing('job.notes'));

    $this->actingAs($client, 'client')
        ->get("/client/services/{$foreignJobCard->id}")
        ->assertNotFound();
});

test('a client can update their profile without changing staff privileges', function () {
    $client = Client::factory()->create([
        'name' => 'Old Name',
        'email' => 'client@example.com',
        'phone' => '01700000000',
    ]);
    Client::factory()->create(['email' => 'taken@example.com']);

    $this->actingAs($client, 'client')
        ->get('/client/profile')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/profile')
            ->where('profile.name', 'Old Name')
            ->where('profile.email', 'client@example.com'));

    $this->actingAs($client, 'client')
        ->from('/client/profile')
        ->put('/client/profile', [
            'name' => '  New Name  ',
            'email' => ' New.Email@Example.com ',
            'phone' => '+880 1812-345678',
            'is_admin' => true,
            'roles' => [1],
        ])
        ->assertRedirect('/client/profile')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'profile-updated');

    $client->refresh();

    expect($client->name)->toBe('New Name')
        ->and($client->email)->toBe('new.email@example.com')
        ->and($client->phone)->toBe('01812345678');

    $this->actingAs($client, 'client')
        ->from('/client/profile')
        ->put('/client/profile', [
            'name' => '',
            'email' => 'taken@example.com',
            'phone' => '12345',
        ])
        ->assertRedirect('/client/profile')
        ->assertSessionHasErrors(['name', 'email', 'phone']);
});

test('a client can change their password after confirming the current one', function () {
    $client = Client::factory()->create(['password' => 'OldPass123']);

    $this->actingAs($client, 'client')
        ->from('/client/profile')
        ->put('/client/profile/password', [
            'current_password' => 'WrongPass123',
            'password' => 'NewPass123',
            'password_confirmation' => 'NewPass123',
        ])
        ->assertRedirect('/client/profile')
        ->assertSessionHasErrors('current_password');

    expect(Hash::check('OldPass123', $client->fresh()->password))->toBeTrue();

    $this->actingAs($client, 'client')
        ->from('/client/profile')
        ->put('/client/profile/password', [
            'current_password' => 'OldPass123',
            'password' => 'short',
            'password_confirmation' => 'different',
        ])
        ->assertRedirect('/client/profile')
        ->assertSessionHasErrors('password');

    $this->actingAs($client, 'client')
        ->from('/client/profile')
        ->put('/client/profile/password', [
            'current_password' => 'OldPass123',
            'password' => 'NewPass123',
            'password_confirmation' => 'NewPass123',
        ])
        ->assertRedirect('/client/profile')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'password-updated');

    $client->refresh();

    expect(Hash::check('NewPass123', $client->password))->toBeTrue()
        ->and(Hash::check('OldPass123', $client->password))->toBeFalse();
});

test('only bookings made while signed in are linked to the client account', function () {
    $client = Client::factory()->create([
        'email' => 'driver@example.com',
        'phone' => '01712345678',
    ]);
    $other = Client::factory()->create();

    Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'is_active' => true,
    ]);

    $payload = [
        'name' => 'Guest Driver',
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
        ->assertRedirect('/book-appointment')
        ->assertSessionHas('booking');

    $guestBooking = Booking::query()->firstOrFail();

    expect($guestBooking->user_id)->toBeNull()
        ->and($guestBooking->email)->toBeNull();

    $this->actingAs($client, 'client')
        ->from('/book-appointment')
        ->post('/book-appointment', [
            ...$payload,
            'name' => 'Account Driver',
            'client_id' => $other->id,
            'email' => 'spoofed@example.com',
        ])
        ->assertRedirect('/book-appointment')
        ->assertSessionHas('booking');

    $ownedBooking = Booking::query()
        ->where('client_id', $client->id)
        ->firstOrFail();

    expect($ownedBooking->name)->toBe('Account Driver')
        ->and($ownedBooking->email)->toBe('driver@example.com')
        ->and($ownedBooking->jobCard)->not->toBeNull();

    $this->actingAs($client, 'client')
        ->get('/client/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/bookings/index')
            ->has('bookings.data', 1)
            ->where('bookings.data.0.reference', $ownedBooking->reference));
});

test('the booking form prefills account details and rebook values', function () {
    $client = Client::factory()->create([
        'name' => 'Rahim Uddin',
        'phone' => '01712345678',
    ]);

    Service::factory()->create(['slug' => 'full-synthetic-engine-oil-change']);

    $this->actingAs($client, 'client')
        ->get('/book-appointment?service=full-synthetic-engine-oil-change&vehicle_type=sedan&car=Toyota%20Corolla%202018')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('booking')
            ->where('selectedService', 'full-synthetic-engine-oil-change')
            ->where('selectedVehicle', 'sedan')
            ->where('prefill.name', 'Rahim Uddin')
            ->where('prefill.phone', '01712345678')
            ->where('prefill.car', 'Toyota Corolla 2018')
            ->where('prefill.email', $client->email)
            ->where('prefill.registration', ''));
});

test('a client can delete their own account from the profile page', function () {
    $client = Client::factory()->create([
        'password' => Hash::make('password123'),
    ]);

    $this->actingAs($client, 'client')
        ->delete(route('client.profile.destroy'), [
            'password' => 'password123',
        ])
        ->assertRedirect(route('home'));

    $this->assertGuest('client');
    $this->assertDatabaseMissing('clients', ['id' => $client->id]);
});

test('client account deletion requires the current password', function () {
    $client = Client::factory()->create([
        'password' => Hash::make('password123'),
    ]);

    $this->actingAs($client, 'client')
        ->from('/client/profile')
        ->delete(route('client.profile.destroy'), [
            'password' => 'wrong-password',
        ])
        ->assertRedirect('/client/profile')
        ->assertSessionHasErrors('password');

    $this->assertDatabaseHas('clients', ['id' => $client->id]);
});

test('deleting a client keeps booking and job card snapshots and keeps vehicles unlinked', function () {
    $client = Client::factory()->create([
        'name' => 'Snapshot Client',
        'email' => 'snapshot@example.com',
        'phone' => '01799999999',
    ]);

    $service = Service::factory()->create([
        'slug' => 'full-synthetic-engine-oil-change',
        'title' => ['en' => 'Oil Change', 'bn' => 'Oil Change'],
    ]);

    $vehicle = Vehicle::query()->create([
        'client_id' => $client->id,
        'registration' => 'DHAKA-METRO GA 55-6677',
        'registration_key' => Vehicle::registrationKey('DHAKA-METRO GA 55-6677'),
        'car' => 'Toyota Axio 2017',
        'vehicle_type' => 'sedan',
    ]);

    $booking = Booking::factory()->for($client)->create([
        'vehicle_id' => $vehicle->id,
        'name' => 'Snapshot Client',
        'phone' => '01799999999',
        'email' => 'snapshot@example.com',
        'car' => 'Toyota Axio 2017',
        'registration' => 'DHAKA-METRO GA 55-6677',
        'service_slug' => $service->slug,
        'service_title' => $service->title,
        'status' => 'pending',
    ]);

    $jobCard = JobCard::factory()->for($booking)->create([
        'customer_name' => 'Snapshot Client',
        'phone' => '01799999999',
        'registration' => 'DHAKA-METRO GA 55-6677',
    ]);

    $client->delete();

    $booking->refresh();
    $jobCard->refresh();
    $vehicle->refresh();

    expect($booking->exists)->toBeTrue()
        ->and($booking->client_id)->toBeNull()
        ->and($booking->name)->toBe('Snapshot Client')
        ->and($booking->phone)->toBe('01799999999')
        ->and($booking->email)->toBe('snapshot@example.com')
        ->and($booking->registration)->toBe('DHAKA-METRO GA 55-6677');

    expect($jobCard->exists)->toBeTrue()
        ->and($jobCard->customer_name)->toBe('Snapshot Client')
        ->and($jobCard->phone)->toBe('01799999999')
        ->and($jobCard->registration)->toBe('DHAKA-METRO GA 55-6677');

    expect($vehicle->exists)->toBeTrue()
        ->and($vehicle->client_id)->toBeNull();
});
