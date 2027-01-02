<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Requests\Client\VehicleRequest;
use App\Models\Client;
use App\Models\User;
use App\Models\Vehicle;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class VehicleController extends Controller
{
    public function index(Request $request): Response
    {
        $vehicles = $this->actor($request)
            ->vehicles()
            ->orderByDesc('id')
            ->get()
            ->map(fn (Vehicle $vehicle): array => $vehicle->toClientArray())
            ->all();

        return Inertia::render('client/vehicles/index', [
            'vehicles' => $vehicles,
        ]);
    }

    public function store(VehicleRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $actor = $this->actor($request);
        $payload = [
            'registration' => $data['registration'],
            'registration_key' => $data['registration_key'],
            'car' => $data['car'],
            'vehicle_type' => $data['vehicle_type'],
        ];
        if ($actor instanceof Client) {
            $payload['client_id'] = $actor->id;
        } else {
            $payload['user_id'] = $actor->id;
        }

        $actor->vehicles()->create($payload);

        return redirect()
            ->route('client.vehicles.index')
            ->with('status', 'vehicle-created');
    }

    public function update(VehicleRequest $request, int $vehicle): RedirectResponse
    {
        $record = $this->actor($request)
            ->vehicles()
            ->findOrFail($vehicle);
        $data = $request->validated();

        $record->update([
            'registration' => $data['registration'],
            'registration_key' => $data['registration_key'],
            'car' => $data['car'],
            'vehicle_type' => $data['vehicle_type'],
        ]);

        return redirect()
            ->route('client.vehicles.index')
            ->with('status', 'vehicle-updated');
    }

    public function destroy(Request $request, int $vehicle): RedirectResponse
    {
        $record = $this->actor($request)
            ->vehicles()
            ->findOrFail($vehicle);

        $record->delete();

        return redirect()
            ->route('client.vehicles.index')
            ->with('status', 'vehicle-deleted');
    }

    private function actor(Request $request): User|Client
    {
        $actor = $request->user('client') ?? $request->user();

        if ($actor === null) {
            abort(403);
        }

        return $actor;
    }
}
