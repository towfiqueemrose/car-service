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
            'email' => ['nullable', 'email', 'max:190'],
            'car' => ['nullable', 'string', 'max:150'],
            'message' => ['required', 'string', 'min:5', 'max:2000'],
        ]);

        $message = ContactMessage::query()->create([
            'reference' => ContactMessage::nextReference(),
            'name' => trim($validated['name']),
            'phone' => BdPhone::normalize($validated['phone']),
            'email' => $validated['email'] ?? null,
            'car' => isset($validated['car']) ? trim($validated['car']) : null,
            'service' => null,
            'preferred_date' => null,
            'slot' => null,
            'message' => trim($validated['message']),
            'status' => 'new',
        ]);

        return back()
            ->with('contact', $message->toPublicArray())
            ->with('success', 'Your message has been sent.');
    }
}
