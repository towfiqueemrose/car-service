<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Requests\Client\StoreBookingRequest;
use App\Models\Booking;
use App\Models\Vehicle;
use App\Support\BookingCreator;
use App\Support\BookingForm;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function index(Request $request): Response
    {
        $bookings = $request->user()
            ->bookings()
            ->with(['service', 'serviceItems', 'jobCard'])
            ->latest('id')
            ->paginate(8)
            ->withQueryString()
            ->through(fn (Booking $booking): array => $booking->toClientSummary());

        return Inertia::render('client/bookings/index', [
            'bookings' => $bookings,
        ]);
    }

    public function create(Request $request): Response
    {
        $services = BookingForm::services();
        $selection = BookingForm::resolveMultiSelection(
            $services,
            $request->query('services', $request->query('service', '')),
            (string) $request->query('vehicle_type', 'sedan'),
        );
        $selectedServices = $selection['services'];
        $user = $request->user();
        $prefillCar = mb_substr(trim((string) $request->query('car', '')), 0, 150);

        return Inertia::render('client/bookings/create', [
            'services' => $services,
            'selectedService' => $selectedServices[0] ?? '',
            'selectedServices' => $selectedServices,
            'selectedVehicle' => $selection['vehicle'],
            'vehicles' => $user->vehicles()
                ->orderByDesc('id')
                ->get()
                ->map(fn (Vehicle $vehicle): array => $vehicle->toClientArray())
                ->all(),
            'prefill' => [
                'name' => $user->name,
                'phone' => $user->phone ?? '',
                'email' => $user->email,
                'car' => $prefillCar,
            ],
        ]);
    }

    public function store(StoreBookingRequest $request): RedirectResponse
    {
        $booking = BookingCreator::create($request->validated(), $request->user());

        return redirect()
            ->route('client.bookings.show', $booking)
            ->with('status', 'booking-created');
    }

    public function show(Request $request, int $booking): Response
    {
        $record = $request->user()
            ->bookings()
            ->with(['service', 'serviceItems', 'jobCard'])
            ->findOrFail($booking);

        return Inertia::render('client/bookings/show', [
            'booking' => $record->toClientArray(),
        ]);
    }
}
