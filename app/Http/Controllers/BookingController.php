<?php

namespace App\Http\Controllers;

use App\Support\ServiceCatalog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function create(Request $request): Response
    {
        $services = ServiceCatalog::summaries();
        $selectedService = (string) $request->query('service', '');
        $selectedVehicle = (string) $request->query('vehicle_type', 'sedan');

        if (! in_array($selectedVehicle, ['sedan', 'suv', 'microbus'], true)) {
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
}
