<?php

namespace App\Http\Controllers;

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
    public function create(Request $request): Response
    {
        $services = Service::query()
            ->with('category')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Service $service): array => $service->toSummary())
            ->all();

        $selectedService = (string) $request->query('service', '');
        $selectedVehicle = (string) $request->query('vehicle_type', 'sedan');

        $allVehicleIds = collect($services)
            ->flatMap(fn (array $service): array => array_column($service['pricingByVehicle'], 'id'))
            ->unique()
            ->values()
            ->all();

        if (! in_array($selectedVehicle, $allVehicleIds, true)) {
            $selectedVehicle = in_array('sedan', $allVehicleIds, true)
                ? 'sedan'
                : ($allVehicleIds[0] ?? 'sedan');
        }

        if (! in_array($selectedService, array_column($services, 'slug'), true)) {
            $selectedService = '';
        }

        if ($selectedService !== '') {
            $service = collect($services)->firstWhere('slug', $selectedService);
            $serviceVehicleIds = array_column($service['pricingByVehicle'] ?? [], 'id');

            if (! in_array($selectedVehicle, $serviceVehicleIds, true)) {
                $selectedVehicle = $serviceVehicleIds[0] ?? $selectedVehicle;
            }
        }

        return Inertia::render('booking', [
            'services' => $services,
            'selectedService' => $selectedService,
            'selectedVehicle' => $selectedVehicle,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $service = Service::query()
            ->where('slug', (string) $request->input('service'))
            ->where('is_active', true)
            ->first();

        $vehicleIds = $service
            ? collect($service->pricing_by_vehicle ?? [])
                ->pluck('id')
                ->filter()
                ->values()
                ->all()
            : [];

        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'car' => ['required', 'string', 'min:2', 'max:150'],
            'registration' => ['nullable', 'string', 'max:60'],
            'service' => ['required', 'string', Rule::exists('services', 'slug')->where('is_active', true)],
            'vehicleType' => ['required', 'string', Rule::in($vehicleIds)],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'slot' => ['required', 'string', 'max:80'],
            'slotKey' => ['nullable', 'string', Rule::in(Booking::SLOTS)],
            'notes' => ['nullable', 'string', 'max:1500'],
        ]);

        $vehicle = Booking::parseVehicle(trim($validated['car']));
        $snapshot = Booking::resolveServiceSnapshot($validated['service'], $validated['vehicleType']);

        $booking = BookingWorkflow::createBooking([
            'reference' => Booking::nextReference(),
            'name' => trim($validated['name']),
            'phone' => BdPhone::normalize($validated['phone']),
            'car' => trim($validated['car']),
            'vehicle_brand' => $vehicle['vehicle_brand'],
            'vehicle_model' => $vehicle['vehicle_model'],
            'vehicle_year' => $vehicle['vehicle_year'],
            'registration' => isset($validated['registration']) && trim((string) $validated['registration']) !== ''
                ? strtoupper(trim((string) $validated['registration']))
                : null,
            'vehicle_type' => $validated['vehicleType'],
            'service_slug' => $validated['service'],
            'service_title' => $snapshot['service_title'],
            'price' => $snapshot['price'],
            'preferred_date' => $validated['date'],
            'slot' => $validated['slot'],
            'slot_key' => $validated['slotKey'] ?? Booking::slotKeyFromText($validated['slot']),
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        return back()
            ->with('booking', $booking->toPublicArray())
            ->with('success', 'Your booking request has been saved.');
    }
}
