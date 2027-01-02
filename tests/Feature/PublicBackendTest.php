<?php

use App\Models\Booking;
use App\Models\Client;
use App\Models\ContactMessage;
use App\Models\JobCard;
use App\Models\Product;
use App\Models\Vehicle;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

test('public booking form stores a booking and returns a reference', function () {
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
        ->assertRedirect('/book-appointment')
        ->assertSessionHas('booking');

    $booking = Booking::query()->firstOrFail();
    $jobCard = JobCard::query()->where('booking_id', $booking->id)->firstOrFail();
    $flash = session('booking');

    expect($booking->name)->toBe('Tanvir Ahmed')
        ->and($booking->phone)->toBe('01712345678')
        ->and($booking->service_slug)->toBe('full-synthetic-engine-oil-change')
        ->and($booking->status)->toBe('pending')
        ->and($booking->reference)->toStartWith('CV-')
        ->and($jobCard->job_card_id)->toMatch('/^JC-\d{4}-\d{4}$/')
        ->and($jobCard->customer_name)->toBe('Tanvir Ahmed')
        ->and($jobCard->phone)->toBe('01712345678')
        ->and($jobCard->status)->toBe('scheduled')
        ->and($flash['jobCardId'])->toBe($jobCard->job_card_id)
        ->and($flash['phone'])->toBe('01712345678');

    $this->postJson('/track-service/lookup', [
        'job_card_id' => $jobCard->job_card_id,
        'verification' => '01712345678',
    ])
        ->assertOk()
        ->assertJsonPath('ok', true)
        ->assertJsonPath('job.jobCardId', $jobCard->job_card_id)
        ->assertJsonPath('job.maskedPhone', '017****5678');

    $this->postJson('/track-service/lookup', [
        'job_card_id' => $jobCard->job_card_id,
        'verification' => '----',
    ])
        ->assertOk()
        ->assertJsonPath('ok', false);
});

test('booking validation rejects invalid phone and inactive services', function () {
    $payload = [
        'name' => 'Tanvir Ahmed',
        'phone' => '12345',
        'car' => 'Toyota Corolla 2018',
        'registration' => 'DHAKA METRO-GA 11-1111',
        'service' => 'does-not-exist',
        'vehicleType' => 'truck',
        'date' => now()->subDay()->format('Y-m-d'),
        'slot' => '',
    ];

    $this->from('/book-appointment')
        ->post('/book-appointment', $payload)
        ->assertSessionHasErrors(['phone', 'service', 'vehicleType', 'date', 'slot']);

    expect(Booking::query()->count())->toBe(0);
});

test('public contact form stores a message', function () {
    $payload = [
        'name' => 'Nabila Karim',
        'phone' => '01812345678',
        'email' => 'nabila@example.com',
        'car' => 'Honda Civic 2019',
        'message' => 'Brake noise when turning.',
    ];

    $this->from('/contact')
        ->post('/contact', $payload)
        ->assertRedirect('/contact')
        ->assertSessionHas('contact');

    $message = ContactMessage::query()->firstOrFail();

    expect($message->name)->toBe('Nabila Karim')
        ->and($message->phone)->toBe('01812345678')
        ->and($message->email)->toBe('nabila@example.com')
        ->and($message->car)->toBe('Honda Civic 2019')
        ->and($message->service)->toBeNull()
        ->and($message->message)->toBe('Brake noise when turning.')
        ->and($message->status)->toBe('new')
        ->and($message->reference)->toStartWith('CV-');
});

test('contact validation rejects malformed input', function () {
    $this->from('/contact')
        ->post('/contact', [
            'name' => 'A',
            'phone' => '12345',
            'email' => 'not-an-email',
            'message' => '',
        ])
        ->assertSessionHasErrors(['name', 'phone', 'email', 'message']);

    expect(ContactMessage::query()->count())->toBe(0);
});

test('contact and booking pages render as separate pages', function () {
    $this->get('/contact')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('contact'));

    $this->get('/book-appointment')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('booking'));
});

test('tracking lookup returns sanitized job data for valid verification', function () {
    $response = $this->postJson('/track-service/lookup', [
        'job_card_id' => 'jc-2026-1042',
        'verification' => '01745850755',
    ]);

    $response->assertOk()
        ->assertJsonPath('ok', true)
        ->assertJsonPath('job.jobCardId', 'JC-2026-1042')
        ->assertJsonPath('job.status', 'waiting_approval')
        ->assertJsonPath('job.estimateId', 'EST-8841')
        ->assertJsonMissingPath('job.phone')
        ->assertJsonMissingPath('job.tasks.0.status');

    expect($response->json('job.maskedPhone'))->toBe('017****0755')
        ->and($response->json('job.tasks'))->toHaveCount(4);
});

test('tracking lookup accepts registration and rejects wrong verification', function () {
    $this->postJson('/track-service/lookup', [
        'job_card_id' => 'JC-2026-1037',
        'verification' => 'dhaka metro ga 45 6789',
    ])->assertOk()
        ->assertJsonPath('ok', true)
        ->assertJsonPath('job.jobCardId', 'JC-2026-1037');

    $this->postJson('/track-service/lookup', [
        'job_card_id' => 'JC-2026-1037',
        'verification' => '01700000000',
    ])->assertOk()
        ->assertJsonPath('ok', false)
        ->assertJsonPath('reason', 'not_found');
});

