<?php

namespace App\Http\Controllers;

use App\Support\BdPhone;
use App\Support\BookingCreator;
use App\Support\BookingForm;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    public function create(Request $request): Response
    {
        $services = BookingForm::services();
        $selection = BookingForm::resolveMultiSelection(
            $services,
            $request->query('services', $request->query('service', '')),
            (string) $request->query('vehicle_type', 'sedan'),
        );
        $selectedServices = $selection['services'];
        $selectedService = $selectedServices[0] ?? '';
        $selectedVehicle = $selection['vehicle'];
        $prefillCar = mb_substr(trim((string) $request->query('car', '')), 0, 150);

        $user = $request->user();
        $prefill = [
            'name' => '',
            'phone' => '',
            'email' => '',
            'registration' => '',
            'car' => $prefillCar,
        ];

        if ($user !== null) {
            $prefill['name'] = $user->name;
            $prefill['phone'] = $user->phone ?? '';
            $prefill['email'] = $user->email ?? '';
        }

        return Inertia::render('booking', [
            'services' => $services,
            'selectedService' => $selectedService,
            'selectedServices' => $selectedServices,
            'selectedVehicle' => $selectedVehicle,
            'prefill' => $prefill,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $usesServiceList = $request->exists('services');
        $slugs = BookingForm::normalizeSlugs(
            $usesServiceList ? $request->input('services') : null,
            $usesServiceList ? null : $request->input('service'),
        );
        $vehicleIds = BookingForm::vehicleIdsForSlugs($slugs);

        $rules = [
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'email' => ['nullable', 'email', 'max:255'],
            'registration' => ['nullable', 'string', 'max:60', 'regex:/^[A-Za-z0-9\\s.\\-\\/]+$/'],
            'car' => ['required', 'string', 'min:2', 'max:150'],
            'vehicleType' => ['required', 'string', Rule::in($vehicleIds)],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'slot' => ['required', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:1500'],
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
            $rules['service'] = [
                'required',
                'string',
                Rule::exists('services', 'slug')->where('is_active', true),
            ];
        }

        $validated = $request->validate($rules, [
            'registration.regex' => 'Registration number must use English letters and numbers only.',
        ]);

        $validated['email'] = filled($validated['email'] ?? null) ? trim((string) $validated['email']) : null;
        $validated['registration'] = trim((string) ($validated['registration'] ?? ''));

        $booking = BookingCreator::create($validated, $request->user());

        return back()
            ->with('booking', $booking->toPublicArray())
            ->with('success', 'Your booking request has been saved.');
    }
}
