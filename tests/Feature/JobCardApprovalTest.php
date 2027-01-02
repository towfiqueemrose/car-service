<?php

use App\Models\Booking;
use App\Models\Client;
use App\Models\JobCard;
use App\Models\JobCardChangeRequest;
use App\Models\JobCardService;
use App\Models\Service;
use App\Models\User;
use App\Support\JobCardApproval;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

/**
 * @return array{0: User, 1: Booking, 2: JobCard, 3: Service}
 */
function approvalTestSetup(string $status = 'inspection'): array
{
    $client = Client::factory()->create([
        'name' => 'Approval Client',
        'phone' => '01712345678',
    ]);
    $service = Service::factory()->create(['is_active' => true]);
    $booking = Booking::factory()->for($client)->create([
        'service_slug' => $service->slug,
        'vehicle_type' => 'sedan',
        'status' => 'pending',
    ]);
    $jobCard = JobCard::factory()->for($booking)->create([
        'status' => $status,
        'tasks' => [
            ['id' => 'initial-task', 'name' => ['bn' => 'প্রাথমিক কাজ', 'en' => 'Initial task']],
        ],
        'stage_timestamps' => [
            'checked_in' => now()->subHour()->toIso8601String(),
        ],
        'check_in_at' => now()->subHour(),
        'eta' => now()->addHours(2),
        'status_updated_at' => now()->subMinutes(10),
    ]);
    JobCardService::factory()->for($jobCard)->create([
        'name' => ['bn' => 'বেস সার্ভিস', 'en' => 'Base service'],
        'price' => 3900,
    ]);

    return [$client, $booking, $jobCard, $service];
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function approvalTestPayload(array $overrides = []): array
{
    return array_merge([
        'note' => 'These extra repairs are needed.',
        'items' => [
            [
                'name' => ['bn' => 'ব্রেক প্যাড পরিবর্তন', 'en' => 'Brake pad replacement'],
                'price' => 2500,
            ],
            [
                'name' => ['bn' => 'ফ্রি চেক', 'en' => 'Free inspection'],
                'price' => 0,
            ],
        ],
    ], $overrides);
}

test('an admin can send an approval request for additional work', function () {
    [$client, $booking, $jobCard] = approvalTestSetup();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", approvalTestPayload())
        ->assertRedirect(route('admin.job-cards.show', $jobCard))
        ->assertSessionHasNoErrors()
        ->assertSessionHas('success');

    $request = JobCardChangeRequest::query()->with('items')->firstOrFail();
    $jobCard->refresh();

    expect($request->status)->toBe(JobCardChangeRequest::STATUS_PENDING)
        ->and($request->reference)->toStartWith('APR-')
        ->and($request->previous_status)->toBe('inspection')
        ->and($request->total_price)->toBe(2500)
        ->and($request->requested_by)->toBe($admin->id)
        ->and($request->items)->toHaveCount(2)
        ->and($request->items[0]->name['en'])->toBe('Brake pad replacement')
        ->and($jobCard->status)->toBe('waiting_approval')
        ->and($jobCard->stage_timestamps)->toHaveKey('waiting_approval')
        ->and($jobCard->services()->count())->toBe(1)
        ->and($jobCard->services()->sum('price'))->toBe(3900)
        ->and($jobCard->tasks)->toHaveCount(1);

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$jobCard->id}")
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", approvalTestPayload())
        ->assertRedirect("/admin/job-cards/{$jobCard->id}")
        ->assertSessionHasErrors('approval');

    expect(JobCardChangeRequest::query()->count())->toBe(1);
});

test('approval requests require valid items and a linked client account', function () {
    [$client, $booking, $jobCard] = approvalTestSetup();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$jobCard->id}")
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", ['items' => []])
        ->assertRedirect("/admin/job-cards/{$jobCard->id}")
        ->assertSessionHasErrors(['items']);

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$jobCard->id}")
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", [
            'items' => [
                ['name' => ['bn' => '', 'en' => ''], 'price' => -5],
            ],
        ])
        ->assertRedirect("/admin/job-cards/{$jobCard->id}")
        ->assertSessionHasErrors(['items.0.name', 'items.0.price']);

    expect(JobCardChangeRequest::query()->count())->toBe(0);

    $inactiveService = Service::factory()->create(['is_active' => false]);

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$jobCard->id}")
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", [
            'items' => [
                [
                    'serviceId' => $inactiveService->id,
                    'name' => ['bn' => 'নিষ্ক্রিয় সার্ভিস', 'en' => 'Inactive service'],
                    'price' => 1500,
                ],
            ],
        ])
        ->assertRedirect("/admin/job-cards/{$jobCard->id}")
        ->assertSessionHasErrors('items.0.serviceId');

    expect(JobCardChangeRequest::query()->count())->toBe(0);

    $guestBooking = Booking::factory()->create([
        'user_id' => null,
        'service_slug' => $booking->service_slug,
    ]);
    $guestJobCard = JobCard::factory()->for($guestBooking)->create([
        'status' => 'inspection',
    ]);

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$guestJobCard->id}")
        ->post("/admin/job-cards/{$guestJobCard->id}/approval-requests", approvalTestPayload())
        ->assertRedirect("/admin/job-cards/{$guestJobCard->id}")
        ->assertSessionHasErrors('approval');

    expect(JobCardChangeRequest::query()->count())->toBe(0)
        ->and($guestJobCard->fresh()->status)->toBe('inspection');
});

