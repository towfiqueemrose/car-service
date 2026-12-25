<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\Service;
use App\Support\BdPhone;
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

        if (! in_array($selectedVehicle, Booking::VEHICLE_TYPES, true)) {
            $selectedVehicle = 'sedan';
        }

        if (! in_array($selectedService, array_column($services, 'slug'), true)) {
            $selectedService = '';
        }

        return Inertia::render('booking', [
            'services' => $services,
            'selectedService' => $selectedService,
            'selectedVehicle' => $selectedVehicle,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'car' => ['required', 'string', 'min:2', 'max:150'],
            'service' => ['required', 'string', Rule::exists('services', 'slug')->where('is_active', true)],
            'vehicleType' => ['required', 'string', Rule::in(Booking::VEHICLE_TYPES)],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'slot' => ['required', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:1500'],
        ]);

        $booking = Booking::query()->create([
            'reference' => Booking::nextReference(),
            'name' => trim($validated['name']),
            'phone' => BdPhone::normalize($validated['phone']),
            'car' => trim($validated['car']),
            'vehicle_type' => $validated['vehicleType'],
            'service_slug' => $validated['service'],
            'preferred_date' => $validated['date'],
            'slot' => $validated['slot'],
            'notes' => $validated['notes'] ?? null,
            'status' => 'pending',
        ]);

        return back()
            ->with('booking', $booking->toPublicArray())
            ->with('success', 'Your booking request has been saved.');
    }
}
