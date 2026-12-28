<?php

use App\Models\Booking;
use App\Models\Brand;
use App\Models\Category;
use App\Models\ContactMessage;
use App\Models\JobCard;
use App\Models\Product;
use App\Models\Role;
use App\Models\Service;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function crudAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

test('products admin index renders paginated products', function () {
    $this->actingAs(crudAdmin())
        ->get('/admin/products')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/index')
            ->has('products.data', 6)
            ->where('products.total', 6));
});

test('administrator can create update and delete a product', function () {
    $source = Product::query()->with(['category', 'brand'])->firstOrFail();
    $payload = $source->toAdminArray();
    unset($payload['id']);
    $payload['slug'] = 'test-horn-12v';
    $payload['sku'] = 'TEST-HORN-12V';
    $payload['name'] = ['bn' => 'à¦Ÿà§‡à¦¸à§à¦Ÿ à¦¹à¦°à§à¦¨', 'en' => 'Test Horn 12V'];
    $payload['price'] = 1800;
    $payload['discountPrice'] = 1500;
    $payload['reviews'] = [];
    $payload['relatedSlugs'] = [$source->slug];
    $payload['frequentlyBought'] = [];

    $this->actingAs(crudAdmin())
        ->post('/admin/products', $payload)
        ->assertRedirect(route('admin.products.index'));

    $product = Product::query()->where('slug', 'test-horn-12v')->firstOrFail();
    expect($product->price)->toBe(1800)
        ->and($product->discount_price)->toBe(1500)
        ->and($product->name['en'])->toBe('Test Horn 12V');

    $this->actingAs(crudAdmin())
        ->get("/admin/products/{$product->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/edit')
            ->where('product.slug', 'test-horn-12v'));

    $update = $product->fresh()->toAdminArray();
    unset($update['id']);
    $update['price'] = 2000;
    $update['isActive'] = false;

    $this->actingAs(crudAdmin())
        ->put("/admin/products/{$product->id}", $update)
        ->assertRedirect(route('admin.products.index'));

    expect($product->fresh()->price)->toBe(2000)
        ->and($product->fresh()->is_active)->toBeFalse();

    $this->actingAs(crudAdmin())
        ->delete("/admin/products/{$product->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('products', ['id' => $product->id]);
});

test('product store validates required localized fields', function () {
    $this->actingAs(crudAdmin())
        ->post('/admin/products', ['slug' => 'bad'])
        ->assertSessionHasErrors(['sku', 'categoryId', 'brandId', 'name', 'price']);
});

test('administrator can create update and delete a service', function () {
    $source = Service::query()->with('category')->firstOrFail();
    $payload = $source->toAdminArray();
    unset($payload['id']);
    $payload['slug'] = 'test-battery-check';
    $payload['title'] = ['bn' => 'à¦Ÿà§‡à¦¸à§à¦Ÿ à¦¬à§à¦¯à¦¾à¦Ÿà¦¾à¦°à¦¿ à¦šà§‡à¦•', 'en' => 'Test Battery Check'];
    $payload['priceFrom'] = 500;
    $payload['relatedSlugs'] = [$source->slug];

    $this->actingAs(crudAdmin())
        ->post('/admin/services', $payload)
        ->assertRedirect(route('admin.services.index'));

    $service = Service::query()->where('slug', 'test-battery-check')->firstOrFail();
    expect($service->price_from)->toBe(500);

    $this->actingAs(crudAdmin())
        ->get("/admin/services/{$service->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/services/edit'));

    $update = $service->fresh()->toAdminArray();
    unset($update['id']);
    $update['priceFrom'] = 650;

    $this->actingAs(crudAdmin())
        ->put("/admin/services/{$service->id}", $update)
        ->assertRedirect(route('admin.services.index'));

    expect($service->fresh()->price_from)->toBe(650);

    $this->actingAs(crudAdmin())
        ->delete("/admin/services/{$service->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('services', ['id' => $service->id]);
});

test('administrator can manage bookings', function () {
    $this->actingAs(crudAdmin())
        ->get('/admin/bookings')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/bookings/index'));

    $payload = [
        'name' => 'Test Driver',
        'phone' => '01712345678',
        'email' => 'driver@example.com',
        'car' => 'Toyota Axio 2017',
        'vehicleType' => 'sedan',
        'serviceSlug' => 'full-synthetic-engine-oil-change',
        'preferredDate' => now()->addDay()->format('Y-m-d'),
        'slot' => '10:00 AM â€“ 12:00 PM',
        'notes' => 'Please call before pickup.',
        'status' => 'pending',
        'adminNotes' => null,
    ];

    $this->actingAs(crudAdmin())
        ->post('/admin/bookings', $payload)
        ->assertRedirect(route('admin.bookings.index'));

    $booking = Booking::query()->where('name', 'Test Driver')->firstOrFail();
    $jobCard = JobCard::query()->where('booking_id', $booking->id)->firstOrFail();

    expect($jobCard->job_card_id)->toMatch('/^JC-\d{4}-\d{4}$/');

    $this->actingAs(crudAdmin())
        ->get("/admin/bookings/{$booking->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/bookings/show')
            ->where('booking.reference', $booking->reference)
            ->where('booking.name', 'Test Driver')
            ->where('booking.phone', '01712345678')
            ->where('booking.serviceSlug', 'full-synthetic-engine-oil-change')
            ->where('booking.serviceTitle.en', 'Full Synthetic Engine Oil Change')
            ->where('booking.servicePrice', 3900)
            ->where('booking.vehicleLabel.en', 'Sedan / Hatchback')
            ->where('booking.jobCardId', $jobCard->job_card_id)
            ->where('statuses', ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled']));

    $this->actingAs(crudAdmin())
        ->get("/admin/bookings/{$booking->id}/edit")
        ->assertNotFound();

    $this->actingAs(crudAdmin())
        ->from("/admin/bookings/{$booking->id}")
        ->put("/admin/bookings/{$booking->id}/confirm")
        ->assertRedirect("/admin/bookings/{$booking->id}")
        ->assertSessionHas('success');

    expect($booking->fresh()->status)->toBe('confirmed')
        ->and($booking->fresh()->confirmed_at)->not->toBeNull()
        ->and($jobCard->fresh()->status)->toBe('scheduled');

    $this->actingAs(crudAdmin())
        ->from("/admin/bookings/{$booking->id}")
        ->put("/admin/bookings/{$booking->id}/confirm")
        ->assertSessionHas('error');

    $this->actingAs(crudAdmin())
        ->from("/admin/bookings/{$booking->id}")
        ->put("/admin/bookings/{$booking->id}/notes", ['adminNotes' => 'Confirmed by phone.'])
        ->assertRedirect("/admin/bookings/{$booking->id}")
        ->assertSessionHas('success');

    expect($booking->fresh()->admin_notes)->toBe('Confirmed by phone.');

    $this->actingAs(crudAdmin())
        ->from("/admin/bookings/{$booking->id}")
        ->put("/admin/bookings/{$booking->id}/cancel", ['reason' => 'Customer requested'])
        ->assertRedirect("/admin/bookings/{$booking->id}")
        ->assertSessionHas('success');

    expect($booking->fresh()->status)->toBe('cancelled')
        ->and($booking->fresh()->cancellation_reason)->toBe('Customer requested')
        ->and($jobCard->fresh()->status)->toBe('cancelled');

    $this->actingAs(crudAdmin())
        ->delete("/admin/bookings/{$booking->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('bookings', ['id' => $booking->id]);
    $this->assertDatabaseMissing('job_cards', ['id' => $jobCard->id]);
});

test('booking details shows the exact vehicle-type service price', function () {
    $booking = Booking::factory()->create([
        'service_slug' => 'engine-diagnostics-repair',
        'vehicle_type' => 'suv',
    ]);

    $this->actingAs(crudAdmin())
        ->get("/admin/bookings/{$booking->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/bookings/show')
            ->where('booking.serviceSlug', 'engine-diagnostics-repair')
            ->where('booking.vehicleType', 'suv')
            ->where('booking.vehicleLabel.en', 'SUV / Crossover')
            ->where('booking.servicePrice', 1500));
});

test('job card stage changes sync the linked booking status', function () {
    $this->actingAs(crudAdmin())
        ->post('/admin/bookings', [
            'name' => 'Sync Driver',
            'phone' => '01712345678',
            'email' => null,
            'car' => 'Toyota Corolla 2018',
            'registration' => 'DHAKA METRO-GA-11-2345',
            'vehicleType' => 'sedan',
            'serviceSlug' => 'full-synthetic-engine-oil-change',
            'preferredDate' => now()->addDay()->format('Y-m-d'),
            'slot' => '10:00 AM – 12:00 PM',
            'notes' => null,
            'status' => 'pending',
            'adminNotes' => null,
        ])
        ->assertRedirect(route('admin.bookings.index'));

    $booking = Booking::query()->where('name', 'Sync Driver')->firstOrFail();
    $jobCard = JobCard::query()->where('booking_id', $booking->id)->firstOrFail();

    expect($booking->status)->toBe('pending')
        ->and($jobCard->status)->toBe('scheduled')
        ->and($jobCard->registration)->toBe('DHAKA METRO-GA-11-2345');

    $this->actingAs(crudAdmin())
        ->put("/admin/bookings/{$booking->id}/confirm")
        ->assertSessionHas('success');

    $payload = $jobCard->fresh()->toAdminArray();
    unset($payload['id']);
    $payload['status'] = 'work_in_progress';
    $payload['checkInAt'] = now()->format('Y-m-d\TH:i');

    $this->actingAs(crudAdmin())
        ->put("/admin/job-cards/{$jobCard->id}", $payload)
        ->assertRedirect(route('admin.job-cards.index'));

    expect($booking->fresh()->status)->toBe('in_progress')
        ->and($jobCard->fresh()->status)->toBe('work_in_progress');

    $payload['status'] = 'delivered';
    $payload['eta'] = now()->addHours(2)->format('Y-m-d\TH:i');

    $this->actingAs(crudAdmin())
        ->put("/admin/job-cards/{$jobCard->id}", $payload)
        ->assertRedirect(route('admin.job-cards.index'));

    expect($booking->fresh()->status)->toBe('completed');
});

test('administrator can manage contact messages', function () {
    $message = ContactMessage::factory()->create();

    $this->actingAs(crudAdmin())
        ->get('/admin/messages')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/messages/index')
            ->has('messages.data', 1));

    $this->actingAs(crudAdmin())
        ->get("/admin/messages/{$message->id}/edit")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/messages/edit')
            ->where('message.id', $message->id)
            ->where('message.status', 'read'));

    $this->actingAs(crudAdmin())
        ->put("/admin/messages/{$message->id}", [
            'name' => $message->name,
            'phone' => $message->phone,
            'email' => $message->email,
            'car' => $message->car,
            'service' => $message->service,
            'preferredDate' => $message->preferred_date?->format('Y-m-d'),
            'slot' => $message->slot,
            'message' => $message->message,
            'status' => 'replied',
            'adminNotes' => 'Quoted over phone.',
        ])->assertRedirect(route('admin.messages.index'));

    expect($message->fresh()->status)->toBe('replied')
        ->and($message->fresh()->admin_notes)->toBe('Quoted over phone.');

    $this->actingAs(crudAdmin())
        ->delete("/admin/messages/{$message->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('contact_messages', ['id' => $message->id]);
});

test('administrator can manage job cards', function () {
    $this->actingAs(crudAdmin())
        ->get('/admin/job-cards')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/job-cards/index')
            ->has('jobCards.data', 4));

    $source = JobCard::query()->firstOrFail();
    $payload = $source->toAdminArray();
    unset($payload['id']);
    $payload['jobCardId'] = 'JC-2026-9999';
    $payload['customerName'] = 'Test Owner';
    $payload['estimateId'] = null;

    $this->actingAs(crudAdmin())
        ->post('/admin/job-cards', $payload)
        ->assertRedirect(route('admin.job-cards.index'));

    $card = JobCard::query()->where('job_card_id', 'JC-2026-9999')->firstOrFail();
    expect($card->customer_name)->toBe('Test Owner');

    $this->actingAs(crudAdmin())
        ->get("/admin/job-cards/{$card->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/job-cards/show')
            ->where('jobCard.jobCardId', 'JC-2026-9999')
            ->where('jobCard.customerName', 'Test Owner')
            ->has('jobCard.tasks')
            ->has('stages', 8));

    $this->actingAs(crudAdmin())
        ->from("/admin/job-cards/{$card->id}")
        ->put("/admin/job-cards/{$card->id}/status", ['status' => 'work_in_progress'])
        ->assertRedirect("/admin/job-cards/{$card->id}")
        ->assertSessionHas('success');

    expect($card->fresh()->status)->toBe('work_in_progress')
        ->and($card->fresh()->check_in_at)->not->toBeNull()
        ->and($card->fresh()->stage_timestamps)->toHaveKey('work_in_progress');

    $this->actingAs(crudAdmin())
        ->put("/admin/job-cards/{$card->id}/status", ['status' => 'invalid-status'])
        ->assertSessionHasErrors('status');

    $update = $card->fresh()->toAdminArray();
    unset($update['id']);
    $update['status'] = 'ready_for_delivery';

    $this->actingAs(crudAdmin())
        ->put("/admin/job-cards/{$card->id}", $update)
        ->assertRedirect(route('admin.job-cards.index'));

    expect($card->fresh()->status)->toBe('ready_for_delivery')
        ->and($card->fresh()->stage_timestamps)->toHaveKey('ready_for_delivery');

    $this->actingAs(crudAdmin())
        ->delete("/admin/job-cards/{$card->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('job_cards', ['id' => $card->id]);
});

test('administrator can manage categories and brands', function () {
    $this->actingAs(crudAdmin())
        ->get('/admin/taxonomy')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/taxonomy'));

    $this->actingAs(crudAdmin())
        ->post('/admin/categories', [
            'type' => 'product',
            'slug' => 'car-care',
            'name' => ['bn' => 'à¦•à¦¾à¦° à¦•à§‡à¦¯à¦¼à¦¾à¦°', 'en' => 'Car Care'],
            'sortOrder' => 5,
        ])->assertRedirect(route('admin.taxonomy'));

    $category = Category::query()->where('slug', 'car-care')->firstOrFail();

    $this->actingAs(crudAdmin())
        ->put("/admin/categories/{$category->id}", [
            'type' => 'product',
            'slug' => 'car-care',
            'name' => ['bn' => 'à¦•à¦¾à¦° à¦•à§‡à¦¯à¦¼à¦¾à¦°', 'en' => 'Car Care & Detailing'],
            'sortOrder' => 6,
        ])->assertRedirect(route('admin.taxonomy'));

    expect($category->fresh()->name_en)->toBe('Car Care & Detailing');

    $this->actingAs(crudAdmin())
        ->delete("/admin/categories/{$category->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('categories', ['id' => $category->id]);

    // In-use categories cannot be deleted.
    $inUse = Category::query()->where('type', 'product')->firstOrFail();
    $this->actingAs(crudAdmin())
        ->delete("/admin/categories/{$inUse->id}")
        ->assertSessionHas('error');
    expect($inUse->fresh())->not->toBeNull();

    $this->actingAs(crudAdmin())
        ->post('/admin/brands', ['slug' => 'test-brand', 'name' => 'Test Brand'])
        ->assertRedirect(route('admin.taxonomy'));

    $brand = Brand::query()->where('slug', 'test-brand')->firstOrFail();

    $this->actingAs(crudAdmin())
        ->put("/admin/brands/{$brand->id}", ['slug' => 'test-brand', 'name' => 'Test Brand Co'])
        ->assertRedirect(route('admin.taxonomy'));

    expect($brand->fresh()->name)->toBe('Test Brand Co');

    $this->actingAs(crudAdmin())
        ->delete("/admin/brands/{$brand->id}")
        ->assertRedirect();

    $this->assertDatabaseMissing('brands', ['id' => $brand->id]);
});

test('administrator can manage users with self protection', function () {
    $this->actingAs(crudAdmin())
        ->get('/admin/users')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/users/index'));

    $managerRole = Role::query()->where('slug', 'manager')->firstOrFail();

    $this->actingAs(crudAdmin())
        ->post('/admin/users', [
            'name' => 'Team Member',
            'email' => 'staff@carvice.com.bd',
            'phone' => '01812345678',
            'password' => 'Staff@12345',
            'password_confirmation' => 'Staff@12345',
            'roles' => [$managerRole->id],
        ])->assertRedirect(route('admin.users.index'));

    $staff = User::query()->where('email', 'staff@carvice.com.bd')->firstOrFail();
    expect($staff->is_admin)->toBeFalse()
        ->and($staff->hasRole('manager'))->toBeTrue();

    $this->actingAs(crudAdmin())
        ->put("/admin/users/{$staff->id}", [
            'name' => 'Team Member Updated',
            'email' => 'staff@carvice.com.bd',
            'phone' => '01812345678',
            'password' => '',
            'password_confirmation' => '',
            'roles' => [],
        ])->assertRedirect(route('admin.users.index'));

    expect($staff->fresh()->name)->toBe('Team Member Updated')
        ->and($staff->fresh()->is_admin)->toBeFalse()
        ->and($staff->fresh()->roles()->count())->toBe(0);

    // Admin cannot remove their own super admin access.
    $this->actingAs(crudAdmin())
        ->put('/admin/users/'.crudAdmin()->id, [
            'name' => crudAdmin()->name,
            'email' => crudAdmin()->email,
            'phone' => crudAdmin()->phone,
            'password' => '',
            'password_confirmation' => '',
            'roles' => [],
        ])->assertSessionHasErrors('roles');

    expect(crudAdmin()->fresh()->is_admin)->toBeTrue();

    // Admin cannot delete their own account.
    $this->actingAs(crudAdmin())
        ->delete('/admin/users/'.crudAdmin()->id)
        ->assertSessionHas('error');
    expect(crudAdmin()->fresh())->not->toBeNull();

    $this->actingAs(crudAdmin())
        ->delete("/admin/users/{$staff->id}")
        ->assertRedirect();
    $this->assertDatabaseMissing('users', ['id' => $staff->id]);
});