test('clients only see their own pending approvals and public tracking shows the pending state', function () {
    [$client, $booking, $jobCard] = approvalTestSetup();
    $admin = User::factory()->admin()->create();
    $otherClient = Client::factory()->create();

    $request = JobCardApproval::create($jobCard, approvalTestPayload(), $admin);

    $this->actingAs($client, 'client')
        ->get('/client')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/dashboard')
            ->has('pendingApprovals', 1)
            ->where('pendingApprovals.0.id', $request->id)
            ->where('pendingApprovals.0.reference', $request->reference)
            ->where('pendingApprovals.0.totalPrice', 2500)
            ->where('pendingApprovals.0.itemsCount', 2)
            ->where('pendingApprovals.0.jobCardId', $jobCard->id));

    $this->actingAs($otherClient)
        ->get('/client')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/dashboard')
            ->has('pendingApprovals', 0));

    $this->actingAs($client, 'client')
        ->get("/client/services/{$jobCard->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/services/show')
            ->where('job.status', 'waiting_approval')
            ->where('job.pendingApproval', true)
            ->where('pendingApproval.id', $request->id)
            ->where('pendingApproval.totalPrice', 2500)
            ->has('pendingApproval.items', 2)
            ->where('pendingApproval.items.0.name.en', 'Brake pad replacement')
            ->has('approvalHistory', 0));

    $this->actingAs($otherClient)
        ->get("/client/services/{$jobCard->id}")
        ->assertNotFound();

    $this->get("/track-service?jc={$jobCard->job_card_id}&c={$jobCard->phone}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('track-service-job')
            ->where('job.pendingApproval', true));

    $this->postJson('/track-service/lookup', [
        'job_card_id' => $jobCard->job_card_id,
        'verification' => $jobCard->phone,
    ])
        ->assertOk()
        ->assertJsonPath('ok', true)
        ->assertJsonPath('job.pendingApproval', true);
});

test('a client can approve a pending request and the work is added to the job card', function () {
    [$client, $booking, $jobCard] = approvalTestSetup();
    $admin = User::factory()->admin()->create();
    $serviceCount = Service::query()->count();
    $request = JobCardApproval::create($jobCard, approvalTestPayload(), $admin);

    $this->actingAs($client, 'client')
        ->post("/client/approvals/{$request->id}/approve")
        ->assertRedirect(route('client.services.show', $jobCard->id))
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'approval-approved');

    $request->refresh()->load('items');
    $jobCard->refresh()->load(['services', 'changeRequests']);

    $pricedItem = $request->items->firstWhere('price', 2500);
    $freeItem = $request->items->firstWhere('price', 0);
    $taskIds = array_column($jobCard->tasks, 'id');
    $serviceNames = $jobCard->services->pluck('name')->map(fn (array $name): string => $name['en'])->all();

    expect($request->status)->toBe(JobCardChangeRequest::STATUS_APPROVED)
        ->and($request->responded_by)->toBeNull()
        ->and($request->responded_by_client_id)->toBe($client->id)
        ->and($request->decided_via)->toBe(JobCardChangeRequest::DECIDED_VIA_CLIENT)
        ->and($request->responded_at)->not->toBeNull()
        ->and($jobCard->status)->toBe('work_in_progress')
        ->and($jobCard->stage_timestamps)->toHaveKey('work_in_progress')
        ->and($jobCard->tasks)->toHaveCount(3)
        ->and($taskIds)->toContain('approval-'.$pricedItem->id, 'approval-'.$freeItem->id)
        ->and($jobCard->services)->toHaveCount(2)
        ->and($jobCard->services->sum('price'))->toBe(6400)
        ->and($serviceNames)->toContain('Brake pad replacement')
        ->and($pricedItem->service_id)->toBeNull()
        ->and($pricedItem->job_card_service_id)->not->toBeNull()
        ->and($freeItem->job_card_service_id)->toBeNull()
        ->and(Service::query()->count())->toBe($serviceCount);

    $this->actingAs($client, 'client')
        ->get("/client/services/{$jobCard->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/services/show')
            ->where('job.status', 'work_in_progress')
            ->where('pendingApproval', null)
            ->has('approvalHistory', 1)
            ->where('approvalHistory.0.status', 'approved'));

    $this->actingAs($client, 'client')
        ->from("/client/services/{$jobCard->id}")
        ->post("/client/approvals/{$request->id}/approve")
        ->assertRedirect("/client/services/{$jobCard->id}")
        ->assertSessionHasErrors('approval');

    expect($jobCard->fresh()->services()->count())->toBe(2)
        ->and($jobCard->fresh()->tasks)->toHaveCount(3);
});

