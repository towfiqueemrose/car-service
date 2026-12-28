<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Service;
use App\Support\BdPhone;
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

        $serviceTitles = Service::query()->pluck('title', 'slug');

        $bookings = Booking::query()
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
            ->through(fn (Booking $booking): array => [
                ...$booking->toAdminArray(),
                'serviceTitle' => $booking->service_slug ? $serviceTitles->get($booking->service_slug) : null,
            ]);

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
        $data = $request->validate($this->rules());

        BookingWorkflow::createBooking([
            'reference' => Booking::nextReference(),
            ...$this->attributes($data),
        ]);

        return redirect()->route('admin.bookings.index')->with('success', 'Booking created successfully.');
    }

    public function show(Booking $booking): Response
    {
        $service = $booking->service_slug
            ? Service::query()->where('slug', $booking->service_slug)->first()
            : null;

        $vehicleLabel = null;
        $vehiclePrice = null;

        foreach ($service?->pricing_by_vehicle ?? [] as $row) {
            if (($row['id'] ?? null) === $booking->vehicle_type) {
                $vehicleLabel = $row['label'] ?? null;

                if (isset($row['price']) && is_numeric($row['price'])) {
                    $vehiclePrice = (int) $row['price'];
                }

                break;
            }
        }

        return Inertia::render('admin/bookings/show', [
            'booking' => [
                ...$booking->toAdminArray(),
                'serviceTitle' => $service?->title ?? $booking->service_title,
                'serviceEstimatedTime' => $service?->estimated_time,
                'servicePrice' => $vehiclePrice ?? $service?->price_from ?? $booking->price,
                'serviceBannerImage' => $service?->banner_image,
                'vehicleLabel' => $vehicleLabel,
                'jobCardId' => $booking->jobCard?->job_card_id,
                'jobCardDatabaseId' => $booking->jobCard?->id,
                'jobCardStatus' => $booking->jobCard?->status,
            ],
            'statuses' => Booking::STATUSES,
        ]);
    }

    public function confirm(Booking $booking): RedirectResponse
    {
        if ($booking->status !== 'pending') {
            return back()->with('error', 'Only pending bookings can be confirmed.');
        }

        if ($booking->jobCard?->status === 'cancelled') {
            return back()->with('error', 'This booking has a cancelled job card.');
        }

        BookingWorkflow::confirm($booking);

        return back()->with('success', 'Booking confirmed.');
    }

    public function cancel(Request $request, Booking $booking): RedirectResponse
    {
        $data = $request->validate([
            'reason' => ['nullable', 'string', 'max:500'],
        ]);

        if (in_array($booking->status, ['completed', 'cancelled'], true)) {
            return back()->with('error', 'This booking cannot be cancelled.');
        }

        BookingWorkflow::cancel($booking, $data['reason'] ?? null);

        return back()->with('success', 'Booking cancelled.');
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
        return Service::query()
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Service $service): array => ['slug' => $service->slug, 'title' => $service->title])
            ->all();
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function vehicleTypeOptions(): array
    {
        $options = [];

        foreach (Service::query()->orderBy('sort_order')->orderBy('id')->get() as $service) {
            foreach ($service->pricing_by_vehicle ?? [] as $row) {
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
    private function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'email' => ['nullable', 'email', 'max:190'],
            'car' => ['required', 'string', 'max:150'],
            'registration' => ['nullable', 'string', 'max:60'],
            'vehicleType' => ['required', 'string', 'max:60'],
            'serviceSlug' => ['nullable', 'string', Rule::exists('services', 'slug')],
            'preferredDate' => ['required', 'date_format:Y-m-d'],
            'slot' => ['required', 'string', 'max:80'],
            'slotKey' => ['nullable', 'string', Rule::in(Booking::SLOTS)],
            'notes' => ['nullable', 'string', 'max:1500'],
            'status' => ['required', Rule::in(Booking::STATUSES)],
            'adminNotes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    private function attributes(array $data): array
    {
        $car = trim($data['car']);
        $vehicle = Booking::parseVehicle($car);
        $serviceSlug = $data['serviceSlug'] ?? null;
        $snapshot = Booking::resolveServiceSnapshot($serviceSlug, $data['vehicleType']);
        $status = $data['status'];

        return [
            'name' => trim($data['name']),
            'phone' => BdPhone::normalize($data['phone']),
            'email' => $data['email'] ?? null,
            'car' => $car,
            'vehicle_brand' => $vehicle['vehicle_brand'],
            'vehicle_model' => $vehicle['vehicle_model'],
            'vehicle_year' => $vehicle['vehicle_year'],
            'registration' => isset($data['registration']) && trim((string) $data['registration']) !== ''
                ? strtoupper(trim((string) $data['registration']))
                : null,
            'vehicle_type' => $data['vehicleType'],
            'service_slug' => $serviceSlug,
            'service_title' => $snapshot['service_title'],
            'price' => $snapshot['price'],
            'preferred_date' => $data['preferredDate'],
            'slot' => $data['slot'],
            'slot_key' => $data['slotKey'] ?? Booking::slotKeyFromText($data['slot']),
            'notes' => $data['notes'] ?? null,
            'status' => $status,
            'confirmed_at' => in_array($status, ['confirmed', 'in_progress', 'completed'], true) ? now() : null,
            'admin_notes' => $data['adminNotes'] ?? null,
        ];
    }
}
