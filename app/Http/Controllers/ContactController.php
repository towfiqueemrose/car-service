<?php

namespace App\Http\Controllers;

use App\Models\ContactMessage;
use App\Support\BdPhone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ContactController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('contact');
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
            'service' => ['required', 'string', 'max:120'],
            'date' => ['required', 'date_format:Y-m-d', 'after_or_equal:today'],
            'slot' => ['required', 'string', 'max:80'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $message = ContactMessage::query()->create([
            'reference' => ContactMessage::nextReference(),
            'name' => trim($validated['name']),
            'phone' => BdPhone::normalize($validated['phone']),
            'email' => null,
            'car' => trim($validated['car']),
            'service' => $validated['service'],
            'preferred_date' => $validated['date'],
            'slot' => $validated['slot'],
            'message' => $validated['notes'] ?? null,
            'status' => 'new',
        ]);

        return back()
            ->with('contact', $message->toPublicArray())
            ->with('success', 'Your message has been sent.');
    }
}