test('a client can reject a pending request without changing job card work or cost', function () {
    [$client, $booking, $jobCard] = approvalTestSetup();
    $admin = User::factory()->admin()->create();
    $request = JobCardApproval::create($jobCard, approvalTestPayload(), $admin);

    $this->actingAs($client, 'client')
        ->post("/client/approvals/{$request->id}/reject", [
            'reason' => 'Not needed right now.',
        ])
        ->assertRedirect(route('client.services.show', $jobCard->id))
        ->assertSessionHasNoErrors()
        ->assertSessionHas('status', 'approval-rejected');

    $request->refresh();
    $jobCard->refresh()->load('services');

    expect($request->status)->toBe(JobCardChangeRequest::STATUS_REJECTED)
        ->and($request->responded_by)->toBeNull()
        ->and($request->responded_by_client_id)->toBe($client->id)
        ->and($request->decided_via)->toBe(JobCardChangeRequest::DECIDED_VIA_CLIENT)
        ->and($request->rejection_reason)->toBe('Not needed right now.')
        ->and($jobCard->status)->toBe('inspection')
        ->and($jobCard->stage_timestamps)->not->toHaveKey('waiting_approval')
        ->and($jobCard->services)->toHaveCount(1)
        ->and($jobCard->services->sum('price'))->toBe(3900)
        ->and($jobCard->tasks)->toHaveCount(1);

    $this->actingAs($client, 'client')
        ->get("/client/services/{$jobCard->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('client/services/show')
            ->where('job.status', 'inspection')
            ->where('pendingApproval', null)
            ->has('approvalHistory', 1)
            ->where('approvalHistory.0.status', 'rejected')
            ->where('approvalHistory.0.rejectionReason', 'Not needed right now.'));
});

test('staff can mark a pending request approved by phone or cancel it', function () {
    [$client, $booking, $jobCard] = approvalTestSetup();
    $admin = User::factory()->admin()->create();
    $request = JobCardApproval::create($jobCard, approvalTestPayload(), $admin);

    $this->actingAs($client, 'client')
        ->post("/admin/approval-requests/{$request->id}/approve")
        ->assertForbidden();

    $this->actingAs($admin)
        ->post("/admin/approval-requests/{$request->id}/approve")
        ->assertRedirect(route('admin.job-cards.show', $jobCard))
        ->assertSessionHas('success');

    $request->refresh();
    $jobCard->refresh()->load('services');

    expect($request->status)->toBe(JobCardChangeRequest::STATUS_APPROVED)
        ->and($request->decided_via)->toBe(JobCardChangeRequest::DECIDED_VIA_STAFF)
        ->and($request->responded_by)->toBe($admin->id)
        ->and($jobCard->status)->toBe('work_in_progress')
        ->and($jobCard->services)->toHaveCount(2)
        ->and($jobCard->services->sum('price'))->toBe(6400)
        ->and($jobCard->tasks)->toHaveCount(3);

    [$secondClient, $secondBooking, $secondJobCard] = approvalTestSetup();
    $secondRequest = JobCardApproval::create($secondJobCard, approvalTestPayload(), $admin);

    $this->actingAs($admin)
        ->post("/admin/approval-requests/{$secondRequest->id}/cancel")
        ->assertRedirect(route('admin.job-cards.show', $secondJobCard))
        ->assertSessionHas('success');

    $secondRequest->refresh();
    $secondJobCard->refresh()->load('services');

    expect($secondRequest->status)->toBe(JobCardChangeRequest::STATUS_CANCELLED)
        ->and($secondRequest->decided_via)->toBe(JobCardChangeRequest::DECIDED_VIA_STAFF)
        ->and($secondRequest->responded_by)->toBe($admin->id)
        ->and($secondJobCard->status)->toBe('inspection')
        ->and($secondJobCard->stage_timestamps)->not->toHaveKey('waiting_approval')
        ->and($secondJobCard->services)->toHaveCount(1)
        ->and($secondJobCard->tasks)->toHaveCount(1);
});

