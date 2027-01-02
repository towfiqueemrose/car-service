<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Client;
use App\Models\Vehicle;
use App\Support\BdPhone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ClientController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
        ];

        $clients = Client::query()
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('name', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('phone', 'like', $term);
                });
            })
            ->latest('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Client $client): array => $this->row($client));

        return Inertia::render('admin/clients/index', [
            'clients' => $clients,
            'filters' => $filters,
        ]);
    }

    public function show(Client $client): Response
    {
        $client->loadCount(['bookings', 'vehicles', 'jobCards']);

        $recentBookings = $client->bookings()
            ->with(['serviceItems', 'service', 'jobCard.services'])
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(fn ($booking) => $this->bookingRow($booking))
            ->values();

        $recentVehicles = $client->vehicles()
            ->latest('id')
            ->limit(5)
            ->get()
            ->map(fn ($vehicle) => $this->vehicleRow($vehicle))
            ->values();

        return Inertia::render('admin/clients/show', [
            'client' => $this->detail($client),
            'stats' => [
                'bookingsCount' => (int) $client->bookings_count,
                'vehiclesCount' => (int) $client->vehicles_count,
                'jobCardsCount' => (int) $client->job_cards_count,
                'productOrdersCount' => 0,
            ],
            'recentBookings' => $recentBookings,
            'recentVehicles' => $recentVehicles,
            'productOrdersAvailable' => false,
        ]);
    }

    public function bookings(Client $client): Response
    {
        $client->loadCount(['bookings', 'vehicles', 'jobCards']);

        $bookings = $client->bookings()
            ->with(['serviceItems', 'service', 'jobCard.services'])
            ->latest('id')
            ->get()
            ->map(fn ($booking) => $this->bookingRow($booking))
            ->values();

        return Inertia::render('admin/clients/bookings', [
            'client' => $this->detail($client),
            'stats' => [
                'bookingsCount' => (int) $client->bookings_count,
                'vehiclesCount' => (int) $client->vehicles_count,
                'jobCardsCount' => (int) $client->job_cards_count,
                'productOrdersCount' => 0,
            ],
            'bookings' => $bookings,
        ]);
    }

    public function vehicles(Client $client): Response
    {
        $client->loadCount(['bookings', 'vehicles', 'jobCards']);

        $vehicles = $client->vehicles()
            ->latest('id')
            ->get()
            ->map(fn ($vehicle) => $this->vehicleRow($vehicle))
            ->values();

        return Inertia::render('admin/clients/vehicles', [
            'client' => $this->detail($client),
            'stats' => [
                'bookingsCount' => (int) $client->bookings_count,
                'vehiclesCount' => (int) $client->vehicles_count,
                'jobCardsCount' => (int) $client->job_cards_count,
                'productOrdersCount' => 0,
            ],
            'vehicles' => $vehicles,
        ]);
    }

    public function vehicleHistory(Client $client, Vehicle $vehicle): Response
    {
        abort_unless((int) $vehicle->client_id === (int) $client->id, 404);

        $bookings = $client->bookings()
            ->with(['serviceItems', 'service', 'jobCard.services'])
            ->where(function ($query) use ($vehicle) {
                $query->where('vehicle_id', $vehicle->id);

                if ($vehicle->registration_key) {
                    $query->orWhere('registration', $vehicle->registration);
                }
            })
            ->latest('id')
            ->get()
            ->map(fn ($booking) => $this->bookingRow($booking))
            ->values();

        $totalSpent = (int) $bookings->sum('totalPrice');
        $completedCount = $bookings->where('status', 'completed')->count();

        return Inertia::render('admin/clients/vehicle-history', [
            'client' => $this->detail($client),
            'vehicle' => $this->vehicleRow($vehicle),
            'stats' => [
                'bookingsCount' => $bookings->count(),
                'completedCount' => $completedCount,
                'totalSpent' => $totalSpent,
            ],
            'bookings' => $bookings,
        ]);
    }

    public function orders(Client $client): Response
    {
        $client->loadCount(['bookings', 'vehicles', 'jobCards']);

        return Inertia::render('admin/clients/orders', [
            'client' => $this->detail($client),
            'stats' => [
                'bookingsCount' => (int) $client->bookings_count,
                'vehiclesCount' => (int) $client->vehicles_count,
                'jobCardsCount' => (int) $client->job_cards_count,
                'productOrdersCount' => 0,
            ],
            'orders' => [],
            'productOrdersAvailable' => false,
        ]);
    }

    public function edit(Client $client): Response
    {
        return Inertia::render('admin/clients/edit', [
            'client' => $this->row($client),
        ]);
    }

    public function update(Request $request, Client $client): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:190', Rule::unique('clients', 'email')->ignore($client->id)],
            'phone' => ['nullable', 'string', 'max:30'],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'password_confirmation' => ['nullable', 'string'],
        ]);

        $attributes = [
            'name' => trim($data['name']),
            'email' => $data['email'],
            'phone' => filled($data['phone'] ?? null) ? BdPhone::normalize($data['phone']) : null,
        ];

        if (filled($data['password'] ?? null)) {
            $attributes['password'] = $data['password'];
        }

        $client->update($attributes);

        return redirect()->route('admin.clients.index')->with('success', 'Client updated successfully.');
    }

    public function destroy(Client $client): RedirectResponse
    {
        $client->delete();

        return back()->with('success', 'Client deleted.');
    }

    /**
     * @return array<string, mixed>
     */
    private function row(Client $client): array
    {
        return [
            'id' => $client->id,
            'name' => $client->name,
            'email' => $client->email,
            'phone' => $client->phone,
            'createdAt' => $client->created_at?->format('Y-m-d'),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function detail(Client $client): array
    {
        return [
            ...$this->row($client),
            'termsAcceptedAt' => $client->terms_accepted_at?->toDateTimeString(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function bookingRow($booking): array
    {
        $admin = $booking->toAdminArray();
        $jobCard = $booking->jobCard;

        return [
            ...$admin,
            'jobCard' => $jobCard ? [
                'id' => $jobCard->id,
                'jobCardId' => $jobCard->job_card_id,
                'status' => $jobCard->status,
                'services' => $jobCard->services->map(fn ($service): array => [
                    'id' => $service->id,
                    'name' => $service->name,
                    'price' => (int) $service->price,
                    'vehicleType' => $service->vehicle_type,
                ])->values()->all(),
            ] : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    private function vehicleRow($vehicle): array
    {
        return [
            'id' => $vehicle->id,
            'registration' => $vehicle->registration,
            'car' => $vehicle->car,
            'vehicleType' => $vehicle->vehicle_type,
            'createdAt' => $vehicle->created_at?->toDateTimeString(),
        ];
    }
}
