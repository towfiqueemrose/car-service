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
        $actor = $request->user('client') ?? $request->user();
        $bookings = $actor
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
        $actor = $request->user('client') ?? $request->user();
        $prefillCar = mb_substr(trim((string) $request->query('car', '')), 0, 150);
        $prefillRegistration = mb_substr(trim((string) $request->query('registration', '')), 0, 60);

        return Inertia::render('client/bookings/create', [
            'services' => $services,
            'selectedService' => $selectedServices[0] ?? '',
            'selectedServices' => $selectedServices,
            'selectedVehicle' => $selection['vehicle'],
            'vehicles' => $actor->vehicles()
                ->orderByDesc('id')
                ->get()
                ->map(fn (Vehicle $vehicle): array => $vehicle->toClientArray())
                ->all(),
            'prefill' => [
                'name' => $actor->name,
                'phone' => $actor->phone ?? '',
                'email' => $actor->email,
                'car' => $prefillCar,
                'registration' => $prefillRegistration,
            ],
        ]);
    }

    public function store(StoreBookingRequest $request): RedirectResponse
    {
        $actor = $request->user('client') ?? $request->user();
        $booking = BookingCreator::create($request->validated(), $actor);

        return redirect()
            ->route('client.bookings.show', $booking)
            ->with('status', 'booking-created');
    }

    public function show(Request $request, int $booking): Response
    {
        $actor = $request->user('client') ?? $request->user();
        $record = $actor
            ->bookings()
            ->with(['service', 'serviceItems', 'jobCard'])
            ->findOrFail($booking);

        return Inertia::render('client/bookings/show', [
            'booking' => $record->toClientArray(),
        ]);
    }
}