test('client estimate page renders for an existing estimate', function () {
    $this->get('/client/estimates/EST-8841')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/estimate')
            ->where('estimateId', 'EST-8841'));
    expect(JobCard::query()->where('estimate_id', 'EST-8841')->exists())->toBeTrue();
});

test('home and services pages receive database-backed service listings', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('home')
            ->has('services', 6));

    $this->get('/services')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('services')
            ->has('services', 8)
            ->where('services.0.slug', 'full-synthetic-engine-oil-change'));
});

test('inactive products are hidden from the public shop', function () {
    $product = Product::query()->where('slug', 'mobil-1-5w30-engine-oil-4l')->firstOrFail();
    $product->update(['is_active' => false]);

    $this->get('/shop')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('shop/index')
            ->has('products', 5));

    $this->get('/shop/mobil-1-5w30-engine-oil-4l')->assertNotFound();
});

test('public booking links to matching client by email and reuses vehicle by normalized registration', function () {
    $client = Client::factory()->create([
        'email' => 'driver@example.com',
    ]);

    $vehicle = Vehicle::query()->create([
        'client_id' => $client->id,
        'registration' => 'DHAKA METRO-GA 12-3456',
        'registration_key' => Vehicle::registrationKey('DHAKA METRO-GA 12-3456'),
        'car' => 'Toyota Corolla 2018',
        'vehicle_type' => 'sedan',
    ]);

    // Existing unrelated vehicle should not block matching by registration key.
    Vehicle::query()->create([
        'client_id' => Client::factory()->create()->id,
        'registration' => 'DHAKA METRO GA 12 3456',
        'registration_key' => Vehicle::registrationKey('DHAKA METRO GA 12 3456'),
        'car' => 'Honda Civic 2019',
        'vehicle_type' => 'sedan',
    ]);

    $payload = [
        'name' => 'Tanvir Ahmed',
        'phone' => '01712345678',
        'email' => 'DRIVER@example.com',
        'registration' => 'dhaka metro ga-12/3456',
        'car' => 'Toyota Corolla 2018',
        'service' => 'full-synthetic-engine-oil-change',
        'vehicleType' => 'sedan',
        'date' => now()->addDay()->format('Y-m-d'),
        'slot' => '10:00 AM - 12:00 PM',
        'notes' => 'Repeat visit',
    ];

    $this->from('/book-appointment')
        ->post('/book-appointment', $payload)
        ->assertRedirect('/book-appointment')
        ->assertSessionHas('booking');

    $booking = Booking::query()->latest('id')->firstOrFail();

    expect($booking->client_id)->toBe($client->id)
        ->and($booking->vehicle_id)->toBe($vehicle->id)
        ->and($booking->email)->toBe('DRIVER@example.com')
        ->and($booking->registration)->toBe($vehicle->registration);

    expect(Vehicle::query()->where('client_id', $client->id)->count())->toBe(1);
});

test('public booking creates a vehicle for matched client when registration is new and rejects invalid email or non english registration', function () {
    $client = Client::factory()->create([
        'email' => 'owner@example.com',
    ]);

    $this->from('/book-appointment')
        ->post('/book-appointment', [
            'name' => 'Owner',
            'phone' => '01712345678',
            'email' => 'not-an-email',
            'registration' => 'DHAKA-METRO GA 22-7788',
            'car' => 'Toyota Axio 2017',
            'service' => 'full-synthetic-engine-oil-change',
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM - 12:00 PM',
        ])
        ->assertSessionHasErrors(['email']);

    $this->from('/book-appointment')
        ->post('/book-appointment', [
            'name' => 'Owner',
            'phone' => '01712345678',
            'email' => 'owner@example.com',
            'registration' => 'ঢাকা মেট্রো ১২৩',
            'car' => 'Toyota Axio 2017',
            'service' => 'full-synthetic-engine-oil-change',
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM - 12:00 PM',
        ])
        ->assertSessionHasErrors(['registration']);

    $this->from('/book-appointment')
        ->post('/book-appointment', [
            'name' => 'Owner',
            'phone' => '01712345678',
            'email' => 'owner@example.com',
            'registration' => 'DHAKA-METRO GA 22-7788',
            'car' => 'Toyota Axio 2017',
            'service' => 'full-synthetic-engine-oil-change',
            'vehicleType' => 'sedan',
            'date' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM - 12:00 PM',
        ])
        ->assertRedirect('/book-appointment');

    $booking = Booking::query()->latest('id')->firstOrFail();
    $vehicle = Vehicle::query()->where('client_id', $client->id)->firstOrFail();

    expect($booking->client_id)->toBe($client->id)
        ->and($booking->vehicle_id)->toBe($vehicle->id)
        ->and($vehicle->registration_key)->toBe(Vehicle::registrationKey('DHAKA-METRO GA 22-7788'));
});
