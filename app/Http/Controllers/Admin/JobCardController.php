<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\JobCard;
use App\Support\BdPhone;
use App\Support\Localized;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;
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
            'taskStatuses' => JobCard::TASK_STATUSES,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules());

        JobCard::query()->create($this->attributes($data));

        return redirect()->route('admin.job-cards.index')->with('success', 'Job card created successfully.');
    }

    public function show(JobCard $jobCard): Response
    {
        return Inertia::render('admin/job-cards/show', [
            'jobCard' => [
                ...$jobCard->toAdminArray(),
                'bookingId' => $jobCard->booking?->id,
                'bookingReference' => $jobCard->booking?->reference,
                'updatedAt' => $jobCard->updated_at?->toDateTimeString(),
            ],
            'stages' => JobCard::STAGES,
            'taskStatuses' => JobCard::TASK_STATUSES,
        ]);
    }

    public function edit(JobCard $jobCard): Response
    {
        return Inertia::render('admin/job-cards/edit', [
            'jobCard' => $jobCard->toAdminArray(),
            'stages' => JobCard::STAGES,
            'taskStatuses' => JobCard::TASK_STATUSES,
        ]);
    }

    public function update(Request $request, JobCard $jobCard): RedirectResponse
    {
        $data = $request->validate($this->rules($jobCard));

        $jobCard->update($this->attributes($data, $jobCard));

        return redirect()->route('admin.job-cards.index')->with('success', 'Job card updated successfully.');
    }

    public function destroy(JobCard $jobCard): RedirectResponse
    {
        $jobCard->delete();

        return back()->with('success', 'Job card deleted.');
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
            'tasks.*.status' => ['required', Rule::in(JobCard::TASK_STATUSES)],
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

        $tasks = collect($data['tasks'] ?? [])
            ->values()
            ->map(fn (array $task, int $index): array => [
                'id' => filled($task['id'] ?? null) ? $task['id'] : 'task-'.($index + 1),
                'name' => Localized::raw($task['name'] ?? ''),
                'status' => $task['status'],
            ])
            ->all();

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
        $existing = $jobCard?->stage_timestamps ?? [];
        $timestamps = $builder->buildStageTimestamps($existing);

        if ($jobCard !== null && $statusChanged) {
            $timestamps[$data['status']] = now()->toIso8601String();
        }

        $attributes['stage_timestamps'] = $timestamps;

        return $attributes;
    }
}
