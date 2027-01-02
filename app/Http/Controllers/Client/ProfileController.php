<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Http\Requests\Client\DeleteAccountRequest;
use App\Http\Requests\Client\UpdatePasswordRequest;
use App\Http\Requests\Client\UpdateProfileRequest;
use App\Support\BdPhone;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class ProfileController extends Controller
{
    public function edit(Request $request): Response
    {
        $actor = $request->user('client') ?? $request->user();

        return Inertia::render('client/profile', [
            'profile' => [
                'name' => $actor->name,
                'email' => $actor->email,
                'phone' => $actor->phone ?? '',
            ],
            'joinedAt' => $actor->created_at?->toIso8601String(),
        ]);
    }

    public function update(UpdateProfileRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $actor = $request->user('client') ?? $request->user();

        $actor->update([
            'name' => $data['name'],
            'email' => $data['email'],
            'phone' => BdPhone::normalize($data['phone']),
        ]);

        return back()->with('status', 'profile-updated');
    }

    public function updatePassword(UpdatePasswordRequest $request): RedirectResponse
    {
        $actor = $request->user('client') ?? $request->user();
        $actor->update([
            'password' => $request->validated('password'),
        ]);

        return back()->with('status', 'password-updated');
    }

    public function destroy(DeleteAccountRequest $request): RedirectResponse
    {
        $actor = $request->user('client') ?? $request->user();

        Auth::guard('client')->logout();

        $actor->delete();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
