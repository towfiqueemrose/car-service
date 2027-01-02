<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Service;
use App\Support\BdPhone;
use App\Support\BookingCreator;
use App\Support\BookingForm;
use App\Support\BookingWorkflow;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => (string) $request->query('status', ''),
        ];

        $bookings = Booking::query()
            ->with(['service', 'serviceItems'])
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('reference', 'like', $term)
                        ->orWhere('name', 'like', $term)
                        ->orWhere('phone', 'like', $term)
                        ->orWhere('car', 'like', $term);
                });
            })
            ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(function (Booking $booking): array {
                $data = $booking->toAdminArray();
                $data['serviceTitle'] = $data['services'][0]['name'] ?? null;

                return $data;
            });

        return Inertia::render('admin/bookings/index', [
            'bookings' => $bookings,
            'filters' => $filters,
            'statuses' => Booking::STATUSES,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/bookings/create', [
            'booking' => null,
            'services' => $this->serviceOptions(),
            'statuses' => Booking::STATUSES,
            'vehicleTypes' => $this->vehicleTypeOptions(),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $data = $request->validate($this->rules($request));
        $slugs = BookingForm::normalizeSlugs(
            $data['services'] ?? null,
            $data['serviceSlug'] ?? null,
        );

        BookingCreator::create([
            'name' => $data['name'],
            'phone' => $data['phone'],
            'email' => $data['email'] ?? null,
            'car' => $data['car'],
            'vehicleType' => $data['vehicleType'],
            'services' => $slugs,
            'preferredDate' => $data['preferredDate'],
            'slot' => $data['slot'],
            'notes' => $data['notes'] ?? null,
            'status' => $data['status'],
            'adminNotes' => $data['adminNotes'] ?? null,
        ]);

        return redirect()->route('admin.bookings.index')->with('success', 'Booking created successfully.');
    }

    public function show(Booking $booking): Response
    {
        $booking->loadMissing(['service', 'serviceItems', 'jobCard']);
        $admin = $booking->toAdminArray();
        $firstSlug = $admin['services'][0]['slug'] ?? $booking->service_slug;
        $service = $firstSlug
            ? Service::query()->where('slug', $firstSlug)->first()
            : null;

        $vehicleLabel = null;
        $pricingRows = $service instanceof Service
            ? (array) ($service->toSummary()['pricingByVehicle'] ?? [])
            : [];

        foreach ($pricingRows as $row) {
            if (is_array($row) && ($row['id'] ?? null) === $booking->vehicle_type) {
                $vehicleLabel = $row['label'] ?? null;
                break;
            }
        }

        return Inertia::render('admin/bookings/show', [
            'booking' => [
                ...$admin,
                'serviceTitle' => $admin['services'][0]['name'] ?? $service?->title,
                'serviceEstimatedTime' => $service?->estimated_time,
                'servicePrice' => $admin['totalPrice'],
                'serviceBannerImage' => $service?->banner_image,
                'vehicleLabel' => $vehicleLabel,
                'jobCardId' => $booking->jobCard?->job_card_id,
            ],
            'statuses' => Booking::STATUSES,
        ]);
    }

    public function updateStatus(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(Booking::STATUSES)],
        ]);

        $booking->update(['status' => $data['status']]);

        return back()->with('success', 'Booking status updated.');
    }

    public function updateNotes(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'adminNotes' => ['nullable', 'string', 'max:2000'],
        ]);

        $notes = trim((string) ($data['adminNotes'] ?? ''));

        $booking->update([
            'admin_notes' => $notes === '' ? null : $notes,
        ]);

        return back()->with('success', 'Internal note saved.');
    }

    public function confirm(Booking $booking): RedirectResponse
    {
        BookingWorkflow::confirm($booking);

        return back()->with('success', 'Booking confirmed.');
    }

    public function cancel(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        BookingWorkflow::cancel($booking, $data['reason'] ?? null);

        return back()->with('success', 'Booking cancelled.');
    }

    public function destroy(Booking $booking): RedirectResponse
    {
        BookingWorkflow::deleteBooking($booking);

        return back()->with('success', 'Booking deleted.');
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function serviceOptions(): array
    {
        $options = [];

        foreach (Service::query()
            ->with('category')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get() as $service) {
            $options[] = $service->toSummary();
        }

        return $options;
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function vehicleTypeOptions(): array
    {
        /** @var array<string, array<string, mixed>> $options */
        $options = [];

        foreach (Service::query()->with('category')->orderBy('sort_order')->orderBy('id')->get() as $service) {
            $pricingRows = (array) ($service->toSummary()['pricingByVehicle'] ?? []);

            foreach ($pricingRows as $row) {
                if (! is_array($row)) {
                    continue;
                }

                $id = $row['id'] ?? null;

                if (! is_string($id) || $id === '' || isset($options[$id])) {
                    continue;
                }

                $options[$id] = [
                    'id' => $id,
                    'label' => $row['label'] ?? ['bn' => $id, 'en' => $id],
                ];
            }
        }

        return array_values($options);
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(Request $request): array
    {
        $usesServiceList = $request->exists('services');
        $slugs = BookingForm::normalizeSlugs(
            $usesServiceList ? $request->input('services') : null,
            $usesServiceList ? null : $request->input('serviceSlug'),
        );

        $rules = [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'email' => ['nullable', 'email', 'max:190'],
            'car' => ['required', 'string', 'max:150'],
            'vehicleType' => ['required', 'string', 'max:60', function (string $attribute, mixed $value, \Closure $fail) use ($slugs) {
                if ($slugs !== [] && ! in_array((string) $value, BookingForm::vehicleIdsForSlugs($slugs), true)) {
                    $fail('The selected vehicle type is not available for all selected services.');
                }
            }],
            'preferredDate' => ['required', 'date_format:Y-m-d'],
            'slot' => ['required', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:1500'],
            'status' => ['required', Rule::in(Booking::STATUSES)],
            'adminNotes' => ['nullable', 'string', 'max:2000'],
        ];

        if ($usesServiceList) {
            $rules['services'] = ['required', 'array', 'min:1'];
            $rules['services.*'] = [
                'required',
                'string',
                'distinct',
                Rule::exists('services', 'slug')->where('is_active', true),
            ];
        } else {
            $rules['serviceSlug'] = [
                'required',
                'string',
                Rule::exists('services', 'slug')->where('is_active', true),
            ];
        }

        return $rules;
    }
}
