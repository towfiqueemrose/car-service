<?php

use App\Models\JobCard;
use App\Models\JobCardService;
use App\Models\PaymentReceipt;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

function receiptAdmin(): User
{
    return User::query()->where('email', 'admin@gmail.com')->firstOrFail();
}

test('job card receipt is locked before work in progress', function () {
    $jobCard = JobCard::factory()->create([
        'status' => 'inspection',
    ]);

    $this->actingAs(receiptAdmin())
        ->get(route('admin.job-cards.receipt', $jobCard))
        ->assertForbidden();

    expect(PaymentReceipt::query()->where('job_card_id', $jobCard->id)->exists())->toBeFalse();
});

test('job card receipt creates a structured payment receipt with item snapshots', function () {
    $jobCard = JobCard::factory()->create([
        'status' => 'work_in_progress',
    ]);

    $serviceA = JobCardService::factory()->for($jobCard)->create([
        'name' => ['en' => 'Oil Change', 'bn' => 'Oil Change'],
        'price' => 3000,
        'vehicle_type' => 'sedan',
    ]);
    $serviceB = JobCardService::factory()->for($jobCard)->create([
        'name' => ['en' => 'Wash', 'bn' => 'Wash'],
        'price' => 1500,
        'vehicle_type' => 'sedan',
    ]);

    $this->actingAs(receiptAdmin())
        ->get(route('admin.job-cards.receipt', $jobCard))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('admin/job-cards/receipt')
            ->where('jobCard.id', $jobCard->id)
            ->where('paymentReceipt.subtotal', 4500)
            ->where('paymentReceipt.discount', 0)
            ->where('paymentReceipt.total', 4500)
            ->has('paymentReceipt.items', 2)
            ->where('paymentReceipt.items.0.price', 3000)
            ->where('paymentReceipt.items.1.price', 1500)
        );

    $receipt = PaymentReceipt::query()->with('items')->where('job_card_id', $jobCard->id)->firstOrFail();

    expect($receipt->receipt_number)->toStartWith('RCPT-')
        ->and($receipt->subtotal)->toBe(4500)
        ->and($receipt->discount)->toBe(0)
        ->and($receipt->total)->toBe(4500)
        ->and($receipt->items)->toHaveCount(2)
        ->and($receipt->items[0]->job_card_service_id)->toBe($serviceA->id)
        ->and($receipt->items[1]->job_card_service_id)->toBe($serviceB->id);
});

test('discount update persists on payment receipt and cannot exceed subtotal', function () {
    $jobCard = JobCard::factory()->create([
        'status' => 'ready_for_delivery',
    ]);

    JobCardService::factory()->for($jobCard)->create([
        'name' => ['en' => 'Service', 'bn' => 'Service'],
        'price' => 1000,
        'vehicle_type' => 'sedan',
    ]);

    $this->actingAs(receiptAdmin())
        ->get(route('admin.job-cards.receipt', $jobCard))
        ->assertOk();

    $receipt = PaymentReceipt::query()->where('job_card_id', $jobCard->id)->firstOrFail();

    $this->actingAs(receiptAdmin())
        ->from(route('admin.job-cards.receipt', $jobCard))
        ->put(route('admin.job-cards.discount', $jobCard), ['discount' => 200])
        ->assertRedirect(route('admin.job-cards.receipt', $jobCard));

    $receipt->refresh();
    expect($receipt->discount)->toBe(200)
        ->and($receipt->total)->toBe(800);

    $this->actingAs(receiptAdmin())
        ->from(route('admin.job-cards.receipt', $jobCard))
        ->put(route('admin.job-cards.discount', $jobCard), ['discount' => 1500])
        ->assertSessionHasErrors('discount');

    expect($receipt->refresh()->discount)->toBe(200);
});
