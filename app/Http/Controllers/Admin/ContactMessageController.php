<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactMessage;
use App\Support\BdPhone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ContactMessageController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = [
            'q' => trim((string) $request->query('q', '')),
            'status' => (string) $request->query('status', ''),
        ];

        $messages = ContactMessage::query()
            ->when($filters['q'] !== '', function ($query) use ($filters) {
                $term = '%'.$filters['q'].'%';
                $query->where(function ($inner) use ($term) {
                    $inner->where('reference', 'like', $term)
                        ->orWhere('name', 'like', $term)
                        ->orWhere('phone', 'like', $term)
                        ->orWhere('email', 'like', $term)
                        ->orWhere('car', 'like', $term)
                        ->orWhere('message', 'like', $term);
                });
            })
            ->when($filters['status'] !== '', fn ($query) => $query->where('status', $filters['status']))
            ->latest()
            ->paginate(12)
            ->withQueryString()
            ->through(fn (ContactMessage $message): array => $message->toAdminArray());

        $counts = ContactMessage::query()
            ->selectRaw('status, count(*) as total')
            ->groupBy('status')
            ->pluck('total', 'status');

        $stats = [
            'total' => (int) $counts->sum(),
        ];

        foreach (ContactMessage::STATUSES as $status) {
            $stats[$status] = (int) ($counts[$status] ?? 0);
        }

        return Inertia::render('admin/messages/index', [
            'messages' => $messages,
            'filters' => $filters,
            'statuses' => ContactMessage::STATUSES,
            'stats' => $stats,
        ]);
    }

    public function edit(ContactMessage $message): Response
    {
        if ($message->status === 'new') {
            $message->update(['status' => 'read']);
        }

        return Inertia::render('admin/messages/edit', [
            'message' => $message->fresh()->toAdminArray(),
            'statuses' => ContactMessage::STATUSES,
        ]);
    }

    public function update(Request $request, ContactMessage $message): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'phone' => ['required', 'string', 'max:30', function (string $attribute, mixed $value, \Closure $fail) {
                if (! BdPhone::isValid((string) $value)) {
                    $fail('Enter a valid Bangladeshi mobile number.');
                }
            }],
            'email' => ['nullable', 'email', 'max:190'],
            'car' => ['nullable', 'string', 'max:150'],
            'service' => ['nullable', 'string', 'max:120'],
            'preferredDate' => ['nullable', 'date_format:Y-m-d'],
            'slot' => ['nullable', 'string', 'max:80'],
            'message' => ['nullable', 'string', 'max:3000'],
            'status' => ['required', Rule::in(ContactMessage::STATUSES)],
            'adminNotes' => ['nullable', 'string', 'max:3000'],
        ]);

        $message->update([
            'name' => trim($data['name']),
            'phone' => BdPhone::normalize($data['phone']),
            'email' => $data['email'] ?? null,
            'car' => isset($data['car']) ? trim($data['car']) : null,
            'service' => $data['service'] ?? null,
            'preferred_date' => $data['preferredDate'] ?? null,
            'slot' => $data['slot'] ?? null,
            'message' => $data['message'] ?? null,
            'status' => $data['status'],
            'admin_notes' => $data['adminNotes'] ?? null,
        ]);

        return redirect()->route('admin.messages.index')->with('success', 'Message updated successfully.');
    }

    public function destroy(ContactMessage $message): RedirectResponse
    {
        $message->delete();

        return back()->with('success', 'Message deleted.');
    }
}
