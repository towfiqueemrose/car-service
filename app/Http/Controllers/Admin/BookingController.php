<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\JobCard;
use App\Models\Service;
use App\Support\BdPhone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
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

        DB::transaction(function () use ($data): void {
            $booking = Booking::query()->create([
                'reference' => Booking::nextReference(),
                ...$this->attributes($data),
            ]);

            JobCard::createForBooking($booking);
        });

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
                'serviceTitle' => $service?->title,
                'serviceEstimatedTime' => $service?->estimated_time,
                'servicePrice' => $vehiclePrice ?? $service?->price_from,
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

    public function destroy(Booking $booking): RedirectResponse
    {
        $booking->delete();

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
            'vehicleType' => ['required', 'string', 'max:60'],
            'serviceSlug' => ['nullable', 'string', Rule::exists('services', 'slug')],
            'preferredDate' => ['required', 'date_format:Y-m-d'],
            'slot' => ['required', 'string', 'max:80'],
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
        return [
            'name' => trim($data['name']),
            'phone' => BdPhone::normalize($data['phone']),
            'email' => $data['email'] ?? null,
            'car' => trim($data['car']),
            'vehicle_type' => $data['vehicleType'],
            'service_slug' => $data['serviceSlug'] ?? null,
            'preferred_date' => $data['preferredDate'],
            'slot' => $data['slot'],
            'notes' => $data['notes'] ?? null,
            'status' => $data['status'],
            'admin_notes' => $data['adminNotes'] ?? null,
        ];
    }
}