test('an admin can select an existing catalog service when requesting additional work', function () {
    [$client, $booking, $jobCard, $service] = approvalTestSetup();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->get("/admin/job-cards/{$jobCard->id}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/job-cards/show')
            ->where('bookingVehicleType', 'sedan')
            ->has('serviceOptions', 1)
            ->where('serviceOptions.0.id', $service->id)
            ->where('serviceOptions.0.priceFrom', 3500)
            ->where('serviceOptions.0.prices.sedan', 3500));

    $this->actingAs($admin)
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", [
            'note' => 'Catalog service selected.',
            'items' => [
                [
                    'serviceId' => $service->id,
                    'name' => $service->title,
                    'price' => 3500,
                ],
            ],
        ])
        ->assertRedirect(route('admin.job-cards.show', $jobCard))
        ->assertSessionHasNoErrors();

    $request = JobCardChangeRequest::query()->with('items')->firstOrFail();
    $item = $request->items->firstOrFail();

    expect($item->service_id)->toBe($service->id)
        ->and($item->price)->toBe(3500)
        ->and($item->toItemArray()['serviceId'])->toBe($service->id);

    $this->actingAs($client, 'client')
        ->post("/client/approvals/{$request->id}/approve")
        ->assertRedirect(route('client.services.show', $jobCard->id))
        ->assertSessionHasNoErrors();

    $addedService = JobCardService::query()
        ->where('job_card_id', $jobCard->id)
        ->where('service_id', $service->id)
        ->first();

    expect($addedService)->not->toBeNull()
        ->and($addedService->price)->toBe(3500)
        ->and($addedService->name)->toBe($service->title)
        ->and($item->fresh()->job_card_service_id)->toBe($addedService->id)
        ->and($jobCard->fresh()->services()->count())->toBe(2)
        ->and($jobCard->fresh()->services()->sum('price'))->toBe(7400);
});

test('approval requests reject services already on the job card or repeated in one request', function () {
    [$client, $booking, $jobCard, $service] = approvalTestSetup();
    $admin = User::factory()->admin()->create();

    JobCardService::factory()->for($jobCard)->create([
        'service_id' => $service->id,
        'name' => $service->title,
        'price' => 3500,
    ]);

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$jobCard->id}")
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", [
            'items' => [
                [
                    'serviceId' => $service->id,
                    'name' => $service->title,
                    'price' => 3500,
                ],
            ],
        ])
        ->assertRedirect("/admin/job-cards/{$jobCard->id}")
        ->assertSessionHasErrors('items.0.serviceId');

    $otherService = Service::factory()->create(['is_active' => true]);

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$jobCard->id}")
        ->post("/admin/job-cards/{$jobCard->id}/approval-requests", [
            'items' => [
                [
                    'serviceId' => $otherService->id,
                    'name' => $otherService->title,
                    'price' => 3500,
                ],
                [
                    'serviceId' => $otherService->id,
                    'name' => $otherService->title,
                    'price' => 3500,
                ],
            ],
        ])
        ->assertRedirect("/admin/job-cards/{$jobCard->id}")
        ->assertSessionHasErrors('items.1.serviceId');

    expect(JobCardChangeRequest::query()->count())->toBe(0)
        ->and($jobCard->fresh()->status)->toBe('inspection');
});

test('job card update rejects duplicate catalog service lines', function () {
    [$client, $booking, $jobCard, $service] = approvalTestSetup();
    $admin = User::factory()->admin()->create();

    $payload = $jobCard->fresh()->load('services')->toAdminArray();
    unset($payload['id']);
    $payload['registration'] = 'DHAKA METRO-GA-11-2345';
    $payload['services'] = [
        [
            'serviceId' => $service->id,
            'name' => $service->title,
            'price' => 3500,
            'vehicleType' => 'sedan',
        ],
        [
            'serviceId' => $service->id,
            'name' => $service->title,
            'price' => 3500,
            'vehicleType' => 'sedan',
        ],
    ];

    $this->actingAs($admin)
        ->from("/admin/job-cards/{$jobCard->id}/edit")
        ->put("/admin/job-cards/{$jobCard->id}", $payload)
        ->assertRedirect("/admin/job-cards/{$jobCard->id}/edit")
        ->assertSessionHasErrors('services.1.serviceId');

    expect($jobCard->fresh()->services()->count())->toBe(1);
});

test('a request on a job already in progress keeps the current job stage', function () {
    [$client, $booking, $jobCard] = approvalTestSetup('work_in_progress');
    $admin = User::factory()->admin()->create();
    $request = JobCardApproval::create($jobCard, approvalTestPayload(), $admin);

    expect($request->previous_status)->toBeNull()
        ->and($jobCard->fresh()->status)->toBe('work_in_progress');

    $this->actingAs($client, 'client')
        ->post("/client/approvals/{$request->id}/approve")
        ->assertRedirect(route('client.services.show', $jobCard->id));

    expect($jobCard->fresh()->status)->toBe('work_in_progress')
        ->and($jobCard->fresh()->services()->count())->toBe(2)
        ->and($jobCard->fresh()->services()->sum('price'))->toBe(6400);
});
