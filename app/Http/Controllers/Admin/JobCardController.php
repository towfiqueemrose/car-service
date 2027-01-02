<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\JobCard;
use App\Models\JobCardChangeRequest;
use App\Models\PaymentReceipt;
use App\Models\Service;
use App\Support\BdPhone;
use App\Support\BookingWorkflow;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class JobCardController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => (string) $request->query('status', ''),
        ];

        $jobCards = JobCard::query()
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('job_card_id', 'like', $term)
                        ->orWhere('customer_name', 'like', $term)
                        ->orWhere('phone', 'like', $term)
                        ->orWhere('registration', 'like', $term)
                        ->orWhere('estimate_id', 'like', $term);
                });
            })
            ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
            ->latest('status_updated_at')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (JobCard $jobCard): array => $jobCard->toAdminSummary());

        return Inertia::render('admin/job-cards/index', [
            'jobCards' => $jobCards,
            'filters' => $filters,
            'stages' => JobCard::STAGES,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/job-cards/create', [
            'jobCard' => null,
            'stages' => JobCard::STAGES,
            'serviceOptions' => $this->serviceOptions(),
            'bookingVehicleType' => null,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());
        $this->assertUniqueServiceLines($data['services'] ?? []);

        DB::transaction(function () use ($data): void {
            $jobCard = JobCard::query()->create($this->attributes($data));
            $this->syncServices($jobCard, $data['services'] ?? []);
        });

        return redirect()->route('admin.job-cards.index')->with('success', 'Job card created successfully.');
    }

    public function show(JobCard $jobCard): Response
    {
        $jobCard->load([
            'services',
            'booking.user',
            'booking.service',
            'booking.serviceItems',
            'changeRequests.items',
            'changeRequests.requester',
            'changeRequests.responder',
            'changeRequests.clientResponder',
            'paymentReceipt.items',
        ]);

        $approvalRequests = $jobCard->changeRequests
            ->sortByDesc('id')
            ->values()
            ->map(fn (JobCardChangeRequest $request): array => $request->toAdminArray())
            ->all();

        return Inertia::render('admin/job-cards/show', [
            'jobCard' => [
                ...$jobCard->toAdminArray(),
                'bookingId' => $jobCard->booking?->id,
                'bookingReference' => $jobCard->booking?->reference,
                'updatedAt' => $jobCard->updated_at?->toDateTimeString(),
            ],
            'paymentReceipt' => $jobCard->paymentReceipt?->toReceiptArray(),
            'stages' => JobCard::STAGES,
            'approvalRequests' => $approvalRequests,
            'clientLinked' => $jobCard->booking?->client_id !== null || $jobCard->booking?->user_id !== null,
            'approvalClientName' => $jobCard->booking?->user?->name,
            'serviceOptions' => $this->approvalServiceOptions(),
            'bookingVehicleType' => $jobCard->booking?->vehicle_type,
        ]);
    }

    public function edit(JobCard $jobCard): Response
    {
        $jobCard->load(['services', 'booking']);

        return Inertia::render('admin/job-cards/edit', [
            'jobCard' => $jobCard->toAdminArray(),
            'stages' => JobCard::STAGES,
            'serviceOptions' => $this->serviceOptions(),
            'bookingVehicleType' => $jobCard->booking?->vehicle_type,
        ]);
    }

    public function update(Request $request, JobCard $jobCard): RedirectResponse
    {
        $data = $request->validate($this->rules($jobCard));
        $this->assertUniqueServiceLines($data['services'] ?? []);

        DB::transaction(function () use ($data, $jobCard): void {
            $jobCard->update($this->attributes($data, $jobCard));

            if (array_key_exists('services', $data)) {
                $this->syncServices($jobCard, $data['services'] ?? []);
            }
        });

        return redirect()->route('admin.job-cards.index')->with('success', 'Job card updated successfully.');
    }

    public function updateStatus(Request $request, JobCard $jobCard): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(JobCard::STAGES)],
        ]);

        $status = (string) $data['status'];

        $currentIndex = array_search($jobCard->status, JobCard::STAGES, true);
        $nextIndex = array_search($status, JobCard::STAGES, true);

        if ($currentIndex !== false && $nextIndex !== false && $nextIndex < $currentIndex) {
            return back()->with('error', 'Status cannot be moved back to a previous stage.');
        }

        $jobCard->status = $status;
        $timestamps = $jobCard->buildStageTimestamps($jobCard->stage_timestamps ?? []);
        $updates = [
            'status' => $status,
            'stage_timestamps' => $timestamps,
            'status_updated_at' => now(),
        ];

        if (in_array($status, ['checked_in', 'inspection', 'work_in_progress'], true) && $jobCard->check_in_at === null) {
            $updates['check_in_at'] = now();
        }

        $jobCard->update($updates);
        BookingWorkflow::syncBookingStatusFromJobCard($jobCard->fresh());

        return back()->with('success', 'Job card status updated.');
    }

    public function receipt(JobCard $jobCard): Response
    {
        $this->ensureReceiptUnlocked($jobCard);

        $jobCard->load(['services', 'booking']);
        $receipt = $this->resolvePaymentReceipt($jobCard);

        return Inertia::render('admin/job-cards/receipt', [
            'jobCard' => [
                ...$jobCard->toAdminArray(),
                'bookingReference' => $jobCard->booking?->reference,
                'createdAt' => $jobCard->created_at?->toDateTimeString(),
            ],
            'paymentReceipt' => $receipt->toReceiptArray(),
            'stages' => JobCard::STAGES,
        ]);
    }

    public function updateDiscount(Request $request, JobCard $jobCard): RedirectResponse
    {
        $this->ensureReceiptUnlocked($jobCard);

        $receipt = $this->resolvePaymentReceipt($jobCard);

        $data = $request->validate([
            'discount' => ['required', 'integer', 'min:0', 'max:'.(int) $receipt->subtotal],
        ]);

        $receipt->discount = (int) $data['discount'];
        $receipt->recalculateTotal();
        $receipt->save();

        return back()->with('success', 'Discount updated.');
    }

    public function syncReceipt(JobCard $jobCard): RedirectResponse
    {
        $this->ensureReceiptUnlocked($jobCard);
        $this->resolvePaymentReceipt($jobCard, true);

        return back()->with('success', 'Receipt synced from job card services.');
    }

    private function resolvePaymentReceipt(JobCard $jobCard, bool $forceSync = false): PaymentReceipt
    {
        $jobCard->loadMissing('services');

        $receipt = PaymentReceipt::query()->with('items')->where('job_card_id', $jobCard->id)->first();

        if ($receipt === null) {
            $subtotal = (int) $jobCard->services->sum('price');

            $receipt = DB::transaction(function () use ($jobCard, $subtotal): PaymentReceipt {
                $receipt = PaymentReceipt::query()->create([
                    'job_card_id' => $jobCard->id,
                    'receipt_number' => PaymentReceipt::nextReceiptNumber(),
                    'subtotal' => $subtotal,
                    'discount' => 0,
                    'total' => $subtotal,
                    'issued_at' => now(),
                    'created_by' => request()->user()?->id,
                ]);

                $this->snapshotReceiptItems($receipt, $jobCard);

                return $receipt->load('items');
            });

            return $receipt;
        }

        if ($forceSync) {
            DB::transaction(function () use ($jobCard, $receipt): void {
                $subtotal = (int) $jobCard->services->sum('price');
                $receipt->subtotal = $subtotal;
                $receipt->recalculateTotal();
                $receipt->save();

                $receipt->items()->delete();
                $this->snapshotReceiptItems($receipt, $jobCard);
            });

            $receipt->load('items');
        }

        return $receipt;
    }

    private function snapshotReceiptItems(PaymentReceipt $receipt, JobCard $jobCard): void
    {
        foreach ($jobCard->services->values() as $index => $service) {
            $receipt->items()->create([
                'job_card_service_id' => $service->id,
                'name' => $service->name,
                'price' => (int) $service->price,
                'vehicle_type' => $service->vehicle_type,
                'sort_order' => $index,
            ]);
        }
    }

    public function destroy(JobCard $jobCard): RedirectResponse
    {
        $jobCard->delete();

        return back()->with('success', 'Job card deleted.');
    }

    private function ensureReceiptUnlocked(JobCard $jobCard): void
    {
        $currentIndex = array_search($jobCard->status, JobCard::STAGES, true);
        $unlockIndex = array_search('work_in_progress', JobCard::STAGES, true);

        if ($currentIndex === false || $unlockIndex === false || $currentIndex < $unlockIndex) {
            abort(403, 'Payment receipt is available from Work in progress stage.');
        }
    }

    /**
     * @param  array<int|string, mixed>  $services
     */
    private function assertUniqueServiceLines(array $services): void
    {
        $seenServiceIds = [];

        foreach (array_values($services) as $index => $service) {
            if (! is_array($service)) {
                continue;
            }

            $serviceId = filled($service['serviceId'] ?? null)
                ? (int) $service['serviceId']
                : null;

            if ($serviceId === null) {
                continue;
            }

            if (in_array($serviceId, $seenServiceIds, true)) {
                throw ValidationException::withMessages([
                    "services.{$index}.serviceId" => 'This service is already added to the job card.',
                ]);
            }

            $seenServiceIds[] = $serviceId;
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(?JobCard $jobCard = null): array
    {
        $id = $jobCard?->id;

        return [
            'jobCardId' => ['required', 'string', 'max:40', Rule::unique('job_cards', 'job_card_id')->ignore($id)],
            'customerName' => ['required', 'string', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'registration' => ['required', 'string', 'max:60'],
            'vehicleBrand' => ['required', 'string', 'max:80'],
            'vehicleModel' => ['required', 'string', 'max:120'],
            'vehicleYear' => ['nullable', 'integer', 'min:1980', 'max:'.(now()->year + 1)],
            'status' => ['required', Rule::in(JobCard::STAGES)],
            'checkInAt' => ['required', 'date'],
            'eta' => ['required', 'date', 'after:checkInAt'],
            'advisorName' => ['required', 'array', Localized::atLeastOne('Enter the advisor name in Bangla or English.')],
            'advisorName.bn' => ['nullable', 'string', 'max:120'],
            'advisorName.en' => ['nullable', 'string', 'max:120'],
            'advisorRole' => ['required', 'array', Localized::atLeastOne('Enter the advisor role in Bangla or English.')],
            'advisorRole.bn' => ['nullable', 'string', 'max:120'],
            'advisorRole.en' => ['nullable', 'string', 'max:120'],
            'advisorPhone' => ['nullable', 'string', 'max:30'],
            'estimateId' => ['nullable', 'string', 'max:60', Rule::unique('job_cards', 'estimate_id')->ignore($id)],
            'tasks' => ['nullable', 'array'],
            'tasks.*.id' => ['nullable', 'string', 'max:60'],
            'tasks.*.name' => ['required', 'array', Localized::atLeastOne('Enter each task name in Bangla or English.')],
            'tasks.*.name.bn' => ['nullable', 'string', 'max:255'],
            'tasks.*.name.en' => ['nullable', 'string', 'max:255'],
            'services' => ['nullable', 'array'],
            'services.*.serviceId' => ['nullable', 'integer', Rule::exists('services', 'id')],
            'services.*.name' => ['required', 'array', Localized::atLeastOne('Enter each service name in Bangla or English.')],
            'services.*.name.bn' => ['nullable', 'string', 'max:255'],
            'services.*.name.en' => ['nullable', 'string', 'max:255'],
            'services.*.price' => ['required', 'integer', 'min:0', 'max:10000000'],
            'services.*.vehicleType' => ['nullable', 'string', 'max:30'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data, ?JobCard $jobCard = null): array
    {
        $checkIn = Carbon::parse($data['checkInAt']);
        $eta = Carbon::parse($data['eta']);
        $statusChanged = $jobCard === null || $jobCard->status !== $data['status'];

        $tasks = [];
        $taskRows = $data['tasks'] ?? [];

        if (is_array($taskRows)) {
            foreach (array_values($taskRows) as $index => $task) {
                if (! is_array($task)) {
                    continue;
                }

                $tasks[] = [
                    'id' => filled($task['id'] ?? null) ? $task['id'] : 'task-'.($index + 1),
                    'name' => Localized::raw($task['name'] ?? ''),
                ];
            }
        }

        $attributes = [
            'job_card_id' => strtoupper(trim($data['jobCardId'])),
            'customer_name' => trim($data['customerName']),
            'phone' => BdPhone::normalize($data['phone']),
            'registration' => strtoupper(trim($data['registration'])),
            'vehicle_brand' => trim($data['vehicleBrand']),
            'vehicle_model' => trim($data['vehicleModel']),
            'vehicle_year' => $data['vehicleYear'] ?? null,
            'status' => $data['status'],
            'check_in_at' => $checkIn,
            'eta' => $eta,
            'status_updated_at' => $statusChanged ? now() : $jobCard->status_updated_at,
            'advisor_name' => Localized::raw($data['advisorName']),
            'advisor_role' => Localized::raw($data['advisorRole']),
            'advisor_phone' => $data['advisorPhone'] ?? null,
            'estimate_id' => $data['estimateId'] ?? null,
            'tasks' => $tasks,
            'notes' => $data['notes'] ?? null,
        ];

        $builder = new JobCard([
            'status' => $data['status'],
            'check_in_at' => $checkIn,
        ]);
        $existingStages = $jobCard !== null ? $jobCard->stage_timestamps : [];
        $existing = is_array($existingStages) ? $existingStages : [];
        $timestamps = $builder->buildStageTimestamps($existing);

        if ($jobCard !== null && $statusChanged) {
            $timestamps[$data['status']] = now()->toIso8601String();
        }

        $attributes['stage_timestamps'] = $timestamps;

        return $attributes;
    }

    /**
     * @param  array<int, array<string, mixed>>  $services
     */
    private function syncServices(JobCard $jobCard, array $services): void
    {
        $jobCard->services()->delete();

        foreach (array_values($services) as $service) {
            $jobCard->services()->create([
                'service_id' => filled($service['serviceId'] ?? null) ? (int) $service['serviceId'] : null,
                'name' => Localized::raw($service['name'] ?? ''),
                'price' => (int) ($service['price'] ?? 0),
                'vehicle_type' => filled($service['vehicleType'] ?? null) ? (string) $service['vehicleType'] : null,
            ]);
        }
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function serviceOptions(): array
    {
        $options = [];

        foreach (Service::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get() as $service) {
            $options[] = $service->toAdminOption();
        }

        return $options;
    }

    /**
     * @return array<int, array<string, mixed>>
     */
    private function approvalServiceOptions(): array
    {
        return Service::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Service $service): array => $service->toAdminOption())
            ->all();
    }
}
